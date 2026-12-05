'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
  ArrowDownCircle,
  ArrowUpCircle,
  Loader2,
  Plus,
  RefreshCw,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { formatRupiah } from '@/lib/format';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

type FinancialRecord = {
  id: string;
  type: string;
  amount: number;
  description: string | null;
  order_id: string | null;
  recorded_at: string;
};

type PeriodFilter = 'today' | 'week' | 'month' | 'all';

function getErrMsg(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) return err.message;
  if (err && typeof err === 'object' && 'message' in err) {
    const m = (err as { message?: unknown }).message;
    if (typeof m === 'string' && m.trim()) return m;
  }
  return fallback;
}

function getWIBDateString(date: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

function isIncomeType(type: string): boolean {
  const t = (type || '').toLowerCase();
  return t === 'pemasukan' || t === 'income';
}

export default function AdminKeuanganPage() {
  const [records, setRecords] = useState<FinancialRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<PeriodFilter>('all');

  const [expenseOpen, setExpenseOpen] = useState(false);
  const [expDesc, setExpDesc] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [saving, setSaving] = useState(false);

  const loadRecords = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('financial_records')
        .select('id, type, amount, description, order_id, recorded_at')
        .order('recorded_at', { ascending: false });

      if (error) throw error;
      setRecords((data as FinancialRecord[]) ?? []);
    } catch (err: unknown) {
      toast.error(getErrMsg(err, 'Gagal memuat laporan keuangan.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  const filteredRecords = useMemo(() => {
    if (period === 'all') return records;
    const now = new Date();
    const todayStr = getWIBDateString(now);

    return records.filter((rec) => {
      const recDate = new Date(rec.recorded_at);
      const recStr = getWIBDateString(recDate);

      if (period === 'today') {
        return recStr === todayStr;
      }
      if (period === 'week') {
        const diffMs = now.getTime() - recDate.getTime();
        return diffMs <= 7 * 24 * 60 * 60 * 1000 && diffMs >= -86400000;
      }
      if (period === 'month') {
        return recStr.slice(0, 7) === todayStr.slice(0, 7);
      }
      return true;
    });
  }, [records, period]);

  const summary = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const r of filteredRecords) {
      if (isIncomeType(r.type)) income += Number(r.amount || 0);
      else expense += Number(r.amount || 0);
    }
    return {
      income,
      expense,
      net: income - expense,
    };
  }, [filteredRecords]);

  async function handleSaveExpense(e: React.FormEvent) {
    e.preventDefault();
    const amountNum = Number(expAmount);
    if (!expDesc.trim()) {
      toast.error('Keterangan pengeluaran wajib diisi.');
      return;
    }
    if (!Number.isFinite(amountNum) || amountNum <= 0) {
      toast.error('Nominal pengeluaran harus lebih dari 0.');
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase.from('financial_records').insert({
        type: 'pengeluaran',
        amount: amountNum,
        description: expDesc.trim(),
      });

      if (error) throw error;

      toast.success('Catatan pengeluaran berhasil disimpan.');
      setExpDesc('');
      setExpAmount('');
      setExpenseOpen(false);
      await loadRecords();
    } catch (err: unknown) {
      toast.error(getErrMsg(err, 'Gagal mencatat pengeluaran.'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-playfair text-2xl font-bold text-seblak-light sm:text-3xl">
            Laporan <span className="text-seblak-amber">Keuangan</span>
          </h1>
          <p className="mt-1 text-sm text-seblak-light/70">
            Rekap pemasukan otomatis dari pesanan ACC &amp; catatan pengeluaran
            operasional warung.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={loadRecords}
            disabled={loading}
            className="min-h-touch border-seblak-border bg-seblak-card/70 hover:border-seblak-orange"
          >
            <RefreshCw
              className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`}
            />
            Refresh
          </Button>
          <Button
            type="button"
            onClick={() => setExpenseOpen(true)}
            className="min-h-touch bg-gradient-to-r from-seblak-red to-seblak-orange font-semibold text-white hover:opacity-90"
          >
            <Plus className="mr-2 h-4 w-4" />
            Catat Pengeluaran
          </Button>
        </div>
      </div>

      {/* Period Filter */}
      <Tabs value={period} onValueChange={(v) => setPeriod(v as PeriodFilter)}>
        <TabsList className="h-auto w-full flex-wrap justify-start gap-2 bg-transparent p-0">
          {[
            { value: 'today', label: 'Hari Ini' },
            { value: 'week', label: 'Minggu Ini' },
            { value: 'month', label: 'Bulan Ini' },
            { value: 'all', label: 'Semua' },
          ].map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className="min-h-touch rounded-xl border border-seblak-border bg-seblak-card/60 px-4 text-xs font-medium text-seblak-light data-[state=active]:border-seblak-orange data-[state=active]:bg-seblak-orange/15 data-[state=active]:text-seblak-amber sm:text-sm"
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {/* 3 Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border border-emerald-500/30 bg-emerald-500/10 p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-300">
            <ArrowUpCircle className="h-4 w-4" />
            Total Pemasukan
          </div>
          <div className="mt-2 font-playfair text-2xl font-bold text-emerald-200">
            {formatRupiah(summary.income)}
          </div>
        </Card>

        <Card className="border border-red-500/30 bg-red-500/10 p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-red-300">
            <ArrowDownCircle className="h-4 w-4" />
            Total Pengeluaran
          </div>
          <div className="mt-2 font-playfair text-2xl font-bold text-red-200">
            {formatRupiah(summary.expense)}
          </div>
        </Card>

        <Card className="border border-seblak-orange/40 bg-seblak-card/85 p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-seblak-amber">
            <TrendingUp className="h-4 w-4" />
            Laba Bersih
          </div>
          <div
            className={cn(
              'mt-2 font-playfair text-2xl font-bold',
              summary.net >= 0 ? 'text-seblak-amber' : 'text-red-400'
            )}
          >
            {formatRupiah(summary.net)}
          </div>
        </Card>
      </div>

      {/* Transactions Table */}
      {loading ? (
        <div className="flex flex-col items-center justify-center gap-3 py-14 text-sm text-seblak-light/70">
          <Loader2 className="h-8 w-8 animate-spin text-seblak-amber" />
          Memuat transaksi keuangan...
        </div>
      ) : filteredRecords.length === 0 ? (
        <Card className="border border-seblak-border bg-seblak-card/70 p-8 text-center">
          <Wallet className="mx-auto h-10 w-10 text-seblak-light/35" />
          <p className="mt-3 text-sm text-seblak-light/70">
            Belum ada transaksi keuangan pada periode ini.
          </p>
        </Card>
      ) : (
        <Card className="overflow-hidden border border-seblak-border bg-seblak-card/85">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-seblak-border bg-seblak-dark/60 text-xs uppercase tracking-wider text-seblak-light/60">
                  <th className="px-4 py-3.5 font-semibold">Tanggal</th>
                  <th className="px-4 py-3.5 font-semibold">Keterangan</th>
                  <th className="px-4 py-3.5 font-semibold">Tipe</th>
                  <th className="px-4 py-3.5 text-right font-semibold">
                    Nominal
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-seblak-border/70">
                {filteredRecords.map((rec) => {
                  const income = isIncomeType(rec.type);
                  return (
                    <tr
                      key={rec.id}
                      className="transition hover:bg-seblak-dark/35"
                    >
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-seblak-light/75 sm:text-sm">
                        {new Date(rec.recorded_at).toLocaleString('id-ID', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="px-4 py-3.5 font-medium text-seblak-light">
                        {rec.description || (income ? 'Pemasukan' : 'Pengeluaran')}
                      </td>
                      <td className="px-4 py-3.5">
                        {income ? (
                          <Badge
                            variant="outline"
                            className="border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                          >
                            Pemasukan
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="border-red-500/40 bg-red-500/15 text-red-300"
                          >
                            Pengeluaran
                          </Badge>
                        )}
                      </td>
                      <td
                        className={cn(
                          'whitespace-nowrap px-4 py-3.5 text-right font-bold',
                          income ? 'text-emerald-300' : 'text-red-300'
                        )}
                      >
                        {income ? '+' : '-'} {formatRupiah(rec.amount)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Modal Catat Pengeluaran */}
      <Dialog open={expenseOpen} onOpenChange={setExpenseOpen}>
        <DialogContent className="border-seblak-border bg-seblak-dark text-seblak-light sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-playfair text-xl text-seblak-light">
              Catat Pengeluaran Baru
            </DialogTitle>
            <DialogDescription className="text-seblak-light/70">
              Masukkan belanja bahan baku atau biaya operasional warung.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveExpense} className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="exp-desc">Keterangan</Label>
              <Input
                id="exp-desc"
                required
                value={expDesc}
                onChange={(e) => setExpDesc(e.target.value)}
                placeholder="Contoh: Belanja cabai rawit & ceker 2 kg"
                className="min-h-touch border-seblak-border bg-seblak-card/60 text-seblak-light focus-visible:ring-seblak-orange"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="exp-amount">Nominal (Rp)</Label>
              <Input
                id="exp-amount"
                type="number"
                min={1}
                required
                value={expAmount}
                onChange={(e) => setExpAmount(e.target.value)}
                placeholder="Contoh: 50000"
                className="min-h-touch border-seblak-border bg-seblak-card/60 text-seblak-light focus-visible:ring-seblak-orange"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setExpenseOpen(false)}
                className="border-seblak-border bg-seblak-card/60"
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
                  'Simpan Pengeluaran'
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
