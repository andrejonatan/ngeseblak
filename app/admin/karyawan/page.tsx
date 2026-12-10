'use client';

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  User,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

type KaryawanRow = {
  id: string;
  full_name: string | null;
  email: string | null;
  created_at: string | null;
};

export default function AdminKaryawanPage() {
  const [karyawanList, setKaryawanList] = useState<KaryawanRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Modal Tambah Karyawan
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);

  // Modal Konfirmasi Hapus
  const [deleteTarget, setDeleteTarget] = useState<KaryawanRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadKaryawan = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/admin/karyawan', {
        method: 'GET',
        cache: 'no-store',
      });
      const json = (await res.json()) as {
        data?: KaryawanRow[];
        error?: string;
      };

      if (!res.ok) {
        throw new Error(json.error || 'Gagal memuat daftar akun karyawan.');
      }

      setKaryawanList(json.data ?? []);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Gagal memuat daftar akun karyawan.';
      setErrorMsg(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadKaryawan();
  }, [loadKaryawan]);

  function openAddModal() {
    setFullName('');
    setEmail('');
    setPassword('');
    setShowPassword(false);
    setAddModalOpen(true);
  }

  async function handleCreateKaryawan(e: React.FormEvent) {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      toast.error('Nama lengkap minimal 2 karakter.');
      return;
    }
    if (password.length < 6) {
      toast.error('Password minimal 6 karakter.');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/admin/karyawan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName.trim(),
          email: email.trim(),
          password,
        }),
      });
      const json = (await res.json()) as {
        data?: KaryawanRow;
        error?: string;
      };

      if (!res.ok) {
        throw new Error(json.error || 'Gagal menambahkan akun karyawan.');
      }

      toast.success(`Akun karyawan "${fullName.trim()}" berhasil dibuat!`);
      setAddModalOpen(false);
      await loadKaryawan();
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : 'Gagal membuat akun karyawan.'
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch('/api/admin/karyawan', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: deleteTarget.id }),
      });
      const json = (await res.json()) as {
        success?: boolean;
        error?: string;
      };

      if (!res.ok) {
        throw new Error(json.error || 'Gagal menghapus akun karyawan.');
      }

      toast.success(
        `Akun karyawan "${deleteTarget.full_name || deleteTarget.email || 'Karyawan'}" berhasil dihapus.`
      );
      setDeleteTarget(null);
      await loadKaryawan();
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : 'Gagal menghapus akun karyawan.'
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-medium text-seblak-orange dark:border-seblak-orange/40 dark:bg-seblak-orange/15 dark:text-seblak-warm">
            <ShieldCheck className="h-3.5 w-3.5" />
            Khusus Pemilik Warung
          </div>
          <h1 className="mt-2 font-playfair text-2xl font-bold text-stone-900 dark:text-white sm:text-3xl">
            Kelola{' '}
            <span className="text-seblak-orange dark:text-seblak-amber">
              Akun Karyawan
            </span>
          </h1>
          <p className="mt-1 text-sm text-stone-600 dark:text-zinc-300">
            Tambahkan atau hapus akun karyawan untuk membantu mengelola antrean
            dapur dan verifikasi pembayaran QRIS.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={loadKaryawan}
            disabled={loading}
            className="min-h-touch border-stone-200 bg-white text-stone-700 shadow-sm hover:border-seblak-orange hover:text-seblak-orange dark:border-white/10 dark:bg-zinc-900 dark:text-white"
          >
            <RefreshCw
              className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`}
            />
            Refresh
          </Button>
          <Button
            type="button"
            onClick={openAddModal}
            className="min-h-touch bg-gradient-to-r from-seblak-red to-seblak-orange font-semibold text-white hover:opacity-90"
          >
            <Plus className="mr-2 h-4 w-4" />
            Tambah Karyawan Baru
          </Button>
        </div>
      </div>

      {/* Summary Card */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="border border-stone-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-zinc-900">
          <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-zinc-400">
            <Users className="h-4 w-4 text-seblak-orange dark:text-seblak-amber" />
            Total Akun Karyawan Aktif
          </div>
          <div className="mt-2 font-playfair text-2xl font-bold text-stone-900 dark:text-white">
            {karyawanList.length} Karyawan
          </div>
        </Card>

        <Card className="border border-stone-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-zinc-900">
          <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-zinc-400">
            <ShieldCheck className="h-4 w-4 text-sky-600 dark:text-sky-400" />
            Hak Akses Karyawan
          </div>
          <p className="mt-2 text-xs leading-relaxed text-stone-600 dark:text-zinc-300">
            Karyawan hanya dapat mengakses <strong>Antrean Dapur</strong>{' '}
            (verifikasi QRIS, ubah status masak, hubungi WA) serta halaman{' '}
            <strong>Menu &amp; Checkout</strong> untuk pesanan walk-in.
          </p>
        </Card>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center gap-3 py-14 text-sm text-stone-600 dark:text-zinc-300">
          <Loader2 className="h-8 w-8 animate-spin text-seblak-orange dark:text-seblak-amber" />
          Memuat daftar akun karyawan...
        </div>
      ) : errorMsg ? (
        <Card className="border border-red-200 bg-red-50 p-6 text-center dark:border-red-500/40 dark:bg-red-500/10">
          <AlertCircle className="mx-auto h-10 w-10 text-red-500 dark:text-red-400" />
          <p className="mt-2 text-sm text-red-700 dark:text-red-200">
            {errorMsg}
          </p>
          <Button
            type="button"
            onClick={loadKaryawan}
            className="mt-4 bg-gradient-to-r from-seblak-red to-seblak-orange text-white"
          >
            Coba Lagi
          </Button>
        </Card>
      ) : karyawanList.length === 0 ? (
        <Card className="border border-stone-200 bg-white p-10 text-center shadow-sm dark:border-white/10 dark:bg-zinc-900">
          <Users className="mx-auto h-10 w-10 text-stone-300 dark:text-zinc-600" />
          <h2 className="mt-3 font-playfair text-lg font-semibold text-stone-900 dark:text-white">
            Belum Ada Akun Karyawan
          </h2>
          <p className="mt-1 text-sm text-stone-500 dark:text-zinc-400">
            Klik tombol &ldquo;Tambah Karyawan Baru&rdquo; untuk membuat akun
            staf dapur.
          </p>
        </Card>
      ) : (
        <Card className="overflow-hidden border border-stone-200 bg-white shadow-sm dark:border-white/10 dark:bg-zinc-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50 text-xs uppercase tracking-wider text-stone-500 dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-400">
                  <th className="px-4 py-3.5 font-semibold">Nama Lengkap</th>
                  <th className="px-4 py-3.5 font-semibold">Email</th>
                  <th className="px-4 py-3.5 font-semibold">Role</th>
                  <th className="px-4 py-3.5 font-semibold">Tanggal Dibuat</th>
                  <th className="px-4 py-3.5 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 dark:divide-white/10">
                {karyawanList.map((k) => (
                  <tr
                    key={k.id}
                    className="transition hover:bg-stone-50 dark:hover:bg-white/5"
                  >
                    <td className="px-4 py-3.5 font-semibold text-stone-900 dark:text-white">
                      {k.full_name || 'Tanpa Nama'}
                    </td>
                    <td className="px-4 py-3.5 text-stone-600 dark:text-zinc-300">
                      {k.email || '—'}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge
                        variant="outline"
                        className="border-sky-300 bg-sky-50 text-sky-700 dark:border-sky-500/40 dark:bg-sky-500/15 dark:text-sky-300"
                      >
                        Karyawan
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-stone-600 dark:text-zinc-300 sm:text-sm">
                      {k.created_at
                        ? new Date(k.created_at).toLocaleDateString('id-ID', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })
                        : '—'}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setDeleteTarget(k)}
                        className="h-8 border-red-200 bg-red-50 text-xs text-red-600 hover:bg-red-100 hover:text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20 dark:hover:text-red-300"
                      >
                        <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                        Hapus Akun
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Modal Tambah Karyawan Baru */}
      <Dialog open={addModalOpen} onOpenChange={setAddModalOpen}>
        <DialogContent className="border-stone-200 bg-white text-stone-900 dark:border-white/10 dark:bg-zinc-900 dark:text-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-playfair text-xl text-stone-900 dark:text-white">
              Tambah Karyawan Baru
            </DialogTitle>
            <DialogDescription className="text-stone-600 dark:text-zinc-300">
              Akun karyawan akan langsung aktif dan dapat digunakan untuk login
              ke Antrean Dapur.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateKaryawan} className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="emp-name">Nama Lengkap</Label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400 dark:text-zinc-500" />
                <Input
                  id="emp-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Contoh: Rina Kartika"
                  className="min-h-touch border-stone-200 bg-stone-50 pl-10 text-stone-900 focus-visible:ring-seblak-orange dark:border-white/10 dark:bg-zinc-950 dark:text-white"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="emp-email">Email</Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400 dark:text-zinc-500" />
                <Input
                  id="emp-email"
                  type="email"
                  required
                  autoComplete="off"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="karyawan@ngeseblak.com"
                  className="min-h-touch border-stone-200 bg-stone-50 pl-10 text-stone-900 focus-visible:ring-seblak-orange dark:border-white/10 dark:bg-zinc-950 dark:text-white"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="emp-password">Password</Label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400 dark:text-zinc-500" />
                <Input
                  id="emp-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="min-h-touch border-stone-200 bg-stone-50 pl-10 pr-10 text-stone-900 focus-visible:ring-seblak-orange dark:border-white/10 dark:bg-zinc-950 dark:text-white"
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
              <p className="text-[11px] text-stone-500 dark:text-zinc-400">
                Minimal 6 karakter. Berikan email &amp; password ini kepada
                karyawan terkait.
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddModalOpen(false)}
                className="border-stone-200 bg-stone-50 text-stone-700 dark:border-white/10 dark:bg-zinc-950 dark:text-white"
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="bg-gradient-to-r from-seblak-red to-seblak-orange font-semibold text-white hover:opacity-90"
              >
                {saving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Membuat Akun...
                  </>
                ) : (
                  'Simpan Karyawan'
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog Konfirmasi Hapus Akun */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent className="border-stone-200 bg-white text-stone-900 dark:border-white/10 dark:bg-zinc-900 dark:text-white sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-playfair text-lg text-red-600 dark:text-red-400">
              Hapus Akun Karyawan?
            </DialogTitle>
            <DialogDescription className="text-stone-600 dark:text-zinc-300">
              Akun{' '}
              <strong>
                {deleteTarget?.full_name || deleteTarget?.email || 'Karyawan'}
              </strong>{' '}
              {deleteTarget?.email ? `(${deleteTarget.email}) ` : ''}
              akan dihapus permanen dari sistem dan tidak dapat login lagi.
            </DialogDescription>
          </DialogHeader>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              className="border-stone-200 bg-stone-50 text-stone-700 dark:border-white/10 dark:bg-zinc-950 dark:text-white"
            >
              Batal
            </Button>
            <Button
              type="button"
              disabled={deleting}
              onClick={handleConfirmDelete}
              className="bg-red-600 font-semibold text-white hover:bg-red-500"
            >
              {deleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Menghapus...
                </>
              ) : (
                'Ya, Hapus Akun'
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
