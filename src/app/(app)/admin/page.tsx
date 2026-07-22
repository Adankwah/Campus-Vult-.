'use client';

import { useEffect, useState } from 'react';
import { Users, Files, HardDrive, Download, AlertCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import StatCard from '@/components/StatCard';
import { formatBytes, timeAgo } from '@/lib/utils';

export default function AdminOverviewPage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch('/api/admin/stats').then((r) => r.json()).then(setData);
  }, []);

  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Admin Overview</h1>
        <p className="text-sm text-gray-500">Monitor platform activity and storage across all students.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} label="Students" value={data?.totalUsers ?? '—'} accent="primary" />
        <StatCard icon={Files} label="Total Files" value={data?.totalFiles ?? '—'} accent="purple" />
        <StatCard icon={HardDrive} label="Storage Used" value={data ? formatBytes(data.totalStorageUsed) : '—'} accent="green" />
        <StatCard icon={Download} label="Total Downloads" value={data?.totalDownloads ?? '—'} accent="amber" />
      </div>

      {data?.pendingFiles > 0 && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400">
          <AlertCircle className="h-4 w-4" /> {data.pendingFiles} file(s) pending review. <a href="/admin/files" className="underline">Review now</a>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="mb-4 font-semibold">Files by Category</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data?.filesByCategory || []}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-20} textAnchor="end" height={60} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h2 className="mb-4 font-semibold">Recent Uploads</h2>
          <div className="space-y-2">
            {data?.recentUploads?.map((f: any) => (
              <div key={f.id} className="flex items-center justify-between rounded-lg border p-3 text-sm" style={{ borderColor: 'rgb(var(--border))' }}>
                <div>
                  <p className="font-medium">{f.name}</p>
                  <p className="text-xs text-gray-400">by {f.uploadedBy} · {formatBytes(f.size)}</p>
                </div>
                <div className="text-right">
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                    f.status === 'APPROVED' ? 'bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400' :
                    f.status === 'PENDING' ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400' :
                    'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400'
                  }`}>{f.status}</span>
                  <p className="mt-1 text-xs text-gray-400">{timeAgo(f.createdAt)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
