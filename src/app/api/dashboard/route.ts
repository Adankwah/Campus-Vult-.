import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const userId = session.user.id;

  const [user, totalFiles, recentFiles, sharedWithMeCount, downloadAgg, categories, activity] =
    await Promise.all([
      prisma.user.findUnique({ where: { id: userId } }),
      prisma.file.count({ where: { uploadedById: userId } }),
      prisma.file.findMany({
        where: { uploadedById: userId },
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: { category: true },
      }),
      prisma.sharedFile.count({ where: { sharedWithId: userId, revoked: false } }),
      prisma.file.aggregate({ where: { uploadedById: userId }, _sum: { downloadCount: true } }),
      prisma.category.findMany({
        select: { id: true, name: true, icon: true, _count: { select: { files: { where: { uploadedById: userId } } as any } } },
      }),
      prisma.activityLog.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 8,
        include: { file: { select: { name: true } } },
      }),
    ]);

  return NextResponse.json({
    totalFiles,
    storageUsed: Number(user?.storageUsedBytes || 0),
    storageLimit: Number(user?.storageLimitBytes || 0),
    sharedWithMeCount,
    totalDownloads: downloadAgg._sum.downloadCount || 0,
    recentFiles: recentFiles.map((f) => ({ ...f, size: Number(f.size) })),
    categories: categories.map((c) => ({ id: c.id, name: c.name, icon: c.icon, count: c._count.files })),
    activity,
  });
}
