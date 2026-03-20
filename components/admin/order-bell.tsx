'use client';
import { useEffect, useRef, useState } from 'react';
import { Bell } from 'lucide-react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// Global bell stop function
let globalStopBell: (() => void) | null = null;
export function stopOrderBell() { globalStopBell?.(); }

export function OrderBell({ onNewOrder }: { onNewOrder?: () => void }) {
  const [newOrders, setNewOrders] = useState<any[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const seenIds = useRef<Set<string>>(new Set());

  const bellInterval = useRef<any>(null);

  function stopBell() {
    if (bellInterval.current) {
      clearInterval(bellInterval.current);
      bellInterval.current = null;
    }
  }

  useEffect(() => {
    globalStopBell = stopBell;
    return () => { globalStopBell = null; };
  }, []);

  function ringOnce() {
    try {
      const ctx = new AudioContext();
      [0, 0.2, 0.4].forEach(delay => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = 880;
        gain.gain.setValueAtTime(0.4, ctx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + delay + 0.5);
        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + 0.5);
      });
    } catch(e) {}
  }

  function playBell() {
    stopBell();
    ringOnce();
    // Ring every 8 seconds until dismissed
    bellInterval.current = setInterval(ringOnce, 8000);
  }

  async function checkNewOrders() {
    try {
      const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();
      const { data } = await supabase
        .from('orders')
        .select('id, order_number, pricing, delivery_info, created_at, status')
        .eq('status', 'pending')
        .gte('created_at', fiveMinAgo)
        .order('created_at', { ascending: false });

      if (!data) return;
      const trulyNew = data.filter(o => !seenIds.current.has(o.id));
      if (trulyNew.length > 0) {
        trulyNew.forEach(o => seenIds.current.add(o.id));
        playBell();
        onNewOrder?.();
        setNewOrders(prev => [...trulyNew, ...prev].slice(0, 20));
      }
    } catch(e) {}
  }

  useEffect(() => {
    checkNewOrders();
    const interval = setInterval(checkNewOrders, 10000);
    return () => { clearInterval(interval); stopBell(); };
  }, []);

  return (
    <>
      {/* Bell button */}
      <button
        onClick={() => setShowDropdown(p => !p)}
        className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-luxury-gray-light bg-luxury-gray/40 text-luxury-light/70 transition-colors hover:border-luxury-gold hover:text-luxury-gold"
      >
        <Bell className={`h-4 w-4 ${newOrders.length > 0 ? 'text-luxury-gold' : ''}`} />
        {newOrders.length > 0 && (
          <>
            <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
              {newOrders.length > 9 ? '9+' : newOrders.length}
            </span>
            <span className="absolute inset-0 rounded-xl animate-ping bg-luxury-gold/20" />
          </>
        )}
      </button>

      {/* Dropdown - rendered at body level via fixed positioning */}
      {showDropdown && (
        <div
          onClick={e => e.stopPropagation()}
          style={{
            position: 'fixed',
            top: '68px',
            right: '60px',
            zIndex: 2147483647,
            width: '300px',
            background: '#0d0d0d',
            borderRadius: '16px',
            border: '1px solid rgba(212,175,55,0.3)',
            boxShadow: '0 24px 64px rgba(0,0,0,0.9)',
            overflow: 'hidden',
          }}
        >
          <div style={{padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
            <span style={{fontSize: '13px', fontWeight: 600, color: '#f5f5f5'}}>
              🔔 New Orders {newOrders.length > 0 && <span style={{color: '#D4AF37'}}>({newOrders.length})</span>}
            </span>
            <div style={{display: 'flex', gap: '8px'}}>
              {newOrders.length > 0 && (
                <button onClick={() => { stopBell(); setNewOrders([]); }}
                  style={{fontSize: '11px', color: 'rgba(245,245,245,0.4)', cursor: 'pointer', background: 'none', border: 'none'}}>
                  Clear
                </button>
              )}
              <button onClick={() => setShowDropdown(false)}
                style={{fontSize: '11px', color: 'rgba(245,245,245,0.4)', cursor: 'pointer', background: 'none', border: 'none'}}>
                ✕
              </button>
            </div>
          </div>
          {newOrders.length === 0 ? (
            <div style={{padding: '24px', textAlign: 'center', fontSize: '12px', color: 'rgba(245,245,245,0.3)'}}>
              No new orders
            </div>
          ) : (
            <div style={{maxHeight: '320px', overflowY: 'auto'}}>
              {newOrders.map(o => (
                <div key={o.id} style={{padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.05)'}}>
                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                    <span style={{fontSize: '12px', color: '#D4AF37', fontFamily: 'monospace'}}>{o.order_number}</span>
                    <span style={{fontSize: '13px', fontWeight: 700, color: '#D4AF37'}}>₹{o.pricing?.total || 0}</span>
                  </div>
                  <div style={{fontSize: '11px', color: 'rgba(245,245,245,0.5)', marginTop: '2px'}}>
                    {o.delivery_info?.name || 'Guest'} · {o.delivery_info?.type || 'delivery'}
                  </div>
                  <div style={{fontSize: '10px', color: 'rgba(245,245,245,0.3)', marginTop: '2px'}}>
                    {new Date(o.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
