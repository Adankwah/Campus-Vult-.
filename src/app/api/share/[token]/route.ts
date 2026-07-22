import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest, { params }: { params: { token: string } }) {
  const share = await prisma.sharedFile.findUnique({
    where: { shareToken: params.token },
    include: { file: { include: { uploadedBy: { select: { name: true } } } } },
  });

  if (!share || share.revoked || (share.expiresAt && share.expiresAt < new Date())) {
    return NextResponse.json({ error: 'This link is invalid, revoked, or has expired.' }, { status: 404 });
  }

  await prisma.file.update({ where: { id: share.fileId }, data: { viewCount: { increment: 1 } } });

  return NextResponse.json({
    file: { ...share.file, size: Number(share.file.size) },
    permission: share.permission,
  });
}
