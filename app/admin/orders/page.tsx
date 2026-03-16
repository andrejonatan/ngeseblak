import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/admin/require-admin';
import { AdminOrdersClient } from '@/components/admin/orders-client';

export default function AdminOrdersPage() {
  const { role } = requireAdmin(['admin_main', 'admin_kitchen']);
  if (role === 'admin_kitchen') redirect('/admin/kitchen');
  return <AdminOrdersClient />;
}

