import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createAdminToken } from '@/lib/admin/session';

const Schema = z.object({
  password: z.string().min(4),
});

export async function POST(req: Request) {
  const form = await req.formData();
  const parsed = Schema.safeParse({
    password: String(form.get('password') || ''),
  });

  const origin = new URL(req.url).origin;

  if (!parsed.success) {
    return NextResponse.redirect(`${origin}/admin/login?error=Enter%20your%20admin%20password.`);
  }

  const main = process.env.ADMIN_MAIN_PASSWORD || '';
  const kitchen = process.env.ADMIN_KITCHEN_PASSWORD || '';
  const pw = parsed.data.password;

  let role: 'admin_main' | 'admin_kitchen' | null = null;
  if (main && pw === main) role = 'admin_main';
  else if (kitchen && pw === kitchen) role = 'admin_kitchen';

  if (!role) {
    return NextResponse.redirect(`${origin}/admin/login?error=Invalid%20credentials.`);
  }

  const token = createAdminToken(role);
  const res = NextResponse.redirect(
    `${origin}${role === 'admin_kitchen' ? '/admin/kitchen' : '/admin/dashboard'}`
  );
  res.cookies.set('blossom_admin', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  });
  return res;
}

