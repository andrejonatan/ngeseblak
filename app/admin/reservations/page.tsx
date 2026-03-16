import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/admin/require-admin';
import { AdminReservationsClient } from '@/components/admin/reservations-client';

export default function AdminReservationsPage() {
  const { role } = requireAdmin(['admin_main', 'admin_kitchen']);
  if (role === 'admin_kitchen') redirect('/admin/kitchen');
  return <AdminReservationsClient />;
}

