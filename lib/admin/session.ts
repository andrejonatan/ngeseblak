import crypto from 'crypto';

type AdminRole = 'admin_main' | 'admin_kitchen';

type Payload = {
  role: AdminRole;
  exp: number;
};

function base64url(input: Buffer | string) {
  return Buffer.from(input).toString('base64url');
}

function sign(data: string, secret: string) {
  return crypto.createHmac('sha256', secret).update(data).digest('base64url');
}

export function createAdminToken(role: AdminRole, ttlSeconds = 60 * 60 * 8) {
  const secret = process.env.ADMIN_SESSION_SECRET || '';
  if (!secret) throw new Error('ADMIN_SESSION_SECRET is not configured');
  const payload: Payload = { role, exp: Math.floor(Date.now() / 1000) + ttlSeconds };
  const body = base64url(JSON.stringify(payload));
  const sig = sign(body, secret);
  return `${body}.${sig}`;
}

export function verifyAdminToken(token: string | undefined | null): Payload | null {
  const secret = process.env.ADMIN_SESSION_SECRET || '';
  if (!secret || !token) return null;
  const [body, sig] = token.split('.');
  if (!body || !sig) return null;
  const expected = sign(body, secret);
  const ok = crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  if (!ok) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as Payload;
    if (!payload?.role || !payload?.exp) return null;
    if (payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

export function canAccessAdmin(role: Payload['role'] | null | undefined) {
  return role === 'admin_main' || role === 'admin_kitchen';
}

export function canAccessKitchenOnly(role: Payload['role'] | null | undefined) {
  return role === 'admin_kitchen';
}

