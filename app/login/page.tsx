'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import {
  isOwnerOnlyPath,
  isOwnerRole,
  isStaffRole,
} from '@/lib/auth/roles';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);

    try {
      const { data, error: signInError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (signInError) throw signInError;
      if (!data.user) throw new Error('Gagal mendapatkan data pengguna.');

      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .single();

      if (!isStaffRole(profile?.role)) {
        await supabase.auth.signOut();
        setError(
          'Akses ditolak. Akun ini bukan akun Pemilik atau Karyawan Warung.'
        );
        return;
      }

      const redirectParam =
        typeof window !== 'undefined'
          ? new URLSearchParams(window.location.search).get('redirect')
          : null;
      const isValidAdminRedirect =
        redirectParam &&
        redirectParam.startsWith('/admin') &&
        !redirectParam.startsWith('//');

      const destination =
        isValidAdminRedirect &&
        (isOwnerRole(profile?.role) || !isOwnerOnlyPath(redirectParam))
          ? redirectParam
          : '/admin';

      router.push(destination);
      router.refresh();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Email atau password salah.';
      setError(message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100dvh-5rem)] items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        <div className="mb-6 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.png"
            alt="Logo Nge-Seblak"
            className="mx-auto mb-3 h-16 w-16 rounded-full border border-stone-200 bg-white p-0.5 object-contain shadow-lg shadow-seblak-orange/20 dark:border-white/10"
          />
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-medium text-seblak-orange dark:border-seblak-orange/40 dark:bg-seblak-orange/15 dark:text-seblak-warm">
            <ShieldCheck className="h-3.5 w-3.5" />
            Portal Internal Warung
          </div>
          <h1 className="font-playfair text-3xl font-bold text-stone-900 dark:text-white">
            Login{' '}
            <span className="text-seblak-orange dark:text-seblak-amber">
              Pemilik &amp; Karyawan
            </span>
          </h1>
          <p className="mt-1.5 text-sm text-stone-600 dark:text-zinc-300">
            Warung Seblak Ibu Mimin Aminah
          </p>
        </div>

        <Card className="border border-stone-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-zinc-900 dark:backdrop-blur">
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-stone-700 dark:text-zinc-200">
                Email Staf
              </Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400 dark:text-zinc-500" />
                <Input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="staf@ngeseblak.com"
                  className="min-h-touch border-stone-200 bg-stone-50 pl-10 text-stone-900 placeholder:text-stone-400 focus-visible:ring-seblak-orange dark:border-white/10 dark:bg-zinc-950 dark:text-white dark:placeholder:text-zinc-500"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-stone-700 dark:text-zinc-200">
                Password
              </Label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400 dark:text-zinc-500" />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  className="min-h-touch border-stone-200 bg-stone-50 pl-10 pr-10 text-stone-900 placeholder:text-stone-400 focus-visible:ring-seblak-orange dark:border-white/10 dark:bg-zinc-950 dark:text-white dark:placeholder:text-zinc-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 dark:text-zinc-400 dark:hover:text-white"
                  aria-label="Tampilkan atau sembunyikan password"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400">
                {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={busy}
              className="min-h-touch w-full bg-gradient-to-r from-seblak-red to-seblak-orange font-semibold text-white hover:opacity-90"
            >
              {busy ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Memverifikasi...
                </>
              ) : (
                'Masuk ke Dashboard'
              )}
            </Button>
          </form>

          <div className="mt-5 border-t border-stone-200 pt-4 text-center dark:border-white/10">
            <p className="text-xs text-stone-500 dark:text-zinc-400">
              Pelanggan dapat langsung memesan tanpa login.
            </p>
            <Link
              href="/menu"
              className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-seblak-orange hover:underline dark:text-seblak-amber"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Kembali ke Menu Pelanggan
            </Link>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
