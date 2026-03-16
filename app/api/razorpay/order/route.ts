import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getRazorpayClient } from '@/lib/payments/razorpay';

const BodySchema = z.object({
  amountInr: z.number().int().positive().max(500000),
  receipt: z.string().min(6).max(40),
});

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = BodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  const { amountInr, receipt } = parsed.data;
  const razorpay = getRazorpayClient();

  // Fallback dev mode if keys are not configured.
  if (!razorpay) {
    return NextResponse.json({
      mode: 'mock',
      orderId: `order_mock_${Date.now()}`,
      amount: amountInr * 100,
      currency: 'INR',
      receipt,
    });
  }

  const order = await razorpay.orders.create({
    amount: amountInr * 100,
    currency: 'INR',
    receipt,
  });

  return NextResponse.json({
    mode: 'razorpay',
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    receipt: order.receipt,
  });
}

