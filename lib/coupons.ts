import { z } from 'zod';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export const CouponSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9_-]{3,20}$/);

export type CouponResult =
  | { ok: true; code: string; discountInr: number; message: string }
  | { ok: false; code: string | null; discountInr: 0; message: string };

export async function validateCoupon(codeRaw: string, subtotalInr: number): Promise<CouponResult> {
  const parsed = CouponSchema.safeParse(codeRaw);
  if (!parsed.success) {
    return { ok: false, code: null, discountInr: 0, message: 'Enter a valid coupon code.' };
  }

  const code = parsed.data;

  try {
    const { data: coupon } = await supabase
      .from('coupons')
      .select('*')
      .eq('code', code)
      .eq('is_active', true)
      .single();

    if (!coupon) return { ok: false, code, discountInr: 0, message: 'Coupon not found or expired.' };

    // Check usage limit
    if (coupon.usage_limit && coupon.used_count >= coupon.usage_limit) {
      return { ok: false, code, discountInr: 0, message: 'Coupon usage limit reached.' };
    }

    // Check minimum order
    if (coupon.minimum_order && subtotalInr < coupon.minimum_order) {
      return {
        ok: false, code, discountInr: 0,
        message: `Add ₹${coupon.minimum_order - subtotalInr} more to use this coupon.`,
      };
    }

    // Check validity dates
    if (coupon.valid_until && new Date(coupon.valid_until) < new Date()) {
      return { ok: false, code, discountInr: 0, message: 'Coupon has expired.' };
    }

    // Calculate discount
    let discount = 0;
    if (coupon.discount_type === 'percentage') {
      discount = Math.floor((subtotalInr * coupon.discount_value) / 100);
    } else {
      discount = coupon.discount_value;
    }

    discount = Math.max(0, Math.min(subtotalInr, discount));

    if (discount <= 0) {
      return { ok: false, code, discountInr: 0, message: 'Coupon not applicable.' };
    }

    return {
      ok: true, code,
      discountInr: discount,
      message: `✓ Coupon applied! You save ₹${discount}`,
    };
  } catch(err) {
    return { ok: false, code, discountInr: 0, message: 'Could not validate coupon. Try again.' };
  }
}
