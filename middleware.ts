import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { isOwnerOnlyPath, isOwnerRole, isStaffRole } from '@/lib/auth/roles';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  '';

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  const isLoginPage = pathname === '/login';
  const isAdminRoute = pathname.startsWith('/admin');

  // Hanya route /admin/* yang memerlukan login Staf (Pemilik / Karyawan)
  if (!user) {
    if (isAdminRoute) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = '/login';
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
    return supabaseResponse;
  }

  // Sudah login: cek role dari tabel profiles
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  const isStaff = isStaffRole(profile?.role);
  const isOwner = isOwnerRole(profile?.role);

  // Jika staf membuka /login saat sudah login, langsung arahkan ke /admin
  if (isLoginPage && isStaff) {
    const destUrl = request.nextUrl.clone();
    destUrl.pathname = '/admin';
    destUrl.search = '';
    return NextResponse.redirect(destUrl);
  }

  // Pengguna non-staf tidak boleh mengakses /admin/*
  if (isAdminRoute && !isStaff) {
    const menuUrl = request.nextUrl.clone();
    menuUrl.pathname = '/menu';
    menuUrl.search = '';
    return NextResponse.redirect(menuUrl);
  }

  // Karyawan tidak boleh mengakses halaman khusus Pemilik
  if (isAdminRoute && !isOwner && isOwnerOnlyPath(pathname)) {
    const adminUrl = request.nextUrl.clone();
    adminUrl.pathname = '/admin';
    adminUrl.search = '?denied=owner_only';
    return NextResponse.redirect(adminUrl);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
