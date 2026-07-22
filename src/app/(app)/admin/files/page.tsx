'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { CheckCircle, XCircle, Trash2 } from 'lucide-react';
import { formatBytes, timeAgo, fileIcon } from '@/lib/utils';

export default function AdminFilesPage() {
  const [files, setFiles] = useState<any[]>([]);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const res = await fetch(`/api/admin/files${status ? `?status=${status}` : ''}`);
    const data = await res.json();
    setFiles(data.files || []);
    setLoading(false);
  }

  useEffect(() => { load(); }, [status]);

  async function setFileStatus(fileId: string, newStatus: string) {
    const res = await fetch('/api/admin/files', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileId, status: newStatus }),
    });
    if (!res.ok) return toast.error('Failed to update file');
    toast.success(`File ${newStatus.toLowerCase()}`);
    load();
  }

  async function deleteFile(fileId: string) {
    if (!confirm('Permanently delete this file?')) return;
    const res = await fetch(`/api/admin/files?fileId=${fileId}`, { method: 'DELETE' });
    if (!res.ok) return toast.error('Failed to delete file');
    toast.success('File removed');
    load();
  }

  return (
    <div className="animate-fade-in space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Moderate Files</h1>
          <p className="text-sm text-gray-500">Approve, reject, or remove uploaded files across the platform.</p>
        </div>
        <select className="input w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      <div className="card divide-y" style={{ borderColor: 'rgb(var(--border))' }}>
        {loading ? (
          <p className="p-6 text-center text-sm text-gray-400">Loading…</p>
        ) : files.length === 0 ? (
          <p className="p-6 text-center text-sm text-gray-400">No files match this filter.</p>
        ) : (
          files.map((f) => (
            <div key={f.id} className="flex items-center justify-between gap-3 p-4" style={{ borderColor: 'rgb(var(--border))' }}>
              <div className="flex items-center gap-3">
                <span className="text-2xl">{fileIcon(f.mimeType)}</span>
                <div>
                  <p className="text-sm font-medium">{f.name}</p>
                  <p className="text-xs text-gray-400">
                    {f.uploadedBy.name} ({f.uploadedBy.email}) · {formatBytes(f.size)} · {timeAgo(f.createdAt)}
                    {f.category?.name && ` · ${f.category.name}`}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                  f.status === 'APPROVED' ? 'bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400' :
                  f.status === 'PENDING' ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400' :
                  'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400'
                }`}>{f.status}</span>
                {f.status !== 'APPROVED' && (
                  <button onClick={() => setFileStatus(f.id, 'APPROVED')} title="Approve" className="rounded p-1.5 hover:bg-gray-100 dark:hover:bg-white/10"><CheckCircle className="h-4 w-4 text-green-600" /></button>
                )}
                {f.status !== 'REJECTED' && (
                  <button onClick={() => setFileStatus(f.id, 'REJECTED')} title="Reject" className="rounded p-1.5 hover:bg-gray-100 dark:hover:bg-white/10"><XCircle className="h-4 w-4 text-amber-600" /></button>
                )}
                <button onClick={() => deleteFile(f.id)} title="Delete" className="rounded p-1.5 hover:bg-gray-100 dark:hover:bg-white/10"><Trash2 className="h-4 w-4 text-red-600" /></button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
