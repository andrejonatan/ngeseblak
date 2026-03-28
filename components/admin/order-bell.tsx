'use client';
import { useEffect, useRef, useState } from 'react';
import { Bell, X, Volume2, VolumeX, Trash2 } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { createPortal } from 'react-dom';

let globalStopBell: (() => void) | null = null;
export function stopOrderBell() { globalStopBell?.(); }

async function requestNotificationPermission() {
  if (!('Notification' in window)) return;
  if (Notification.permission === 'default') await Notification.requestPermission();
}

function sendPushNotification(title: string, body: string) {
  if (!('Notification' in window)) return;
  if (Notification.permission === 'granted') {
    const n = new Notification(title, { body, icon: '/logo.jpg', tag: 'new-order', requireInteraction: true });
    n.onclick = () => { window.focus(); n.close(); };
  }
}

function speakAlert(message: string) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(message);
  u.lang = 'en-IN'; u.rate = 0.9; u.pitch = 1; u.volume = 1;
  window.speechSynthesis.speak(u);
}

export function OrderBell({ onNewOrder }: { onNewOrder?: () => void }) {
  const [newOrders, setNewOrders] = useState<any[]>([]);
  const [panelOpen, setPanelOpen] = useState(false);
  const [isRinging, setIsRinging] = useState(false);
  const [mounted, setMounted] = useState(false);
  const seenIds = useRef<Set<string>>(new Set());
  const bellInterval = useRef<any>(null);

  useEffect(() => { setMounted(true); }, []);

  function stopBell() {
    if (bellInterval.current) { clearInterval(bellInterval.current); bellInterval.current = null; }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setIsRinging(false);
  }

  useEffect(() => {
    globalStopBell = stopBell;
    requestNotificationPermission();
    return () => { globalStopBell = null; };
  }, []);

  function playAlert(orderNumber: string, customerName: string) {
    stopBell();
    setIsRinging(true);
    speakAlert(`Attention! You have a new order on Blossom Cafe website. Order number ${orderNumber} from ${customerName}. Please check your orders section immediately and accept the order.`);
    bellInterval.current = setInterval(() => {
      speakAlert(`Reminder! New order from ${customerName} is still pending. Please accept or reject it now.`);
    }, 30000);
  }

  async function checkNewOrders() {
    try {
      const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();
      const { data } = await supabase.from('orders')
        .select('id, order_number, pricing, delivery_info, created_at, status')
        .eq('status', 'pending').gte('created_at', fiveMinAgo)
        .order('created_at', { ascending: false });
      if (!data) return;
      const trulyNew = data.filter(o => !seenIds.current.has(o.id));
      if (trulyNew.length > 0) {
        trulyNew.forEach(o => seenIds.current.add(o.id));
        const first = trulyNew[0];
        playAlert(first.order_number, first.delivery_info?.name || 'a customer');
        onNewOrder?.();
        setNewOrders(prev => [...trulyNew, ...prev].slice(0, 50));
        trulyNew.forEach(o => sendPushNotification(
          `New Order — ${o.order_number}`,
          `${o.delivery_info?.name || 'Guest'} · Rs.${o.pricing?.total || 0}`
        ));
      }
    } catch(e) {}
  }

  useEffect(() => {
    checkNewOrders();
    const interval = setInterval(checkNewOrders, 10000);
    return () => { clearInterval(interval); stopBell(); };
  }, []);

  const panel = panelOpen && mounted ? createPortal(
    <div style={{position: 'fixed', inset: 0, zIndex: 99999, display: 'flex'}}>
      {/* Backdrop */}
      <div style={{position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)'}}
        onClick={() => setPanelOpen(false)} />
      {/* Side Panel */}
      <div style={{
        position: 'absolute', top: 0, right: 0, bottom: 0, width: '100%', maxWidth: '420px',
        background: '#0d0d0d', borderLeft: '1px solid rgba(212,175,55,0.3)',
        boxShadow: '-24px 0 64px rgba(0,0,0,0.9)', display: 'flex', flexDirection: 'column',
      }}>
        {/* Header */}
        <div style={{padding: '20px', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0}}>
          <div style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
            <Bell size={18} color="#D4AF37" />
            <span style={{fontSize: '16px', fontWeight: 600, color: '#f5f5f5'}}>Order Notifications</span>
            {newOrders.length > 0 && (
              <span style={{background: '#EF4444', color: '#fff', fontSize: '11px', fontWeight: 700, borderRadius: '999px', padding: '2px 8px'}}>
                {newOrders.length}
              </span>
            )}
          </div>
          <button onClick={() => setPanelOpen(false)}
            style={{background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(245,245,245,0.5)', padding: '4px'}}>
            <X size={18} />
          </button>
        </div>

        {/* Alert banner */}
        {isRinging && (
          <div style={{padding: '12px 20px', background: 'rgba(239,68,68,0.15)', borderBottom: '1px solid rgba(239,68,68,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0}}>
            <span style={{fontSize: '12px', color: '#EF4444', fontWeight: 600}}>🚨 NEW ORDER — Accept or reject in Orders tab!</span>
            <button onClick={stopBell}
              style={{background: 'rgba(239,68,68,0.2)', border: '1px solid rgba(239,68,68,0.4)', borderRadius: '8px', padding: '4px 10px', fontSize: '11px', color: '#EF4444', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px'}}>
              <VolumeX size={12} /> Mute
            </button>
          </div>
        )}

        {/* Action buttons */}
        <div style={{padding: '12px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', gap: '8px', flexShrink: 0}}>
          <button
            onClick={() => speakAlert('Hello! This is a test notification from Blossom Cafe admin panel.')}
            style={{flex: 1, background: 'rgba(212,175,55,0.1)', border: '1px solid rgba(212,175,55,0.3)', borderRadius: '10px', padding: '8px', fontSize: '12px', color: '#D4AF37', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px'}}>
            <Volume2 size={13} /> Test Voice
          </button>
          {newOrders.length > 0 && (
            <button
              onClick={() => { stopBell(); setNewOrders([]); }}
              style={{flex: 1, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '8px', fontSize: '12px', color: 'rgba(245,245,245,0.5)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px'}}>
              <Trash2 size={13} /> Clear All
            </button>
          )}
        </div>

        {/* Orders list */}
        <div style={{flex: 1, overflowY: 'auto', padding: '12px'}}>
          {newOrders.length === 0 ? (
            <div style={{padding: '48px 24px', textAlign: 'center'}}>
              <Bell size={40} color="rgba(245,245,245,0.1)" style={{margin: '0 auto 12px'}} />
              <div style={{fontSize: '13px', color: 'rgba(245,245,245,0.3)'}}>No new orders yet</div>
              <div style={{fontSize: '11px', color: 'rgba(245,245,245,0.2)', marginTop: '4px'}}>Voice alert will play when order arrives</div>
            </div>
          ) : (
            newOrders.map(o => (
              <div key={o.id} style={{
                background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '12px', padding: '14px', marginBottom: '8px',
              }}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
                  <div>
                    <div style={{fontSize: '13px', color: '#D4AF37', fontFamily: 'monospace', fontWeight: 700}}>{o.order_number}</div>
                    <div style={{fontSize: '12px', color: 'rgba(245,245,245,0.7)', marginTop: '4px'}}>
                      {o.delivery_info?.name || 'Guest'}
                    </div>
                    <div style={{fontSize: '11px', color: 'rgba(245,245,245,0.4)', marginTop: '2px', textTransform: 'capitalize'}}>
                      {o.delivery_info?.type || 'delivery'} · {new Date(o.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                  <div style={{fontSize: '16px', fontWeight: 700, color: '#D4AF37'}}>
                    Rs.{o.pricing?.total || 0}
                  </div>
                </div>
                <div style={{marginTop: '10px', padding: '6px 10px', background: 'rgba(239,68,68,0.1)', borderRadius: '8px', border: '1px solid rgba(239,68,68,0.2)'}}>
                  <span style={{fontSize: '11px', color: '#EF4444'}}>⏳ Pending — Go to Orders tab to accept</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>,
    document.body
  ) : null;

  return (
    <>
      <button
        onClick={() => setPanelOpen(p => !p)}
        className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-luxury-gray-light bg-luxury-gray/40 text-luxury-light/70 transition-colors hover:border-luxury-gold hover:text-luxury-gold"
      >
        <Bell className={`h-4 w-4 ${newOrders.length > 0 ? 'text-luxury-gold' : ''} ${isRinging ? 'animate-bounce' : ''}`} />
        {newOrders.length > 0 && (
          <>
            <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
              {newOrders.length > 9 ? '9+' : newOrders.length}
            </span>
            <span className="absolute inset-0 rounded-xl animate-ping bg-luxury-gold/20" />
          </>
        )}
      </button>
      {panel}
    </>
  );
}
