'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { formatBytes } from '@/lib/utils';
import { Loader2, User as UserIcon } from 'lucide-react';

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null);
  const [name, setName] = useState('');
  const [courseOrClass, setCourseOrClass] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/profile').then((r) => r.json()).then((d) => {
      setUser(d.user);
      setName(d.user?.name || '');
      setCourseOrClass(d.user?.courseOrClass || '');
    });
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name, courseOrClass,
          ...(newPassword ? { currentPassword, newPassword } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success('Profile updated');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  const usagePct = user ? Math.min(100, Math.round((user.storageUsedBytes / (user.storageLimitBytes || 1)) * 100)) : 0;

  return (
    <div className="animate-fade-in max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Profile</h1>
        <p className="text-sm text-gray-500">Manage your account details and storage.</p>
      </div>

      <div className="card flex items-center gap-4 p-5">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-600 text-2xl font-semibold text-white">
          {user?.name?.[0]?.toUpperCase() || <UserIcon />}
        </span>
        <div>
          <p className="font-semibold">{user?.name}</p>
          <p className="text-sm text-gray-500">{user?.email}</p>
          <span className="mt-1 inline-block rounded-full bg-gray-100 px-2 py-0.5 text-xs dark:bg-white/10">{user?.role}</span>
        </div>
      </div>

      <div className="card p-5">
        <h2 className="mb-3 font-semibold">Storage</h2>
        <div className="h-3 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-white/10">
          <div className="h-full rounded-full bg-primary-600" style={{ width: `${usagePct}%` }} />
        </div>
        <p className="mt-2 text-xs text-gray-500">
          {user ? `${formatBytes(user.storageUsedBytes)} of ${formatBytes(user.storageLimitBytes)} used (${usagePct}%)` : '—'}
        </p>
      </div>

      <form onSubmit={handleSave} className="card space-y-4 p-5">
        <h2 className="font-semibold">Edit details</h2>
        <div>
          <label className="mb-1 block text-sm font-medium">Full name</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Class / Course</label>
          <input className="input" value={courseOrClass} onChange={(e) => setCourseOrClass(e.target.value)} />
        </div>

        <hr style={{ borderColor: 'rgb(var(--border))' }} />

        <h2 className="font-semibold">Change password</h2>
        <div>
          <label className="mb-1 block text-sm font-medium">Current password</label>
          <input type="password" className="input" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">New password</label>
          <input type="password" className="input" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
        </div>

        <button type="submit" disabled={saving} className="btn-primary">
          {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save changes
        </button>
      </form>
    </div>
  );
}
