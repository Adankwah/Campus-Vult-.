import { NextRequest, NextResponse } from 'next/server';
import { randomBytes } from 'crypto';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { logActivity } from '@/lib/activity';
import { sendMail, fileSharedEmail } from '@/lib/mail';

// GET - list all active shares for a file (owner only)
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const file = await prisma.file.findUnique({ where: { id: params.id } });
  if (!file) return NextResponse.json({ error: 'File not found' }, { status: 404 });
  if (file.uploadedById !== session.user.id && session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const shares = await prisma.sharedFile.findMany({
    where: { fileId: params.id, revoked: false },
    include: { sharedWith: { select: { id: true, name: true, email: true } } },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ shares });
}

// POST - share file with a classmate by email, or generate a public link
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const file = await prisma.file.findUnique({ where: { id: params.id } });
  if (!file) return NextResponse.json({ error: 'File not found' }, { status: 404 });
  if (file.uploadedById !== session.user.id && session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await req.json();
  const permission = ['VIEW', 'DOWNLOAD', 'EDIT'].includes(body.permission) ? body.permission : 'VIEW';
  const expiresAt = body.expiresAt ? new Date(body.expiresAt) : null;

  // Public link mode
  if (body.mode === 'link') {
    const shareToken = randomBytes(16).toString('hex');
    const share = await prisma.sharedFile.create({
      data: {
        fileId: file.id,
        sharedById: session.user.id,
        permission,
        shareToken,
        expiresAt,
      },
    });
    await logActivity({ userId: session.user.id, action: 'SHARE', fileId: file.id, detail: 'Generated public share link' });
    return NextResponse.json({
      share,
      link: `${process.env.NEXTAUTH_URL}/share/${shareToken}`,
    });
  }

  // Direct share with a classmate by email
  if (!body.email) return NextResponse.json({ error: 'Recipient email is required' }, { status: 400 });

  const recipient = await prisma.user.findUnique({ where: { email: body.email.toLowerCase().trim() } });
  if (!recipient) return NextResponse.json({ error: 'No user found with that email' }, { status: 404 });
  if (recipient.id === session.user.id) {
    return NextResponse.json({ error: 'You cannot share a file with yourself' }, { status: 400 });
  }

  const share = await prisma.sharedFile.upsert({
    where: {
      // Composite lookup via findFirst since no unique constraint spans these fields;
      // fallback to create if not found.
      id: (
        await prisma.sharedFile.findFirst({
          where: { fileId: file.id, sharedWithId: recipient.id, revoked: false },
        })
      )?.id || 'none',
    },
    update: { permission, expiresAt, revoked: false },
    create: {
      fileId: file.id,
      sharedById: session.user.id,
      sharedWithId: recipient.id,
      permission,
      expiresAt,
    },
  });

  await logActivity({ userId: session.user.id, action: 'SHARE', fileId: file.id, detail: `Shared with ${recipient.email}` });

  const fileLink = `${process.env.NEXTAUTH_URL}/files?highlight=${file.id}`;
  await sendMail(recipient.email, `${session.user.name} shared a file with you`, fileSharedEmail(file.name, session.user.name || 'A classmate', fileLink));

  return NextResponse.json({ share }, { status: 201 });
}

// DELETE - revoke a share (?shareId=...)
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const shareId = searchParams.get('shareId');
  if (!shareId) return NextResponse.json({ error: 'shareId is required' }, { status: 400 });

  const share = await prisma.sharedFile.findUnique({ where: { id: shareId } });
  if (!share || share.fileId !== params.id) {
    return NextResponse.json({ error: 'Share not found' }, { status: 404 });
  }
  if (share.sharedById !== session.user.id && session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  await prisma.sharedFile.update({ where: { id: shareId }, data: { revoked: true } });
  await logActivity({ userId: session.user.id, action: 'REVOKE', fileId: params.id, detail: 'Revoked file share access' });

  return NextResponse.json({ message: 'Access revoked' });
}
