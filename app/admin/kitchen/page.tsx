import { requireAdmin } from '@/lib/admin/require-admin';
import { KitchenMode } from '@/components/admin/kitchen-mode';

export default function AdminKitchenPage() {
  requireAdmin(['admin_main', 'admin_kitchen']);
  return <KitchenMode pollMs={30000} />;
}

