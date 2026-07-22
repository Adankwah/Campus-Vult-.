import Link from 'next/link';
import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { ShieldCheck, UploadCloud, Share2, FolderKanban } from 'lucide-react';

export default async function Home() {
  const session = await getServerSession(authOptions);
  if (session) redirect('/dashboard');

  return (
    <main className="min-h-screen bg-gradient-to-b from-primary-50 to-white dark:from-[#0f1219] dark:to-[#0f1219]">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2 text-xl font-bold text-primary-700 dark:text-primary-400">
          <ShieldCheck className="h-6 w-6" /> Campus Vault
        </div>
        <div className="flex gap-3">
          <Link href="/login" className="btn-secondary">Log In</Link>
          <Link href="/register" className="btn-primary">Get Started</Link>
        </div>
      </nav>

      <section className="mx-auto max-w-4xl px-6 pt-16 pb-24 text-center animate-fade-in">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
          Your class's shared brain for <span className="text-primary-600">academic files</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-gray-600 dark:text-gray-400">
          Upload lecture notes, assignments, past questions, and research papers. Organize by
          course, share securely with classmates, and never lose a file again.
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <Link href="/register" className="btn-primary px-6 py-3 text-base">Create free account</Link>
          <Link href="/login" className="btn-secondary px-6 py-3 text-base">I already have an account</Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl grid-cols-1 gap-6 px-6 pb-24 sm:grid-cols-3">
        {[
          { icon: UploadCloud, title: 'Upload & organize', desc: 'Drag-and-drop uploads, sorted into course folders and categories.' },
          { icon: Share2, title: 'Share securely', desc: 'Send files to classmates or generate expiring shareable links.' },
          { icon: FolderKanban, title: 'Stay in control', desc: 'Track downloads, versions, and activity — all in one dashboard.' },
        ].map((f) => (
          <div key={f.title} className="card p-6 shadow-sm">
            <f.icon className="h-8 w-8 text-primary-600" />
            <h3 className="mt-4 font-semibold">{f.title}</h3>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{f.desc}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
