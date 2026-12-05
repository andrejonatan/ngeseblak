'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { MenuItem } from '@/lib/types';

export type SeblakTopping = {
  id: string;
  name: string;
  price: number;
  ingredient_id: string | null;
};

export type SeblakCartPayload = {
  menuId: string;
  name: string;
  basePrice: number;
  imageUrl?: string | null;
  spicyLevel: number;
  selectedToppings: SeblakTopping[];
  notes: string;
  quantity: number;
};

export type CartLine = {
  itemId: string;
  menuId?: string;
  name: string;
  unitPrice: number;
  qty: number;
  imageUrl?: string;
  dietary?: MenuItem['dietary'];
  spicyLevel?: number;
  selectedToppings?: SeblakTopping[];
  notes?: string;
  meta?: {
    variantLabel?: string;
    toppingsLabel?: string;
    specialInstructions?: string;
  };
};

type CartState = {
  lines: CartLine[];
  couponCode: string | null;
  discountInr: number;
  setCoupon: (code: string | null, discountInr: number) => void;
  add: (item: MenuItem, qty?: number) => void;
  addSeblakItem: (payload: SeblakCartPayload) => void;
  remove: (itemId: string) => void;
  inc: (itemId: string) => void;
  dec: (itemId: string) => void;
  clear: () => void;
  subtotal: () => number;
  totalItems: () => number;
};

function buildSeblakLineId(payload: SeblakCartPayload): string {
  const toppingIds = [...payload.selectedToppings]
    .map((t) => t.id)
    .sort()
    .join(',');
  const cleanNotes = payload.notes.trim().toLowerCase();
  return `${payload.menuId}__lvl${payload.spicyLevel}__top[${toppingIds}]__note[${cleanNotes}]`;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      couponCode: null,
      discountInr: 0,
      setCoupon: (code, discountInr) => set({ couponCode: code, discountInr }),
      add: (item, qty = 1) =>
        set((state) => {
          const existing = state.lines.find((l) => l.itemId === item.id);
          if (existing) {
            return {
              lines: state.lines.map((l) =>
                l.itemId === item.id
                  ? { ...l, qty: Math.min(99, l.qty + qty) }
                  : l
              ),
            };
          }
          return {
            lines: [
              ...state.lines,
              {
                itemId: item.id,
                menuId: item.id,
                name: item.name,
                unitPrice: item.price,
                qty: Math.min(99, Math.max(1, qty)),
                imageUrl: item.imageUrl,
                dietary: item.dietary,
              },
            ],
          };
        }),
      addSeblakItem: (payload) =>
        set((state) => {
          const itemId = buildSeblakLineId(payload);
          const toppingsPrice = payload.selectedToppings.reduce(
            (sum, t) => sum + Number(t.price || 0),
            0
          );
          const unitPrice = Number(payload.basePrice) + toppingsPrice;
          const existing = state.lines.find((l) => l.itemId === itemId);

          if (existing) {
            return {
              lines: state.lines.map((l) =>
                l.itemId === itemId
                  ? { ...l, qty: Math.min(99, l.qty + payload.quantity) }
                  : l
              ),
            };
          }

          return {
            lines: [
              ...state.lines,
              {
                itemId,
                menuId: payload.menuId,
                name: payload.name,
                unitPrice,
                qty: Math.min(99, Math.max(1, payload.quantity)),
                imageUrl: payload.imageUrl || undefined,
                spicyLevel: payload.spicyLevel,
                selectedToppings: payload.selectedToppings,
                notes: payload.notes.trim(),
                meta: {
                  variantLabel: `Level ${payload.spicyLevel}`,
                  toppingsLabel: payload.selectedToppings
                    .map((t) => t.name)
                    .join(', '),
                  specialInstructions: payload.notes.trim() || undefined,
                },
              },
            ],
          };
        }),
      remove: (itemId) =>
        set((state) => ({
          lines: state.lines.filter((l) => l.itemId !== itemId),
        })),
      inc: (itemId) =>
        set((state) => ({
          lines: state.lines.map((l) =>
            l.itemId === itemId ? { ...l, qty: Math.min(99, l.qty + 1) } : l
          ),
        })),
      dec: (itemId) =>
        set((state) => ({
          lines: state.lines
            .map((l) => (l.itemId === itemId ? { ...l, qty: l.qty - 1 } : l))
            .filter((l) => l.qty > 0),
        })),
      clear: () => set({ lines: [], couponCode: null, discountInr: 0 }),
      subtotal: () =>
        get().lines.reduce((sum, l) => sum + l.unitPrice * l.qty, 0),
      totalItems: () => get().lines.reduce((sum, l) => sum + l.qty, 0),
    }),
    {
      name: 'nge-seblak-cart-v1',
      version: 1,
      partialize: (s) => ({
        lines: s.lines,
      }),
    }
  )
);
