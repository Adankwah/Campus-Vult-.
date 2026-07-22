'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { ShieldCheck, Download, AlertCircle } from 'lucide-react';
import { formatBytes, timeAgo, fileIcon } from '@/lib/utils';

export default function PublicSharePage() {
  const params = useParams();
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`/api/share/${params.token}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error);
        setData(d);
      })
      .catch((e) => setError(e.message));
  }, [params.token]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 dark:bg-[#0f1219]">
      <div className="w-full max-w-md animate-slide-up card p-8 text-center shadow-lg">
        <div className="mb-6 flex items-center justify-center gap-2 text-xl font-bold text-primary-700 dark:text-primary-400">
          <ShieldCheck className="h-6 w-6" /> Campus Vault
        </div>

        {error ? (
          <div className="text-red-500">
            <AlertCircle className="mx-auto h-10 w-10" />
            <p className="mt-3 text-sm">{error}</p>
          </div>
        ) : !data ? (
          <p className="text-sm text-gray-400">Loading shared file…</p>
        ) : (
          <>
            <div className="text-5xl">{fileIcon(data.file.mimeType)}</div>
            <p className="mt-3 font-semibold">{data.file.name}</p>
            <p className="mt-1 text-xs text-gray-400">
              {formatBytes(data.file.size)} · Uploaded by {data.file.uploadedBy.name} · {timeAgo(data.file.createdAt)}
            </p>
            {(data.permission === 'DOWNLOAD' || data.permission === 'EDIT') && (
              <a href={data.file.blobUrl} target="_blank" rel="noopener noreferrer" className="btn-primary mt-6 w-full">
                <Download className="h-4 w-4" /> Download file
              </a>
            )}
            {data.permission === 'VIEW' && (
              <a href={data.file.blobUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary mt-6 w-full">
                Preview file
              </a>
            )}
          </>
        )}
      </div>
    </main>
  );
}
