export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getTodayWIB(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export const SPICY_LABELS: Record<number, string> = {
  0: 'Tidak Pedas',
  1: 'Sedikit Pedas',
  2: 'Pedas Sedang',
  3: 'Pedas',
  4: 'Sangat Pedas',
  5: 'Super Pedas',
};
