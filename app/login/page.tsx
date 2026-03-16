'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';

export default function LoginPage() {
  const [phone, setPhone] = useState('');
  const [sent, setSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function sendOtp() {
    setBusy(true);
    setMsg(null);
    try {
      const { error } = await supabase.auth.signInWithOtp({ phone });
      if (error) throw error;
      setSent(true);
      setMsg('OTP sent. Check your phone.');
    } catch (e: any) {
      setMsg(e?.message || 'Failed to send OTP.');
    } finally {
      setBusy(false);
    }
  }

  async function verifyOtp() {
    setBusy(true);
    setMsg(null);
    try {
      const { error } = await supabase.auth.verifyOtp({
        phone,
        token: otp,
        type: 'sms',
      });
      if (error) throw error;
      setMsg('Logged in successfully.');
    } catch (e: any) {
      setMsg(e?.message || 'Invalid OTP.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="px-4 pb-16">
      <div className="mx-auto w-full max-w-md pt-16">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <h1 className="text-3xl">Customer login</h1>
          <p className="mt-2 text-sm text-luxury-light/75">Sign in using phone OTP.</p>
        </motion.div>

        <Card className="mt-6 border border-luxury-gray-light bg-luxury-gray/40 p-6">
          {!sent ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Phone (with country code)</Label>
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91XXXXXXXXXX"
                  className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light"
                />
              </div>
              <Button
                onClick={sendOtp}
                className="min-h-touch w-full bg-luxury-gold text-black hover:bg-luxury-gold-light"
                disabled={busy || phone.trim().length < 10}
              >
                {busy ? 'Sending…' : 'Send OTP'}
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Enter OTP</Label>
                <InputOTP maxLength={6} value={otp} onChange={setOtp}>
                  <InputOTPGroup>
                    {Array.from({ length: 6 }).map((_, i) => (
                      <InputOTPSlot key={i} index={i} />
                    ))}
                  </InputOTPGroup>
                </InputOTP>
              </div>
              <Button
                onClick={verifyOtp}
                className="min-h-touch w-full bg-luxury-gold text-black hover:bg-luxury-gold-light"
                disabled={busy || otp.length !== 6}
              >
                {busy ? 'Verifying…' : 'Verify & Login'}
              </Button>
              <Button
                variant="outline"
                className="min-h-touch w-full border-luxury-gray-light bg-luxury-dark/30 hover:border-luxury-gold"
                onClick={() => {
                  setSent(false);
                  setOtp('');
                }}
              >
                Change phone
              </Button>
            </div>
          )}

          {msg && <div className="mt-4 text-sm text-luxury-light/75">{msg}</div>}
          <div className="mt-3 text-xs text-luxury-light/60">
            Requires Supabase Phone Auth to be enabled and env vars configured.
          </div>
        </Card>
      </div>
    </div>
  );
}

