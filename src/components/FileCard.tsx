'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { formatBytes, timeAgo, fileIcon } from '@/lib/utils';
import { Download, Trash2, Pencil, Share2, MoreVertical, Eye } from 'lucide-react';

export default function FileCard({
  file, canEdit, onChanged, onShare,
}: {
  file: any;
  canEdit: boolean;
  onChanged: () => void;
  onShare: (file: any) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [name, setName] = useState(file.name);

  async function handleDownload() {
    const res = await fetch(`/api/files/${file.id}/download`);
    const data = await res.json();
    if (!res.ok) return toast.error(data.error);
    window.open(data.url, '_blank');
    toast.success('Download started');
  }

  async function handleDelete() {
    if (!confirm(`Delete "${file.name}"? This cannot be undone.`)) return;
    const res = await fetch(`/api/files/${file.id}`, { method: 'DELETE' });
    if (!res.ok) return toast.error('Failed to delete file');
    toast.success('File deleted');
    onChanged();
  }

  async function handleRename() {
    const res = await fetch(`/api/files/${file.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });
    if (!res.ok) return toast.error('Rename failed');
    toast.success('File renamed');
    setRenaming(false);
    onChanged();
  }

  return (
    <div className="card group relative flex flex-col p-4 transition hover:shadow-md">
      <div className="flex items-start justify-between">
        <div className="text-3xl">{fileIcon(file.mimeType)}</div>
        <div className="relative">
          <button onClick={() => setMenuOpen((v) => !v)} className="rounded p-1 opacity-0 group-hover:opacity-100 hover:bg-gray-100 dark:hover:bg-white/10">
            <MoreVertical className="h-4 w-4 text-gray-400" />
          </button>
          {menuOpen && (
            <div className="absolute right-0 z-10 mt-1 w-40 animate-fade-in rounded-lg border bg-white p-1 text-sm shadow-lg dark:bg-[#181c26]" style={{ borderColor: 'rgb(var(--border))' }}>
              <button onClick={handleDownload} className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 hover:bg-gray-100 dark:hover:bg-white/10"><Download className="h-4 w-4" /> Download</button>
              {canEdit && (
                <>
                  <button onClick={() => { setRenaming(true); setMenuOpen(false); }} className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 hover:bg-gray-100 dark:hover:bg-white/10"><Pencil className="h-4 w-4" /> Rename</button>
                  <button onClick={() => { onShare(file); setMenuOpen(false); }} className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 hover:bg-gray-100 dark:hover:bg-white/10"><Share2 className="h-4 w-4" /> Share</button>
                  <button onClick={handleDelete} className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10"><Trash2 className="h-4 w-4" /> Delete</button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {renaming ? (
        <div className="mt-3 flex gap-1">
          <input className="input py-1 text-sm" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
          <button onClick={handleRename} className="btn-primary px-2 py-1 text-xs">Save</button>
        </div>
      ) : (
        <p className="mt-3 truncate text-sm font-medium" title={file.name}>{file.name}</p>
      )}

      <p className="mt-1 text-xs text-gray-400">{formatBytes(file.size)} · {timeAgo(file.createdAt)}</p>

      <div className="mt-2 flex flex-wrap gap-1">
        {file.category?.name && (
          <span className="rounded-full bg-primary-50 px-2 py-0.5 text-[10px] font-medium text-primary-700 dark:bg-primary-500/10 dark:text-primary-400">
            {file.category.name}
          </span>
        )}
        {file.tags?.slice(0, 2).map((t: string) => (
          <span key={t} className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] text-gray-500 dark:bg-white/10">#{t}</span>
        ))}
      </div>

      <div className="mt-3 flex items-center gap-3 border-t pt-3 text-xs text-gray-400" style={{ borderColor: 'rgb(var(--border))' }}>
        <span className="flex items-center gap-1"><Eye className="h-3 w-3" /> {file.viewCount}</span>
        <span className="flex items-center gap-1"><Download className="h-3 w-3" /> {file.downloadCount}</span>
      </div>
    </div>
  );
}
