export type StaffRole = 'pemilik' | 'karyawan';

export function isOwnerRole(role: string | null | undefined): boolean {
  return role === 'pemilik' || role === 'admin';
}

export function isStaffRole(role: string | null | undefined): boolean {
  return role === 'pemilik' || role === 'admin' || role === 'karyawan';
}

export function normalizeStaffRole(
  role: string | null | undefined
): StaffRole | null {
  if (role === 'pemilik' || role === 'admin') return 'pemilik';
  if (role === 'karyawan') return 'karyawan';
  return null;
}

export function getStaffRoleLabel(role: string | null | undefined): string {
  const normalized = normalizeStaffRole(role);
  if (normalized === 'pemilik') return 'Pemilik';
  if (normalized === 'karyawan') return 'Karyawan';
  return 'Staf';
}

export const OWNER_ONLY_ROUTES = [
  '/admin/menu',
  '/admin/stok',
  '/admin/keuangan',
  '/admin/karyawan',
] as const;

export function isOwnerOnlyPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  return OWNER_ONLY_ROUTES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}
