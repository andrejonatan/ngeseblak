'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  AlertCircle,
  BookmarkPlus,
  CheckCircle2,
  Clock,
  Flame,
  Loader2,
  Phone,
  RefreshCw,
  Search,
  Soup,
  User,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { formatRupiah, getTodayWIB } from '@/lib/format';
import {
  buildPhoneSearchVariants,
  getGuestOrderIds,
  saveGuestOrderId,
} from '@/lib/guest-orders';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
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
  menus: { name: string } | { name: string }[] | null;
};

type OrderRow = {
  id: string;
  queue_number: string | null;
  customer_name: string | null;
  customer_phone: string | null;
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
    className:
      'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300',
  },
  diterima: {
    label: 'Diterima',
    className:
      'border-sky-300 bg-sky-50 text-sky-800 dark:border-sky-500/40 dark:bg-sky-500/15 dark:text-sky-300',
  },
  diproses: {
    label: 'Diproses',
    className:
      'border-orange-300 bg-orange-50 text-orange-800 dark:border-orange-500/40 dark:bg-orange-500/15 dark:text-orange-300',
  },
  siap: {
    label: 'Siap Diambil',
    className:
      'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300',
  },
  selesai: {
    label: 'Selesai',
    className:
      'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-600/40 dark:bg-emerald-600/15 dark:text-emerald-200',
  },
  ditolak: {
    label: 'Ditolak',
    className:
      'border-red-300 bg-red-50 text-red-800 dark:border-red-500/40 dark:bg-red-500/15 dark:text-red-300',
  },
};

function getMenuName(menus: OrderItemRow['menus']): string {
  if (!menus) return 'Paket Seblak';
  if (Array.isArray(menus)) return menus[0]?.name || 'Paket Seblak';
  return menus.name || 'Paket Seblak';
}

const ORDER_SELECT_QUERY = `
  id,
  queue_number,
  customer_name,
  customer_phone,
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
`;

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [activeQueue, setActiveQueue] = useState<ActiveQueueRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [searchInput, setSearchInput] = useState('');
  const [activeSearchQuery, setActiveSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);

  const trackedIdsRef = useRef<Set<string>>(new Set());

  const fetchActiveQueue = useCallback(async () => {
    const todayWib = getTodayWIB();
    const { data } = await supabase
      .from('orders')
      .select('id, created_at, status')
      .eq('order_date', todayWib)
      .in('status', ['diterima', 'diproses', 'accepted', 'processing']);
    return (data as ActiveQueueRow[]) ?? [];
  }, []);

  const fetchLocalOrders = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      setErrorMsg(null);
      try {
        const ids = getGuestOrderIds();
        setSavedIds(ids);

        if (ids.length === 0) {
          const queueData = await fetchActiveQueue();
          setOrders([]);
          setActiveQueue(queueData);
          trackedIdsRef.current = new Set();
          return;
        }

        const [myOrdersRes, queueData] = await Promise.all([
          supabase
            .from('orders')
            .select(ORDER_SELECT_QUERY)
            .in('id', ids)
            .order('created_at', { ascending: false }),
          fetchActiveQueue(),
        ]);

        if (myOrdersRes.error) throw myOrdersRes.error;
        const rows = (myOrdersRes.data as unknown as OrderRow[]) ?? [];
        setOrders(rows);
        setActiveQueue(queueData);
        trackedIdsRef.current = new Set(rows.map((r) => r.id));
      } catch (err: unknown) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Gagal memuat riwayat pesanan dari Supabase.';
        setErrorMsg(msg);
        if (!silent) toast.error(msg);
      } finally {
        setLoading(false);
      }
    },
    [fetchActiveQueue]
  );

  const performSearch = useCallback(
    async (rawQuery: string, silent = false) => {
      const cleaned = rawQuery.replace(/[^a-zA-Z0-9\s\-+]/g, '').trim();
      if (!cleaned) {
        setActiveSearchQuery('');
        await fetchLocalOrders(silent);
        return;
      }

      if (!silent) setSearching(true);
      setErrorMsg(null);
      try {
        const variants = buildPhoneSearchVariants(cleaned);
        const orFilters: string[] = [`queue_number.ilike.%${cleaned}%`];
        for (const v of variants) {
          orFilters.push(`customer_phone.ilike.%${v}%`);
        }

        const [searchRes, queueData] = await Promise.all([
          supabase
            .from('orders')
            .select(ORDER_SELECT_QUERY)
            .or(orFilters.join(','))
            .order('created_at', { ascending: false })
            .limit(20),
          fetchActiveQueue(),
        ]);

        if (searchRes.error) throw searchRes.error;
        const rows = (searchRes.data as unknown as OrderRow[]) ?? [];
        setActiveSearchQuery(cleaned);
        setOrders(rows);
        setActiveQueue(queueData);
        trackedIdsRef.current = new Set(rows.map((r) => r.id));
      } catch (err: unknown) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Gagal mencari pesanan di Supabase.';
        setErrorMsg(msg);
        if (!silent) toast.error(msg);
      } finally {
        setSearching(false);
        setLoading(false);
      }
    },
    [fetchActiveQueue, fetchLocalOrders]
  );

  useEffect(() => {
    fetchLocalOrders();
  }, [fetchLocalOrders]);

  // Realtime listener untuk perubahan status pada tabel orders
  useEffect(() => {
    const channel = supabase
      .channel('guest-realtime-orders')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
        },
        (payload) => {
          const updated = payload.new as
            | { id?: string; queue_number?: string; status?: string }
            | undefined;

          if (
            payload.eventType === 'UPDATE' &&
            updated?.id &&
            trackedIdsRef.current.has(updated.id) &&
            updated.status
          ) {
            const norm = normalizeStatus(updated.status);
            const label = STATUS_META[norm]?.label || updated.status;
            toast.info(
              `Status antrean ${updated.queue_number || ''} diperbarui: ${label}`
            );
          }

          if (activeSearchQuery) {
            performSearch(activeSearchQuery, true);
          } else {
            fetchLocalOrders(true);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeSearchQuery, fetchLocalOrders, performSearch]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!searchInput.trim()) {
      handleClearSearch();
      return;
    }
    performSearch(searchInput);
  }

  function handleClearSearch() {
    setSearchInput('');
    setActiveSearchQuery('');
    fetchLocalOrders();
  }

  function handleSaveToBrowser(order: OrderRow) {
    const updated = saveGuestOrderId(order.id);
    setSavedIds(updated);
    toast.success(
      `Antrean ${order.queue_number || ''} disimpan ke browser ini.`
    );
  }

  function handleRefresh() {
    if (activeSearchQuery) {
      performSearch(activeSearchQuery);
    } else {
      fetchLocalOrders();
    }
  }

  return (
    <div className="px-6 pb-14">
      <div className="mx-auto w-full max-w-5xl pt-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75 dark:bg-emerald-400" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500 dark:bg-emerald-400" />
              </span>
              Antrean Real-Time Aktif
            </div>
            <h1 className="mt-2 font-playfair text-3xl font-bold text-stone-900 dark:text-white sm:text-4xl">
              Pesanan &amp;{' '}
              <span className="text-seblak-orange dark:text-seblak-amber">
                Antrean Saya
              </span>
            </h1>
            <p className="mt-1.5 text-sm text-stone-600 dark:text-zinc-300">
              Pesanan di perangkat ini tersimpan otomatis. Status diperbarui
              real-time begitu kasir &amp; dapur memproses pesananmu.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={handleRefresh}
            disabled={loading || searching}
            className="min-h-touch border-stone-200 bg-white text-stone-700 shadow-sm hover:border-seblak-orange hover:text-seblak-orange dark:border-white/10 dark:bg-zinc-900 dark:text-white"
          >
            <RefreshCw
              className={`mr-2 h-4 w-4 ${loading || searching ? 'animate-spin' : ''}`}
            />
            Refresh
          </Button>
        </div>

        {/* Cari Pesanan Card (Nomor HP atau Nomor Antrean) */}
        <Card className="mt-6 border border-stone-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-zinc-900 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-playfair text-base font-bold text-stone-900 dark:text-white">
                Cari Pesanan (Ganti HP / Browser?)
              </h2>
              <p className="text-xs text-stone-600 dark:text-zinc-300">
                Lacak pesanan dengan memasukkan Nomor HP / WhatsApp atau Nomor
                Antrean (misal: <span className="font-semibold">A-001</span>).
              </p>
            </div>
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="mt-3 flex flex-col gap-2 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400 dark:text-zinc-500" />
              <Input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Masukkan No. HP (08xx) atau No. Antrean (A-001)"
                className="min-h-touch border-stone-200 bg-stone-50 pl-10 text-stone-900 placeholder:text-stone-400 focus-visible:ring-seblak-orange dark:border-white/10 dark:bg-zinc-950 dark:text-white dark:placeholder:text-zinc-500"
              />
            </div>
            <div className="flex gap-2">
              <Button
                type="submit"
                disabled={searching}
                className="min-h-touch flex-1 bg-gradient-to-r from-seblak-red to-seblak-orange px-5 font-semibold text-white hover:opacity-90 sm:flex-none"
              >
                {searching ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Search className="mr-2 h-4 w-4" />
                )}
                Cari Pesanan
              </Button>
              {activeSearchQuery && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClearSearch}
                  className="min-h-touch border-stone-200 bg-stone-50 text-stone-700 hover:border-seblak-orange dark:border-white/10 dark:bg-zinc-950 dark:text-white"
                >
                  <X className="mr-1.5 h-4 w-4" />
                  Reset
                </Button>
              )}
            </div>
          </form>

          {activeSearchQuery && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-orange-200 bg-orange-50/70 px-3 py-2 text-xs text-stone-700 dark:border-seblak-orange/30 dark:bg-seblak-orange/15 dark:text-zinc-200">
              <span>
                Menampilkan hasil pencarian untuk:{' '}
                <strong className="text-seblak-orange dark:text-seblak-amber">
                  {activeSearchQuery}
                </strong>{' '}
                ({orders.length} pesanan ditemukan)
              </span>
              <button
                type="button"
                onClick={handleClearSearch}
                className="font-semibold text-seblak-orange hover:underline dark:text-seblak-amber"
              >
                Lihat Pesanan Browser Ini
              </button>
            </div>
          )}
        </Card>

        {/* Loading */}
        {(loading || searching) && (
          <div className="mt-12 flex flex-col items-center justify-center gap-3 text-sm text-stone-600 dark:text-zinc-300">
            <Loader2 className="h-8 w-8 animate-spin text-seblak-orange dark:text-seblak-amber" />
            {searching ? 'Mencari pesanan...' : 'Memuat data antrean...'}
          </div>
        )}

        {/* Error */}
        {!loading && !searching && errorMsg && (
          <Card className="mt-8 border border-red-200 bg-red-50 p-6 text-center dark:border-red-500/40 dark:bg-red-500/10">
            <AlertCircle className="mx-auto h-10 w-10 text-red-500 dark:text-red-400" />
            <h2 className="mt-3 text-base font-semibold text-red-800 dark:text-red-300">
              Gagal Memuat Pesanan
            </h2>
            <p className="mt-1 text-sm text-red-700 dark:text-red-200/80">
              {errorMsg}
            </p>
            <Button
              type="button"
              onClick={handleRefresh}
              className="mt-4 min-h-touch bg-gradient-to-r from-seblak-red to-seblak-orange text-white"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Coba Lagi
            </Button>
          </Card>
        )}

        {/* Empty */}
        {!loading && !searching && !errorMsg && orders.length === 0 && (
          <Card className="mt-8 border border-stone-200 bg-white p-8 text-center shadow-sm dark:border-white/10 dark:bg-zinc-900">
            <Soup className="mx-auto h-10 w-10 text-seblak-orange/75 dark:text-seblak-amber/70" />
            <h2 className="mt-3 font-playfair text-xl font-semibold text-stone-900 dark:text-white">
              {activeSearchQuery
                ? 'Pesanan Tidak Ditemukan'
                : 'Belum Ada Pesanan di Browser Ini'}
            </h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-stone-600 dark:text-zinc-300">
              {activeSearchQuery
                ? `Tidak ada pesanan yang cocok dengan "${activeSearchQuery}". Periksa kembali Nomor HP atau Nomor Antrean Anda.`
                : 'Pesan seblak sekarang untuk mendapatkan nomor antrean otomatis, atau gunakan kolom Cari Pesanan di atas jika memesan dari perangkat lain.'}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {activeSearchQuery && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClearSearch}
                  className="min-h-touch border-stone-200 bg-stone-50 text-stone-800 dark:border-white/10 dark:bg-zinc-950 dark:text-white"
                >
                  Reset Pencarian
                </Button>
              )}
              <Link href="/menu">
                <Button className="min-h-touch bg-gradient-to-r from-seblak-red to-seblak-orange px-6 font-semibold text-white">
                  Pesan Seblak Sekarang
                </Button>
              </Link>
            </div>
          </Card>
        )}

        {/* Orders List */}
        {!loading && !searching && !errorMsg && orders.length > 0 && (
          <div className="mt-6 space-y-6">
            {orders.map((order) => {
              const normStatus = normalizeStatus(order.status);
              const badge = STATUS_META[normStatus] ?? {
                label: order.status,
                className:
                  'border-stone-200 bg-stone-100 text-stone-800 dark:border-white/10 dark:bg-zinc-800 dark:text-white',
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
              const isSavedLocally = savedIds.includes(order.id);

              return (
                <Card
                  key={order.id}
                  className={cn(
                    'overflow-hidden border bg-white p-5 shadow-sm transition dark:bg-zinc-900',
                    isUnfinished
                      ? 'border-orange-300 shadow-lg shadow-orange-500/10 dark:border-seblak-orange/60 dark:shadow-seblak-orange/10'
                      : 'border-stone-200 dark:border-white/10'
                  )}
                >
                  {/* Top: Big Queue Number & Status */}
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-4">
                      <div className="flex h-20 min-w-[88px] flex-col items-center justify-center rounded-2xl border border-orange-200 bg-gradient-to-br from-red-50 to-orange-50 px-3 dark:border-seblak-orange/40 dark:from-seblak-red/25 dark:to-seblak-orange/20">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-600 dark:text-zinc-300">
                          Antrean
                        </span>
                        <span className="font-playfair text-2xl font-extrabold text-seblak-orange dark:text-seblak-amber">
                          {order.queue_number || '—'}
                        </span>
                      </div>

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="outline" className={badge.className}>
                            {badge.label}
                          </Badge>
                          {activeSearchQuery && !isSavedLocally && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => handleSaveToBrowser(order)}
                              className="h-6 border-stone-200 bg-stone-50 px-2 text-[11px] text-stone-700 hover:border-seblak-orange hover:text-seblak-orange dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-200"
                            >
                              <BookmarkPlus className="mr-1 h-3 w-3" />
                              Simpan di Browser
                            </Button>
                          )}
                        </div>

                        {(order.customer_name || order.customer_phone) && (
                          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-stone-800 dark:text-white">
                            {order.customer_name && (
                              <span className="inline-flex items-center gap-1">
                                <User className="h-3.5 w-3.5 text-seblak-orange dark:text-seblak-amber" />
                                {order.customer_name}
                              </span>
                            )}
                            {order.customer_phone && (
                              <span className="inline-flex items-center gap-1 text-stone-600 dark:text-zinc-300">
                                <Phone className="h-3.5 w-3.5 text-stone-400 dark:text-zinc-400" />
                                {order.customer_phone}
                              </span>
                            )}
                          </div>
                        )}

                        <div className="mt-1 flex items-center gap-1.5 text-xs text-stone-500 dark:text-zinc-400">
                          <Clock className="h-3.5 w-3.5" />
                          {new Date(order.created_at).toLocaleString('id-ID', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </div>
                      </div>
                    </div>

                    {isUnfinished && (
                      <div className="flex items-center gap-2 rounded-xl border border-orange-200 bg-orange-50 px-3.5 py-2.5 text-xs text-stone-800 dark:border-seblak-orange/40 dark:bg-white/5 dark:text-zinc-100">
                        <Users className="h-4 w-4 shrink-0 text-seblak-orange dark:text-seblak-amber" />
                        <span>
                          Ada{' '}
                          <strong className="text-sm text-seblak-orange dark:text-seblak-amber">
                            {aheadCount}
                          </strong>{' '}
                          pesanan di depanmu
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Visual Progress Stepper */}
                  {isRejected ? (
                    <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-300">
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
                                  : 'bg-stone-200 dark:bg-zinc-800'
                              )}
                            />
                            <div
                              className={cn(
                                'flex items-center justify-center gap-1 text-[10px] sm:text-xs',
                                current
                                  ? 'font-bold text-seblak-orange dark:text-seblak-amber'
                                  : completed
                                  ? 'text-stone-700 dark:text-zinc-200'
                                  : 'text-stone-400 dark:text-zinc-500'
                              )}
                            >
                              {completed && normStatus === 'selesai' && idx === 4 && (
                                <CheckCircle2 className="hidden h-3 w-3 text-emerald-600 dark:text-emerald-400 sm:inline" />
                              )}
                              <span className="truncate">{step.label}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <Separator className="my-4 bg-stone-200 dark:bg-white/10" />

                  {/* Rincian Menu */}
                  <div className="space-y-2.5">
                    {items.length === 0 ? (
                      <p className="text-xs text-stone-500 dark:text-zinc-400">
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
                            className="flex flex-col justify-between gap-2 rounded-xl border border-stone-200 bg-stone-50 p-3 dark:border-white/10 dark:bg-white/5 sm:flex-row sm:items-center"
                          >
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-semibold text-stone-900 dark:text-white">
                                  {item.quantity}x {getMenuName(item.menus)}
                                </span>
                                <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-medium text-seblak-red dark:bg-seblak-red/20 dark:text-seblak-warm">
                                  <Flame className="h-3 w-3" />
                                  Level {item.spicy_level}
                                </span>
                              </div>
                              {toppings.length > 0 && (
                                <p className="text-xs text-stone-600 dark:text-zinc-300">
                                  Topping:{' '}
                                  {toppings.map((t) => t.name).join(', ')}
                                </p>
                              )}
                              {item.notes && (
                                <p className="text-xs italic text-stone-500 dark:text-zinc-400">
                                  Catatan: &ldquo;{item.notes}&rdquo;
                                </p>
                              )}
                            </div>
                            <div className="shrink-0 text-sm font-semibold text-seblak-orange dark:text-seblak-amber">
                              {formatRupiah(item.subtotal)}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  <Separator className="my-4 bg-stone-200 dark:bg-white/10" />

                  {/* Total Harga */}
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-stone-600 dark:text-zinc-300">
                      Total Pembayaran (QRIS)
                    </span>
                    <span className="text-lg font-bold text-seblak-orange dark:text-seblak-amber">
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
