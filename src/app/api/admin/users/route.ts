import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== 'ADMIN') return null;
  return session;
}

export async function GET(req: NextRequest) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const q = searchParams.get('q') || undefined;

  const users = await prisma.user.findMany({
    where: q
      ? { OR: [{ name: { contains: q, mode: 'insensitive' } }, { email: { contains: q, mode: 'insensitive' } }] }
      : undefined,
    select: {
      id: true, name: true, email: true, role: true, isActive: true,
      storageUsedBytes: true, storageLimitBytes: true, createdAt: true,
      _count: { select: { files: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({
    users: users.map((u) => ({
      ...u,
      storageUsedBytes: Number(u.storageUsedBytes),
      storageLimitBytes: Number(u.storageLimitBytes),
    })),
  });
}

// PATCH - toggle active status or change role (?userId=...)
export async function PATCH(req: NextRequest) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const body = await req.json();
  if (!body.userId) return NextResponse.json({ error: 'userId is required' }, { status: 400 });

  const data: any = {};
  if (typeof body.isActive === 'boolean') data.isActive = body.isActive;
  if (body.role === 'ADMIN' || body.role === 'STUDENT') data.role = body.role;

  const user = await prisma.user.update({ where: { id: body.userId }, data });
  return NextResponse.json({ user: { ...user, password: undefined } });
}
