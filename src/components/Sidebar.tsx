'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard, FolderOpen, Share2, User, ShieldCheck,
  Users, FileCheck2,
} from 'lucide-react';

const studentLinks = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/files', label: 'My Files', icon: FolderOpen },
  { href: '/shared', label: 'Shared with Me', icon: Share2 },
  { href: '/profile', label: 'Profile', icon: User },
];

const adminLinks = [
  { href: '/admin', label: 'Admin Overview', icon: ShieldCheck },
  { href: '/admin/users', label: 'Manage Users', icon: Users },
  { href: '/admin/files', label: 'Moderate Files', icon: FileCheck2 },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === 'ADMIN';

  const links = isAdmin ? [...studentLinks.slice(0, 1), ...adminLinks, ...studentLinks.slice(1)] : studentLinks;

  return (
    <aside className="hidden w-60 shrink-0 border-r px-3 py-6 md:block" style={{ borderColor: 'rgb(var(--border))' }}>
      <nav className="space-y-1">
        {links.map((link) => {
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition',
                active
                  ? 'bg-primary-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/5'
              )}
            >
              <link.icon className="h-4 w-4" />
              {link.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
