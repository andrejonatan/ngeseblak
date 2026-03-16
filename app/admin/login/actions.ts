'use server';

import { cookies } from 'next/headers';
import { z } from 'zod';
import { createAdminToken } from '@/lib/admin/session';

const Schema = z.object({
  password: z.string().min(4),
});

export async function adminLoginAction(_prev: any, formData: FormData) {
  const parsed = Schema.safeParse({
    password: String(formData.get('password') || ''),
  });
  if (!parsed.success) return { ok: false, message: 'Enter your admin password.' };

  const main = process.env.ADMIN_MAIN_PASSWORD || '';
  const kitchen = process.env.ADMIN_KITCHEN_PASSWORD || '';
  const pw = parsed.data.password;

  let role: 'admin_main' | 'admin_kitchen' | null = null;
  if (main && pw === main) role = 'admin_main';
  else if (kitchen && pw === kitchen) role = 'admin_kitchen';

  if (!role) return { ok: false, message: 'Invalid credentials.' };

  const token = createAdminToken(role);
  cookies().set('blossom_admin', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  });

  return { ok: true, message: 'Logged in.' };
}

export async function adminLogoutAction() {
  cookies().set('blossom_admin', '', { httpOnly: true, path: '/', maxAge: 0 });
}

