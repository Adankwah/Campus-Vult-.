'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { Files, HardDrive, Share2, Download } from 'lucide-react';
import StatCard from '@/components/StatCard';
import { formatBytes, timeAgo, fileIcon } from '@/lib/utils';

export default function DashboardPage() {
  const { data: session } = useSession();
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch('/api/dashboard').then((r) => r.json()).then(setData);
  }, []);

  const usagePct = data ? Math.min(100, Math.round((data.storageUsed / (data.storageLimit || 1)) * 100)) : 0;

  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Welcome back, {session?.user?.name?.split(' ')[0]} 👋</h1>
        <p className="text-sm text-gray-500">Here's what's happening with your class resources.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Files} label="Total Files" value={data?.totalFiles ?? '—'} accent="primary" />
        <StatCard icon={HardDrive} label="Storage Used" value={data ? formatBytes(data.storageUsed) : '—'} sublabel={data ? `${usagePct}% of ${formatBytes(data.storageLimit)}` : ''} accent="green" />
        <StatCard icon={Share2} label="Shared With Me" value={data?.sharedWithMeCount ?? '—'} accent="purple" />
        <StatCard icon={Download} label="Total Downloads" value={data?.totalDownloads ?? '—'} accent="amber" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Recent Uploads</h2>
            <Link href="/files" className="text-sm text-primary-600 hover:underline">View all</Link>
          </div>
          <div className="space-y-2">
            {data?.recentFiles?.length ? (
              data.recentFiles.map((f: any) => (
                <div key={f.id} className="flex items-center justify-between rounded-lg border p-3 text-sm" style={{ borderColor: 'rgb(var(--border))' }}>
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{fileIcon(f.mimeType)}</span>
                    <div>
                      <p className="font-medium">{f.name}</p>
                      <p className="text-xs text-gray-400">{f.category?.name || 'Uncategorized'} · {formatBytes(f.size)}</p>
                    </div>
                  </div>
                  <span className="text-xs text-gray-400">{timeAgo(f.createdAt)}</span>
                </div>
              ))
            ) : (
              <p className="py-8 text-center text-sm text-gray-400">No files uploaded yet. Start by uploading your first resource!</p>
            )}
          </div>
        </div>

        <div className="card p-5">
          <h2 className="mb-4 font-semibold">Storage</h2>
          <div className="h-3 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-white/10">
            <div className="h-full rounded-full bg-primary-600 transition-all" style={{ width: `${usagePct}%` }} />
          </div>
          <p className="mt-2 text-xs text-gray-500">
            {data ? `${formatBytes(data.storageUsed)} of ${formatBytes(data.storageLimit)} used` : '—'}
          </p>

          <h3 className="mb-3 mt-6 font-semibold">Categories</h3>
          <div className="space-y-2">
            {data?.categories?.map((c: any) => (
              <div key={c.id} className="flex items-center justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-300">{c.name}</span>
                <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs dark:bg-white/10">{c.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card p-5">
        <h2 className="mb-4 font-semibold">Recent Activity</h2>
        <div className="space-y-3">
          {data?.activity?.length ? (
            data.activity.map((a: any) => (
              <div key={a.id} className="flex items-center gap-3 text-sm">
                <span className="h-2 w-2 rounded-full bg-primary-500" />
                <span className="text-gray-600 dark:text-gray-300">{a.detail || a.action}</span>
                <span className="ml-auto text-xs text-gray-400">{timeAgo(a.createdAt)}</span>
              </div>
            ))
          ) : (
            <p className="text-sm text-gray-400">No recent activity.</p>
          )}
        </div>
      </div>
    </div>
  );
}
