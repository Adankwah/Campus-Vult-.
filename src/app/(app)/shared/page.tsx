'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Download, Eye, User } from 'lucide-react';
import { formatBytes, timeAgo, fileIcon, isPreviewable } from '@/lib/utils';

export default function SharedPage() {
  const [shares, setShares] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/shared-with-me')
      .then((r) => r.json())
      .then((d) => setShares(d.shares || []))
      .finally(() => setLoading(false));
  }, []);

  async function handleDownload(fileId: string) {
    const res = await fetch(`/api/files/${fileId}/download`);
    const data = await res.json();
    if (!res.ok) return toast.error(data.error);
    window.open(data.url, '_blank');
  }

  return (
    <div className="animate-fade-in space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Shared with Me</h1>
        <p className="text-sm text-gray-500">Files your classmates have shared with you.</p>
      </div>

      {loading ? (
        <p className="py-16 text-center text-sm text-gray-400">Loading…</p>
      ) : shares.length === 0 ? (
        <div className="card flex flex-col items-center justify-center gap-2 py-16">
          <User className="h-10 w-10 text-gray-300" />
          <p className="text-sm text-gray-400">No one has shared any files with you yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {shares.map((s) => (
            <div key={s.id} className="card p-4">
              <div className="text-3xl">{fileIcon(s.file.mimeType)}</div>
              <p className="mt-3 truncate text-sm font-medium" title={s.file.name}>{s.file.name}</p>
              <p className="mt-1 text-xs text-gray-400">{formatBytes(s.file.size)} · {timeAgo(s.file.createdAt)}</p>
              <p className="mt-2 text-xs text-gray-500">Shared by <span className="font-medium">{s.sharedBy.name}</span></p>
              <span className="mt-2 inline-block rounded-full bg-primary-50 px-2 py-0.5 text-[10px] font-medium text-primary-700 dark:bg-primary-500/10 dark:text-primary-400">
                {s.permission === 'VIEW' ? 'Can view' : s.permission === 'DOWNLOAD' ? 'Can download' : 'Can edit'}
              </span>
              <div className="mt-3 flex gap-2 border-t pt-3" style={{ borderColor: 'rgb(var(--border))' }}>
                {isPreviewable(s.file.mimeType) && (
                  <button onClick={() => window.open(s.file.blobUrl, '_blank')} className="btn-secondary flex-1 py-1.5 text-xs"><Eye className="h-3 w-3" /> Preview</button>
                )}
                <button onClick={() => handleDownload(s.file.id)} className="btn-primary flex-1 py-1.5 text-xs"><Download className="h-3 w-3" /> Download</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
