import { supabase } from '@/lib/supabase/client';

export interface User {
  id: string;
  phone: string;
  name?: string;
  email?: string;
  role: 'customer' | 'admin_main' | 'admin_kitchen';
  loyalty_points: number;
}

export const getCurrentUser = async (): Promise<User | null> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return null;

    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .single();

    if (error || !data) return null;

    return {
      id: data.id,
      phone: data.phone,
      name: data.name,
      email: data.email,
      role: data.role,
      loyalty_points: data.loyalty_points,
    };
  } catch (error) {
    console.error('Error getting current user:', error);
    return null;
  }
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};

export const isAdmin = (user: User | null): boolean => {
  return user?.role === 'admin_main';
};

export const isKitchenStaff = (user: User | null): boolean => {
  return user?.role === 'admin_kitchen';
};

export const canAccessAdmin = (user: User | null): boolean => {
  return user?.role === 'admin_main' || user?.role === 'admin_kitchen';
};
