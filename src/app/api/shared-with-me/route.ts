import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const shares = await prisma.sharedFile.findMany({
    where: {
      sharedWithId: session.user.id,
      revoked: false,
      OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
    },
    include: {
      file: { include: { category: true, uploadedBy: { select: { name: true, email: true } } } },
      sharedBy: { select: { name: true, email: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({
    shares: shares.map((s) => ({
      ...s,
      file: { ...s.file, size: Number(s.file.size) },
    })),
  });
}
