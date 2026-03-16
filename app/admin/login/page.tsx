'use client';

import { motion } from 'framer-motion';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function AdminLoginPage() {
  const sp = useSearchParams();
  const error = sp.get('error');

  return (
    <div className="px-4 pb-16">
      <div className="mx-auto w-full max-w-md pt-16">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <h1 className="text-3xl">Admin login</h1>
          <p className="mt-2 text-sm text-luxury-light/75">
            This is separate from customer login.
          </p>
        </motion.div>

        <Card className="mt-6 border border-luxury-gray-light bg-luxury-gray/40 p-6">
          <form method="POST" action="/api/admin/login" className="space-y-4">
            <div className="space-y-2">
              <Label>Password</Label>
              <Input
                name="password"
                type="password"
                className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light"
                placeholder="Enter admin password"
                required
              />
            </div>
            {error ? (
              <div className="text-sm text-luxury-light/75">{error}</div>
            ) : null}
            <Button className="min-h-touch w-full bg-luxury-gold text-black hover:bg-luxury-gold-light">
              Sign in
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}

