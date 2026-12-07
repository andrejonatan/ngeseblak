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
  Phone,
  Plus,
  QrCode,
  ShoppingBag,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { useCartStore } from '@/lib/cart/store';
import { formatRupiah, getTodayWIB } from '@/lib/format';
import {
  getGuestContact,
  saveGuestContact,
  saveGuestOrderId,
} from '@/lib/guest-orders';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [qrisSrc, setQrisSrc] = useState('/qris-merchant.jpeg');

  useEffect(() => {
    setMounted(true);
    const saved = getGuestContact();
    if (saved.customerName) setCustomerName(saved.customerName);
    if (saved.customerPhone) setCustomerPhone(saved.customerPhone);
  }, []);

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

  const trimmedName = customerName.trim();
  const trimmedPhone = customerPhone.trim();
  const phoneDigits = trimmedPhone.replace(/\D/g, '');
  const isFormValid =
    trimmedName.length >= 2 && phoneDigits.length >= 8 && Boolean(proofFile);

  async function handleSubmitOrder() {
    if (lines.length === 0) {
      toast.error('Keranjang masih kosong. Pilih menu terlebih dahulu.');
      return;
    }
    if (trimmedName.length < 2) {
      toast.error('Atas Nama Pesanan wajib diisi (minimal 2 karakter).');
      return;
    }
    if (phoneDigits.length < 8) {
      toast.error('Nomor HP / WhatsApp wajib diisi dengan benar.');
      return;
    }
    if (!proofFile) {
      toast.error(
        'Harap upload screenshot bukti pembayaran QRIS terlebih dahulu.'
      );
      return;
    }

    setSubmitting(true);
    try {
      // 1. Upload bukti bayar ke bucket payment-proofs
      const fileExt = proofFile.name.split('.').pop()?.toLowerCase() || 'jpg';
      const filePath = `guest/${Date.now()}-${Math.random()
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

      // 2. Insert ke tabel orders dengan user_id: null + data pelanggan guest
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: null,
          customer_name: trimmedName,
          customer_phone: trimmedPhone,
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

      // 4. Simpan ID pesanan & kontak ke localStorage, kosongkan keranjang, arahkan ke /orders
      saveGuestOrderId(orderData.id);
      saveGuestContact(trimmedName, trimmedPhone);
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
        <Loader2 className="h-8 w-8 animate-spin text-seblak-orange dark:text-seblak-amber" />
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
            className="inline-flex items-center gap-1.5 text-sm text-stone-600 transition hover:text-seblak-orange dark:text-zinc-300 dark:hover:text-seblak-amber"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Menu
          </Link>
          <h1 className="mt-3 font-playfair text-3xl font-bold text-stone-900 dark:text-white sm:text-4xl">
            Checkout <span className="text-seblak-orange dark:text-seblak-amber">QRIS</span>
          </h1>
          <p className="mt-1.5 text-sm text-stone-600 dark:text-zinc-300">
            Isi nama pemesan &amp; nomor WhatsApp, scan QRIS Warung Seblak Ibu
            Mimin Aminah, dan upload bukti pembayaran.
          </p>
        </motion.div>

        {lines.length === 0 ? (
          <Card className="mt-8 border border-stone-200 bg-white p-8 text-center shadow-sm dark:border-white/10 dark:bg-zinc-900">
            <ShoppingBag className="mx-auto h-10 w-10 text-stone-300 dark:text-zinc-600" />
            <h2 className="mt-3 font-playfair text-xl font-semibold text-stone-900 dark:text-white">
              Keranjangmu masih kosong
            </h2>
            <p className="mt-1 text-sm text-stone-600 dark:text-zinc-300">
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
            {/* Left Column: Ringkasan Pesanan + Form Data Pemesan */}
            <div className="space-y-4">
              {/* Data Pemesan (Wajib) */}
              <Card className="border border-stone-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-zinc-900">
                <div className="flex items-center gap-2">
                  <User className="h-5 w-5 text-seblak-orange dark:text-seblak-amber" />
                  <h2 className="font-playfair text-lg font-semibold text-stone-900 dark:text-white">
                    Data Pemesan
                  </h2>
                </div>
                <p className="mt-1 text-xs text-stone-600 dark:text-zinc-300">
                  Lengkapi data berikut agar pesananmu mudah dipanggil dan
                  dilacak tanpa perlu login.
                </p>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="customer_name"
                      className="text-sm font-medium text-stone-800 dark:text-zinc-200"
                    >
                      Atas Nama Pesanan <span className="text-red-500">*</span>
                    </Label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400 dark:text-zinc-500" />
                      <Input
                        id="customer_name"
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Contoh: Budi Santoso"
                        className="min-h-touch border-stone-200 bg-stone-50 pl-10 text-stone-900 placeholder:text-stone-400 focus-visible:ring-seblak-orange dark:border-white/10 dark:bg-zinc-950 dark:text-white dark:placeholder:text-zinc-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="customer_phone"
                      className="text-sm font-medium text-stone-800 dark:text-zinc-200"
                    >
                      Nomor HP / WhatsApp <span className="text-red-500">*</span>
                    </Label>
                    <div className="relative">
                      <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400 dark:text-zinc-500" />
                      <Input
                        id="customer_phone"
                        type="tel"
                        required
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="Contoh: 081234567890"
                        className="min-h-touch border-stone-200 bg-stone-50 pl-10 text-stone-900 placeholder:text-stone-400 focus-visible:ring-seblak-orange dark:border-white/10 dark:bg-zinc-950 dark:text-white dark:placeholder:text-zinc-500"
                      />
                    </div>
                    <p className="text-[11px] text-stone-500 dark:text-zinc-400">
                      Untuk konfirmasi jika ada kendala pada pesanan
                    </p>
                  </div>
                </div>
              </Card>

              {/* Ringkasan Pesanan */}
              <Card className="border border-stone-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-zinc-900">
                <div className="flex items-center justify-between">
                  <h2 className="font-playfair text-lg font-semibold text-stone-900 dark:text-white">
                    Ringkasan Pesanan
                  </h2>
                  <span className="text-xs text-stone-500 dark:text-zinc-400">
                    {lines.length} varian item
                  </span>
                </div>
                <Separator className="my-4 bg-stone-200 dark:bg-white/10" />

                <div className="space-y-3">
                  {lines.map((line) => (
                    <div
                      key={line.itemId}
                      className="rounded-xl border border-stone-200 bg-stone-50 p-3.5 dark:border-white/10 dark:bg-white/5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-semibold text-stone-900 dark:text-white">
                            {line.name}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                            <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 font-medium text-seblak-red dark:bg-seblak-red/20 dark:text-seblak-warm">
                              <Flame className="h-3 w-3" />
                              Level {line.spicyLevel ?? 0}
                            </span>
                            <span className="text-stone-500 dark:text-zinc-400">
                              {formatRupiah(line.unitPrice)} / porsi
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => remove(line.itemId)}
                          className="rounded-lg p-1.5 text-stone-400 transition hover:bg-red-50 hover:text-red-600 dark:text-zinc-400 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                          aria-label={`Hapus ${line.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      {line.selectedToppings &&
                        line.selectedToppings.length > 0 && (
                          <div className="mt-2 text-xs text-stone-600 dark:text-zinc-300">
                            Topping:{' '}
                            {line.selectedToppings
                              .map(
                                (t) => `${t.name} (+${formatRupiah(t.price)})`
                              )
                              .join(', ')}
                          </div>
                        )}

                      {line.notes && (
                        <div className="mt-1 text-xs italic text-stone-500 dark:text-zinc-400">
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
                            className="h-8 w-8 border-stone-200 bg-white text-stone-700 hover:border-seblak-orange dark:border-white/10 dark:bg-zinc-950 dark:text-white"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </Button>
                          <span className="w-6 text-center text-sm font-medium text-stone-900 dark:text-white">
                            {line.qty}
                          </span>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() => inc(line.itemId)}
                            className="h-8 w-8 border-stone-200 bg-white text-stone-700 hover:border-seblak-orange dark:border-white/10 dark:bg-zinc-950 dark:text-white"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </Button>
                        </div>

                        <div className="text-sm font-bold text-seblak-orange dark:text-seblak-amber">
                          {formatRupiah(line.unitPrice * line.qty)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <Separator className="my-4 bg-stone-200 dark:bg-white/10" />
                <div className="flex items-center justify-between text-base font-bold">
                  <span className="text-stone-900 dark:text-white">Total Pembayaran</span>
                  <span className="text-xl text-seblak-orange dark:text-seblak-amber">
                    {formatRupiah(subtotal)}
                  </span>
                </div>
              </Card>
            </div>

            {/* Right Column: QRIS & Upload Bukti */}
            <div className="space-y-4">
              <Card className="border border-stone-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-zinc-900">
                <div className="flex items-center gap-2">
                  <QrCode className="h-5 w-5 text-seblak-orange dark:text-seblak-amber" />
                  <h2 className="font-playfair text-lg font-semibold text-stone-900 dark:text-white">
                    Pembayaran QRIS
                  </h2>
                </div>
                <p className="mt-1 text-xs text-stone-600 dark:text-zinc-300">
                  Scan QRIS di bawah menggunakan GoPay, OVO, DANA, ShopeePay,
                  atau Mobile Banking sebesar{' '}
                  <strong className="text-seblak-orange dark:text-seblak-amber">
                    {formatRupiah(subtotal)}
                  </strong>
                  .
                </p>

                <div className="mt-4 overflow-hidden rounded-2xl border border-stone-200 bg-white p-3 text-center dark:border-white/10">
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

                <Separator className="my-4 bg-stone-200 dark:bg-white/10" />

                {/* Upload Screenshot Bukti Bayar */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-stone-900 dark:text-white">
                      Upload Bukti Transfer <span className="text-red-500">*</span>
                    </span>
                    {proofFile && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Siap dikirim
                      </span>
                    )}
                  </div>

                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-stone-300 bg-stone-50 p-4 text-center transition hover:border-seblak-orange dark:border-white/15 dark:bg-white/5">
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
                        <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-seblak-orange dark:text-seblak-amber">
                          <Upload className="h-3.5 w-3.5" />
                          <span>Ganti gambar ({proofFile?.name})</span>
                        </div>
                      </div>
                    ) : (
                      <div className="py-3">
                        <ImagePlus className="mx-auto h-8 w-8 text-seblak-orange/80 dark:text-seblak-amber/80" />
                        <div className="mt-2 text-sm font-medium text-stone-800 dark:text-white">
                          Pilih Screenshot Bukti Bayar
                        </div>
                        <div className="mt-0.5 text-xs text-stone-500 dark:text-zinc-400">
                          Format JPG / PNG / WEBP · Maks. 5 MB
                        </div>
                      </div>
                    )}
                  </label>
                </div>

                {!isFormValid && lines.length > 0 && (
                  <p className="mt-3 text-center text-[11px] text-stone-500 dark:text-zinc-400">
                    Lengkapi Nama, Nomor HP/WA, dan upload bukti QRIS untuk
                    mengirim pesanan.
                  </p>
                )}

                <Button
                  type="button"
                  disabled={submitting || !isFormValid || lines.length === 0}
                  onClick={handleSubmitOrder}
                  className="mt-4 min-h-touch w-full bg-gradient-to-r from-seblak-red to-seblak-orange text-base font-semibold text-white shadow-lg shadow-seblak-orange/20 hover:opacity-90 disabled:opacity-50"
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
