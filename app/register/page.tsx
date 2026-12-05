'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User,
} from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (fullName.trim().length < 2) {
      setError('Nama lengkap minimal 2 karakter.');
      return;
    }
    if (password.length < 6) {
      setError('Password minimal 6 karakter.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Konfirmasi password tidak cocok.');
      return;
    }

    setBusy(true);
    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
          },
        },
      });

      if (signUpError) throw signUpError;

      if (data.session) {
        router.push('/menu');
        router.refresh();
        return;
      }

      setSuccessMsg(
        'Pendaftaran berhasil! Silakan cek email Anda untuk verifikasi sebelum masuk.'
      );
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Gagal mendaftarkan akun.';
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
            className="mx-auto mb-3 h-16 w-16 rounded-full bg-white p-0.5 object-contain shadow-lg shadow-seblak-orange/25"
          />
          <h1 className="font-playfair text-3xl font-bold text-seblak-light">
            Daftar Akun <span className="text-seblak-amber">Nge-Seblak</span>
          </h1>
          <p className="mt-1.5 text-sm text-seblak-light/70">
            Buat akun pelanggan untuk pesan seblak &amp; pantau antrean
          </p>
        </div>

        <Card className="border border-seblak-border bg-seblak-card/80 p-6 backdrop-blur">
          {successMsg ? (
            <div className="space-y-4 py-4 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
              <div className="text-base font-semibold text-seblak-light">
                Registrasi Berhasil
              </div>
              <p className="text-sm text-seblak-light/75">{successMsg}</p>
              <Link href="/login" className="block">
                <Button className="min-h-touch w-full bg-gradient-to-r from-seblak-red to-seblak-orange font-semibold text-white hover:opacity-90">
                  Ke Halaman Masuk
                </Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="full_name">Nama Lengkap</Label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-seblak-light/45" />
                  <Input
                    id="full_name"
                    type="text"
                    required
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Contoh: Siti Aminah"
                    className="min-h-touch border-seblak-border bg-seblak-dark/60 pl-10 text-seblak-light placeholder:text-seblak-light/35 focus-visible:ring-seblak-orange"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-seblak-light/45" />
                  <Input
                    id="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="min-h-touch border-seblak-border bg-seblak-dark/60 pl-10 text-seblak-light placeholder:text-seblak-light/35 focus-visible:ring-seblak-orange"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-seblak-light/45" />
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="min-h-touch border-seblak-border bg-seblak-dark/60 pl-10 pr-10 text-seblak-light placeholder:text-seblak-light/35 focus-visible:ring-seblak-orange"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-seblak-light/50 hover:text-seblak-light"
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

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Konfirmasi Password</Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-seblak-light/45" />
                  <Input
                    id="confirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ulangi password"
                    className="min-h-touch border-seblak-border bg-seblak-dark/60 pl-10 text-seblak-light placeholder:text-seblak-light/35 focus-visible:ring-seblak-orange"
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-sm text-red-400">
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
                    Mendaftar...
                  </>
                ) : (
                  'Daftar Akun'
                )}
              </Button>
            </form>
          )}

          <div className="mt-5 border-t border-seblak-border pt-4 text-center text-sm text-seblak-light/70">
            Sudah punya akun?{' '}
            <Link
              href="/login"
              className="font-semibold text-seblak-amber hover:underline"
            >
              Masuk di sini
            </Link>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
