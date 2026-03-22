'use client';
import { useCartStore } from '@/lib/cart/store';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUserInfo } from '@/lib/hooks/use-user-info';

export function UserInfoPopup() {
  const { hasInfo, setUserInfo, loaded, isGuest } = useUserInfo();
  const setCoupon = useCartStore(s => s.setCoupon);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address1, setAddress1] = useState('');
  const [address2, setAddress2] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [welcomeCoupon, setWelcomeCoupon] = useState('');
  const [dismissed, setDismissed] = useState(false);

  // Reset all fields when popup appears (e.g. after logout)
  useEffect(() => {
    if (loaded && !hasInfo) {
      setName('');
      setPhone('');
      setAddress1('');
      setAddress2('');
      setCity('');
      setPincode('');
      setError('');
      setSubmitting(false);
      setWelcomeCoupon('');
    }
  }, [loaded, hasInfo]);

  async function handleSubmit() {
    if (!phone.trim() || phone.replace(/\D/g, '').length < 10) {
      setError('Please enter a valid 10-digit phone number');
      return;
    }
    if (!address1.trim()) {
      setError('Please enter your address');
      return;
    }
    setError('');
    setSubmitting(true);
    setUserInfo({
      name: name.trim(),
      phone: phone.replace(/\D/g, '').slice(0, 10),
      address1: address1.trim(),
      address2: address2.trim(),
      city: city.trim(),
      pincode: pincode.trim(),
      isGuest: false,
    });
    setSubmitting(false);
  }

  if (!loaded) return null;
  if (dismissed) return null;
  if (hasInfo && !welcomeCoupon) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="fixed inset-0 z-[99999] flex items-center justify-center p-4"
        style={{ background: 'rgba(0,0,0,0.92)', backdropFilter: 'blur(12px)' }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', damping: 20, delay: 0.1 }}
          className="w-full max-w-md overflow-hidden rounded-3xl overflow-y-auto max-h-[90dvh]"
          style={{
            background: 'linear-gradient(135deg, rgba(20,15,5,0.99) 0%, rgba(10,8,3,0.99) 100%)',
            border: '1px solid rgba(212,175,55,0.3)',
            boxShadow: '0 40px 80px rgba(0,0,0,0.9)',
          }}
        >
          {/* Header */}
          <div className="px-8 pt-8 pb-4 text-center">
            <div className="text-5xl mb-4">🌸</div>
            <h2 className="text-2xl font-playfair text-luxury-gold">Welcome to Blossom Cafe</h2>
            <p className="text-sm text-luxury-light/50 mt-2 leading-relaxed">
              Enter your details to continue. These will be auto-filled in orders and reservations.
            </p>
          </div>

          {/* Form */}
          <div className="px-8 pb-8 space-y-3">
            {/* Name - optional */}
            <div>
              <label className="text-xs text-luxury-light/40 uppercase tracking-widest">
                Your Name <span className="text-luxury-light/25">(optional)</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Manik Rana"
                autoFocus
                className="mt-2 w-full rounded-xl border border-luxury-gray-light bg-black/40 px-4 py-3 text-sm text-luxury-light placeholder:text-luxury-light/20 focus:border-luxury-gold focus:outline-none transition-colors"
              />
            </div>

            {/* Phone - required */}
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

            {/* Address Line 1 - required */}
            <div>
              <label className="text-xs text-luxury-light/40 uppercase tracking-widest">
                Address Line 1 <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={address1}
                onChange={e => setAddress1(e.target.value)}
                placeholder="House/Flat No., Street, Area"
                className="mt-2 w-full rounded-xl border border-luxury-gray-light bg-black/40 px-4 py-3 text-sm text-luxury-light placeholder:text-luxury-light/20 focus:border-luxury-gold focus:outline-none transition-colors"
              />
            </div>

            {/* Address Line 2 - optional */}
            <div>
              <label className="text-xs text-luxury-light/40 uppercase tracking-widest">
                Address Line 2 <span className="text-luxury-light/25">(optional)</span>
              </label>
              <input
                type="text"
                value={address2}
                onChange={e => setAddress2(e.target.value)}
                placeholder="Landmark, Colony"
                className="mt-2 w-full rounded-xl border border-luxury-gray-light bg-black/40 px-4 py-3 text-sm text-luxury-light placeholder:text-luxury-light/20 focus:border-luxury-gold focus:outline-none transition-colors"
              />
            </div>

            {/* City + Pincode */}
            <div className="grid grid-cols-2 gap-3">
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
              <div>
                <label className="text-xs text-luxury-light/40 uppercase tracking-widest">Pincode</label>
                <input
                  type="text"
                  value={pincode}
                  onChange={e => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="6-digit pincode"
                  className="mt-2 w-full rounded-xl border border-luxury-gray-light bg-black/40 px-4 py-3 text-sm text-luxury-light placeholder:text-luxury-light/20 focus:border-luxury-gold focus:outline-none transition-colors"
                />
              </div>
            </div>

            {error && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2"
              >
                {error}
              </motion.p>
            )}

            {welcomeCoupon ? (
              <button
                onClick={() => setWelcomeCoupon('')}
                className="w-full rounded-xl bg-luxury-gold py-4 text-sm font-semibold text-black transition-all hover:bg-luxury-gold-light active:scale-95 mt-2"
              >
                Start Ordering → Use {welcomeCoupon} for 10% off!
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="w-full rounded-xl bg-luxury-gold py-4 text-sm font-semibold text-black transition-all hover:bg-luxury-gold-light active:scale-95 disabled:opacity-70 mt-2"
              >
                {submitting ? 'Setting up...' : 'Enter Blossom Cafe →'}
              </button>
            )}

            <div className="flex items-center gap-3 mt-2">
              <div className="h-px flex-1 bg-luxury-gray-light/30" />
              <span className="text-xs text-luxury-light/30">or</span>
              <div className="h-px flex-1 bg-luxury-gray-light/30" />
            </div>
            <button
              onClick={() => { setUserInfo({ isGuest: true }); setDismissed(true); }}
              className="w-full rounded-xl border border-luxury-gray-light bg-luxury-dark/30 py-3 text-sm text-luxury-light/70 hover:border-luxury-gold hover:text-luxury-light transition-all"
            >
              Continue as Guest
            </button>
            <p className="text-center text-[11px] text-luxury-light/25 leading-relaxed">
              Guest mode: browse freely. Login required to order or book.
            </p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
