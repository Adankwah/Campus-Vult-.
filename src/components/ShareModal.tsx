'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { X, Link2, Mail, Loader2, Copy } from 'lucide-react';

export default function ShareModal({ file, onClose }: { file: any; onClose: () => void }) {
  const [email, setEmail] = useState('');
  const [permission, setPermission] = useState('VIEW');
  const [loading, setLoading] = useState(false);
  const [publicLink, setPublicLink] = useState('');

  async function shareWithClassmate() {
    if (!email) return toast.error('Enter a classmate\'s email');
    setLoading(true);
    try {
      const res = await fetch(`/api/files/${file.id}/share`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, permission }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success(`Shared with ${email}`);
      setEmail('');
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function generateLink() {
    setLoading(true);
    try {
      const res = await fetch(`/api/files/${file.id}/share`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'link', permission }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setPublicLink(data.link);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 animate-fade-in">
      <div className="w-full max-w-md animate-slide-up card p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Share "{file.name}"</h2>
          <button onClick={onClose}><X className="h-5 w-5 text-gray-400" /></button>
        </div>

        <label className="mb-1 block text-sm font-medium">Permission</label>
        <select className="input mb-4" value={permission} onChange={(e) => setPermission(e.target.value)}>
          <option value="VIEW">Can view</option>
          <option value="DOWNLOAD">Can download</option>
          <option value="EDIT">Can edit</option>
        </select>

        <div className="rounded-lg border p-3" style={{ borderColor: 'rgb(var(--border))' }}>
          <p className="mb-2 flex items-center gap-2 text-sm font-medium"><Mail className="h-4 w-4" /> Share with a classmate</p>
          <div className="flex gap-2">
            <input className="input" placeholder="classmate@school.edu" value={email} onChange={(e) => setEmail(e.target.value)} />
            <button onClick={shareWithClassmate} disabled={loading} className="btn-primary shrink-0">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Share'}
            </button>
          </div>
        </div>

        <div className="mt-3 rounded-lg border p-3" style={{ borderColor: 'rgb(var(--border))' }}>
          <p className="mb-2 flex items-center gap-2 text-sm font-medium"><Link2 className="h-4 w-4" /> Or generate a shareable link</p>
          {publicLink ? (
            <div className="flex items-center gap-2">
              <input className="input flex-1 text-xs" readOnly value={publicLink} />
              <button
                onClick={() => { navigator.clipboard.writeText(publicLink); toast.success('Link copied!'); }}
                className="btn-secondary shrink-0 px-2"
              >
                <Copy className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button onClick={generateLink} disabled={loading} className="btn-secondary w-full">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Generate link'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
