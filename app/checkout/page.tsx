'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import {
  ArrowLeft,
  CheckCircle2,
  Flame,
  ImagePlus,
  Loader2,
  Minus,
  Plus,
  QrCode,
  ShoppingBag,
  Trash2,
  Upload,
} from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { useCartStore } from '@/lib/cart/store';
import { formatRupiah, getTodayWIB } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

export default function CheckoutPage() {
  const router = useRouter();
  const lines = useCartStore((s) => s.lines);
  const inc = useCartStore((s) => s.inc);
  const dec = useCartStore((s) => s.dec);
  const remove = useCartStore((s) => s.remove);
  const clear = useCartStore((s) => s.clear);
  const subtotal = useCartStore((s) => s.subtotal());

  const [mounted, setMounted] = useState(false);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [qrisSrc, setQrisSrc] = useState('/qris-merchant.jpeg');

  useEffect(() => {
    setMounted(true);
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) {
        toast.error('Silakan login terlebih dahulu untuk memesan seblak.');
        router.push('/login?redirect=/checkout');
      }
    });
  }, [router]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('File harus berupa gambar (JPG, PNG, WEBP, dll).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Ukuran gambar maksimal 5 MB.');
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setProofFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    toast.success('Screenshot bukti transfer dipilih.');
  }

  async function handleSubmitOrder() {
    if (lines.length === 0) {
      toast.error('Keranjang masih kosong. Pilih menu terlebih dahulu.');
      return;
    }
    if (!proofFile) {
      toast.error('Harap upload screenshot bukti pembayaran QRIS terlebih dahulu.');
      return;
    }

    setSubmitting(true);
    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        toast.error('Sesi login tidak ditemukan. Silakan login terlebih dahulu.');
        router.push('/login?redirect=/checkout');
        return;
      }

      // 1. Upload bukti bayar ke bucket payment-proofs
      const fileExt = proofFile.name.split('.').pop()?.toLowerCase() || 'jpg';
      const filePath = `${user.id}/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('payment-proofs')
        .upload(filePath, proofFile, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) {
        throw new Error(`Gagal upload bukti bayar: ${uploadError.message}`);
      }

      const { data: urlData } = supabase.storage
        .from('payment-proofs')
        .getPublicUrl(filePath);

      const paymentProofUrl = urlData.publicUrl;

      // 2. Insert ke tabel orders (queue_number diisi otomatis oleh trigger DB)
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          order_date: getTodayWIB(),
          total_price: subtotal,
          payment_proof_url: paymentProofUrl,
        })
        .select('id, queue_number')
        .single();

      if (orderError || !orderData) {
        throw new Error(
          `Gagal menyimpan pesanan: ${orderError?.message || 'Unknown error'}`
        );
      }

      // 3. Insert semua item ke order_items (memicu trigger pengurangan stok di DB)
      const orderItemsPayload = lines.map((line) => ({
        order_id: orderData.id,
        menu_id: line.menuId || line.itemId,
        quantity: line.qty,
        spicy_level: line.spicyLevel ?? 0,
        selected_toppings: (line.selectedToppings ?? []).map((t) => ({
          id: t.id,
          name: t.name,
          price: t.price,
          ingredient_id: t.ingredient_id,
        })),
        notes: line.notes?.trim() || null,
        subtotal: line.unitPrice * line.qty,
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItemsPayload);

      if (itemsError) {
        throw new Error(
          `Pesanan dibuat, tetapi gagal menyimpan detail item: ${itemsError.message}`
        );
      }

      // 4. Kosongkan keranjang & arahkan ke /orders
      clear();
      toast.success(
        `Pesanan berhasil dikirim! Nomor antrean kamu: ${
          orderData.queue_number || 'Sedang diproses'
        }`
      );
      router.push('/orders');
      router.refresh();
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan saat mengirim pesanan.';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  if (!mounted) {
    return (
      <div className="flex min-h-[60dvh] items-center justify-center px-4">
        <Loader2 className="h-8 w-8 animate-spin text-seblak-amber" />
      </div>
    );
  }

  return (
    <div className="px-6 pb-14">
      <div className="mx-auto w-full max-w-5xl pt-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <Link
            href="/menu"
            className="inline-flex items-center gap-1.5 text-sm text-seblak-light/70 transition hover:text-seblak-amber"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Menu
          </Link>
          <h1 className="mt-3 font-playfair text-3xl font-bold text-seblak-light sm:text-4xl">
            Checkout <span className="text-seblak-amber">QRIS</span>
          </h1>
          <p className="mt-1.5 text-sm text-seblak-light/70">
            Periksa ringkasan pesanan, scan QRIS Warung Seblak Ibu Mimin Aminah,
            dan upload bukti pembayaran.
          </p>
        </motion.div>

        {lines.length === 0 ? (
          <Card className="mt-8 border border-seblak-border bg-seblak-card/70 p-8 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-seblak-light/35" />
            <h2 className="mt-3 font-playfair text-xl font-semibold text-seblak-light">
              Keranjangmu masih kosong
            </h2>
            <p className="mt-1 text-sm text-seblak-light/65">
              Yuk pilih paket seblak terlebih dahulu sebelum melakukan checkout.
            </p>
            <Link href="/menu" className="mt-5 inline-block">
              <Button className="min-h-touch bg-gradient-to-r from-seblak-red to-seblak-orange px-6 font-semibold text-white">
                Lihat Menu Seblak
              </Button>
            </Link>
          </Card>
        ) : (
          <div className="mt-6 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            {/* Left Column: Ringkasan Pesanan */}
            <div className="space-y-4">
              <Card className="border border-seblak-border bg-seblak-card/80 p-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-playfair text-lg font-semibold text-seblak-light">
                    Ringkasan Pesanan
                  </h2>
                  <span className="text-xs text-seblak-light/65">
                    {lines.length} varian item
                  </span>
                </div>
                <Separator className="my-4 bg-seblak-border" />

                <div className="space-y-3">
                  {lines.map((line) => (
                    <div
                      key={line.itemId}
                      className="rounded-xl border border-seblak-border bg-seblak-dark/50 p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-semibold text-seblak-light">
                            {line.name}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                            <span className="inline-flex items-center gap-1 rounded-full bg-seblak-red/15 px-2 py-0.5 font-medium text-seblak-warm">
                              <Flame className="h-3 w-3" />
                              Level {line.spicyLevel ?? 0}
                            </span>
                            <span className="text-seblak-light/60">
                              {formatRupiah(line.unitPrice)} / porsi
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => remove(line.itemId)}
                          className="rounded-lg p-1.5 text-seblak-light/50 transition hover:bg-red-500/10 hover:text-red-400"
                          aria-label={`Hapus ${line.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      {line.selectedToppings &&
                        line.selectedToppings.length > 0 && (
                          <div className="mt-2 text-xs text-seblak-light/75">
                            Topping:{' '}
                            {line.selectedToppings
                              .map(
                                (t) => `${t.name} (+${formatRupiah(t.price)})`
                              )
                              .join(', ')}
                          </div>
                        )}

                      {line.notes && (
                        <div className="mt-1 text-xs italic text-seblak-light/65">
                          Catatan: &ldquo;{line.notes}&rdquo;
                        </div>
                      )}

                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() => dec(line.itemId)}
                            className="h-8 w-8 border-seblak-border bg-seblak-card/60 hover:border-seblak-orange"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </Button>
                          <span className="w-6 text-center text-sm font-medium">
                            {line.qty}
                          </span>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() => inc(line.itemId)}
                            className="h-8 w-8 border-seblak-border bg-seblak-card/60 hover:border-seblak-orange"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </Button>
                        </div>

                        <div className="text-sm font-bold text-seblak-amber">
                          {formatRupiah(line.unitPrice * line.qty)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <Separator className="my-4 bg-seblak-border" />
                <div className="flex items-center justify-between text-base font-bold">
                  <span className="text-seblak-light">Total Pembayaran</span>
                  <span className="text-xl text-seblak-amber">
                    {formatRupiah(subtotal)}
                  </span>
                </div>
              </Card>
            </div>

            {/* Right Column: QRIS & Upload Bukti */}
            <div className="space-y-4">
              <Card className="border border-seblak-border bg-seblak-card/80 p-5">
                <div className="flex items-center gap-2">
                  <QrCode className="h-5 w-5 text-seblak-amber" />
                  <h2 className="font-playfair text-lg font-semibold text-seblak-light">
                    Pembayaran QRIS
                  </h2>
                </div>
                <p className="mt-1 text-xs text-seblak-light/65">
                  Scan QRIS di bawah menggunakan GoPay, OVO, DANA, ShopeePay,
                  atau Mobile Banking sebesar{' '}
                  <strong className="text-seblak-amber">
                    {formatRupiah(subtotal)}
                  </strong>
                  .
                </p>

                <div className="mt-4 overflow-hidden rounded-2xl border border-seblak-border bg-white p-3 text-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={qrisSrc}
                    alt="QRIS Warung Seblak Ibu Mimin Aminah"
                    onError={() => {
                      if (qrisSrc !== '/qris-merchant.png') {
                        setQrisSrc('/qris-merchant.png');
                      }
                    }}
                    className="mx-auto max-h-72 w-auto rounded-lg object-contain"
                  />
                </div>

                <Separator className="my-4 bg-seblak-border" />

                {/* Upload Screenshot Bukti Bayar */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-seblak-light">
                      Upload Bukti Transfer <span className="text-red-400">*</span>
                    </span>
                    {proofFile && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Siap dikirim
                      </span>
                    )}
                  </div>

                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-seblak-border bg-seblak-dark/50 p-4 text-center transition hover:border-seblak-orange">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    {previewUrl ? (
                      <div className="w-full space-y-2">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={previewUrl}
                          alt="Preview bukti transfer"
                          className="mx-auto max-h-52 rounded-xl object-contain"
                        />
                        <div className="flex items-center justify-center gap-1.5 text-xs text-seblak-amber">
                          <Upload className="h-3.5 w-3.5" />
                          <span>Ganti gambar ({proofFile?.name})</span>
                        </div>
                      </div>
                    ) : (
                      <div className="py-3">
                        <ImagePlus className="mx-auto h-8 w-8 text-seblak-amber/80" />
                        <div className="mt-2 text-sm font-medium text-seblak-light">
                          Pilih Screenshot Bukti Bayar
                        </div>
                        <div className="mt-0.5 text-xs text-seblak-light/55">
                          Format JPG / PNG / WEBP · Maks. 5 MB
                        </div>
                      </div>
                    )}
                  </label>
                </div>

                <Button
                  type="button"
                  disabled={submitting || !proofFile || lines.length === 0}
                  onClick={handleSubmitOrder}
                  className="mt-5 min-h-touch w-full bg-gradient-to-r from-seblak-red to-seblak-orange text-base font-semibold text-white shadow-lg shadow-seblak-orange/20 hover:opacity-90 disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Mengirim Pesanan...
                    </>
                  ) : (
                    `Kirim Pesanan · ${formatRupiah(subtotal)}`
                  )}
                </Button>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
