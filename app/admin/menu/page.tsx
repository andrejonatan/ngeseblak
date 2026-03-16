import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/admin/require-admin';
import { AdminMenuEditor } from '@/components/admin/menu-editor';

export default function AdminMenuPage() {
  const { role } = requireAdmin(['admin_main', 'admin_kitchen']);
  if (role === 'admin_kitchen') redirect('/admin/kitchen');
  return <AdminMenuEditor />;
}

