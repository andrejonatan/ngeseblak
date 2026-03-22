'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUserInfo } from '@/lib/hooks/use-user-info';

interface LoginGateProps {
  children: React.ReactNode;
  action?: string; // e.g. "place your order", "book a table"
}

export function LoginGate({ children, action = 'continue' }: LoginGateProps) {
  const { isGuest, setUserInfo } = useUserInfo();
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address1, setAddress1] = useState('');
  const [city, setCity] = useState('');
  const [error, setError] = useState('');

  function handleClick(e: React.MouseEvent) {
    if (isGuest) {
      e.preventDefault();
      e.stopPropagation();
      setShowModal(true);
    }
  }

  function handleLogin() {
    if (!phone || phone.replace(/\D/g, '').length < 10) {
      setError('Please enter a valid 10-digit phone number');
      return;
    }
    if (!address1.trim()) {
      setError('Please enter your address');
      return;
    }
    setUserInfo({
      name: name.trim(),
      phone: phone.replace(/\D/g, '').slice(0, 10),
      address1: address1.trim(),
      city: city.trim(),
      isGuest: false,
    });
    setShowModal(false);
  }

  return (
    <>
      <div onClick={handleClick} className={isGuest ? 'cursor-pointer' : ''}>
        {children}
      </div>

      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[99999] flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.92)', backdropFilter: 'blur(12px)' }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full max-w-md overflow-hidden rounded-3xl"
              style={{
                background: 'linear-gradient(135deg, rgba(20,15,5,0.99) 0%, rgba(10,8,3,0.99) 100%)',
                border: '1px solid rgba(212,175,55,0.3)',
                boxShadow: '0 40px 80px rgba(0,0,0,0.9)',
              }}
            >
              <div className="px-8 pt-8 pb-4 text-center">
                <div className="text-4xl mb-3">🔐</div>
                <h2 className="text-xl font-semibold text-luxury-gold">Login Required</h2>
                <p className="text-sm text-luxury-light/50 mt-2">
                  Please enter your details to {action}.
                </p>
              </div>

              <div className="px-8 pb-8 space-y-3">
                <div>
                  <label className="text-xs text-luxury-light/40 uppercase tracking-widest">
                    Your Name <span className="text-luxury-light/25">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Your name"
                    className="mt-2 w-full rounded-xl border border-luxury-gray-light bg-black/40 px-4 py-3 text-sm text-luxury-light placeholder:text-luxury-light/20 focus:border-luxury-gold focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="text-xs text-luxury-light/40 uppercase tracking-widest">
                    Phone Number <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="10-digit mobile number"
                    className="mt-2 w-full rounded-xl border border-luxury-gray-light bg-black/40 px-4 py-3 text-sm text-luxury-light placeholder:text-luxury-light/20 focus:border-luxury-gold focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="text-xs text-luxury-light/40 uppercase tracking-widest">
                    Address <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={address1}
                    onChange={e => setAddress1(e.target.value)}
                    placeholder="House/Flat No., Street, Area"
                    className="mt-2 w-full rounded-xl border border-luxury-gray-light bg-black/40 px-4 py-3 text-sm text-luxury-light placeholder:text-luxury-light/20 focus:border-luxury-gold focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="text-xs text-luxury-light/40 uppercase tracking-widest">City</label>
                  <input
                    type="text"
                    value={city}
                    onChange={e => setCity(e.target.value)}
                    placeholder="e.g. Paonta Sahib"
                    className="mt-2 w-full rounded-xl border border-luxury-gray-light bg-black/40 px-4 py-3 text-sm text-luxury-light placeholder:text-luxury-light/20 focus:border-luxury-gold focus:outline-none transition-colors"
                  />
                </div>

                {error && (
                  <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                    {error}
                  </p>
                )}

                <button
                  onClick={handleLogin}
                  className="w-full rounded-xl bg-luxury-gold py-4 text-sm font-semibold text-black transition-all hover:bg-luxury-gold-light active:scale-95 mt-2"
                >
                  Login & Continue →
                </button>

                <button
                  onClick={() => setShowModal(false)}
                  className="w-full text-center text-xs text-luxury-light/30 hover:text-luxury-light/50 transition-colors py-1"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
