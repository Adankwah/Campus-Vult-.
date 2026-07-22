import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const [totalUsers, totalFiles, pendingFiles, totalDownloads, storageAgg, byCategory, recentUploads] =
    await Promise.all([
      prisma.user.count({ where: { role: 'STUDENT' } }),
      prisma.file.count(),
      prisma.file.count({ where: { status: 'PENDING' } }),
      prisma.file.aggregate({ _sum: { downloadCount: true } }),
      prisma.user.aggregate({ _sum: { storageUsedBytes: true } }),
      prisma.category.findMany({
        select: { name: true, _count: { select: { files: true } } },
      }),
      prisma.file.findMany({
        take: 8,
        orderBy: { createdAt: 'desc' },
        include: { uploadedBy: { select: { name: true } } },
      }),
    ]);

  return NextResponse.json({
    totalUsers,
    totalFiles,
    pendingFiles,
    totalDownloads: totalDownloads._sum.downloadCount || 0,
    totalStorageUsed: Number(storageAgg._sum.storageUsedBytes || 0),
    filesByCategory: byCategory.map((c) => ({ name: c.name, count: c._count.files })),
    recentUploads: recentUploads.map((f) => ({
      id: f.id,
      name: f.name,
      size: Number(f.size),
      uploadedBy: f.uploadedBy.name,
      createdAt: f.createdAt,
      status: f.status,
    })),
  });
}
