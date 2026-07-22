import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { deleteFromBlob } from '@/lib/blob';

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status') || undefined;

  const files = await prisma.file.findMany({
    where: status ? { status: status as any } : undefined,
    include: { uploadedBy: { select: { name: true, email: true } }, category: true },
    orderBy: { createdAt: 'desc' },
    take: 200,
  });

  return NextResponse.json({ files: files.map((f) => ({ ...f, size: Number(f.size) })) });
}

// PATCH - approve or reject a file (?fileId=...)
export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const body = await req.json();
  if (!body.fileId || !['APPROVED', 'REJECTED', 'PENDING'].includes(body.status)) {
    return NextResponse.json({ error: 'fileId and valid status are required' }, { status: 400 });
  }

  const file = await prisma.file.update({ where: { id: body.fileId }, data: { status: body.status } });
  return NextResponse.json({ file: { ...file, size: Number(file.size) } });
}

// DELETE - admin force-delete any file (?fileId=...)
export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const fileId = searchParams.get('fileId');
  if (!fileId) return NextResponse.json({ error: 'fileId is required' }, { status: 400 });

  const file = await prisma.file.findUnique({ where: { id: fileId } });
  if (!file) return NextResponse.json({ error: 'File not found' }, { status: 404 });

  try {
    await deleteFromBlob(file.blobPathname);
  } catch (e) {
    console.error('Blob delete failed:', e);
  }

  await prisma.$transaction([
    prisma.file.delete({ where: { id: fileId } }),
    prisma.user.update({ where: { id: file.uploadedById }, data: { storageUsedBytes: { decrement: file.size } } }),
  ]);

  return NextResponse.json({ message: 'File removed' });
}
