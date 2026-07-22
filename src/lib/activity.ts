import { prisma } from '@/lib/prisma';

export async function logActivity(params: {
  userId: string;
  action: string;
  fileId?: string;
  detail?: string;
  ipAddress?: string;
}) {
  try {
    await prisma.activityLog.create({
      data: {
        userId: params.userId,
        action: params.action,
        fileId: params.fileId,
        detail: params.detail,
        ipAddress: params.ipAddress,
      },
    });
  } catch (err) {
    // Activity logging must never break the primary request flow
    console.error('Failed to log activity:', err);
  }
}
