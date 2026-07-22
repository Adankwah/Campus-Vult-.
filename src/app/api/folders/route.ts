import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const folders = await prisma.folder.findMany({
    where: { ownerId: session.user.id },
    include: { _count: { select: { files: true } } },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ folders });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  if (!body.name || typeof body.name !== 'string') {
    return NextResponse.json({ error: 'Folder name is required' }, { status: 400 });
  }

  const folder = await prisma.folder.create({
    data: {
      name: body.name.trim().slice(0, 100),
      courseCode: body.courseCode?.trim().slice(0, 50) || undefined,
      parentId: body.parentId || undefined,
      ownerId: session.user.id,
    },
  });

  return NextResponse.json({ folder }, { status: 201 });
}
