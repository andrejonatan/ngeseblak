'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export interface SiteSettings {
  phone1: string;
  phone2: string;
  whatsapp: string;
  instagram: string;
  facebook: string;
  youtube: string;
}

const defaults: SiteSettings = {
  phone1: '+91 8894254818',
  phone2: '+91 8894644818',
  whatsapp: '+91 8894254818',
  instagram: 'blossomcafe',
  facebook: '',
  youtube: '',
};

export function useSiteSettings(): SiteSettings {
  const [settings, setSettings] = useState<SiteSettings>(defaults);

  useEffect(() => {
    supabase.from('settings').select('key, value').then(({ data }) => {
      if (!data) return;
      const s = { ...defaults };
      data.forEach((row: any) => {
        if (row.key in s) (s as any)[row.key] = row.value;
      });
      setSettings(s);
    });
  }, []);

  return settings;
}
