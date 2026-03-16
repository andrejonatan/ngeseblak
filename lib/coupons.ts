import { z } from 'zod';

export const CouponSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9_-]{3,20}$/);

export type CouponResult =
  | { ok: true; code: string; discountInr: number; message: string }
  | { ok: false; code: string | null; discountInr: 0; message: string };

const coupons: Record<
  string,
  { type: 'flat' | 'percent'; value: number; minSubtotal?: number; maxDiscount?: number }
> = {
  BLOSSOM100: { type: 'flat', value: 100, minSubtotal: 499 },
  GOLD10: { type: 'percent', value: 10, minSubtotal: 799, maxDiscount: 250 },
};

export function validateCoupon(codeRaw: string, subtotalInr: number): CouponResult {
  const parsed = CouponSchema.safeParse(codeRaw);
  if (!parsed.success) {
    return { ok: false, code: null, discountInr: 0, message: 'Enter a valid coupon code.' };
  }

  const code = parsed.data;
  const rule = coupons[code];
  if (!rule) return { ok: false, code, discountInr: 0, message: 'Coupon not found.' };
  if (rule.minSubtotal && subtotalInr < rule.minSubtotal) {
    return {
      ok: false,
      code,
      discountInr: 0,
      message: `Add items worth ₹${rule.minSubtotal - subtotalInr} more to apply this coupon.`,
    };
  }

  const discount =
    rule.type === 'flat'
      ? rule.value
      : Math.floor((subtotalInr * rule.value) / 100);
  const capped = rule.maxDiscount ? Math.min(discount, rule.maxDiscount) : discount;
  const finalDiscount = Math.max(0, Math.min(subtotalInr, capped));

  if (finalDiscount <= 0) {
    return { ok: false, code, discountInr: 0, message: 'Coupon is not applicable.' };
  }

  return { ok: true, code, discountInr: finalDiscount, message: `Coupon applied: -₹${finalDiscount}` };
}

