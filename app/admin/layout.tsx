import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { normalizeStaffRole } from '@/lib/auth/roles';
import { AdminShell } from '@/components/admin/AdminShell';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, role')
    .eq('id', user.id)
    .single();

  const staffRole = normalizeStaffRole(profile?.role);
  if (!staffRole) {
    redirect('/menu');
  }

  const adminName = profile?.full_name || user.email || 'Staf Warung';

  return (
    <AdminShell adminName={adminName} userRole={staffRole}>
      {children}
    </AdminShell>
  );
}
