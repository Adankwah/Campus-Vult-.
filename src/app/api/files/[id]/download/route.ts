import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { logActivity } from '@/lib/activity';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const file = await prisma.file.findUnique({ where: { id: params.id } });
  if (!file) return NextResponse.json({ error: 'File not found' }, { status: 404 });

  const isOwner = file.uploadedById === session.user.id;
  const isAdmin = session.user.role === 'ADMIN';
  let hasSharedAccess = false;

  if (!isOwner && !isAdmin) {
    const share = await prisma.sharedFile.findFirst({
      where: {
        fileId: file.id,
        sharedWithId: session.user.id,
        revoked: false,
        OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
      },
    });
    hasSharedAccess = !!share;
  }

  if (!isOwner && !isAdmin && !hasSharedAccess) {
    return NextResponse.json({ error: 'You do not have access to this file' }, { status: 403 });
  }

  await prisma.file.update({ where: { id: file.id }, data: { downloadCount: { increment: 1 } } });
  await logActivity({ userId: session.user.id, action: 'DOWNLOAD', fileId: file.id, detail: `Downloaded "${file.name}"` });

  return NextResponse.json({ url: file.blobUrl, name: file.name });
}
