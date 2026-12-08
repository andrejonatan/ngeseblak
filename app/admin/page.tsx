'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
  AlertCircle,
  Check,
  ChefHat,
  Clock,
  ExternalLink,
  Eye,
  Flame,
  Loader2,
  MessageCircle,
  PackageCheck,
  Phone,
  RefreshCw,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { formatRupiah, getTodayWIB } from '@/lib/format';
import { formatWhatsAppUrl } from '@/lib/guest-orders';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

type OrderItemTopping = {
  id?: string;
  name: string;
  price?: number;
};

type AdminOrderItem = {
  id: string;
  quantity: number;
  spicy_level: number;
  selected_toppings: OrderItemTopping[] | null;
  notes: string | null;
  subtotal: number;
  menus: { name: string } | { name: string }[] | null;
};

type AdminOrder = {
  id: string;
  user_id: string | null;
  customer_name: string | null;
  customer_phone: string | null;
  queue_number: string | null;
  total_price: number;
  payment_proof_url: string | null;
  status: string;
  created_at: string;
  profiles:
    | { full_name: string | null; phone?: string | null }
    | { full_name: string | null; phone?: string | null }[]
    | null;
  order_items: AdminOrderItem[] | null;
};

type FilterTab = 'all' | 'waiting' | 'kitchen' | 'done';
type DateFilter = 'today' | 'all';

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

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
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

function getOrderCustomerName(order: AdminOrder): string {
  if (order.customer_name && order.customer_name.trim()) {
    return order.customer_name.trim();
  }
  const profiles = order.profiles;
  if (!profiles) return 'Pelanggan';
  if (Array.isArray(profiles)) return profiles[0]?.full_name || 'Pelanggan';
  return profiles.full_name || 'Pelanggan';
}

function getOrderCustomerPhone(order: AdminOrder): string | null {
  if (order.customer_phone && order.customer_phone.trim()) {
    return order.customer_phone.trim();
  }
  const profiles = order.profiles;
  if (!profiles) return null;
  if (Array.isArray(profiles)) return profiles[0]?.phone || null;
  return profiles.phone || null;
}

function getMenuName(menus: AdminOrderItem['menus']): string {
  if (!menus) return 'Paket Seblak';
  if (Array.isArray(menus)) return menus[0]?.name || 'Paket Seblak';
  return menus.name || 'Paket Seblak';
}

function getSupabaseErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) return err.message;
  if (err && typeof err === 'object' && 'message' in err) {
    const msg = (err as { message?: unknown }).message;
    if (typeof msg === 'string' && msg.trim()) return msg;
  }
  return fallback;
}

export default function AdminOrdersQueuePage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [filterTab, setFilterTab] = useState<FilterTab>('all');
  const [dateFilter, setDateFilter] = useState<DateFilter>('today');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [proofModal, setProofModal] = useState<{
    open: boolean;
    url: string | null;
    queueNumber: string | null;
    customerName: string;
    customerPhone: string | null;
  }>({
    open: false,
    url: null,
    queueNumber: null,
    customerName: '',
    customerPhone: null,
  });

  const fetchOrders = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setErrorMsg(null);
    try {
      let query = supabase
        .from('orders')
        .select(
          `
          id,
          user_id,
          customer_name,
          customer_phone,
          queue_number,
          total_price,
          payment_proof_url,
          status,
          order_date,
          created_at,
          profiles (
            full_name
          ),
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
        );

      if (dateFilter === 'today') {
        query = query
          .eq('order_date', getTodayWIB())
          .order('created_at', { ascending: true });
      } else {
        query = query.order('created_at', { ascending: false });
      }

      const { data, error } = await query;

      if (error) {
        console.error('Supabase fetchOrders error:', error);
        throw error;
      }
      setOrders((data as unknown as AdminOrder[]) ?? []);
    } catch (err: unknown) {
      console.error('Gagal mengambil daftar pesanan:', err);
      const msg = getSupabaseErrorMessage(
        err,
        'Gagal mengambil daftar pesanan.'
      );
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [dateFilter]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Realtime: pesanan baru & update status langsung muncul tanpa reload
  useEffect(() => {
    const channel = supabase
      .channel('admin-realtime-orders')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const newOrder = payload.new as { queue_number?: string } | undefined;
            toast.success(
              `Pesanan baru masuk! Antrean ${newOrder?.queue_number || ''}`
            );
          }
          fetchOrders(true);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchOrders]);

  async function updateOrderStatus(
    orderId: string,
    nextStatus: string,
    label: string
  ) {
    setUpdatingId(orderId);
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: nextStatus })
        .eq('id', orderId);

      if (error) {
        console.error('Supabase updateOrderStatus error:', error);
        throw error;
      }

      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
      );
      toast.success(`Status pesanan diperbarui: ${label}`);
    } catch (err: unknown) {
      console.error('Gagal memperbarui status pesanan:', err);
      toast.error(
        getSupabaseErrorMessage(err, 'Gagal memperbarui status pesanan.')
      );
    } finally {
      setUpdatingId(null);
    }
  }

  const counts = useMemo(() => {
    let waiting = 0;
    let kitchen = 0;
    let done = 0;
    for (const o of orders) {
      const s = normalizeStatus(o.status);
      if (s === 'menunggu_verifikasi') waiting++;
      else if (s === 'diterima' || s === 'diproses' || s === 'siap') kitchen++;
      else if (s === 'selesai') done++;
    }
    return { all: orders.length, waiting, kitchen, done };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const s = normalizeStatus(o.status);
      if (filterTab === 'waiting') return s === 'menunggu_verifikasi';
      if (filterTab === 'kitchen')
        return s === 'diterima' || s === 'diproses' || s === 'siap';
      if (filterTab === 'done') return s === 'selesai';
      return true;
    });
  }, [orders, filterTab]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75 dark:bg-emerald-400" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500 dark:bg-emerald-400" />
            </span>
            Realtime Antrean Dapur Aktif
          </div>
          <h1 className="mt-2 font-playfair text-2xl font-bold text-stone-900 dark:text-white sm:text-3xl">
            Antrean Dapur &amp;{' '}
            <span className="text-seblak-orange dark:text-seblak-amber">
              Verifikasi QRIS
            </span>
          </h1>
          <p className="mt-1 text-sm text-stone-600 dark:text-zinc-300">
            {dateFilter === 'today'
              ? `Pesanan hari ini (${getTodayWIB()} WIB) diurutkan FIFO.`
              : 'Menampilkan seluruh riwayat pesanan dari semua tanggal.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-stone-200 bg-white p-1 shadow-sm dark:border-white/10 dark:bg-zinc-900">
            <button
              type="button"
              onClick={() => setDateFilter('today')}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-medium transition',
                dateFilter === 'today'
                  ? 'bg-gradient-to-r from-seblak-red to-seblak-orange text-white'
                  : 'text-stone-600 hover:text-seblak-orange dark:text-zinc-300 dark:hover:text-seblak-amber'
              )}
            >
              Hari Ini
            </button>
            <button
              type="button"
              onClick={() => setDateFilter('all')}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-medium transition',
                dateFilter === 'all'
                  ? 'bg-gradient-to-r from-seblak-red to-seblak-orange text-white'
                  : 'text-stone-600 hover:text-seblak-orange dark:text-zinc-300 dark:hover:text-seblak-amber'
              )}
            >
              Semua Pesanan
            </button>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() => fetchOrders()}
            disabled={loading}
            className="min-h-touch border-stone-200 bg-white text-stone-700 shadow-sm hover:border-seblak-orange hover:text-seblak-orange dark:border-white/10 dark:bg-zinc-900 dark:text-white"
          >
            <RefreshCw
              className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`}
            />
            Refresh Data
          </Button>
        </div>
      </div>

      {/* Filter Tabs */}
      <Tabs
        value={filterTab}
        onValueChange={(v) => setFilterTab(v as FilterTab)}
      >
        <TabsList className="h-auto w-full flex-wrap justify-start gap-2 bg-transparent p-0">
          <TabsTrigger
            value="all"
            className="min-h-touch rounded-xl border border-stone-200 bg-white px-4 text-xs font-medium text-stone-700 shadow-sm data-[state=active]:border-seblak-orange data-[state=active]:bg-orange-50 data-[state=active]:text-seblak-orange dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-200 dark:data-[state=active]:bg-seblak-orange/20 dark:data-[state=active]:text-seblak-amber sm:text-sm"
          >
            Semua ({counts.all})
          </TabsTrigger>
          <TabsTrigger
            value="waiting"
            className="min-h-touch rounded-xl border border-stone-200 bg-white px-4 text-xs font-medium text-stone-700 shadow-sm data-[state=active]:border-amber-400 data-[state=active]:bg-amber-50 data-[state=active]:text-amber-800 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-200 dark:data-[state=active]:bg-amber-500/20 dark:data-[state=active]:text-amber-300 sm:text-sm"
          >
            Menunggu Verifikasi ({counts.waiting})
          </TabsTrigger>
          <TabsTrigger
            value="kitchen"
            className="min-h-touch rounded-xl border border-stone-200 bg-white px-4 text-xs font-medium text-stone-700 shadow-sm data-[state=active]:border-seblak-orange data-[state=active]:bg-orange-50 data-[state=active]:text-seblak-orange dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-200 dark:data-[state=active]:bg-seblak-orange/20 dark:data-[state=active]:text-seblak-amber sm:text-sm"
          >
            Diproses / Dapur ({counts.kitchen})
          </TabsTrigger>
          <TabsTrigger
            value="done"
            className="min-h-touch rounded-xl border border-stone-200 bg-white px-4 text-xs font-medium text-stone-700 shadow-sm data-[state=active]:border-emerald-400 data-[state=active]:bg-emerald-50 data-[state=active]:text-emerald-800 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-200 dark:data-[state=active]:bg-emerald-500/20 dark:data-[state=active]:text-emerald-300 sm:text-sm"
          >
            Selesai ({counts.done})
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center justify-center gap-3 py-14 text-sm text-stone-600 dark:text-zinc-300">
          <Loader2 className="h-8 w-8 animate-spin text-seblak-orange dark:text-seblak-amber" />
          Memuat antrean pesanan hari ini...
        </div>
      )}

      {/* Error */}
      {!loading && errorMsg && (
        <Card className="border border-red-200 bg-red-50 p-6 text-center dark:border-red-500/40 dark:bg-red-500/10">
          <AlertCircle className="mx-auto h-10 w-10 text-red-500 dark:text-red-400" />
          <p className="mt-2 text-sm text-red-700 dark:text-red-200">{errorMsg}</p>
          <Button
            type="button"
            onClick={() => fetchOrders()}
            className="mt-4 bg-gradient-to-r from-seblak-red to-seblak-orange text-white"
          >
            Coba Lagi
          </Button>
        </Card>
      )}

      {/* Empty */}
      {!loading && !errorMsg && filteredOrders.length === 0 && (
        <Card className="border border-stone-200 bg-white p-10 text-center shadow-sm dark:border-white/10 dark:bg-zinc-900">
          <ShoppingBag className="mx-auto h-10 w-10 text-stone-300 dark:text-zinc-600" />
          <h2 className="mt-3 font-playfair text-lg font-semibold text-stone-900 dark:text-white">
            Tidak ada pesanan di kategori ini
          </h2>
          <p className="mt-1 text-sm text-stone-500 dark:text-zinc-400">
            Pesanan baru dari pelanggan akan muncul otomatis secara real-time.
          </p>
        </Card>
      )}

      {/* Orders List */}
      {!loading && !errorMsg && filteredOrders.length > 0 && (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const normStatus = normalizeStatus(order.status);
            const badge = STATUS_BADGE[normStatus] ?? {
              label: order.status,
              className:
                'border-stone-200 bg-stone-100 text-stone-800 dark:border-white/10 dark:bg-zinc-800 dark:text-white',
            };
            const customerName = getOrderCustomerName(order);
            const customerPhone = getOrderCustomerPhone(order);
            const waUrl = formatWhatsAppUrl(customerPhone, {
              customerName,
              queueNumber: order.queue_number,
            });
            const items = order.order_items ?? [];
            const isBusy = updatingId === order.id;

            return (
              <Card
                key={order.id}
                className={cn(
                  'border bg-white p-5 shadow-sm transition dark:bg-zinc-900',
                  normStatus === 'menunggu_verifikasi'
                    ? 'border-amber-400 dark:border-amber-500/50'
                    : 'border-stone-200 dark:border-white/10'
                )}
              >
                {/* Header Row */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-3.5 sm:items-center">
                    <div className="flex h-14 min-w-[68px] shrink-0 flex-col items-center justify-center rounded-2xl border border-orange-200 bg-gradient-to-br from-red-50 to-orange-50 px-2.5 dark:border-seblak-orange/40 dark:from-seblak-red/25 dark:to-seblak-orange/20">
                      <span className="text-[9px] uppercase tracking-wider text-stone-500 dark:text-zinc-300">
                        No.
                      </span>
                      <span className="font-playfair text-lg font-bold text-seblak-orange dark:text-seblak-amber">
                        {order.queue_number || '—'}
                      </span>
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="flex items-center gap-1.5 text-base font-semibold text-stone-900 dark:text-white">
                          <User className="h-4 w-4 text-seblak-orange dark:text-seblak-amber" />
                          {customerName}
                        </span>
                        <Badge variant="outline" className={badge.className}>
                          {badge.label}
                        </Badge>
                      </div>

                      {/* Customer Phone & Quick WhatsApp Link */}
                      {customerPhone && (
                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                          <span className="inline-flex items-center gap-1 font-medium text-stone-700 dark:text-zinc-200">
                            <Phone className="h-3.5 w-3.5 text-stone-400 dark:text-zinc-400" />
                            {customerPhone}
                          </span>
                          {waUrl && (
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/25"
                            >
                              <MessageCircle className="h-3 w-3" />
                              Chat WhatsApp
                            </a>
                          )}
                        </div>
                      )}

                      <div className="mt-1 flex items-center gap-1.5 text-xs text-stone-500 dark:text-zinc-400">
                        <Clock className="h-3.5 w-3.5" />
                        Masuk pukul{' '}
                        {new Date(order.created_at).toLocaleTimeString(
                          'id-ID',
                          { hour: '2-digit', minute: '2-digit' }
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="mr-2 text-left sm:text-right">
                      <div className="text-[11px] text-stone-500 dark:text-zinc-400">
                        Total Bayar
                      </div>
                      <div className="text-lg font-bold text-seblak-orange dark:text-seblak-amber">
                        {formatRupiah(order.total_price)}
                      </div>
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        setProofModal({
                          open: true,
                          url: order.payment_proof_url,
                          queueNumber: order.queue_number,
                          customerName,
                          customerPhone,
                        })
                      }
                      className="min-h-touch border-stone-200 bg-stone-50 text-xs text-stone-800 hover:border-seblak-orange hover:text-seblak-orange dark:border-white/10 dark:bg-zinc-950 dark:text-white dark:hover:text-seblak-amber"
                    >
                      <Eye className="mr-1.5 h-4 w-4" />
                      Lihat Bukti QRIS
                    </Button>
                  </div>
                </div>

                <Separator className="my-4 bg-stone-200 dark:bg-white/10" />

                {/* Rincian Item */}
                <div className="grid gap-2 sm:grid-cols-2">
                  {items.map((item) => {
                    const toppings = Array.isArray(item.selected_toppings)
                      ? item.selected_toppings
                      : [];
                    return (
                      <div
                        key={item.id}
                        className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs dark:border-white/10 dark:bg-white/5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-stone-900 dark:text-white">
                            {item.quantity}x {getMenuName(item.menus)}
                          </span>
                          <span className="font-semibold text-seblak-orange dark:text-seblak-amber">
                            {formatRupiah(item.subtotal)}
                          </span>
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-medium text-seblak-red dark:bg-seblak-red/20 dark:text-seblak-warm">
                            <Flame className="h-3 w-3" />
                            Level {item.spicy_level}
                          </span>
                          {toppings.length > 0 && (
                            <span className="text-stone-600 dark:text-zinc-300">
                              + {toppings.map((t) => t.name).join(', ')}
                            </span>
                          )}
                        </div>
                        {item.notes && (
                          <p className="mt-1.5 italic text-stone-500 dark:text-zinc-400">
                            Catatan: &ldquo;{item.notes}&rdquo;
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Action Buttons */}
                {(normStatus === 'menunggu_verifikasi' ||
                  normStatus === 'diterima' ||
                  normStatus === 'diproses' ||
                  normStatus === 'siap') && (
                  <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-stone-200 pt-4 dark:border-white/10">
                    {normStatus === 'menunggu_verifikasi' && (
                      <>
                        <Button
                          type="button"
                          variant="outline"
                          disabled={isBusy}
                          onClick={() =>
                            updateOrderStatus(order.id, 'ditolak', 'Ditolak')
                          }
                          className="min-h-touch border-red-200 bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20 dark:hover:text-red-300"
                        >
                          {isBusy ? (
                            <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                          ) : (
                            <X className="mr-1.5 h-4 w-4" />
                          )}
                          Tolak
                        </Button>
                        <Button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            updateOrderStatus(
                              order.id,
                              'diterima',
                              'Diterima (ACC)'
                            )
                          }
                          className="min-h-touch bg-emerald-600 font-semibold text-white hover:bg-emerald-500"
                        >
                          {isBusy ? (
                            <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                          ) : (
                            <Check className="mr-1.5 h-4 w-4" />
                          )}
                          ACC Pembayaran
                        </Button>
                      </>
                    )}

                    {normStatus === 'diterima' && (
                      <Button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          updateOrderStatus(
                            order.id,
                            'diproses',
                            'Diproses (Mulai Masak)'
                          )
                        }
                        className="min-h-touch bg-gradient-to-r from-seblak-red to-seblak-orange font-semibold text-white hover:opacity-90"
                      >
                        {isBusy ? (
                          <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                        ) : (
                          <ChefHat className="mr-1.5 h-4 w-4" />
                        )}
                        Mulai Masak
                      </Button>
                    )}

                    {normStatus === 'diproses' && (
                      <Button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          updateOrderStatus(order.id, 'siap', 'Siap Diambil')
                        }
                        className="min-h-touch bg-sky-600 font-semibold text-white hover:bg-sky-500"
                      >
                        {isBusy ? (
                          <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                        ) : (
                          <PackageCheck className="mr-1.5 h-4 w-4" />
                        )}
                        Siap Diambil
                      </Button>
                    )}

                    {normStatus === 'siap' && (
                      <Button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          updateOrderStatus(order.id, 'selesai', 'Selesai')
                        }
                        className="min-h-touch bg-emerald-600 font-semibold text-white hover:bg-emerald-500"
                      >
                        {isBusy ? (
                          <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                        ) : (
                          <Check className="mr-1.5 h-4 w-4" />
                        )}
                        Selesai
                      </Button>
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Modal Bukti QRIS */}
      <Dialog
        open={proofModal.open}
        onOpenChange={(open) => setProofModal((p) => ({ ...p, open }))}
      >
        <DialogContent className="border-stone-200 bg-white text-stone-900 dark:border-white/10 dark:bg-zinc-900 dark:text-white sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-playfair text-xl text-stone-900 dark:text-white">
              Bukti Pembayaran QRIS — {proofModal.queueNumber || 'Antrean'}
            </DialogTitle>
            <DialogDescription className="text-stone-600 dark:text-zinc-300">
              Pelanggan: {proofModal.customerName}
              {proofModal.customerPhone ? ` · ${proofModal.customerPhone}` : ''}
            </DialogDescription>
          </DialogHeader>

          {proofModal.url ? (
            <div className="space-y-3">
              <div className="overflow-hidden rounded-2xl border border-stone-200 bg-stone-100 p-2 dark:border-white/10 dark:bg-black/40">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={proofModal.url}
                  alt={`Bukti QRIS ${proofModal.queueNumber || ''}`}
                  className="mx-auto max-h-[65dvh] w-auto rounded-xl object-contain"
                />
              </div>
              <a
                href={proofModal.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-seblak-orange hover:underline dark:text-seblak-amber"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Buka gambar di tab baru
              </a>
            </div>
          ) : (
            <div className="rounded-xl border border-stone-200 bg-stone-50 p-6 text-center text-sm text-stone-600 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300">
              Belum ada gambar bukti transfer yang diunggah.
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
