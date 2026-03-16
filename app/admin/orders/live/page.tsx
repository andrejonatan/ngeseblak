import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/admin/require-admin';
import { LiveOrdersBoard } from '@/components/admin/live-orders-board';

export default function AdminLiveOrdersPage() {
  const { role } = requireAdmin(['admin_main', 'admin_kitchen']);
  if (role === 'admin_kitchen') redirect('/admin/kitchen');
  return <LiveOrdersBoard pollMs={15000} />;
}

