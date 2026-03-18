import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { menuItemsSeed } from '@/lib/menu/data';
import type { MenuItem } from '@/lib/types';

export function useMenuItems() {
  const [items, setItems] = useState<MenuItem[]>(menuItemsSeed);

  useEffect(() => {
    async function fetchAvailability() {
      try {
        const { data, error } = await supabase
          .from('menu_items')
          .select('slug, is_available, price');

        if (error || !data || data.length === 0) return;

        const updated = menuItemsSeed.map((item) => {
          const row = data.find((r: any) => r.slug === item.id);
          if (!row) return item;
          return {
            ...item,
            available: row.is_available,
            price: row.price ?? item.price,
          };
        });
        setItems(updated);
      } catch (err) {
        console.error('Failed to fetch menu availability:', err);
      }
    }
    fetchAvailability();
  }, []);

  return items;
}
