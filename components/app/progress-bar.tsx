'use client';

import { cn } from '@/lib/utils';

export function ProgressBar({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  const v = Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 0;
  return (
    <div className={cn('h-2 w-full overflow-hidden rounded-full bg-luxury-dark/40', className)}>
      <div
        className="h-full rounded-full bg-luxury-gold transition-[width] duration-500"
        style={{ width: `${v}%` }}
      />
    </div>
  );
}

