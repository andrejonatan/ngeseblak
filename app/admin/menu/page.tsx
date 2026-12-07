'use client';

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
  Edit3,
  Loader2,
  Plus,
  RefreshCw,
  Soup,
  Sparkles,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { formatRupiah } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

type MenuRow = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  is_available: boolean;
  created_at: string;
};

type ToppingRow = {
  id: string;
  name: string;
  price: number;
  ingredient_id: string | null;
  is_available: boolean;
};

type IngredientOption = {
  id: string;
  name: string;
  unit: string;
};

function getErrMsg(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) return err.message;
  if (err && typeof err === 'object' && 'message' in err) {
    const m = (err as { message?: unknown }).message;
    if (typeof m === 'string' && m.trim()) return m;
  }
  return fallback;
}

export default function AdminMenuPage() {
  const [activeTab, setActiveTab] = useState<'menus' | 'toppings'>('menus');
  const [menus, setMenus] = useState<MenuRow[]>([]);
  const [toppings, setToppings] = useState<ToppingRow[]>([]);
  const [ingredients, setIngredients] = useState<IngredientOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Menu Modal State
  const [menuModalOpen, setMenuModalOpen] = useState(false);
  const [editingMenu, setEditingMenu] = useState<MenuRow | null>(null);
  const [menuName, setMenuName] = useState('');
  const [menuDesc, setMenuDesc] = useState('');
  const [menuPrice, setMenuPrice] = useState('');
  const [menuImgUrl, setMenuImgUrl] = useState('');
  const [savingMenu, setSavingMenu] = useState(false);

  // Topping Modal State
  const [toppingModalOpen, setToppingModalOpen] = useState(false);
  const [editingTopping, setEditingTopping] = useState<ToppingRow | null>(null);
  const [toppingName, setToppingName] = useState('');
  const [toppingPrice, setToppingPrice] = useState('');
  const [toppingIngredientId, setToppingIngredientId] = useState<string>('none');
  const [savingTopping, setSavingTopping] = useState(false);

  // Delete Confirm State
  const [deleteTarget, setDeleteTarget] = useState<{
    kind: 'menu' | 'topping';
    id: string;
    name: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [menusRes, toppingsRes, ingRes] = await Promise.all([
        supabase
          .from('menus')
          .select('id, name, description, price, image_url, is_available, created_at')
          .order('created_at', { ascending: true }),
        supabase
          .from('toppings')
          .select('id, name, price, ingredient_id, is_available')
          .order('price', { ascending: true }),
        supabase
          .from('ingredients')
          .select('id, name, unit')
          .order('name', { ascending: true }),
      ]);

      if (menusRes.error) throw menusRes.error;
      if (toppingsRes.error) throw toppingsRes.error;
      if (ingRes.error) throw ingRes.error;

      setMenus((menusRes.data as MenuRow[]) ?? []);
      setToppings((toppingsRes.data as ToppingRow[]) ?? []);
      setIngredients((ingRes.data as IngredientOption[]) ?? []);
    } catch (err: unknown) {
      toast.error(getErrMsg(err, 'Gagal memuat data menu & topping.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // ─── Menu Handlers ────────────────────────────────────────────────────────
  function openAddMenuModal() {
    setEditingMenu(null);
    setMenuName('');
    setMenuDesc('');
    setMenuPrice('15000');
    setMenuImgUrl('');
    setMenuModalOpen(true);
  }

  function openEditMenuModal(menu: MenuRow) {
    setEditingMenu(menu);
    setMenuName(menu.name);
    setMenuDesc(menu.description || '');
    setMenuPrice(String(menu.price));
    setMenuImgUrl(menu.image_url || '');
    setMenuModalOpen(true);
  }

  async function toggleMenuAvailability(menu: MenuRow, checked: boolean) {
    setBusyId(menu.id);
    try {
      const { error } = await supabase
        .from('menus')
        .update({ is_available: checked })
        .eq('id', menu.id);

      if (error) throw error;
      setMenus((prev) =>
        prev.map((m) =>
          m.id === menu.id ? { ...m, is_available: checked } : m
        )
      );
      toast.success(
        `${menu.name} diubah menjadi ${checked ? 'Tersedia' : 'Habis'}.`
      );
    } catch (err: unknown) {
      toast.error(getErrMsg(err, 'Gagal mengubah ketersediaan menu.'));
    } finally {
      setBusyId(null);
    }
  }

  async function handleSaveMenu(e: React.FormEvent) {
    e.preventDefault();
    const priceNum = Number(menuPrice);
    if (!menuName.trim()) {
      toast.error('Nama menu wajib diisi.');
      return;
    }
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      toast.error('Harga menu harus lebih dari 0.');
      return;
    }

    setSavingMenu(true);
    try {
      if (editingMenu) {
        const { error } = await supabase
          .from('menus')
          .update({
            name: menuName.trim(),
            description: menuDesc.trim() || null,
            price: priceNum,
            image_url: menuImgUrl.trim() || null,
          })
          .eq('id', editingMenu.id);

        if (error) throw error;
        toast.success(`Menu "${menuName.trim()}" berhasil diperbarui.`);
      } else {
        const { error } = await supabase.from('menus').insert({
          name: menuName.trim(),
          description: menuDesc.trim() || null,
          price: priceNum,
          image_url: menuImgUrl.trim() || null,
          is_available: true,
        });

        if (error) throw error;
        toast.success(`Menu baru "${menuName.trim()}" berhasil ditambahkan.`);
      }

      setMenuModalOpen(false);
      await loadAll();
    } catch (err: unknown) {
      toast.error(getErrMsg(err, 'Gagal menyimpan data menu.'));
    } finally {
      setSavingMenu(false);
    }
  }

  // ─── Topping Handlers ─────────────────────────────────────────────────────
  function openAddToppingModal() {
    setEditingTopping(null);
    setToppingName('');
    setToppingPrice('3000');
    setToppingIngredientId('none');
    setToppingModalOpen(true);
  }

  function openEditToppingModal(t: ToppingRow) {
    setEditingTopping(t);
    setToppingName(t.name);
    setToppingPrice(String(t.price));
    setToppingIngredientId(t.ingredient_id || 'none');
    setToppingModalOpen(true);
  }

  async function toggleToppingAvailability(t: ToppingRow, checked: boolean) {
    setBusyId(t.id);
    try {
      const { error } = await supabase
        .from('toppings')
        .update({ is_available: checked })
        .eq('id', t.id);

      if (error) throw error;
      setToppings((prev) =>
        prev.map((row) =>
          row.id === t.id ? { ...row, is_available: checked } : row
        )
      );
      toast.success(
        `Topping ${t.name} diubah menjadi ${checked ? 'Tersedia' : 'Habis'}.`
      );
    } catch (err: unknown) {
      toast.error(getErrMsg(err, 'Gagal mengubah ketersediaan topping.'));
    } finally {
      setBusyId(null);
    }
  }

  async function handleSaveTopping(e: React.FormEvent) {
    e.preventDefault();
    const priceNum = Number(toppingPrice);
    if (!toppingName.trim()) {
      toast.error('Nama topping wajib diisi.');
      return;
    }
    if (!Number.isFinite(priceNum) || priceNum < 0) {
      toast.error('Harga topping harus angka >= 0.');
      return;
    }

    const ingId = toppingIngredientId === 'none' ? null : toppingIngredientId;

    setSavingTopping(true);
    try {
      if (editingTopping) {
        const { error } = await supabase
          .from('toppings')
          .update({
            name: toppingName.trim(),
            price: priceNum,
            ingredient_id: ingId,
          })
          .eq('id', editingTopping.id);

        if (error) throw error;
        toast.success(`Topping "${toppingName.trim()}" berhasil diperbarui.`);
      } else {
        const { error } = await supabase.from('toppings').insert({
          name: toppingName.trim(),
          price: priceNum,
          ingredient_id: ingId,
          is_available: true,
        });

        if (error) throw error;
        toast.success(`Topping baru "${toppingName.trim()}" ditambahkan.`);
      }

      setToppingModalOpen(false);
      await loadAll();
    } catch (err: unknown) {
      toast.error(getErrMsg(err, 'Gagal menyimpan data topping.'));
    } finally {
      setSavingTopping(false);
    }
  }

  // ─── Delete Handler ───────────────────────────────────────────────────────
  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const table = deleteTarget.kind === 'menu' ? 'menus' : 'toppings';
      const { error } = await supabase
        .from(table)
        .delete()
        .eq('id', deleteTarget.id);

      if (error) throw error;
      toast.success(
        `${deleteTarget.kind === 'menu' ? 'Menu' : 'Topping'} "${
          deleteTarget.name
        }" berhasil dihapus.`
      );
      setDeleteTarget(null);
      await loadAll();
    } catch (err: unknown) {
      toast.error(
        getErrMsg(
          err,
          'Gagal menghapus data. Pastikan tidak terikat pada riwayat pesanan aktif.'
        )
      );
    } finally {
      setDeleting(false);
    }
  }

  function getIngredientName(id: string | null): string | null {
    if (!id) return null;
    const found = ingredients.find((i) => i.id === id);
    return found ? `${found.name} (${found.unit})` : null;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-playfair text-2xl font-bold text-stone-900 dark:text-white sm:text-3xl">
            Kelola{' '}
            <span className="text-seblak-orange dark:text-seblak-amber">
              Menu &amp; Topping
            </span>
          </h1>
          <p className="mt-1 text-sm text-stone-600 dark:text-zinc-300">
            Tambah, edit, hapus, atau atur status ketersediaan paket seblak dan
            topping tambahan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={loadAll}
            disabled={loading}
            className="min-h-touch border-stone-200 bg-white text-stone-700 shadow-sm hover:border-seblak-orange hover:text-seblak-orange dark:border-white/10 dark:bg-zinc-900 dark:text-white"
          >
            <RefreshCw
              className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`}
            />
            Refresh
          </Button>
          {activeTab === 'menus' ? (
            <Button
              type="button"
              onClick={openAddMenuModal}
              className="min-h-touch bg-gradient-to-r from-seblak-red to-seblak-orange font-semibold text-white hover:opacity-90"
            >
              <Plus className="mr-2 h-4 w-4" />
              Tambah Menu Baru
            </Button>
          ) : (
            <Button
              type="button"
              onClick={openAddToppingModal}
              className="min-h-touch bg-gradient-to-r from-seblak-red to-seblak-orange font-semibold text-white hover:opacity-90"
            >
              <Plus className="mr-2 h-4 w-4" />
              Tambah Topping Baru
            </Button>
          )}
        </div>
      </div>

      {/* Tabs: Paket Menu vs Topping */}
      <Tabs
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as 'menus' | 'toppings')}
      >
        <TabsList className="h-auto w-full flex-wrap justify-start gap-2 bg-transparent p-0">
          <TabsTrigger
            value="menus"
            className="min-h-touch rounded-xl border border-stone-200 bg-white px-4 text-xs font-medium text-stone-700 shadow-sm data-[state=active]:border-seblak-orange data-[state=active]:bg-orange-50 data-[state=active]:text-seblak-orange dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-200 dark:data-[state=active]:bg-seblak-orange/20 dark:data-[state=active]:text-seblak-amber sm:text-sm"
          >
            <UtensilsCrossed className="mr-2 h-4 w-4" />
            Paket Menu ({menus.length})
          </TabsTrigger>
          <TabsTrigger
            value="toppings"
            className="min-h-touch rounded-xl border border-stone-200 bg-white px-4 text-xs font-medium text-stone-700 shadow-sm data-[state=active]:border-seblak-orange data-[state=active]:bg-orange-50 data-[state=active]:text-seblak-orange dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-200 dark:data-[state=active]:bg-seblak-orange/20 dark:data-[state=active]:text-seblak-amber sm:text-sm"
          >
            <Sparkles className="mr-2 h-4 w-4" />
            Topping Tambahan ({toppings.length})
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Paket Menu */}
        <TabsContent value="menus" className="mt-5">
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-14 text-sm text-stone-600 dark:text-zinc-300">
              <Loader2 className="h-8 w-8 animate-spin text-seblak-orange dark:text-seblak-amber" />
              Memuat daftar menu...
            </div>
          ) : menus.length === 0 ? (
            <Card className="border border-stone-200 bg-white p-8 text-center shadow-sm dark:border-white/10 dark:bg-zinc-900">
              <UtensilsCrossed className="mx-auto h-10 w-10 text-stone-300 dark:text-zinc-600" />
              <p className="mt-3 text-sm text-stone-600 dark:text-zinc-300">
                Belum ada menu seblak di database.
              </p>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {menus.map((menu) => {
                const isBusy = busyId === menu.id;
                return (
                  <Card
                    key={menu.id}
                    className="flex flex-col justify-between border border-stone-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-zinc-900"
                  >
                    <div className="flex gap-4">
                      <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-stone-200 bg-orange-50/60 dark:border-white/10 dark:bg-zinc-950">
                        {menu.image_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={menu.image_url}
                            alt={menu.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Soup className="h-8 w-8 text-seblak-orange/50 dark:text-seblak-amber/50" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h2 className="truncate font-playfair text-lg font-bold text-stone-900 dark:text-white">
                            {menu.name}
                          </h2>
                          <Badge
                            variant="outline"
                            className={
                              menu.is_available
                                ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300'
                                : 'border-red-300 bg-red-50 text-red-700 dark:border-red-500/40 dark:bg-red-500/15 dark:text-red-300'
                            }
                          >
                            {menu.is_available ? 'Tersedia' : 'Habis'}
                          </Badge>
                        </div>
                        <div className="mt-1 text-base font-bold text-seblak-orange dark:text-seblak-amber">
                          {formatRupiah(menu.price)}
                        </div>
                        <p className="mt-1.5 line-clamp-2 text-xs text-stone-600 dark:text-zinc-300">
                          {menu.description || 'Tidak ada deskripsi.'}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 pt-3.5 dark:border-white/10">
                      <div className="flex items-center gap-2.5">
                        <Switch
                          checked={menu.is_available}
                          disabled={isBusy}
                          onCheckedChange={(checked) =>
                            toggleMenuAvailability(menu, checked)
                          }
                          className="data-[state=checked]:bg-seblak-orange"
                        />
                        <span className="text-xs font-medium text-stone-700 dark:text-zinc-200">
                          {menu.is_available
                            ? 'Aktif / Tersedia'
                            : 'Nonaktif / Habis'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openEditMenuModal(menu)}
                          className="h-8 border-stone-200 bg-white text-xs text-stone-700 hover:border-seblak-orange hover:text-seblak-orange dark:border-white/10 dark:bg-zinc-950 dark:text-white dark:hover:text-seblak-amber"
                        >
                          <Edit3 className="mr-1 h-3.5 w-3.5" />
                          Edit
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            setDeleteTarget({
                              kind: 'menu',
                              id: menu.id,
                              name: menu.name,
                            })
                          }
                          className="h-8 border-red-200 bg-red-50 text-xs text-red-600 hover:bg-red-100 hover:text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20 dark:hover:text-red-300"
                        >
                          <Trash2 className="mr-1 h-3.5 w-3.5" />
                          Hapus
                        </Button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* Tab 2: Topping Tambahan */}
        <TabsContent value="toppings" className="mt-5">
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-14 text-sm text-stone-600 dark:text-zinc-300">
              <Loader2 className="h-8 w-8 animate-spin text-seblak-orange dark:text-seblak-amber" />
              Memuat daftar topping...
            </div>
          ) : toppings.length === 0 ? (
            <Card className="border border-stone-200 bg-white p-8 text-center shadow-sm dark:border-white/10 dark:bg-zinc-900">
              <Sparkles className="mx-auto h-10 w-10 text-stone-300 dark:text-zinc-600" />
              <p className="mt-3 text-sm text-stone-600 dark:text-zinc-300">
                Belum ada topping tambahan di database.
              </p>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {toppings.map((t) => {
                const isBusy = busyId === t.id;
                const linkedIng = getIngredientName(t.ingredient_id);
                return (
                  <Card
                    key={t.id}
                    className="flex flex-col justify-between border border-stone-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-zinc-900"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-playfair text-lg font-bold text-stone-900 dark:text-white">
                          {t.name}
                        </h3>
                        <Badge
                          variant="outline"
                          className={
                            t.is_available
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300'
                              : 'border-red-300 bg-red-50 text-red-700 dark:border-red-500/40 dark:bg-red-500/15 dark:text-red-300'
                          }
                        >
                          {t.is_available ? 'Tersedia' : 'Habis'}
                        </Badge>
                      </div>
                      <div className="mt-1 text-base font-bold text-seblak-orange dark:text-seblak-amber">
                        +{formatRupiah(t.price)}
                      </div>
                      <p className="mt-2 text-xs text-stone-500 dark:text-zinc-400">
                        Relasi stok:{' '}
                        <span className="font-medium text-stone-700 dark:text-zinc-200">
                          {linkedIng || 'Tidak ditautkan'}
                        </span>
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 pt-3.5 dark:border-white/10">
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={t.is_available}
                          disabled={isBusy}
                          onCheckedChange={(checked) =>
                            toggleToppingAvailability(t, checked)
                          }
                          className="data-[state=checked]:bg-seblak-orange"
                        />
                        <span className="text-xs text-stone-700 dark:text-zinc-200">
                          {t.is_available ? 'Tersedia' : 'Habis'}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openEditToppingModal(t)}
                          className="h-8 border-stone-200 bg-white text-xs text-stone-700 hover:border-seblak-orange hover:text-seblak-orange dark:border-white/10 dark:bg-zinc-950 dark:text-white dark:hover:text-seblak-amber"
                        >
                          <Edit3 className="mr-1 h-3.5 w-3.5" />
                          Edit
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            setDeleteTarget({
                              kind: 'topping',
                              id: t.id,
                              name: t.name,
                            })
                          }
                          className="h-8 border-red-200 bg-red-50 text-xs text-red-600 hover:bg-red-100 hover:text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20 dark:hover:text-red-300"
                        >
                          <Trash2 className="mr-1 h-3.5 w-3.5" />
                          Hapus
                        </Button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Modal Tambah / Edit Menu */}
      <Dialog open={menuModalOpen} onOpenChange={setMenuModalOpen}>
        <DialogContent className="border-stone-200 bg-white text-stone-900 dark:border-white/10 dark:bg-zinc-900 dark:text-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-playfair text-xl text-stone-900 dark:text-white">
              {editingMenu
                ? `Edit Menu: ${editingMenu.name}`
                : 'Tambah Menu Baru'}
            </DialogTitle>
            <DialogDescription className="text-stone-600 dark:text-zinc-300">
              Lengkapi nama, deskripsi, dan harga paket seblak.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveMenu} className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="menu-name">Nama Menu</Label>
              <Input
                id="menu-name"
                required
                value={menuName}
                onChange={(e) => setMenuName(e.target.value)}
                placeholder="Contoh: Seblak Tulang Spesial"
                className="min-h-touch border-stone-200 bg-stone-50 text-stone-900 focus-visible:ring-seblak-orange dark:border-white/10 dark:bg-zinc-950 dark:text-white"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="menu-price">Harga (Rp)</Label>
              <Input
                id="menu-price"
                type="number"
                min={500}
                required
                value={menuPrice}
                onChange={(e) => setMenuPrice(e.target.value)}
                placeholder="Contoh: 15000"
                className="min-h-touch border-stone-200 bg-stone-50 text-stone-900 focus-visible:ring-seblak-orange dark:border-white/10 dark:bg-zinc-950 dark:text-white"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="menu-desc">Deskripsi</Label>
              <Textarea
                id="menu-desc"
                rows={3}
                value={menuDesc}
                onChange={(e) => setMenuDesc(e.target.value)}
                placeholder="Isian paket seblak..."
                className="border-stone-200 bg-stone-50 text-sm text-stone-900 focus-visible:ring-seblak-orange dark:border-white/10 dark:bg-zinc-950 dark:text-white"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="menu-img">
                URL Gambar{' '}
                <span className="text-xs font-normal text-stone-500 dark:text-zinc-400">
                  (Opsional)
                </span>
              </Label>
              <Input
                id="menu-img"
                value={menuImgUrl}
                onChange={(e) => setMenuImgUrl(e.target.value)}
                placeholder="https://..."
                className="min-h-touch border-stone-200 bg-stone-50 text-stone-900 focus-visible:ring-seblak-orange dark:border-white/10 dark:bg-zinc-950 dark:text-white"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setMenuModalOpen(false)}
                className="border-stone-200 bg-stone-50 text-stone-700 dark:border-white/10 dark:bg-zinc-950 dark:text-white"
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={savingMenu}
                className="bg-gradient-to-r from-seblak-red to-seblak-orange font-semibold text-white hover:opacity-90"
              >
                {savingMenu ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Menyimpan...
                  </>
                ) : (
                  'Simpan Menu'
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal Tambah / Edit Topping */}
      <Dialog open={toppingModalOpen} onOpenChange={setToppingModalOpen}>
        <DialogContent className="border-stone-200 bg-white text-stone-900 dark:border-white/10 dark:bg-zinc-900 dark:text-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-playfair text-xl text-stone-900 dark:text-white">
              {editingTopping
                ? `Edit Topping: ${editingTopping.name}`
                : 'Tambah Topping Baru'}
            </DialogTitle>
            <DialogDescription className="text-stone-600 dark:text-zinc-300">
              Atur nama, harga tambahan, dan relasi bahan baku (opsional untuk
              pengurangan stok otomatis).
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveTopping} className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="top-name">Nama Topping</Label>
              <Input
                id="top-name"
                required
                value={toppingName}
                onChange={(e) => setToppingName(e.target.value)}
                placeholder="Contoh: Jamur Enoki"
                className="min-h-touch border-stone-200 bg-stone-50 text-stone-900 focus-visible:ring-seblak-orange dark:border-white/10 dark:bg-zinc-950 dark:text-white"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="top-price">Harga Tambahan (Rp)</Label>
              <Input
                id="top-price"
                type="number"
                min={0}
                required
                value={toppingPrice}
                onChange={(e) => setToppingPrice(e.target.value)}
                placeholder="Contoh: 3000"
                className="min-h-touch border-stone-200 bg-stone-50 text-stone-900 focus-visible:ring-seblak-orange dark:border-white/10 dark:bg-zinc-950 dark:text-white"
              />
            </div>

            <div className="space-y-2">
              <Label>Bahan Baku Terkait (Opsional)</Label>
              <Select
                value={toppingIngredientId}
                onValueChange={setToppingIngredientId}
              >
                <SelectTrigger className="min-h-touch border-stone-200 bg-stone-50 text-stone-900 dark:border-white/10 dark:bg-zinc-950 dark:text-white">
                  <SelectValue placeholder="Pilih bahan baku" />
                </SelectTrigger>
                <SelectContent className="border-stone-200 bg-white text-stone-900 dark:border-white/10 dark:bg-zinc-900 dark:text-white">
                  <SelectItem value="none">Tidak ditautkan</SelectItem>
                  {ingredients.map((ing) => (
                    <SelectItem key={ing.id} value={ing.id}>
                      {ing.name} ({ing.unit})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setToppingModalOpen(false)}
                className="border-stone-200 bg-stone-50 text-stone-700 dark:border-white/10 dark:bg-zinc-950 dark:text-white"
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={savingTopping}
                className="bg-gradient-to-r from-seblak-red to-seblak-orange font-semibold text-white hover:opacity-90"
              >
                {savingTopping ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Menyimpan...
                  </>
                ) : (
                  'Simpan Topping'
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal Konfirmasi Hapus */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent className="border-stone-200 bg-white text-stone-900 dark:border-white/10 dark:bg-zinc-900 dark:text-white sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-playfair text-lg text-red-600 dark:text-red-400">
              Hapus {deleteTarget?.kind === 'menu' ? 'Menu' : 'Topping'}?
            </DialogTitle>
            <DialogDescription className="text-stone-600 dark:text-zinc-300">
              <strong>{deleteTarget?.name}</strong> akan dihapus permanen dari
              database.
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
                'Ya, Hapus'
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
