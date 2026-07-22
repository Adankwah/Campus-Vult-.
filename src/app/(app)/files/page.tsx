'use client';

import { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { Search, UploadCloud, FolderPlus, SlidersHorizontal } from 'lucide-react';
import FileCard from '@/components/FileCard';
import UploadDropzone from '@/components/UploadDropzone';
import ShareModal from '@/components/ShareModal';

export default function FilesPage() {
  const [files, setFiles] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [folders, setFolders] = useState<any[]>([]);
  const [q, setQ] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [folderId, setFolderId] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [shareFile, setShareFile] = useState<any>(null);
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  const loadFiles = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({
      q, categoryId, folderId, sortBy, order, page: String(page), pageSize: '12',
    });
    const res = await fetch(`/api/files?${params}`);
    const data = await res.json();
    setFiles(data.files || []);
    setTotalPages(data.totalPages || 1);
    setLoading(false);
  }, [q, categoryId, folderId, sortBy, order, page]);

  useEffect(() => { loadFiles(); }, [loadFiles]);

  useEffect(() => {
    fetch('/api/categories').then((r) => r.json()).then((d) => setCategories(d.categories || []));
    fetch('/api/folders').then((r) => r.json()).then((d) => setFolders(d.folders || []));
  }, []);

  async function createFolder() {
    if (!newFolderName.trim()) return;
    const res = await fetch('/api/folders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newFolderName }),
    });
    if (!res.ok) return toast.error('Failed to create folder');
    toast.success('Folder created');
    setNewFolderName('');
    setShowNewFolder(false);
    fetch('/api/folders').then((r) => r.json()).then((d) => setFolders(d.folders || []));
  }

  return (
    <div className="animate-fade-in space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">My Files</h1>
          <p className="text-sm text-gray-500">Manage, organize, and share your academic resources.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowNewFolder(true)} className="btn-secondary"><FolderPlus className="h-4 w-4" /> New Folder</button>
          <button onClick={() => setShowUpload(true)} className="btn-primary"><UploadCloud className="h-4 w-4" /> Upload</button>
        </div>
      </div>

      <div className="card flex flex-wrap items-center gap-3 p-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input className="input pl-9" placeholder="Search files, tags, descriptions..." value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        </div>
        <select className="input w-auto" value={categoryId} onChange={(e) => { setCategoryId(e.target.value); setPage(1); }}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="input w-auto" value={folderId} onChange={(e) => { setFolderId(e.target.value); setPage(1); }}>
          <option value="">All folders</option>
          {folders.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
        </select>
        <select className="input w-auto" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="date">Sort: Date</option>
          <option value="name">Sort: Name</option>
          <option value="type">Sort: Type</option>
          <option value="size">Sort: Size</option>
        </select>
        <button onClick={() => setOrder((o) => (o === 'asc' ? 'desc' : 'asc'))} className="btn-secondary px-3">
          <SlidersHorizontal className="h-4 w-4" /> {order === 'asc' ? 'Asc' : 'Desc'}
        </button>
      </div>

      {loading ? (
        <p className="py-16 text-center text-sm text-gray-400">Loading files…</p>
      ) : files.length === 0 ? (
        <div className="card flex flex-col items-center justify-center gap-2 py-16">
          <UploadCloud className="h-10 w-10 text-gray-300" />
          <p className="text-sm text-gray-400">No files found. Try adjusting your filters or upload a new file.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {files.map((f) => (
            <FileCard key={f.id} file={f} canEdit onChanged={loadFiles} onShare={setShareFile} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center gap-2 pt-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`h-8 w-8 rounded-lg text-sm ${p === page ? 'bg-primary-600 text-white' : 'btn-secondary'}`}
            >
              {p}
            </button>
          ))}
        </div>
      )}

      {showUpload && (
        <UploadDropzone categories={categories} folders={folders} onUploaded={loadFiles} onClose={() => setShowUpload(false)} />
      )}
      {shareFile && <ShareModal file={shareFile} onClose={() => setShareFile(null)} />}

      {showNewFolder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 animate-fade-in">
          <div className="w-full max-w-sm animate-slide-up card p-6 shadow-xl">
            <h2 className="mb-3 text-lg font-semibold">Create folder</h2>
            <input className="input" placeholder="e.g. CSC 401 - Lectures" value={newFolderName} onChange={(e) => setNewFolderName(e.target.value)} autoFocus />
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setShowNewFolder(false)} className="btn-secondary">Cancel</button>
              <button onClick={createFolder} className="btn-primary">Create</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
