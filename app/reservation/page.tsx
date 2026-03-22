'use client';
import React from 'react';

import Script from 'next/script';
import { useMemo, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { addDays, format, isBefore, startOfDay } from 'date-fns';
import { useUserInfo } from '@/lib/hooks/use-user-info';
import dynamic from 'next/dynamic';
import { Calendar } from '@/components/ui/calendar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/lib/supabase/client';



declare global { interface Window { Razorpay?: any; } }

function generateSlots() {
  const slots: string[] = [];
  for (let h = 9; h <= 19; h++) {
    for (let m = 0; m < 60; m += 30) {
      if (h === 19 && m > 0) break;
      const hour12 = h > 12 ? h - 12 : h;
      const ampm = h >= 12 ? 'PM' : 'AM';
      const minStr = m === 0 ? '00' : '30';
      slots.push(`${hour12}:${minStr} ${ampm}`);
    }
  }
  return slots;
}
const ALL_SLOTS = generateSlots();

const TABLES = [
  { id: 1, name: 'Window Table 1', location: 'Window', chairs: 4, icon: '🪟' },
  { id: 2, name: 'Window Table 2', location: 'Window', chairs: 4, icon: '🪟' },
  { id: 3, name: 'Sofa Table',     location: 'Lounge', chairs: 4, icon: '🛋️' },
  { id: 4, name: 'Center Table 1', location: 'Center', chairs: 4, icon: '🍽️' },
  { id: 5, name: 'Center Table 2', location: 'Center', chairs: 4, icon: '🍽️' },
  { id: 6, name: 'Wall Table 1',   location: 'Wall',   chairs: 2, icon: '🪑' },
  { id: 7, name: 'Wall Table 2',   location: 'Wall',   chairs: 2, icon: '🪑' },
  { id: 8, name: 'Wall Table 3',   location: 'Wall',   chairs: 2, icon: '🪑' },
];

function CafeFloorPlan({ sel, onSel }: { sel: number|null; onSel: (id:number)=>void }) {
  const tStyle = (id: number, color: string) => ({
    fill: sel === id ? color : '#1E1E1E',
    stroke: sel === id ? color : '#333',
  });

  return (
    <div className="overflow-hidden rounded-2xl border border-luxury-gray-light bg-[#0D0D0D] p-3">
      <div className="mb-2 flex justify-between text-[10px]">
        <span className="font-semibold text-luxury-gold uppercase tracking-wider">Cafe Floor Plan</span>
        <span className="text-luxury-light/40">Tap a table to select</span>
      </div>
      <svg viewBox="0 0 380 260" className="w-full" style={{ maxHeight: 240 }}>
        <rect x="5" y="5" width="370" height="250" rx="8" fill="#111" stroke="#222" strokeWidth="1.5"/>
        <rect x="5" y="5" width="370" height="7" fill="#1E3A5C" opacity="0.9"/>
        <text x="190" y="18" textAnchor="middle" fontSize="7" fill="#60A5FA">🪟 WINDOW SIDE</text>
        <rect x="5" y="248" width="370" height="7" fill="#1A2A1A" opacity="0.9"/>
        <text x="190" y="258" textAnchor="middle" fontSize="6" fill="#4ADE80">WALL SIDE</text>

        {/* T1 Window */}
        <g style={{cursor:'pointer'}} onClick={()=>onSel(1)}>
          <rect x="30" y="25" width="50" height="32" rx="5" {...tStyle(1,'#3B82F6')} strokeWidth={sel===1?2:1}/>
          <text x="55" y="38" textAnchor="middle" fontSize="9" fontWeight="700" fill={sel===1?'#000':'#F5F5F5'}>T1</text>
          <text x="55" y="50" textAnchor="middle" fontSize="7" fill={sel===1?'#000':'#888'}>4 seats</text>
          {[-12,-4,4,12].map((o,i)=><rect key={i} x={55+o-4} y="18" width="8" height="5" rx="2" fill={sel===1?'#3B82F6':'#2A2A2A'} stroke="#333" strokeWidth="0.5"/>)}
        </g>

        {/* T2 Window */}
        <g style={{cursor:'pointer'}} onClick={()=>onSel(2)}>
          <rect x="300" y="25" width="50" height="32" rx="5" {...tStyle(2,'#3B82F6')} strokeWidth={sel===2?2:1}/>
          <text x="325" y="38" textAnchor="middle" fontSize="9" fontWeight="700" fill={sel===2?'#000':'#F5F5F5'}>T2</text>
          <text x="325" y="50" textAnchor="middle" fontSize="7" fill={sel===2?'#000':'#888'}>4 seats</text>
          {[-12,-4,4,12].map((o,i)=><rect key={i} x={325+o-4} y="18" width="8" height="5" rx="2" fill={sel===2?'#3B82F6':'#2A2A2A'} stroke="#333" strokeWidth="0.5"/>)}
        </g>

        {/* T3 Sofa */}
        <g style={{cursor:'pointer'}} onClick={()=>onSel(3)}>
          <rect x="152" y="78" width="76" height="12" rx="5" fill={sel===3?'#A855F7':'#2A1A3A'} stroke={sel===3?'#A855F7':'#3D2A5C'} strokeWidth="1.5"/>
          <rect x="158" y="92" width="64" height="28" rx="5" {...tStyle(3,'#A855F7')} strokeWidth={sel===3?2:1}/>
          <text x="190" y="103" textAnchor="middle" fontSize="9" fontWeight="700" fill={sel===3?'#000':'#F5F5F5'}>T3</text>
          <text x="190" y="115" textAnchor="middle" fontSize="7" fill={sel===3?'#000':'#888'}>4 seats · Sofa</text>
          {[-12,-4,4,12].map((o,i)=><rect key={i} x={190+o-4} y="122" width="8" height="5" rx="2" fill={sel===3?'#A855F7':'#2A2A2A'} stroke="#333" strokeWidth="0.5"/>)}
        </g>

        {/* T4 Center */}
        <g style={{cursor:'pointer'}} onClick={()=>onSel(4)}>
          <rect x="55" y="150" width="50" height="32" rx="5" {...tStyle(4,'#D4AF37')} strokeWidth={sel===4?2:1}/>
          <text x="80" y="163" textAnchor="middle" fontSize="9" fontWeight="700" fill={sel===4?'#000':'#F5F5F5'}>T4</text>
          <text x="80" y="175" textAnchor="middle" fontSize="7" fill={sel===4?'#000':'#888'}>4 seats</text>
          {[-12,-4,4,12].map((o,i)=><rect key={i} x={80+o-4} y="143" width="8" height="5" rx="2" fill={sel===4?'#D4AF37':'#2A2A2A'} stroke="#333" strokeWidth="0.5"/>)}
          {[-12,-4,4,12].map((o,i)=><rect key={i} x={80+o-4} y="184" width="8" height="5" rx="2" fill={sel===4?'#D4AF37':'#2A2A2A'} stroke="#333" strokeWidth="0.5"/>)}
        </g>

        {/* T5 Center */}
        <g style={{cursor:'pointer'}} onClick={()=>onSel(5)}>
          <rect x="275" y="150" width="50" height="32" rx="5" {...tStyle(5,'#D4AF37')} strokeWidth={sel===5?2:1}/>
          <text x="300" y="163" textAnchor="middle" fontSize="9" fontWeight="700" fill={sel===5?'#000':'#F5F5F5'}>T5</text>
          <text x="300" y="175" textAnchor="middle" fontSize="7" fill={sel===5?'#000':'#888'}>4 seats</text>
          {[-12,-4,4,12].map((o,i)=><rect key={i} x={300+o-4} y="143" width="8" height="5" rx="2" fill={sel===5?'#D4AF37':'#2A2A2A'} stroke="#333" strokeWidth="0.5"/>)}
          {[-12,-4,4,12].map((o,i)=><rect key={i} x={300+o-4} y="184" width="8" height="5" rx="2" fill={sel===5?'#D4AF37':'#2A2A2A'} stroke="#333" strokeWidth="0.5"/>)}
        </g>

        {/* T6 Wall */}
        <g style={{cursor:'pointer'}} onClick={()=>onSel(6)}>
          <rect x="30" y="215" width="40" height="26" rx="4" {...tStyle(6,'#22C55E')} strokeWidth={sel===6?2:1}/>
          <text x="50" y="226" textAnchor="middle" fontSize="9" fontWeight="700" fill={sel===6?'#000':'#F5F5F5'}>T6</text>
          <text x="50" y="236" textAnchor="middle" fontSize="7" fill={sel===6?'#000':'#888'}>2 seats</text>
          {[-6,6].map((o,i)=><rect key={i} x={50+o-4} y="209" width="8" height="5" rx="2" fill={sel===6?'#22C55E':'#2A2A2A'} stroke="#333" strokeWidth="0.5"/>)}
        </g>

        {/* T7 Wall */}
        <g style={{cursor:'pointer'}} onClick={()=>onSel(7)}>
          <rect x="170" y="215" width="40" height="26" rx="4" {...tStyle(7,'#22C55E')} strokeWidth={sel===7?2:1}/>
          <text x="190" y="226" textAnchor="middle" fontSize="9" fontWeight="700" fill={sel===7?'#000':'#F5F5F5'}>T7</text>
          <text x="190" y="236" textAnchor="middle" fontSize="7" fill={sel===7?'#000':'#888'}>2 seats</text>
          {[-6,6].map((o,i)=><rect key={i} x={190+o-4} y="209" width="8" height="5" rx="2" fill={sel===7?'#22C55E':'#2A2A2A'} stroke="#333" strokeWidth="0.5"/>)}
        </g>

        {/* T8 Wall */}
        <g style={{cursor:'pointer'}} onClick={()=>onSel(8)}>
          <rect x="310" y="215" width="40" height="26" rx="4" {...tStyle(8,'#22C55E')} strokeWidth={sel===8?2:1}/>
          <text x="330" y="226" textAnchor="middle" fontSize="9" fontWeight="700" fill={sel===8?'#000':'#F5F5F5'}>T8</text>
          <text x="330" y="236" textAnchor="middle" fontSize="7" fill={sel===8?'#000':'#888'}>2 seats</text>
          {[-6,6].map((o,i)=><rect key={i} x={330+o-4} y="209" width="8" height="5" rx="2" fill={sel===8?'#22C55E':'#2A2A2A'} stroke="#333" strokeWidth="0.5"/>)}
        </g>

        {/* Entrance */}
        <rect x="165" y="252" width="50" height="4" rx="2" fill="#D4AF37" opacity="0.5"/>
        <text x="190" y="265" textAnchor="middle" fontSize="7" fill="#D4AF37" opacity="0.5">ENTRANCE</text>

        {/* Legend */}
        <rect x="10" y="68" width="7" height="7" rx="1" fill="#3B82F6"/>
        <text x="20" y="75" fontSize="7" fill="#93C5FD">Window</text>
        <rect x="60" y="68" width="7" height="7" rx="1" fill="#A855F7"/>
        <text x="70" y="75" fontSize="7" fill="#D8B4FE">Sofa</text>
        <rect x="100" y="68" width="7" height="7" rx="1" fill="#D4AF37"/>
        <text x="110" y="75" fontSize="7" fill="#FDE68A">Center</text>
        <rect x="148" y="68" width="7" height="7" rx="1" fill="#22C55E"/>
        <text x="158" y="75" fontSize="7" fill="#86EFAC">Wall</text>
      </svg>

      {sel && (
        <motion.div initial={{opacity:0,y:3}} animate={{opacity:1,y:0}}
          className="mt-2 rounded-xl border border-luxury-gold/30 bg-luxury-gold/10 px-3 py-2 text-xs">
          <span className="mr-1">{TABLES[sel-1].icon}</span>
          <span className="font-medium text-luxury-gold">{TABLES[sel-1].name}</span>
          <span className="ml-2 text-luxury-light/60">{TABLES[sel-1].chairs} seats · {TABLES[sel-1].location}</span>
        </motion.div>
      )}
    </div>
  );
}

export default function ReservationPage() {
  const router = useRouter();
  const { isGuest } = useUserInfo();
  const [showResGate, setShowResGate] = React.useState(false);
  const today = startOfDay(new Date());
  const maxDate = addDays(today, 7);

  const [date, setDate] = useState<Date|undefined>(addDays(today, 1));
  const [slot, setSlot] = useState(ALL_SLOTS[6]);
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [guests, setGuests] = useState(2);
  const [selTable, setSelTable] = useState<number|null>(null);
  const { userInfo } = useUserInfo();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  useEffect(() => {
    if (userInfo.name) setName(prev => prev || userInfo.name);
    if (userInfo.phone) setPhone(prev => prev || userInfo.phone);
  }, [userInfo]);

  const [occasion, setOccasion] = useState('');
  const [busy, setBusy] = useState(false);
  const receipt = useMemo(() => `res_${Date.now()}`, []);
  const depositInr = 300;

  const nameValid = name.trim().length >= 2;
  const phoneValid = /^[6-9]\d{9}$/.test(phone.replace(/\D/g,'').slice(-10));
  const tableChairs = selTable ? TABLES[selTable-1].chairs : 0;
  const guestsFit = !selTable || guests <= tableChairs;
  // Load booked slots whenever date or table changes
  useEffect(() => {
    if (!date) { setBookedSlots([]); return; }
    const dateStr = format(date, 'yyyy-MM-dd');
    let query = supabase
      .from('reservations')
      .select('time_slot, table_number')
      .eq('date', dateStr)
      .not('status', 'eq', 'cancelled');

    // If table selected, filter by table
    if (selTable) {
      query = query.like('table_number', 'T' + selTable + ' -%');
    }

    query.then(({ data, error }) => {
      if (error) { console.error('Booked slots error:', error); return; }
      if (!data || data.length === 0) { setBookedSlots([]); return; }

      const blocked: string[] = [];
      data.forEach((r: any) => {
        const timeSlot = r.time_slot?.trim();
        const idx = ALL_SLOTS.indexOf(timeSlot);
          if (idx >= 0) {
          for (let i = 0; i < 6; i++) {
            if (ALL_SLOTS[idx + i]) blocked.push(ALL_SLOTS[idx + i]);
          }
        }
      });
      const unique = blocked.filter((v, i, a) => a.indexOf(v) === i);
      setBookedSlots(unique);
      if (unique.includes(slot)) setSlot('');
    });
  }, [date, selTable]);

  const canSubmit = !busy && !!date && !!slot && guests>=1 && nameValid && phoneValid && !!selTable && guestsFit;

  async function saveBooking(paymentId: string) {
    const rand = Math.floor(100000 + Math.random() * 900000);
    const resNum = `BLS${rand}`;
    await supabase.from('reservations').insert({
      reservation_number: resNum,
      customer_info: { name, phone },
      date: format(date!, 'yyyy-MM-dd'),
      time_slot: slot,
      guests,
      table_number: `T${selTable} - ${TABLES[selTable!-1].name}`,
      occasion: occasion||null,
      payment_info: { amount: depositInr, status:'paid', razorpay_payment_id: paymentId },
      status: 'confirmed',
    });
    return resNum;
  }

  async function payDeposit() {
    setBusy(true);
    try {
      const res = await fetch('/api/razorpay/order', {
        method:'POST', headers:{'content-type':'application/json'},
        body: JSON.stringify({ amountInr: depositInr, receipt }),
      });
      const order = await res.json();
      if (!window.Razorpay || order.mode==='mock') {
        const mockRef = await saveBooking('mock_'+Date.now());
        router.push('/reservation/confirmation?table=' + String(selTable) + '&slot=' + encodeURIComponent(slot) + '&date=' + format(date ?? new Date(), 'yyyy-MM-dd') + '&guests=' + String(guests) + '&name=' + encodeURIComponent(name) + '&ref=' + mockRef);
        return;
      }
      const rzp = new window.Razorpay({
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID||'',
        amount: order.amount, currency:'INR',
        name:'Blossom Cafe', description:`Table ${selTable} reservation`,
        order_id: order.orderId,
        prefill:{ name, contact:phone },
        theme:{ color:'#D4AF37' },
        handler: async(r:any) => {
          const ref = await saveBooking(r.razorpay_payment_id);
          router.push('/reservation/confirmation?table=' + String(selTable) + '&slot=' + encodeURIComponent(slot) + '&date=' + format(date ?? new Date(), 'yyyy-MM-dd') + '&guests=' + String(guests) + '&name=' + encodeURIComponent(name) + '&ref=' + ref);
        },
      });
      rzp.open();
    } finally { setBusy(false); }
  }

  return (
    <div className="px-4 pb-16" suppressHydrationWarning>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive"/>
      <div className="mx-auto w-full max-w-6xl pt-6">
        <motion.div initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{duration:0.45}}>
          <h1 className="text-3xl sm:text-4xl">Book a Table</h1>
          <p className="mt-2 text-sm text-luxury-light/75">Choose date, time, and your preferred table.</p>
          <div className="mt-1 flex flex-wrap gap-3 text-xs text-luxury-light/40">
            <span>📅 Up to 7 days ahead</span>
            <span>·</span>
            <span>🕖 Last slot: 7:00 PM</span>
            <span>·</span>
            <span>🪑 8 tables · ₹300 deposit</span>
          </div>
        </motion.div>

        <div className="mt-6 grid gap-6 xl:grid-cols-[380px_1fr]">
          {/* Left column */}
          <div className="space-y-4">
            <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-4">
              <div className="text-sm font-semibold">Pick a Date</div>
              <div className="mt-3">
                <Calendar mode="single" selected={date} onSelect={setDate}
                  disabled={(d) => isBefore(startOfDay(d), today) || isBefore(maxDate, startOfDay(d))}
                  className="rounded-2xl border border-luxury-gray-light bg-luxury-dark/30"/>
              </div>
              {date && <div className="mt-2 text-xs text-luxury-gold">✓ {format(date,'EEEE, MMMM d, yyyy')}</div>}
              <div className="mt-1 text-[10px] text-luxury-light/40">
                Available: {format(addDays(today,1),'MMM d')} – {format(maxDate,'MMM d, yyyy')}
              </div>
            </Card>

            <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-4">
              <div className="mb-3 text-sm font-semibold">Choose Your Table</div>
              <CafeFloorPlan sel={selTable} onSel={setSelTable}/>
              <div className="mt-3 grid gap-1.5 sm:grid-cols-2">
                {TABLES.map((t) => (
                  <button key={t.id} onClick={()=>setSelTable(t.id)}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs transition-all ${
                      selTable===t.id
                        ? 'border-luxury-gold bg-luxury-gold/10 text-luxury-gold'
                        : 'border-luxury-gray-light bg-luxury-dark/20 text-luxury-light/70 hover:border-luxury-gold/50'
                    }`}>
                    <span>{t.icon}</span>
                    <div className="min-w-0 flex-1">
                      <div className="font-medium truncate">{t.name}</div>
                      <div className="text-[10px] opacity-60">{t.chairs} seats · {t.location}</div>
                    </div>
                    {selTable===t.id && <span>✓</span>}
                  </button>
                ))}
              </div>
              {selTable && guests > tableChairs && (
                <div className="mt-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-400">
                  ⚠️ Table {selTable} seats {tableChairs}. Reduce guests or choose a larger table.
                </div>
              )}
            </Card>
          </div>

          {/* Right column */}
          <div className="space-y-4">
            <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-4">
              <div className="text-sm font-semibold">Time Slot</div>
              <p className="mt-1 text-xs text-luxury-light/50">9:00 AM – 7:00 PM · 30-min slots</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {ALL_SLOTS.map((s) => {
                  const isBooked = bookedSlots.includes(s);
                  return (
                    <button key={s}
                      onClick={() => !isBooked && setSlot(s)}
                      disabled={isBooked}
                      className={`rounded-xl border px-3 py-2 text-xs font-medium transition-all ${
                        isBooked
                          ? 'border-red-500/30 bg-red-500/10 text-red-400/50 cursor-not-allowed line-through'
                          : slot===s
                          ? 'border-luxury-gold bg-luxury-gold text-black'
                          : 'border-luxury-gray-light bg-luxury-dark/30 text-luxury-light hover:border-luxury-gold/50'
                      }`}>
                      {isBooked ? '🚫 ' + s : s}
                    </button>
                  );
                })}
              </div>
            </Card>

            <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-4">
              <div className="text-sm font-semibold">Guests</div>
              <div className="mt-3 flex items-center gap-3">
                <Button variant="outline" className="min-h-touch border-luxury-gray-light bg-luxury-dark/30 hover:border-luxury-gold"
                  onClick={()=>setGuests(g=>Math.max(1,g-1))}>−</Button>
                <div className="w-12 text-center text-xl font-bold text-luxury-gold">{guests}</div>
                <Button variant="outline" className="min-h-touch border-luxury-gray-light bg-luxury-dark/30 hover:border-luxury-gold"
                  onClick={()=>setGuests(g=>Math.min(20,g+1))}>+</Button>
                {selTable && <span className="text-xs text-luxury-light/50">Table fits {tableChairs}</span>}
              </div>
            </Card>

            <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-4">
              <div className="text-sm font-semibold">Contact Details</div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label>Name <span className="text-red-400">*</span></Label>
                  <Input className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light"
                    value={name} onChange={e=>setName(e.target.value)} placeholder="Full name"/>
                  {!nameValid && name.length>0 && <p className="text-xs text-red-400">Min 2 characters</p>}
                </div>
                <div className="grid gap-2">
                  <Label>Phone <span className="text-red-400">*</span></Label>
                  <Input className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light"
                    value={phone} onChange={e=>setPhone(e.target.value)} placeholder="10-digit mobile" maxLength={10}/>
                  {phone.length>0 && !phoneValid && <p className="text-xs text-red-400">Valid number required</p>}
                </div>
                <div className="grid gap-2 sm:col-span-2">
                  <Label>Occasion <span className="text-xs text-luxury-light/40">(optional)</span></Label>
                  <Input className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 text-luxury-light"
                    value={occasion} onChange={e=>setOccasion(e.target.value)} placeholder="Birthday, Anniversary..."/>
                </div>
              </div>
            </Card>

            {date && slot && selTable && (
              <motion.div initial={{opacity:0,y:5}} animate={{opacity:1,y:0}}>
                <Card className="border border-luxury-gold/30 bg-luxury-gold/5 p-4">
                  <div className="text-sm font-semibold text-luxury-gold">Booking Summary</div>
                  <div className="mt-3 space-y-2 text-sm">
                    {[
                      ['Date', format(date,'EEE, MMM d, yyyy')],
                      ['Time', slot],
                      ['Table', TABLES[selTable-1].name],
                      ['Guests', String(guests)],
                    ].map(([k,v])=>(
                      <div key={k} className="flex justify-between">
                        <span className="text-luxury-light/60">{k}</span>
                        <span>{v}</span>
                      </div>
                    ))}
                    <div className="flex justify-between border-t border-luxury-gray-light pt-2 font-semibold">
                      <span className="text-luxury-light/60">Deposit</span>
                      <span className="text-luxury-gold">₹{depositInr}</span>
                    </div>
                  </div>
                </Card>
              </motion.div>
            )}

            <div>
              <Button
                className="min-h-touch w-full bg-luxury-gold text-black hover:bg-luxury-gold-light disabled:cursor-not-allowed disabled:opacity-40"
                onClick={()=>{if(isGuest){setShowResGate(true);}else{payDeposit();}}} disabled={!canSubmit}>
                {busy ? 'Processing…' : canSubmit ? `Confirm Booking · Pay ₹${depositInr}` : 'Fill all required fields'}
              </Button>
              {!selTable && <p className="mt-1 text-center text-xs text-amber-400">Please select a table</p>}
              <p className="mt-2 text-center text-xs text-luxury-light/40">Deposit adjusted in final bill at cafe</p>
            </div>
          </div>
        </div>
      </div>
      {showResGate && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4" style={{background:'rgba(0,0,0,0.92)',backdropFilter:'blur(12px)'}}>
          <div className="w-full max-w-md rounded-3xl p-8" style={{background:'linear-gradient(135deg,rgba(20,15,5,0.99),rgba(10,8,3,0.99))',border:'1px solid rgba(212,175,55,0.3)'}}>
            <div className="text-center mb-6">
              <div className="text-4xl mb-3">🔐</div>
              <h2 className="text-xl font-semibold text-luxury-gold">Login Required</h2>
              <p className="text-sm text-luxury-light/50 mt-2">Please login to book a table.</p>
            </div>
            <button onClick={()=>setShowResGate(false)} className="w-full rounded-xl bg-luxury-gold py-4 text-sm font-semibold text-black hover:bg-luxury-gold-light mb-3">
              OK, I understand
            </button>
            <p className="text-center text-xs text-luxury-light/30">Fill your details in the welcome screen to continue</p>
          </div>
        </div>
      )}
    </div>
  );
}