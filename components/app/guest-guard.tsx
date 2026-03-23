'use client';
import { useState } from 'react';
import { useUserInfo } from '@/lib/hooks/use-user-info';

export function GuestGuard({ children, message = 'Please login to continue.' }: {
  children: React.ReactNode;
  message?: string;
}) {
  const { isGuest, clearInfo } = useUserInfo();
  const [show, setShow] = useState(false);

  if (!isGuest) return <>{children}</>;

  return (
    <>
      <div onClick={(e) => { e.preventDefault(); e.stopPropagation(); setShow(true); }}>
        <div style={{pointerEvents:'none'}}>{children}</div>
      </div>
      {show && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4" style={{background:'rgba(0,0,0,0.92)',backdropFilter:'blur(12px)'}}>
          <div className="w-full max-w-sm rounded-3xl p-8 text-center" style={{background:'linear-gradient(135deg,rgba(20,15,5,0.99),rgba(10,8,3,0.99))',border:'1px solid rgba(212,175,55,0.3)'}}>
            <div className="text-4xl mb-4">🔐</div>
            <h2 className="text-lg font-semibold text-luxury-gold mb-2">Login Required</h2>
            <p className="text-sm text-luxury-light/50 mb-6">{message}</p>
            <button onClick={() => { clearInfo(); setShow(false); }} className="w-full rounded-xl bg-luxury-gold py-3 text-sm font-semibold text-black hover:bg-luxury-gold-light mb-3">
              Login Now
            </button>
            <button onClick={() => setShow(false)} className="w-full text-xs text-luxury-light/30 hover:text-luxury-light/50 py-1">
              Cancel
            </button>
          </div>
        </div>
      )}
    </>
  );
}
