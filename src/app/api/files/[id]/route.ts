import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { deleteFromBlob } from '@/lib/blob';
import { logActivity } from '@/lib/activity';

async function canAccessFile(userId: string, role: string, fileId: string) {
  const file = await prisma.file.findUnique({ where: { id: fileId } });
  if (!file) return { file: null, allowed: false };
  if (file.uploadedById === userId || role === 'ADMIN') return { file, allowed: true };

  const share = await prisma.sharedFile.findFirst({
    where: { fileId, sharedWithId: userId, revoked: false },
  });
  return { file, allowed: !!share };
}

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { file, allowed } = await canAccessFile(session.user.id, session.user.role, params.id);
  if (!file) return NextResponse.json({ error: 'File not found' }, { status: 404 });
  if (!allowed) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  return NextResponse.json({ file: { ...file, size: Number(file.size) } });
}

// PATCH - rename / edit metadata (owner or admin only)
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const file = await prisma.file.findUnique({ where: { id: params.id } });
  if (!file) return NextResponse.json({ error: 'File not found' }, { status: 404 });
  if (file.uploadedById !== session.user.id && session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await req.json();
  const data: any = {};
  if (typeof body.name === 'string' && body.name.trim()) data.name = body.name.trim().slice(0, 200);
  if (typeof body.description === 'string') data.description = body.description.slice(0, 1000);
  if (Array.isArray(body.tags)) data.tags = body.tags.slice(0, 20);
  if (typeof body.categoryId === 'string') data.categoryId = body.categoryId || null;
  if (typeof body.folderId === 'string') data.folderId = body.folderId || null;
  if (session.user.role === 'ADMIN' && typeof body.status === 'string') data.status = body.status;

  const updated = await prisma.file.update({ where: { id: params.id }, data });

  await logActivity({ userId: session.user.id, action: 'EDIT', fileId: file.id, detail: `Updated "${file.name}"` });

  return NextResponse.json({ file: { ...updated, size: Number(updated.size) } });
}

// DELETE - remove file from DB and Blob storage (owner or admin only)
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const file = await prisma.file.findUnique({ where: { id: params.id } });
  if (!file) return NextResponse.json({ error: 'File not found' }, { status: 404 });
  if (file.uploadedById !== session.user.id && session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    await deleteFromBlob(file.blobPathname);
  } catch (err) {
    console.error('Blob delete failed (continuing to remove DB record):', err);
  }

  await prisma.$transaction([
    prisma.file.delete({ where: { id: file.id } }),
    prisma.user.update({
      where: { id: file.uploadedById },
      data: { storageUsedBytes: { decrement: file.size } },
    }),
  ]);

  await logActivity({ userId: session.user.id, action: 'DELETE', detail: `Deleted "${file.name}"` });

  return NextResponse.json({ message: 'File deleted' });
}
