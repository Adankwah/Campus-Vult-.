'use client';

import { useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { ShieldCheck, Loader2, ArrowLeft } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSent(true);
    } catch (err: any) {
      toast.error(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 dark:bg-[#0f1219]">
      <div className="w-full max-w-md animate-slide-up card p-8 shadow-lg">
        <div className="mb-6 flex items-center gap-2 text-xl font-bold text-primary-700 dark:text-primary-400">
          <ShieldCheck className="h-6 w-6" /> Campus Vault
        </div>

        {sent ? (
          <div className="animate-fade-in">
            <h1 className="text-2xl font-bold">Check your inbox</h1>
            <p className="mt-2 text-sm text-gray-500">
              If an account exists for <strong>{email}</strong>, a password reset link has been sent.
            </p>
            <Link href="/login" className="btn-secondary mt-6 w-full">
              <ArrowLeft className="h-4 w-4" /> Back to login
            </Link>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-bold">Forgot password</h1>
            <p className="mt-1 text-sm text-gray-500">Enter your email and we'll send you a reset link.</p>
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <input type="email" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@school.edu" />
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading && <Loader2 className="h-4 w-4 animate-spin" />} Send reset link
              </button>
            </form>
            <Link href="/login" className="mt-6 flex items-center justify-center gap-1 text-sm text-primary-600 hover:underline">
              <ArrowLeft className="h-3 w-3" /> Back to login
            </Link>
          </>
        )}
      </div>
    </main>
  );
}
