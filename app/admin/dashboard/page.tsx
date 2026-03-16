import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/admin/require-admin';
import { AdminDashboardClient } from '@/components/admin/dashboard-client';

export default function AdminDashboardPage() {
  const { role } = requireAdmin(['admin_main', 'admin_kitchen']);
  if (role === 'admin_kitchen') redirect('/admin/kitchen');
  return <AdminDashboardClient />;
}

