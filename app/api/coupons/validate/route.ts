import { NextResponse } from 'next/server';
import { z } from 'zod';
import { validateCoupon } from '@/lib/coupons';

const BodySchema = z.object({
  code: z.string(),
  subtotalInr: z.number().int().min(0).max(500000),
});

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = BodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: 'Invalid request.' }, { status: 400 });
  }
  const res = validateCoupon(parsed.data.code, parsed.data.subtotalInr);
  return NextResponse.json(res);
}

