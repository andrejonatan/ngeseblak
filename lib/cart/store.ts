'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { MenuItem } from '@/lib/types';

export type CartLine = {
  itemId: string;
  name: string;
  unitPrice: number;
  qty: number;
  imageUrl?: string;
  dietary?: MenuItem['dietary'];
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
  remove: (itemId: string) => void;
  inc: (itemId: string) => void;
  dec: (itemId: string) => void;
  clear: () => void;
  subtotal: () => number;
  totalItems: () => number;
};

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
                l.itemId === item.id ? { ...l, qty: Math.min(99, l.qty + qty) } : l
              ),
            };
          }
          return {
            lines: [
              ...state.lines,
              {
                itemId: item.id,
                name: item.name,
                unitPrice: item.price,
                qty: Math.min(99, Math.max(1, qty)),
                imageUrl: item.imageUrl,
                dietary: item.dietary,
              },
            ],
          };
        }),
      remove: (itemId) => set((state) => ({ lines: state.lines.filter((l) => l.itemId !== itemId) })),
      inc: (itemId) =>
        set((state) => ({
          lines: state.lines.map((l) => (l.itemId === itemId ? { ...l, qty: Math.min(99, l.qty + 1) } : l)),
        })),
      dec: (itemId) =>
        set((state) => ({
          lines: state.lines
            .map((l) => (l.itemId === itemId ? { ...l, qty: l.qty - 1 } : l))
            .filter((l) => l.qty > 0),
        })),
      clear: () => set({ lines: [], couponCode: null, discountInr: 0 }),
      subtotal: () => get().lines.reduce((sum, l) => sum + l.unitPrice * l.qty, 0),
      totalItems: () => get().lines.reduce((sum, l) => sum + l.qty, 0),
    }),
    {
      name: 'blossom-cart-v2',
      version: 1,
      partialize: (s) => ({
        lines: s.lines,
        // couponCode and discountInr not persisted — clears on reload
        // discountInr not persisted — clears on reload
      }),
    }
  )
);

