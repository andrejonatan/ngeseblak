'use client';
import { useCartStore } from '@/lib/cart/store';
import { createContext, useContext, useEffect, useState, useCallback } from 'react';

export interface UserInfo {
  name: string;
  phone: string;
  address1: string;
  address2: string;
  city: string;
  pincode: string;
  isGuest?: boolean;
}

const defaultInfo: UserInfo = {
  name: '', phone: '', address1: '', address2: '', city: '', pincode: '', isGuest: false
};

interface UserInfoContextType {
  userInfo: UserInfo;
  setUserInfo: (info: Partial<UserInfo>) => void;
  hasInfo: boolean;
  isGuest: boolean;
  clearInfo: () => void;
  loaded: boolean;
}

const UserInfoContext = createContext<UserInfoContextType>({
  userInfo: defaultInfo,
  setUserInfo: () => {},
  hasInfo: false,
  isGuest: false,
  clearInfo: () => {},
  loaded: false,
});

export function UserInfoProvider({ children }: { children: React.ReactNode }) {
  const [userInfo, setUserInfoState] = useState<UserInfo>(defaultInfo);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('blossom_user_info');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.phone || parsed.isGuest) setUserInfoState(parsed);
      }
    } catch {}
    setLoaded(true);
  }, []);

  const setUserInfo = useCallback((info: Partial<UserInfo>) => {
    setUserInfoState(prev => {
      const updated = { ...prev, ...info };
      try { localStorage.setItem('blossom_user_info', JSON.stringify(updated)); } catch {}
      return updated;
    });
  }, []);

  const clearInfo = useCallback(() => {
    setUserInfoState(defaultInfo);
    try { localStorage.removeItem('blossom_user_info'); } catch {}
    try { useCartStore.getState().clear(); } catch {}
  }, []);

  const isGuest = loaded && !!userInfo.isGuest;
  const hasInfo = loaded && (!!(userInfo.phone && !userInfo.isGuest) || !!userInfo.isGuest);

  return (
    <UserInfoContext.Provider value={{ userInfo, setUserInfo, hasInfo, isGuest, clearInfo, loaded }}>
      {children}
    </UserInfoContext.Provider>
  );
}

export function useUserInfo() {
  return useContext(UserInfoContext);
}
