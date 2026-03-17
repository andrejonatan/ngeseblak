'use client';

import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const isReady = password.length >= 6;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isReady) return;
    setLoading(true);
    setError('');
    try {
      const form = new FormData();
      form.append('password', password);
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        body: form,
        redirect: 'manual',
      });
      if (res.status === 0 || res.type === 'opaqueredirect') {
        router.push('/admin/dashboard');
        router.refresh();
        return;
      }
      const url = res.headers.get('location') || '';
      if (url.includes('dashboard')) {
        router.push('/admin/dashboard');
        router.refresh();
      } else if (url.includes('kitchen')) {
        router.push('/admin/kitchen');
        router.refresh();
      } else {
        setError('Incorrect password. Please try again.');
        setLoading(false);
      }
    } catch {
      setError('Something went wrong. Please try again.');
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0A0A0A] px-4">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/4 top-1/4 h-64 w-64 rounded-full bg-luxury-gold/5 blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 h-48 w-48 rounded-full bg-luxury-gold/5 blur-3xl" />
        <svg className="absolute inset-0 h-full w-full opacity-5">
          <defs>
            <pattern id="admingrid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#D4AF37" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#admingrid)" />
        </svg>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-sm"
      >
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-luxury-gold/30 bg-luxury-gold/10">
            <ShieldCheck className="h-8 w-8 text-luxury-gold" />
          </div>
          <h1 className="text-2xl font-semibold text-luxury-light">Blossom Cafe</h1>
          <p className="mt-1 text-sm text-luxury-light/50">Admin Portal</p>
        </div>

        <Card className="border border-luxury-gray-light/50 bg-[#141414] p-6 shadow-2xl">
          <div className="mb-5 flex items-center gap-2">
            <Lock className="h-4 w-4 text-luxury-gold" />
            <span className="text-sm font-medium text-luxury-light/80">Secure Admin Access</span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wider text-luxury-light/60">Password</Label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="min-h-touch border-luxury-gray-light bg-luxury-dark/60 text-luxury-light placeholder:text-luxury-light/30 focus:border-luxury-gold"
                placeholder="Minimum 6 characters"
                autoComplete="current-password"
              />
              {password.length > 0 && password.length < 6 && (
                <p className="text-xs text-amber-400">
                  {6 - password.length} more character{6 - password.length !== 1 ? 's' : ''} needed
                </p>
              )}
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, x: -5 }}
                animate={{ opacity: 1, x: 0 }}
                className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-400"
              >
                ✗ {error}
              </motion.div>
            )}

            <Button
              type="submit"
              disabled={!isReady || loading}
              className="min-h-touch w-full bg-luxury-gold font-semibold text-black hover:bg-luxury-gold-light disabled:cursor-not-allowed disled:opacity-40"
            >
              {loading ? 'Signing in...' : 'Sign In to Admin'}
            </Button>
          </form>

          <div className="mt-4 flex items-center gap-2 rounded-xl border border-luxury-gray-light/30 bg-luxury-dark/30 px-3 py-2">
            <div className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span className="text-xs text-luxury-light/40">Not linked from the public website</span>
          </div>
        </Card>

        <p className="mt-6 text-center text-xs text-luxury-light/20">
          © 2026 Blossom Cafe · Admin Access Only
        </p>
      </motion.div>
    </div>
  );
}
