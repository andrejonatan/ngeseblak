'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';

export function useCafeStatus() {
  const [isOpen, setIsOpen] = useState<boolean | null>(null);

  useEffect(() => {
    async function fetch() {
      try {
        const { data } = await supabase
          .from('settings')
          .select('value')
          .eq('key', 'cafe_open')
          .single();
        setIsOpen(data?.value !== 'false');
      } catch {
        setIsOpen(true); // default open if fails
      }
    }
    fetch();

    // Real-time subscription
    const channel = supabase
      .channel('cafe-status')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'settings',
        filter: 'key=eq.cafe_open',
      }, (payload: any) => {
        setIsOpen(payload.new?.value !== 'false');
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  return isOpen;
}
