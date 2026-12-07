'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
  AlertTriangle,
  CheckCircle2,
  Edit3,
  Loader2,
  Minus,
  Package,
  Plus,
  RefreshCw,
} from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';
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

type IngredientRow = {
  id: string;
  name: string;
  stock: number;
  min_stock: number;
  unit: string;
  updated_at: string;
};

function getErrMsg(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) return err.message;
  if (err && typeof err === 'object' && 'message' in err) {
    const m = (err as { message?: unknown }).message;
    if (typeof m === 'string' && m.trim()) return m;
  }
  return fallback;
}

export default function AdminStokPage() {
  const [items, setItems] = useState<IngredientRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<IngredientRow | null>(null);
  const [formName, setFormName] = useState('');
  const [formStock, setFormStock] = useState('0');
  const [formMinStock, setFormMinStock] = useState('5');
  const [formUnit, setFormUnit] = useState('porsi');
  const [saving, setSaving] = useState(false);

  const loadIngredients = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('ingredients')
        .select('id, name, stock, min_stock, unit, updated_at')
        .order('name', { ascending: true });

      if (error) throw error;
      setItems((data as IngredientRow[]) ?? []);
    } catch (err: unknown) {
      toast.error(getErrMsg(err, 'Gagal memuat data stok bahan baku.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadIngredients();
  }, [loadIngredients]);

  const lowStockCount = useMemo(
    () => items.filter((i) => i.stock <= i.min_stock).length,
    [items]
  );

  function openAddModal() {
    setEditing(null);
    setFormName('');
    setFormStock('10');
    setFormMinStock('5');
    setFormUnit('porsi');
    setModalOpen(true);
  }

  function openEditModal(item: IngredientRow) {
    setEditing(item);
    setFormName(item.name);
    setFormStock(String(item.stock));
    setFormMinStock(String(item.min_stock));
    setFormUnit(item.unit);
    setModalOpen(true);
  }

  async function adjustStock(item: IngredientRow, delta: number) {
    const nextStock = Math.max(0, item.stock + delta);
    if (nextStock === item.stock) return;
    setBusyId(item.id);
    try {
      const { error } = await supabase
        .from('ingredients')
        .update({
          stock: nextStock,
          updated_at: new Date().toISOString(),
        })
        .eq('id', item.id);

      if (error) throw error;

      setItems((prev) =>
        prev.map((row) =>
          row.id === item.id ? { ...row, stock: nextStock } : row
        )
      );
      toast.success(
        `Stok ${item.name} diperbarui menjadi ${nextStock} ${item.unit}.`
      );
    } catch (err: unknown) {
      toast.error(getErrMsg(err, 'Gagal memperbarui stok bahan.'));
    } finally {
      setBusyId(null);
    }
  }

  async function handleSaveModal(e: React.FormEvent) {
    e.preventDefault();
    const stockNum = Number(formStock);
    const minNum = Number(formMinStock);
    if (!formName.trim()) {
      toast.error('Nama bahan wajib diisi.');
      return;
    }
    if (!Number.isFinite(stockNum) || stockNum < 0) {
      toast.error('Jumlah stok harus angka >= 0.');
      return;
    }
    if (!Number.isFinite(minNum) || minNum < 0) {
      toast.error('Batas minimum harus angka >= 0.');
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        const { error } = await supabase
          .from('ingredients')
          .update({
            name: formName.trim(),
            stock: stockNum,
            min_stock: minNum,
            unit: formUnit.trim() || 'porsi',
            updated_at: new Date().toISOString(),
          })
          .eq('id', editing.id);

        if (error) throw error;
        toast.success(`Bahan ${formName.trim()} berhasil diperbarui.`);
      } else {
        const { error } = await supabase.from('ingredients').insert({
          name: formName.trim(),
          stock: stockNum,
          min_stock: minNum,
          unit: formUnit.trim() || 'porsi',
        });

        if (error) throw error;
        toast.success(`Bahan baru "${formName.trim()}" ditambahkan.`);
      }

      setModalOpen(false);
      await loadIngredients();
    } catch (err: unknown) {
      toast.error(getErrMsg(err, 'Gagal menyimpan data bahan baku.'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-playfair text-2xl font-bold text-stone-900 dark:text-white sm:text-3xl">
            Stok <span className="text-seblak-orange dark:text-seblak-amber">Bahan Baku</span>
          </h1>
          <p className="mt-1 text-sm text-stone-600 dark:text-zinc-300">
            Kelola stok bahan seblak dan pantau peringatan bahan yang menipis.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={loadIngredients}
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
            Tambah Bahan Baru
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="border border-stone-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-zinc-900">
          <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-zinc-400">
            <Package className="h-4 w-4 text-seblak-orange dark:text-seblak-amber" />
            Total Jenis Bahan
          </div>
          <div className="mt-2 font-playfair text-2xl font-bold text-stone-900 dark:text-white">
            {items.length} Bahan
          </div>
        </Card>

        <Card
          className={cn(
            'border p-5 shadow-sm',
            lowStockCount > 0
              ? 'border-red-200 bg-red-50 dark:border-red-500/40 dark:bg-red-500/10'
              : 'border-stone-200 bg-white dark:border-white/10 dark:bg-zinc-900'
          )}
        >
          <div className="flex items-center gap-2 text-xs text-stone-600 dark:text-zinc-300">
            <AlertTriangle
              className={cn(
                'h-4 w-4',
                lowStockCount > 0
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              )}
            />
            Peringatan Stok Menipis
          </div>
          <div
            className={cn(
              'mt-2 font-playfair text-2xl font-bold',
              lowStockCount > 0
                ? 'text-red-700 dark:text-red-300'
                : 'text-emerald-700 dark:text-emerald-300'
            )}
          >
            {lowStockCount} Bahan
          </div>
        </Card>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex flex-col items-center justify-center gap-3 py-14 text-sm text-stone-600 dark:text-zinc-300">
          <Loader2 className="h-8 w-8 animate-spin text-seblak-orange dark:text-seblak-amber" />
          Memuat data stok bahan...
        </div>
      ) : items.length === 0 ? (
        <Card className="border border-stone-200 bg-white p-8 text-center shadow-sm dark:border-white/10 dark:bg-zinc-900">
          <Package className="mx-auto h-10 w-10 text-stone-300 dark:text-zinc-600" />
          <p className="mt-3 text-sm text-stone-600 dark:text-zinc-300">
            Belum ada data bahan baku di tabel ingredients.
          </p>
        </Card>
      ) : (
        <Card className="overflow-hidden border border-stone-200 bg-white shadow-sm dark:border-white/10 dark:bg-zinc-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50 text-xs uppercase tracking-wider text-stone-500 dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-400">
                  <th className="px-4 py-3.5 font-semibold">Nama Bahan</th>
                  <th className="px-4 py-3.5 font-semibold">Sisa Stok</th>
                  <th className="px-4 py-3.5 font-semibold">Batas Minimum</th>
                  <th className="px-4 py-3.5 font-semibold">Satuan</th>
                  <th className="px-4 py-3.5 font-semibold">Status</th>
                  <th className="px-4 py-3.5 text-right font-semibold">
                    Aksi Cepat
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 dark:divide-white/10">
                {items.map((item) => {
                  const isLow = item.stock <= item.min_stock;
                  const isBusy = busyId === item.id;
                  return (
                    <tr
                      key={item.id}
                      className="transition hover:bg-stone-50 dark:hover:bg-white/5"
                    >
                      <td className="px-4 py-3.5 font-semibold text-stone-900 dark:text-white">
                        {item.name}
                      </td>
                      <td className="px-4 py-3.5 font-bold text-seblak-orange dark:text-seblak-amber">
                        {item.stock}
                      </td>
                      <td className="px-4 py-3.5 text-stone-600 dark:text-zinc-300">
                        {item.min_stock}
                      </td>
                      <td className="px-4 py-3.5 text-stone-600 dark:text-zinc-300">
                        {item.unit}
                      </td>
                      <td className="px-4 py-3.5">
                        {isLow ? (
                          <Badge
                            variant="outline"
                            className="border-red-300 bg-red-50 text-red-700 dark:border-red-500/50 dark:bg-red-500/15 dark:text-red-300"
                          >
                            <AlertTriangle className="mr-1 h-3 w-3" />
                            Stok Menipis
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300"
                          >
                            <CheckCircle2 className="mr-1 h-3 w-3" />
                            Aman
                          </Badge>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            disabled={isBusy || item.stock <= 0}
                            onClick={() => adjustStock(item, -1)}
                            className="h-8 w-8 border-stone-200 bg-white text-stone-700 hover:border-red-400 hover:text-red-600 dark:border-white/10 dark:bg-zinc-950 dark:text-white dark:hover:border-red-500/60"
                            aria-label={`Kurangi stok ${item.name}`}
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            disabled={isBusy}
                            onClick={() => adjustStock(item, 1)}
                            className="h-8 w-8 border-stone-200 bg-white text-stone-700 hover:border-seblak-orange hover:text-seblak-orange dark:border-white/10 dark:bg-zinc-950 dark:text-white"
                            aria-label={`Tambah stok ${item.name}`}
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isBusy}
                            onClick={() => openEditModal(item)}
                            className="h-8 border-stone-200 bg-white text-xs text-stone-700 hover:border-seblak-orange hover:text-seblak-orange dark:border-white/10 dark:bg-zinc-950 dark:text-white dark:hover:text-seblak-amber"
                          >
                            <Edit3 className="mr-1 h-3.5 w-3.5" />
                            Edit
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Modal Tambah / Edit Bahan */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="border-stone-200 bg-white text-stone-900 dark:border-white/10 dark:bg-zinc-900 dark:text-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-playfair text-xl text-stone-900 dark:text-white">
              {editing ? `Edit / Restock: ${editing.name}` : 'Tambah Bahan Baru'}
            </DialogTitle>
            <DialogDescription className="text-stone-600 dark:text-zinc-300">
              Isi detail stok bahan baku yang digunakan untuk racikan seblak.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveModal} className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="ing-name">Nama Bahan</Label>
              <Input
                id="ing-name"
                required
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="Contoh: Kerupuk Seblak"
                className="min-h-touch border-stone-200 bg-stone-50 text-stone-900 focus-visible:ring-seblak-orange dark:border-white/10 dark:bg-zinc-950 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="ing-stock">Sisa Stok</Label>
                <Input
                  id="ing-stock"
                  type="number"
                  min={0}
                  required
                  value={formStock}
                  onChange={(e) => setFormStock(e.target.value)}
                  className="min-h-touch border-stone-200 bg-stone-50 text-stone-900 focus-visible:ring-seblak-orange dark:border-white/10 dark:bg-zinc-950 dark:text-white"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="ing-min">Batas Minimum</Label>
                <Input
                  id="ing-min"
                  type="number"
                  min={0}
                  required
                  value={formMinStock}
                  onChange={(e) => setFormMinStock(e.target.value)}
                  className="min-h-touch border-stone-200 bg-stone-50 text-stone-900 focus-visible:ring-seblak-orange dark:border-white/10 dark:bg-zinc-950 dark:text-white"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="ing-unit">Satuan</Label>
              <Input
                id="ing-unit"
                required
                value={formUnit}
                onChange={(e) => setFormUnit(e.target.value)}
                placeholder="Contoh: porsi, pcs, butir"
                className="min-h-touch border-stone-200 bg-stone-50 text-stone-900 focus-visible:ring-seblak-orange dark:border-white/10 dark:bg-zinc-950 dark:text-white"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalOpen(false)}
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
                    Menyimpan...
                  </>
                ) : (
                  'Simpan'
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
