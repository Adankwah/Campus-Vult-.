'use client';

import { useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, LogOut, Sun, Moon, Menu } from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';

export default function Navbar() {
  const { data: session } = useSession();
  const { theme, toggle } = useTheme();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b px-4 backdrop-blur" style={{ borderColor: 'rgb(var(--border))', backgroundColor: 'rgba(var(--bg), 0.85)' }}>
      <div className="flex items-center gap-2 font-bold text-primary-700 dark:text-primary-400">
        <ShieldCheck className="h-5 w-5" />
        <span className="hidden sm:inline">Campus Vault</span>
      </div>

      <div className="flex items-center gap-3">
        <button onClick={toggle} className="rounded-full p-2 hover:bg-gray-100 dark:hover:bg-white/10" aria-label="Toggle theme">
          {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </button>

        <div className="relative">
          <button onClick={() => setMenuOpen((v) => !v)} className="flex items-center gap-2 rounded-full border pl-1 pr-3 py-1 text-sm" style={{ borderColor: 'rgb(var(--border))' }}>
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-600 text-xs font-semibold text-white">
              {session?.user?.name?.[0]?.toUpperCase() || '?'}
            </span>
            <span className="hidden sm:inline">{session?.user?.name}</span>
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-48 animate-fade-in rounded-lg border bg-white p-1 shadow-lg dark:bg-[#181c26]" style={{ borderColor: 'rgb(var(--border))' }}>
              <div className="px-3 py-2 text-xs text-gray-400">{session?.user?.email}</div>
              <button
                onClick={() => signOut({ callbackUrl: '/login' })}
                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10"
              >
                <LogOut className="h-4 w-4" /> Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
