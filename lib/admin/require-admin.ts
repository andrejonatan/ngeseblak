import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyAdminToken } from '@/lib/admin/session';

export function requireAdmin(allowed: Array<'admin_main' | 'admin_kitchen'> = ['admin_main', 'admin_kitchen']) {
  const token = cookies().get('blossom_admin')?.value;
  const payload = verifyAdminToken(token);
  if (!payload) redirect('/admin/login');
  if (!allowed.includes(payload.role)) redirect('/admin/login');
  return payload;
}

