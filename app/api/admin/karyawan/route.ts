import { NextRequest, NextResponse } from 'next/server';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';
import { isOwnerRole } from '@/lib/auth/roles';

export const dynamic = 'force-dynamic';

type KaryawanRecord = {
  id: string;
  full_name: string | null;
  email: string | null;
  created_at: string | null;
};

function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    return null;
  }

  return createSupabaseClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

async function verifyOwnerSession(
  supabaseAdmin: NonNullable<ReturnType<typeof createAdminClient>>
) {
  const supabase = createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { error: 'Akses ditolak. Silakan login terlebih dahulu.' },
        { status: 403 }
      ),
    };
  }

  const { data: profile, error: profileError } = await supabaseAdmin
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (profileError || !isOwnerRole(profile?.role)) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { error: 'Akses ditolak: fitur ini khusus Pemilik Warung.' },
        { status: 403 }
      ),
    };
  }

  return { ok: true as const, user };
}

function isMissingColumnError(
  err: { message?: string; code?: string } | null | undefined,
  columnName: string
): boolean {
  if (!err) return false;
  const msg = (err.message || '').toLowerCase();
  return (
    err.code === '42703' ||
    msg.includes(`column profiles.${columnName} does not exist`) ||
    msg.includes(`'${columnName}' column`) ||
    msg.includes(`"${columnName}"`)
  );
}

export async function GET() {
  const supabaseAdmin = createAdminClient();
  if (!supabaseAdmin) {
    return NextResponse.json(
      {
        error:
          'Konfigurasi server belum lengkap: SUPABASE_SERVICE_ROLE_KEY belum diatur.',
      },
      { status: 500 }
    );
  }

  const auth = await verifyOwnerSession(supabaseAdmin);
  if (!auth.ok) return auth.response;

  try {
    let rows: KaryawanRecord[] = [];
    const primaryRes = await supabaseAdmin
      .from('profiles')
      .select('id, full_name, email, created_at')
      .eq('role', 'karyawan')
      .order('created_at', { ascending: false });

    if (primaryRes.error && isMissingColumnError(primaryRes.error, 'email')) {
      const fallbackRes = await supabaseAdmin
        .from('profiles')
        .select('id, full_name, created_at')
        .eq('role', 'karyawan')
        .order('created_at', { ascending: false });

      if (fallbackRes.error) {
        throw fallbackRes.error;
      }

      rows = ((fallbackRes.data as Array<{
        id: string;
        full_name: string | null;
        created_at: string | null;
      }>) ?? []).map((r) => ({
        id: r.id,
        full_name: r.full_name,
        email: null,
        created_at: r.created_at,
      }));
    } else if (primaryRes.error) {
      throw primaryRes.error;
    } else {
      rows = (primaryRes.data as KaryawanRecord[]) ?? [];
    }

    // Lengkapi email/created_at dari Supabase Auth jika ada baris yang kolom email-nya kosong
    const needsAuthLookup = rows.some((r) => !r.email || !r.created_at);
    if (needsAuthLookup) {
      const { data: usersPage } = await supabaseAdmin.auth.admin.listUsers({
        page: 1,
        perPage: 1000,
      });
      const authMap = new Map(
        (usersPage?.users ?? []).map((u) => [
          u.id,
          { email: u.email ?? null, created_at: u.created_at ?? null },
        ])
      );

      rows = rows.map((r) => {
        const authUser = authMap.get(r.id);
        return {
          ...r,
          email: r.email || authUser?.email || null,
          created_at: r.created_at || authUser?.created_at || null,
        };
      });
    }

    return NextResponse.json({ data: rows }, { status: 200 });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Gagal memuat daftar karyawan.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const supabaseAdmin = createAdminClient();
  if (!supabaseAdmin) {
    return NextResponse.json(
      {
        error:
          'Konfigurasi server belum lengkap: SUPABASE_SERVICE_ROLE_KEY belum diatur.',
      },
      { status: 500 }
    );
  }

  const auth = await verifyOwnerSession(supabaseAdmin);
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json()) as {
      full_name?: unknown;
      email?: unknown;
      password?: unknown;
    };

    const fullName =
      typeof body.full_name === 'string' ? body.full_name.trim() : '';
    const email =
      typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (fullName.length < 2) {
      return NextResponse.json(
        { error: 'Nama lengkap minimal 2 karakter.' },
        { status: 400 }
      );
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: 'Format email tidak valid.' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password minimal 6 karakter.' },
        { status: 400 }
      );
    }

    const { data: created, error: createError } =
      await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          full_name: fullName,
        },
      });

    if (createError || !created.user) {
      return NextResponse.json(
        {
          error:
            createError?.message ||
            'Gagal membuat akun karyawan di Supabase Auth.',
        },
        { status: 400 }
      );
    }

    const userId = created.user.id;

    // Upsert ke tabel profiles dengan role = 'karyawan'
    const upsertPrimary = await supabaseAdmin.from('profiles').upsert(
      {
        id: userId,
        full_name: fullName,
        email,
        role: 'karyawan',
      },
      { onConflict: 'id' }
    );

    if (
      upsertPrimary.error &&
      isMissingColumnError(upsertPrimary.error, 'email')
    ) {
      const upsertFallback = await supabaseAdmin.from('profiles').upsert(
        {
          id: userId,
          full_name: fullName,
          role: 'karyawan',
        },
        { onConflict: 'id' }
      );

      if (upsertFallback.error) {
        // Rollback auth user agar tidak menjadi akun yatim
        await supabaseAdmin.auth.admin.deleteUser(userId);
        throw upsertFallback.error;
      }
    } else if (upsertPrimary.error) {
      await supabaseAdmin.auth.admin.deleteUser(userId);
      throw upsertPrimary.error;
    }

    return NextResponse.json(
      {
        data: {
          id: userId,
          full_name: fullName,
          email,
          created_at: created.user.created_at,
        },
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Gagal membuat akun karyawan.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const supabaseAdmin = createAdminClient();
  if (!supabaseAdmin) {
    return NextResponse.json(
      {
        error:
          'Konfigurasi server belum lengkap: SUPABASE_SERVICE_ROLE_KEY belum diatur.',
      },
      { status: 500 }
    );
  }

  const auth = await verifyOwnerSession(supabaseAdmin);
  if (!auth.ok) return auth.response;

  try {
    let userId = '';
    try {
      const body = (await request.json()) as { userId?: unknown };
      if (typeof body.userId === 'string') {
        userId = body.userId.trim();
      }
    } catch {
      userId = request.nextUrl.searchParams.get('userId')?.trim() || '';
    }

    if (!userId) {
      return NextResponse.json(
        { error: 'Parameter userId wajib disertakan.' },
        { status: 400 }
      );
    }

    if (userId === auth.user.id) {
      return NextResponse.json(
        { error: 'Anda tidak dapat menghapus akun Anda sendiri.' },
        { status: 400 }
      );
    }

    // Pastikan target yang dihapus benar-benar ber-role karyawan
    const { data: targetProfile } = await supabaseAdmin
      .from('profiles')
      .select('role')
      .eq('id', userId)
      .single();

    if (targetProfile && targetProfile.role !== 'karyawan') {
      return NextResponse.json(
        { error: 'Hanya akun dengan role karyawan yang dapat dihapus di sini.' },
        { status: 403 }
      );
    }

    const { error: deleteAuthError } =
      await supabaseAdmin.auth.admin.deleteUser(userId);

    if (deleteAuthError) {
      throw deleteAuthError;
    }

    // Pastikan baris di tabel profiles ikut terhapus bila belum cascade
    await supabaseAdmin.from('profiles').delete().eq('id', userId);

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Gagal menghapus akun karyawan.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
