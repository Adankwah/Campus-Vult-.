'use client';

import { useCallback, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { UploadCloud, X, Loader2 } from 'lucide-react';

export default function UploadDropzone({
  categories,
  folders,
  onUploaded,
  onClose,
}: {
  categories: { id: string; name: string }[];
  folders: { id: string; name: string }[];
  onUploaded: () => void;
  onClose: () => void;
}) {
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [categoryId, setCategoryId] = useState('');
  const [folderId, setFolderId] = useState('');
  const [tags, setTags] = useState('');
  const [description, setDescription] = useState('');
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files?.[0]) setFile(e.dataTransfer.files[0]);
  }, []);

  async function handleUpload() {
    if (!file) return toast.error('Please choose a file first');
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      if (categoryId) formData.append('categoryId', categoryId);
      if (folderId) formData.append('folderId', folderId);
      if (tags) formData.append('tags', tags);
      if (description) formData.append('description', description);

      const res = await fetch('/api/files', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');

      toast.success('File uploaded successfully!');
      onUploaded();
      onClose();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 animate-fade-in">
      <div className="w-full max-w-lg animate-slide-up card p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Upload a file</h2>
          <button onClick={onClose}><X className="h-5 w-5 text-gray-400" /></button>
        </div>

        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center transition ${
            dragging ? 'border-primary-500 bg-primary-50 dark:bg-primary-500/10' : 'border-gray-300 dark:border-white/20'
          }`}
        >
          <UploadCloud className="h-10 w-10 text-primary-500" />
          <p className="mt-3 text-sm font-medium">{file ? file.name : 'Drag & drop a file here, or click to browse'}</p>
          <p className="mt-1 text-xs text-gray-400">PDF, Word, PowerPoint, Excel, images, zip — up to 50MB</p>
          <input ref={inputRef} type="file" className="hidden" onChange={(e) => e.target.files?.[0] && setFile(e.target.files[0])} />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <select className="input" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="">No category</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select className="input" value={folderId} onChange={(e) => setFolderId(e.target.value)}>
            <option value="">No folder</option>
            {folders.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
          </select>
        </div>

        <input className="input mt-3" placeholder="Tags (comma separated, e.g. midterm, chapter1)" value={tags} onChange={(e) => setTags(e.target.value)} />
        <textarea className="input mt-3" rows={2} placeholder="Description (optional)" value={description} onChange={(e) => setDescription(e.target.value)} />

        <button onClick={handleUpload} disabled={uploading} className="btn-primary mt-5 w-full">
          {uploading && <Loader2 className="h-4 w-4 animate-spin" />} Upload File
        </button>
      </div>
    </div>
  );
}
