'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Search, Ban, CheckCircle, ShieldPlus } from 'lucide-react';
import { formatBytes, timeAgo } from '@/lib/utils';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const res = await fetch(`/api/admin/users?q=${encodeURIComponent(q)}`);
    const data = await res.json();
    setUsers(data.users || []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function toggleActive(userId: string, isActive: boolean) {
    const res = await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, isActive: !isActive }),
    });
    if (!res.ok) return toast.error('Failed to update user');
    toast.success(isActive ? 'User deactivated' : 'User reactivated');
    load();
  }

  async function promote(userId: string, role: string) {
    const res = await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, role: role === 'ADMIN' ? 'STUDENT' : 'ADMIN' }),
    });
    if (!res.ok) return toast.error('Failed to update role');
    toast.success('Role updated');
    load();
  }

  return (
    <div className="animate-fade-in space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Manage Users</h1>
        <p className="text-sm text-gray-500">View, deactivate, or promote students in your class.</p>
      </div>

      <div className="card flex items-center gap-2 p-4">
        <Search className="h-4 w-4 text-gray-400" />
        <input
          className="input"
          placeholder="Search by name or email…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && load()}
        />
        <button onClick={load} className="btn-secondary shrink-0">Search</button>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b text-xs uppercase text-gray-400" style={{ borderColor: 'rgb(var(--border))' }}>
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Role</th>
              <th className="p-3">Files</th>
              <th className="p-3">Storage</th>
              <th className="p-3">Joined</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} className="p-6 text-center text-gray-400">Loading…</td></tr>
            ) : users.length === 0 ? (
              <tr><td colSpan={7} className="p-6 text-center text-gray-400">No users found.</td></tr>
            ) : (
              users.map((u) => (
                <tr key={u.id} className="border-b last:border-0" style={{ borderColor: 'rgb(var(--border))' }}>
                  <td className="p-3">
                    <p className="font-medium">{u.name}</p>
                    <p className="text-xs text-gray-400">{u.email}</p>
                  </td>
                  <td className="p-3">{u.role}</td>
                  <td className="p-3">{u._count.files}</td>
                  <td className="p-3">{formatBytes(u.storageUsedBytes)} / {formatBytes(u.storageLimitBytes)}</td>
                  <td className="p-3 text-gray-400">{timeAgo(u.createdAt)}</td>
                  <td className="p-3">
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${u.isActive ? 'bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400' : 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400'}`}>
                      {u.isActive ? 'Active' : 'Deactivated'}
                    </span>
                  </td>
                  <td className="p-3">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => promote(u.id, u.role)} title="Toggle admin" className="rounded p-1.5 hover:bg-gray-100 dark:hover:bg-white/10">
                        <ShieldPlus className="h-4 w-4 text-primary-600" />
                      </button>
                      <button onClick={() => toggleActive(u.id, u.isActive)} title={u.isActive ? 'Deactivate' : 'Reactivate'} className="rounded p-1.5 hover:bg-gray-100 dark:hover:bg-white/10">
                        {u.isActive ? <Ban className="h-4 w-4 text-red-500" /> : <CheckCircle className="h-4 w-4 text-green-500" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
