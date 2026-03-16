import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  getTwilioClient,
  getWhatsAppFrom,
  getWhatsAppTo,
} from '@/lib/notifications/twilio';

const BodySchema = z.object({
  orderNumber: z.string().min(6).max(30),
  totalInr: z.number().int().positive(),
});

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = BodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: 'Invalid request.' }, { status: 400 });
  }

  const client = getTwilioClient();
  const from = getWhatsAppFrom();
  const to = getWhatsAppTo();

  // Safe no-op when env is not configured.
  if (!client || !from || !to) {
    return NextResponse.json({
      ok: true,
      mode: 'noop',
      message: 'Twilio WhatsApp not configured; skipped.',
    });
  }

  const body = `New Blossom Cafe order: ${parsed.data.orderNumber}\nTotal: ₹${parsed.data.totalInr}\nTrack: /track/${parsed.data.orderNumber}`;

  await client.messages.create({
    from: `whatsapp:${from}`,
    to: `whatsapp:${to}`,
    body,
  });

  return NextResponse.json({ ok: true, mode: 'twilio' });
}

