'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  Camera,
  Loader2,
  Mail,
  Receipt,
  Save,
  ShieldCheck,
  ShoppingBag,
  User,
  Wallet,
} from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { formatRupiah } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

type OrderHistoryRow = {
  id: string;
  queue_number: string | null;
  total_price: number;
  status: string;
  created_at: string;
};

const STATUS_LABEL: Record<string, { label: string; className: string }> = {
  menunggu_verifikasi: {
    label: 'Menunggu Verifikasi',
    className: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
  },
  diterima: {
    label: 'Diterima',
    className: 'border-sky-500/40 bg-sky-500/15 text-sky-300',
  },
  diproses: {
    label: 'Diproses',
    className: 'border-orange-500/40 bg-orange-500/15 text-orange-300',
  },
  siap: {
    label: 'Siap Diambil',
    className: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
  },
  selesai: {
    label: 'Selesai',
    className: 'border-emerald-600/40 bg-emerald-600/15 text-emerald-200',
  },
};

function getErrMsg(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) return err.message;
  if (err && typeof err === 'object' && 'message' in err) {
    const m = (err as { message?: unknown }).message;
    if (typeof m === 'string' && m.trim()) return m;
  }
  return fallback;
}

export default function ProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('customer');
  const [fullName, setFullName] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const [orders, setOrders] = useState<OrderHistoryRow[]>([]);

  const loadProfileData = useCallback(async () => {
    setLoading(true);
    try {
      const {
        data: { user },
        error: userErr,
      } = await supabase.auth.getUser();

      if (userErr || !user) {
        router.push('/login?redirect=/profil');
        return;
      }

      setUserId(user.id);
      setEmail(user.email ?? '');

      const [profileRes, ordersRes] = await Promise.all([
        supabase
          .from('profiles')
          .select('full_name, role, bio, avatar_url')
          .eq('id', user.id)
          .single(),
        supabase
          .from('orders')
          .select('id, queue_number, total_price, status, created_at')
          .eq('user_id', user.id)
          .not('status', 'in', '("ditolak","rejected")')
          .order('created_at', { ascending: false }),
      ]);

      if (profileRes.error && profileRes.error.code !== 'PGRST116') {
        throw profileRes.error;
      }
      if (ordersRes.error) {
        throw ordersRes.error;
      }

      const p = profileRes.data;
      setFullName(
        p?.full_name ||
          (user.user_metadata?.full_name as string | undefined) ||
          ''
      );
      setRole(p?.role || 'customer');
      setBio(p?.bio || '');
      setAvatarUrl(p?.avatar_url || null);
      setOrders((ordersRes.data as OrderHistoryRow[]) ?? []);
    } catch (err: unknown) {
      toast.error(getErrMsg(err, 'Gagal memuat data profil.'));
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadProfileData();
  }, [loadProfileData]);

  useEffect(() => {
    return () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    };
  }, [avatarPreview]);

  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('File foto profil harus berupa gambar.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      toast.error('Ukuran foto maksimal 3 MB.');
      return;
    }
    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!userId) return;
    if (fullName.trim().length < 2) {
      toast.error('Nama lengkap minimal 2 karakter.');
      return;
    }

    setSaving(true);
    try {
      let nextAvatarUrl = avatarUrl;

      if (avatarFile) {
        const ext = avatarFile.name.split('.').pop()?.toLowerCase() || 'jpg';
        const filePath = `${userId}/${Date.now()}.${ext}`;
        const { error: uploadErr } = await supabase.storage
          .from('avatars')
          .upload(filePath, avatarFile, {
            cacheControl: '3600',
            upsert: true,
          });

        if (uploadErr) {
          throw new Error(`Gagal upload foto profil: ${uploadErr.message}`);
        }

        const { data: pubData } = supabase.storage
          .from('avatars')
          .getPublicUrl(filePath);
        nextAvatarUrl = pubData.publicUrl;
      }

      const { error: updateErr } = await supabase
        .from('profiles')
        .update({
          full_name: fullName.trim(),
          bio: bio.trim() || null,
          avatar_url: nextAvatarUrl,
        })
        .eq('id', userId);

      if (updateErr) throw updateErr;

      setAvatarUrl(nextAvatarUrl);
      setAvatarFile(null);
      if (avatarPreview) {
        URL.revokeObjectURL(avatarPreview);
        setAvatarPreview(null);
      }

      window.dispatchEvent(new Event('profile-updated'));
      toast.success('Profil berhasil diperbarui!');
    } catch (err: unknown) {
      toast.error(getErrMsg(err, 'Gagal menyimpan perubahan profil.'));
    } finally {
      setSaving(false);
    }
  }

  const totalSpent = useMemo(
    () => orders.reduce((sum, o) => sum + Number(o.total_price || 0), 0),
    [orders]
  );

  if (loading) {
    return (
      <div className="flex min-h-[60dvh] flex-col items-center justify-center gap-3 px-4 text-sm text-seblak-light/70">
        <Loader2 className="h-8 w-8 animate-spin text-seblak-amber" />
        Memuat profil...
      </div>
    );
  }

  const displayedAvatar = avatarPreview || avatarUrl;

  return (
    <div className="px-6 pb-14">
      <div className="mx-auto w-full max-w-5xl space-y-6 pt-6">
        <div>
          <h1 className="font-playfair text-3xl font-bold text-seblak-light sm:text-4xl">
            Profil <span className="text-seblak-amber">Saya</span>
          </h1>
          <p className="mt-1.5 text-sm text-seblak-light/70">
            Kelola informasi akun dan pantau ringkasan pengeluaran pesananmu.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
          {/* Edit Profil Card */}
          <Card className="border border-seblak-border bg-seblak-card/85 p-6">
            <form onSubmit={handleSaveProfile} className="space-y-5">
              {/* Avatar Upload */}
              <div className="flex items-center gap-4">
                <label className="group relative cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                  {displayedAvatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={displayedAvatar}
                      alt={fullName || 'Avatar'}
                      className="h-20 w-20 rounded-full border-2 border-seblak-orange object-cover"
                    />
                  ) : (
                    <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-dashed border-seblak-border bg-seblak-dark text-seblak-amber">
                      <User className="h-8 w-8" />
                    </div>
                  )}
                  <span className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-r from-seblak-red to-seblak-orange text-white shadow transition group-hover:scale-105">
                    <Camera className="h-3.5 w-3.5" />
                  </span>
                </label>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="truncate font-playfair text-lg font-bold text-seblak-light">
                      {fullName || 'Pengguna Nge-Seblak'}
                    </span>
                    <Badge
                      variant="outline"
                      className={
                        role === 'admin'
                          ? 'border-seblak-orange/50 bg-seblak-orange/15 text-seblak-amber'
                          : 'border-seblak-border bg-seblak-dark text-seblak-light/80'
                      }
                    >
                      <ShieldCheck className="mr-1 h-3 w-3" />
                      {role === 'admin' ? 'Admin' : 'Pelanggan'}
                    </Badge>
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 text-xs text-seblak-light/65">
                    <Mail className="h-3.5 w-3.5" />
                    <span className="truncate">{email}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-seblak-light/50">
                    Klik ikon kamera untuk ganti foto profil (maks. 3 MB)
                  </p>
                </div>
              </div>

              <Separator className="bg-seblak-border" />

              <div className="space-y-2">
                <Label htmlFor="full_name">Nama Lengkap</Label>
                <Input
                  id="full_name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nama lengkap kamu"
                  className="min-h-touch border-seblak-border bg-seblak-dark/60 text-seblak-light focus-visible:ring-seblak-orange"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">Deskripsi Profil (Bio)</Label>
                <Textarea
                  id="bio"
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Contoh: Pencinta seblak ceker level 4..."
                  className="border-seblak-border bg-seblak-dark/60 text-sm text-seblak-light placeholder:text-seblak-light/40 focus-visible:ring-seblak-orange"
                />
              </div>

              <Button
                type="submit"
                disabled={saving}
                className="min-h-touch w-full bg-gradient-to-r from-seblak-red to-seblak-orange font-semibold text-white hover:opacity-90"
              >
                {saving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Menyimpan...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Simpan Perubahan
                  </>
                )}
              </Button>
            </form>
          </Card>

          {/* Ringkasan Pengeluaran */}
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Card className="border border-seblak-border bg-seblak-card/85 p-5">
                <div className="flex items-center gap-2 text-xs text-seblak-light/65">
                  <Wallet className="h-4 w-4 text-seblak-amber" />
                  Total Pengeluaran
                </div>
                <div className="mt-2 font-playfair text-2xl font-bold text-seblak-amber">
                  {formatRupiah(totalSpent)}
                </div>
                <p className="mt-1 text-[11px] text-seblak-light/50">
                  Tidak termasuk pesanan ditolak
                </p>
              </Card>

              <Card className="border border-seblak-border bg-seblak-card/85 p-5">
                <div className="flex items-center gap-2 text-xs text-seblak-light/65">
                  <ShoppingBag className="h-4 w-4 text-seblak-amber" />
                  Total Pesanan
                </div>
                <div className="mt-2 font-playfair text-2xl font-bold text-seblak-light">
                  {orders.length}{' '}
                  <span className="text-sm font-normal text-seblak-light/65">
                    kali
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-seblak-light/50">
                  Pesanan berhasil tercatat
                </p>
              </Card>
            </div>

            <Card className="border border-seblak-border bg-seblak-card/85 p-5">
              <div className="flex items-center gap-2">
                <Receipt className="h-4 w-4 text-seblak-amber" />
                <h2 className="font-playfair text-lg font-semibold text-seblak-light">
                  Riwayat Pengeluaran
                </h2>
              </div>
              <Separator className="my-3 bg-seblak-border" />

              {orders.length === 0 ? (
                <p className="py-6 text-center text-sm text-seblak-light/60">
                  Belum ada riwayat pengeluaran.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-seblak-border text-seblak-light/60">
                        <th className="pb-2.5 pr-3 font-medium">Tanggal</th>
                        <th className="pb-2.5 pr-3 font-medium">Antrean</th>
                        <th className="pb-2.5 pr-3 font-medium">Status</th>
                        <th className="pb-2.5 text-right font-medium">
                          Nominal
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-seblak-border/60">
                      {orders.map((o) => {
                        const s = STATUS_LABEL[o.status] ?? {
                          label: o.status,
                          className:
                            'border-seblak-border bg-seblak-dark text-seblak-light',
                        };
                        return (
                          <tr key={o.id}>
                            <td className="py-2.5 pr-3 text-seblak-light/80">
                              {new Date(o.created_at).toLocaleDateString(
                                'id-ID',
                                {
                                  day: '2-digit',
                                  month: 'short',
                                  year: 'numeric',
                                }
                              )}
                            </td>
                            <td className="py-2.5 pr-3 font-semibold text-seblak-amber">
                              {o.queue_number || '—'}
                            </td>
                            <td className="py-2.5 pr-3">
                              <Badge
                                variant="outline"
                                className={`text-[10px] ${s.className}`}
                              >
                                {s.label}
                              </Badge>
                            </td>
                            <td className="py-2.5 text-right font-semibold text-seblak-light">
                              {formatRupiah(o.total_price)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
