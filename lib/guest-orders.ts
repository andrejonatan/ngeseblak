const GUEST_ORDER_IDS_KEY = 'nge-seblak-guest-order-ids-v1';
const GUEST_CONTACT_KEY = 'nge-seblak-guest-contact-v1';
const MAX_SAVED_ORDERS = 50;

export function getGuestOrderIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(GUEST_ORDER_IDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const result: string[] = [];
    for (const item of parsed) {
      if (typeof item === 'string' && item.trim() && !seen.has(item)) {
        seen.add(item);
        result.push(item);
      }
    }
    return result;
  } catch {
    return [];
  }
}

export function saveGuestOrderId(orderId: string): string[] {
  if (typeof window === 'undefined' || !orderId.trim()) return [];
  const current = getGuestOrderIds();
  const next = [orderId, ...current.filter((id) => id !== orderId)].slice(
    0,
    MAX_SAVED_ORDERS
  );
  try {
    window.localStorage.setItem(GUEST_ORDER_IDS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function getGuestContact(): {
  customerName: string;
  customerPhone: string;
} {
  if (typeof window === 'undefined') {
    return { customerName: '', customerPhone: '' };
  }
  try {
    const raw = window.localStorage.getItem(GUEST_CONTACT_KEY);
    if (!raw) return { customerName: '', customerPhone: '' };
    const parsed = JSON.parse(raw) as {
      customerName?: unknown;
      customerPhone?: unknown;
    };
    return {
      customerName:
        typeof parsed.customerName === 'string' ? parsed.customerName : '',
      customerPhone:
        typeof parsed.customerPhone === 'string' ? parsed.customerPhone : '',
    };
  } catch {
    return { customerName: '', customerPhone: '' };
  }
}

export function saveGuestContact(
  customerName: string,
  customerPhone: string
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      GUEST_CONTACT_KEY,
      JSON.stringify({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
      })
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function formatWhatsAppPhone(
  phone: string | null | undefined
): string | null {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 8) return null;
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('8')) {
    return `62${digits}`;
  }
  return digits;
}

export function formatWhatsAppUrl(
  phone: string | null | undefined,
  options?: {
    customerName?: string | null;
    queueNumber?: string | null;
  }
): string | null {
  const formattedPhone = formatWhatsAppPhone(phone);
  if (!formattedPhone) return null;

  if (!options) {
    return `https://wa.me/${formattedPhone}`;
  }

  const safeName = options.customerName?.trim() || 'Pelanggan';
  const safeQueue = options.queueNumber?.trim();
  const message = safeQueue
    ? `Halo ${safeName}, pesanan seblak Anda (Antrean ${safeQueue}) sudah selesai. Silakan diambil ya! - Admin Nge-Seblak`
    : `Halo ${safeName}, pesanan seblak Anda sudah selesai - Admin Nge-Seblak`;

  return `https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`;
}

export function buildPhoneSearchVariants(rawInput: string): string[] {
  const safe = rawInput.replace(/[^a-zA-Z0-9\s\-+]/g, '').trim();
  if (!safe) return [];

  const variants = new Set<string>([safe]);
  const digits = safe.replace(/\D/g, '');
  if (digits.length >= 4) {
    variants.add(digits);
    if (digits.startsWith('0') && digits.length >= 6) {
      variants.add(`62${digits.slice(1)}`);
      variants.add(digits.slice(1));
    } else if (digits.startsWith('62') && digits.length >= 7) {
      variants.add(`0${digits.slice(2)}`);
      variants.add(digits.slice(2));
    } else if (digits.startsWith('8') && digits.length >= 6) {
      variants.add(`0${digits}`);
      variants.add(`62${digits}`);
    }
  }
  return Array.from(variants);
}
