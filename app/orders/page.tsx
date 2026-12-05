'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Flame,
  Loader2,
  RefreshCw,
  ShoppingBag,
  Soup,
  Users,
  XCircle,
} from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { formatRupiah } from '@/lib/format';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

type OrderItemTopping = {
  id?: string;
  name: string;
  price?: number;
};

type OrderItemRow = {
  id: string;
  quantity: number;
  spicy_level: number;
  selected_toppings: OrderItemTopping[] | null;
  notes: string | null;
  subtotal: number;
  menus:
    | { name: string }
    | { name: string }[]
    | null;
};

type OrderRow = {
  id: string;
  queue_number: string | null;
  total_price: number;
  status: string;
  created_at: string;
  order_items: OrderItemRow[] | null;
};

type ActiveQueueRow = {
  id: string;
  created_at: string;
  status: string;
};

const PROGRESS_STEPS = [
  { key: 'menunggu_verifikasi', label: 'Verifikasi' },
  { key: 'diterima', label: 'Diterima' },
  { key: 'diproses', label: 'Dimasak' },
  { key: 'siap', label: 'Siap' },
  { key: 'selesai', label: 'Selesai' },
];

function normalizeStatus(status: string): string {
  const s = (status || '').toLowerCase();
  if (s === 'pending_verification') return 'menunggu_verifikasi';
  if (s === 'accepted') return 'diterima';
  if (s === 'processing') return 'diproses';
  if (s === 'ready') return 'siap';
  if (s === 'completed') return 'selesai';
  if (s === 'rejected') return 'ditolak';
  return s || 'menunggu_verifikasi';
}

const STATUS_META: Record<string, { label: string; className: string }> = {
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
  ditolak: {
    label: 'Ditolak',
    className: 'border-red-500/40 bg-red-500/15 text-red-300',
  },
};

function getMenuName(menus: OrderItemRow['menus']): string {
  if (!menus) return 'Paket Seblak';
  if (Array.isArray(menus)) return menus[0]?.name || 'Paket Seblak';
  return menus.name || 'Paket Seblak';
}

function getTodayWIBDate(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [activeQueue, setActiveQueue] = useState<ActiveQueueRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  const fetchOrders = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setErrorMsg(null);
    try {
      const {
        data: { user },
        error: userErr,
      } = await supabase.auth.getUser();

      if (userErr) throw userErr;
      if (!user) {
        setUserId(null);
        setOrders([]);
        setActiveQueue([]);
        return;
      }

      setUserId(user.id);
      const todayWib = getTodayWIBDate();

      const [myOrdersRes, queueRes] = await Promise.all([
        supabase
          .from('orders')
          .select(
            `
            id,
            queue_number,
            total_price,
            status,
            created_at,
            order_items (
              id,
              quantity,
              spicy_level,
              selected_toppings,
              notes,
              subtotal,
              menus (
                name
              )
            )
          `
          )
          .eq('user_id', user.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('orders')
          .select('id, created_at, status')
          .eq('order_date', todayWib)
          .in('status', ['diterima', 'diproses', 'accepted', 'processing']),
      ]);

      if (myOrdersRes.error) throw myOrdersRes.error;
      setOrders((myOrdersRes.data as unknown as OrderRow[]) ?? []);
      setActiveQueue((queueRes.data as ActiveQueueRow[]) ?? []);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Gagal memuat riwayat pesanan dari Supabase.';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Realtime listener untuk perubahan UPDATE / INSERT pada tabel orders
  useEffect(() => {
    if (!userId) return;

    const channel = supabase
      .channel(`realtime-orders-${userId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
        },
        (payload) => {
          const updated = payload.new as
            | { user_id?: string; queue_number?: string; status?: string }
            | undefined;

          if (
            payload.eventType === 'UPDATE' &&
            updated?.user_id === userId &&
            updated.status
          ) {
            const norm = normalizeStatus(updated.status);
            const label = STATUS_META[norm]?.label || updated.status;
            toast.info(
              `Status antrean ${updated.queue_number || ''} diperbarui: ${label}`
            );
          }

          fetchOrders(true);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, fetchOrders]);

  return (
    <div className="px-4 pb-16">
      <div className="mx-auto w-full max-w-4xl pt-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              Antrean Real-Time Aktif
            </div>
            <h1 className="mt-2 font-playfair text-3xl font-bold text-seblak-light sm:text-4xl">
              Pesanan &amp; <span className="text-seblak-amber">Antrean Saya</span>
            </h1>
            <p className="mt-1.5 text-sm text-seblak-light/70">
              Status pesanan otomatis terbarui begitu kasir &amp; dapur memproses
              pesananmu.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => fetchOrders()}
            disabled={loading}
            className="min-h-touch border-seblak-border bg-seblak-card/70 hover:border-seblak-orange"
          >
            <RefreshCw
              className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`}
            />
            Refresh
          </Button>
        </div>

        {/* Loading */}
        {loading && (
          <div className="mt-12 flex flex-col items-center justify-center gap-3 text-sm text-seblak-light/70">
            <Loader2 className="h-8 w-8 animate-spin text-seblak-amber" />
            Memuat data antrean...
          </div>
        )}

        {/* Error */}
        {!loading && errorMsg && (
          <Card className="mt-8 border border-red-500/40 bg-red-500/10 p-6 text-center">
            <AlertCircle className="mx-auto h-10 w-10 text-red-400" />
            <h2 className="mt-3 text-base font-semibold text-red-300">
              Gagal Memuat Pesanan
            </h2>
            <p className="mt-1 text-sm text-red-200/80">{errorMsg}</p>
            <Button
              type="button"
              onClick={() => fetchOrders()}
              className="mt-4 min-h-touch bg-gradient-to-r from-seblak-red to-seblak-orange text-white"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Coba Lagi
            </Button>
          </Card>
        )}

        {/* Not Logged In */}
        {!loading && !errorMsg && !userId && (
          <Card className="mt-8 border border-seblak-border bg-seblak-card/70 p-8 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-seblak-amber/70" />
            <h2 className="mt-3 font-playfair text-xl font-semibold text-seblak-light">
              Silakan Login Terlebih Dahulu
            </h2>
            <p className="mt-1 text-sm text-seblak-light/65">
              Masuk ke akunmu untuk memantau nomor antrean dan riwayat pesanan.
            </p>
            <Link href="/login?redirect=/orders" className="mt-5 inline-block">
              <Button className="min-h-touch bg-gradient-to-r from-seblak-red to-seblak-orange px-6 font-semibold text-white">
                Login Sekarang
              </Button>
            </Link>
          </Card>
        )}

        {/* Empty */}
        {!loading && !errorMsg && userId && orders.length === 0 && (
          <Card className="mt-8 border border-seblak-border bg-seblak-card/70 p-8 text-center">
            <Soup className="mx-auto h-10 w-10 text-seblak-amber/70" />
            <h2 className="mt-3 font-playfair text-xl font-semibold text-seblak-light">
              Belum Ada Pesanan
            </h2>
            <p className="mt-1 text-sm text-seblak-light/65">
              Pesan paket seblak favoritmu untuk mendapatkan nomor antrean hari
              ini.
            </p>
            <Link href="/menu" className="mt-5 inline-block">
              <Button className="min-h-touch bg-gradient-to-r from-seblak-red to-seblak-orange px-6 font-semibold text-white">
                Pesan Seblak Sekarang
              </Button>
            </Link>
          </Card>
        )}

        {/* Orders List */}
        {!loading && !errorMsg && orders.length > 0 && (
          <div className="mt-6 space-y-6">
            {orders.map((order) => {
              const normStatus = normalizeStatus(order.status);
              const badge = STATUS_META[normStatus] ?? {
                label: order.status,
                className:
                  'border-seblak-border bg-seblak-card text-seblak-light',
              };
              const isUnfinished = [
                'menunggu_verifikasi',
                'diterima',
                'diproses',
              ].includes(normStatus);
              const isRejected = normStatus === 'ditolak';
              const stepIndex = PROGRESS_STEPS.findIndex(
                (s) => s.key === normStatus
              );

              // Hitung pesanan hari ini yang dibuat lebih awal & berstatus diterima / diproses
              const aheadCount = isUnfinished
                ? activeQueue.filter(
                    (q) => q.id !== order.id && q.created_at < order.created_at
                  ).length
                : 0;

              const items = order.order_items ?? [];

              return (
                <Card
                  key={order.id}
                  className={cn(
                    'overflow-hidden border bg-seblak-card/85 p-5 transition',
                    isUnfinished
                      ? 'border-seblak-orange/60 shadow-lg shadow-seblak-orange/10'
                      : 'border-seblak-border'
                  )}
                >
                  {/* Top: Big Queue Number & Status */}
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-4">
                      <div className="flex h-20 min-w-[88px] flex-col items-center justify-center rounded-2xl border border-seblak-orange/40 bg-gradient-to-br from-seblak-red/25 to-seblak-orange/20 px-3">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-seblak-light/70">
                          Antrean
                        </span>
                        <span className="font-playfair text-2xl font-extrabold text-seblak-amber">
                          {order.queue_number || '—'}
                        </span>
                      </div>

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="outline" className={badge.className}>
                            {badge.label}
                          </Badge>
                        </div>
                        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-seblak-light/60">
                          <Clock className="h-3.5 w-3.5" />
                          {new Date(order.created_at).toLocaleString('id-ID', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </div>
                      </div>
                    </div>

                    {isUnfinished && (
                      <div className="flex items-center gap-2 rounded-xl border border-seblak-orange/35 bg-seblak-dark/70 px-3.5 py-2.5 text-xs">
                        <Users className="h-4 w-4 shrink-0 text-seblak-amber" />
                        <span>
                          Ada{' '}
                          <strong className="text-sm text-seblak-amber">
                            {aheadCount}
                          </strong>{' '}
                          pesanan di depanmu
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Visual Progress Stepper */}
                  {isRejected ? (
                    <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
                      <XCircle className="h-4 w-4 shrink-0" />
                      Pembayaran atau pesanan ditolak oleh admin. Silakan
                      hubungi kasir atau buat pesanan baru.
                    </div>
                  ) : (
                    <div className="mt-5 grid grid-cols-5 gap-1.5">
                      {PROGRESS_STEPS.map((step, idx) => {
                        const completed = stepIndex >= idx;
                        const current = stepIndex === idx;
                        return (
                          <div key={step.key} className="space-y-1.5 text-center">
                            <div
                              className={cn(
                                'h-2 w-full rounded-full transition-colors',
                                completed
                                  ? 'bg-gradient-to-r from-seblak-red to-seblak-orange'
                                  : 'bg-seblak-border'
                              )}
                            />
                            <div
                              className={cn(
                                'flex items-center justify-center gap-1 text-[10px] sm:text-xs',
                                current
                                  ? 'font-bold text-seblak-amber'
                                  : completed
                                  ? 'text-seblak-light/85'
                                  : 'text-seblak-light/40'
                              )}
                            >
                              {completed && normStatus === 'selesai' && idx === 4 && (
                                <CheckCircle2 className="hidden h-3 w-3 text-emerald-400 sm:inline" />
                              )}
                              <span className="truncate">{step.label}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <Separator className="my-4 bg-seblak-border" />

                  {/* Rincian Menu */}
                  <div className="space-y-2.5">
                    {items.length === 0 ? (
                      <p className="text-xs text-seblak-light/55">
                        Detail menu tidak tersedia.
                      </p>
                    ) : (
                      items.map((item) => {
                        const toppings = Array.isArray(item.selected_toppings)
                          ? item.selected_toppings
                          : [];
                        return (
                          <div
                            key={item.id}
                            className="flex flex-col justify-between gap-2 rounded-xl border border-seblak-border/70 bg-seblak-dark/50 p-3 sm:flex-row sm:items-center"
                          >
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-semibold text-seblak-light">
                                  {item.quantity}x {getMenuName(item.menus)}
                                </span>
                                <span className="inline-flex items-center gap-1 rounded-full bg-seblak-red/15 px-2 py-0.5 text-[11px] font-medium text-seblak-warm">
                                  <Flame className="h-3 w-3" />
                                  Level {item.spicy_level}
                                </span>
                              </div>
                              {toppings.length > 0 && (
                                <p className="text-xs text-seblak-light/70">
                                  Topping:{' '}
                                  {toppings.map((t) => t.name).join(', ')}
                                </p>
                              )}
                              {item.notes && (
                                <p className="text-xs italic text-seblak-light/60">
                                  Catatan: &ldquo;{item.notes}&rdquo;
                                </p>
                              )}
                            </div>
                            <div className="shrink-0 text-sm font-semibold text-seblak-amber">
                              {formatRupiah(item.subtotal)}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  <Separator className="my-4 bg-seblak-border" />

                  {/* Total Harga */}
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-seblak-light/75">
                      Total Pembayaran (QRIS)
                    </span>
                    <span className="text-lg font-bold text-seblak-amber">
                      {formatRupiah(order.total_price)}
                    </span>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
