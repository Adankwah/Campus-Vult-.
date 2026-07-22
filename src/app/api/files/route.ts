import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { uploadToBlob, validateFile } from '@/lib/blob';
import { logActivity } from '@/lib/activity';

// GET /api/files - list files owned by the current user, with search/filter/sort/pagination
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const q = searchParams.get('q') || undefined;
  const categoryId = searchParams.get('categoryId') || undefined;
  const folderId = searchParams.get('folderId') || undefined;
  const sortBy = searchParams.get('sortBy') || 'createdAt'; // name | date | type | size
  const order = (searchParams.get('order') || 'desc') as 'asc' | 'desc';
  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const pageSize = Math.min(50, Number(searchParams.get('pageSize') || 12));

  const sortField = { name: 'name', date: 'createdAt', type: 'mimeType', size: 'size' }[sortBy] || 'createdAt';

  const where: any = {
    uploadedById: session.user.id,
    ...(categoryId ? { categoryId } : {}),
    ...(folderId ? { folderId } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: 'insensitive' } },
            { tags: { has: q } },
            { description: { contains: q, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  const [files, total] = await Promise.all([
    prisma.file.findMany({
      where,
      orderBy: { [sortField]: order },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { category: true, folder: true },
    }),
    prisma.file.count({ where }),
  ]);

  return NextResponse.json({
    files: files.map((f) => ({ ...f, size: Number(f.size) })),
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  });
}

// POST /api/files - upload a new file
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const categoryId = formData.get('categoryId') as string | null;
    const folderId = formData.get('folderId') as string | null;
    const description = formData.get('description') as string | null;
    const tagsRaw = formData.get('tags') as string | null;

    if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 });

    const { valid, errors } = validateFile(file.type, file.size);
    if (!valid) return NextResponse.json({ error: errors.join(' ') }, { status: 400 });

    // Enforce per-user storage quota
    const user = await prisma.user.findUnique({ where: { id: session.user.id } });
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    const newUsage = Number(user.storageUsedBytes) + file.size;
    if (newUsage > Number(user.storageLimitBytes)) {
      return NextResponse.json(
        { error: 'Uploading this file would exceed your storage quota.' },
        { status: 413 }
      );
    }

    const { url, pathname } = await uploadToBlob(file, session.user.id);

    const tags = tagsRaw ? tagsRaw.split(',').map((t) => t.trim()).filter(Boolean) : [];

    const created = await prisma.$transaction(async (tx) => {
      const newFile = await tx.file.create({
        data: {
          name: file.name,
          originalName: file.name,
          description: description || undefined,
          blobUrl: url,
          blobPathname: pathname,
          mimeType: file.type,
          size: BigInt(file.size),
          tags,
          categoryId: categoryId || undefined,
          folderId: folderId || undefined,
          uploadedById: session.user.id,
        },
      });

      await tx.user.update({
        where: { id: session.user.id },
        data: { storageUsedBytes: { increment: BigInt(file.size) } },
      });

      return newFile;
    });

    await logActivity({
      userId: session.user.id,
      action: 'UPLOAD',
      fileId: created.id,
      detail: `Uploaded "${created.name}"`,
    });

    return NextResponse.json({ file: { ...created, size: Number(created.size) } }, { status: 201 });
  } catch (err) {
    console.error('Upload error:', err);
    return NextResponse.json({ error: 'Upload failed. Please try again.' }, { status: 500 });
  }
}
