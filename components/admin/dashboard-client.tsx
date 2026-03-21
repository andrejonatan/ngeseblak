'use client';
import { addDays, format } from 'date-fns';
import { OrderBell, stopOrderBell } from '@/components/admin/order-bell';
import { SplineBackground } from '@/components/admin/spline-background';
import { WorldGlobe } from '@/components/admin/world-globe';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { useCafeStatus } from '@/lib/hooks/use-cafe-status';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import {
  Home, LayoutDashboard, CalendarDays, CalendarRange,
  BarChart2, UtensilsCrossed, Settings, ChevronDown,
  ShoppingBag, Users, TrendingUp, Clock, MapPin,
  ChefHat, ArrowLeft, RefreshCw,
} from 'lucide-react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// ── Types ─────────────────────────────────────────────────────────────────────
type DashboardStats = {
  todayRevenue: number;
  todayOrders: number;
  pendingOrders: number;
  tableBookings: number;
  eventQueries: number;
  menuAvailable: number;
  menuUnavailable: number;
  cafeOpen: boolean;
  monthTotalRevenue: number;
  monthTotalExpenses: number;
  monthNetProfit: number;
  weekRevenue: { day: string; amount: number }[];
  orderBreakdown: { name: string; value: number; color: string }[];
  recentOrders: {
    id: string; orderNumber: string; customerName: string;
    status: string; total: number; type: string; time: string;
  }[];
};

const STATUS_COLOR: Record<string, string> = {
  pending:   'text-amber-400',
  confirmed: 'text-blue-400',
  preparing: 'text-orange-400',
  ready:     'text-emerald-400',
  completed: 'text-emerald-600',
  cancelled: 'text-red-400',
};

const PIE_COLORS = ['#22C55E', '#D4AF37', '#F59E0B', '#EF4444'];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// ── Mechanical Clock ──────────────────────────────────────────────────────────
function MechanicalClock() {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const s = time.getSeconds();
  const m = time.getMinutes();
  const h = time.getHours() % 12;
  const sDeg = s * 6;
  const mDeg = m * 6 + s * 0.1;
  const hDeg = h * 30 + m * 0.5;


  return (
    <div className="flex flex-col items-center gap-4">
      <svg viewBox="0 0 240 240" className="h-52 w-52 drop-shadow-2xl">
        {/* Outer bezel */}
        <circle cx="120" cy="120" r="118" fill="#0A0A0A" stroke="#D4AF37" strokeWidth="3" />
        <circle cx="120" cy="120" r="112" fill="none" stroke="#2A2A2A" strokeWidth="1" />
        <circle cx="120" cy="120" r="108" fill="#111" stroke="#1A1A1A" strokeWidth="1" />

        {/* Hour numbers */}
        {[12,1,2,3,4,5,6,7,8,9,10,11].map((n, i) => {
          const angle = (i * 30 - 90) * (Math.PI / 180);
          const x = 120 + 88 * Math.cos(angle);
          const y = 120 + 88 * Math.sin(angle);
          return (
            <text key={n} x={x} y={y} textAnchor="middle" dominantBaseline="central"
              fontSize="11" fontWeight="600" fill="#D4AF37" fontFamily="serif">
              {n}
            </text>
          );
        })}

        {/* Minute tick marks */}
        {[...Array(60)].map((_, i) => {
          const isMajor = i % 5 === 0;
          const angle = (i * 6 - 90) * (Math.PI / 180);
          const r1 = isMajor ? 96 : 99;
          const r2 = 104;
          return (
            <line key={i}
              x1={120 + r1 * Math.cos(angle)} y1={120 + r1 * Math.sin(angle)}
              x2={120 + r2 * Math.cos(angle)} y2={120 + r2 * Math.sin(angle)}
              stroke={isMajor ? '#D4AF37' : '#333'} strokeWidth={isMajor ? 2 : 1}
            />
          );
        })}

        {/* Inner decorative ring */}
        <circle cx="120" cy="120" r="60" fill="none" stroke="#1E1E1E" strokeWidth="1" />
        <circle cx="120" cy="120" r="55" fill="none" stroke="#D4AF37" strokeWidth="0.5" strokeDasharray="2 4" />

        {/* Hour hand */}
        <line x1="120" y1="120"
          x2={120 + 52 * Math.cos((hDeg - 90) * Math.PI / 180)}
          y2={120 + 52 * Math.sin((hDeg - 90) * Math.PI / 180)}
          stroke="#F5F5F5" strokeWidth="5" strokeLinecap="round"
        />
        {/* Hour hand tail */}
        <line x1="120" y1="120"
          x2={120 - 12 * Math.cos((hDeg - 90) * Math.PI / 180)}
          y2={120 - 12 * Math.sin((hDeg - 90) * Math.PI / 180)}
          stroke="#F5F5F5" strokeWidth="5" strokeLinecap="round"
        />

        {/* Minute hand */}
        <line x1="120" y1="120"
          x2={120 + 74 * Math.cos((mDeg - 90) * Math.PI / 180)}
          y2={120 + 74 * Math.sin((mDeg - 90) * Math.PI / 180)}
          stroke="#D4AF37" strokeWidth="3.5" strokeLinecap="round"
        />
        <line x1="120" y1="120"
          x2={120 - 16 * Math.cos((mDeg - 90) * Math.PI / 180)}
          y2={120 - 16 * Math.sin((mDeg - 90) * Math.PI / 180)}
          stroke="#D4AF37" strokeWidth="3.5" strokeLinecap="round"
        />

        {/* Second hand */}
        <line x1="120" y1="120"
          x2={120 + 82 * Math.cos((sDeg - 90) * Math.PI / 180)}
          y2={120 + 82 * Math.sin((sDeg - 90) * Math.PI / 180)}
          stroke="#EF4444" strokeWidth="1.5" strokeLinecap="round"
        />
        <line x1="120" y1="120"
          x2={120 - 20 * Math.cos((sDeg - 90) * Math.PI / 180)}
          y2={120 - 20 * Math.sin((sDeg - 90) * Math.PI / 180)}
          stroke="#EF4444" strokeWidth="1.5" strokeLinecap="round"
        />

        {/* Center cap */}
        <circle cx="120" cy="120" r="7" fill="#D4AF37" />
        <circle cx="120" cy="120" r="4" fill="#0A0A0A" />
        <circle cx="120" cy="120" r="2" fill="#D4AF37" />

        {/* Brand text */}
        <text x="120" y="148" textAnchor="middle" fontSize="7" fill="#D4AF37/60"
          fontFamily="serif" letterSpacing="2">BLOSSOM</text>
      </svg>

      <div className="text-center">
        <div className="text-2xl font-bold text-luxury-gold tabular-nums">
          {time.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
        </div>
        <div className="mt-0.5 text-xs text-luxury-light/50">
          {time.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </div>
      </div>
    </div>
  );
}

// ── Network Globe World Map ──────────────────────────────────────────────────
function WorldMap3D() {
  return (
    <div className="relative h-56 overflow-hidden rounded-2xl bg-[#020B18]">
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 800 420" preserveAspectRatio="xMidYMid meet">
        <defs>
          <radialGradient id="bgGrad" cx="50%" cy="50%" r="70%">
            <stop offset="0%" stopColor="#0A2540" />
            <stop offset="100%" stopColor="#020B18" />
          </radialGradient>
          <radialGradient id="globeGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#00AAFF" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#00AAFF" stopOpacity="0" />
          </radialGradient>
          <filter id="nodeGlow">
            <feGaussianBlur stdDeviation="2.5" result="coloredBlur" />
            <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="indiaGlow">
            <feGaussianBlur stdDeviation="4" result="coloredBlur" />
            <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <rect width="800" height="420" fill="url(#bgGrad)" />
        <ellipse cx="400" cy="210" rx="280" ry="200" fill="url(#globeGlow)" />
        {[60,90,120,150,180,210,240,270,300,330,360].map((y) => (
          <line key={y} x1="60" y1={y} x2="740" y2={y} stroke="#0A3A6A" strokeWidth="0.4" opacity="0.6" />
        ))}
        {[100,160,220,280,340,400,460,520,580,640,700].map((x) => (
          <line key={x} x1={x} y1="20" x2={x} y2="400" stroke="#0A3A6A" strokeWidth="0.4" opacity="0.6" />
        ))}
        <polyline points="90,80 100,90 120,95 140,100 160,105 140,115 120,120 100,115 85,105 95,100 110,85 130,90 150,95" fill="none" stroke="#0055AA" strokeWidth="0.8" opacity="0.5" />
        <polyline points="155,200 165,210 170,225 165,240 155,255 145,260 140,245 145,230 150,215 155,200" fill="none" stroke="#0055AA" strokeWidth="0.8" opacity="0.5" />
        <polyline points="365,70 380,65 395,60 410,65 420,75 415,90 400,95 385,90 370,85 365,70" fill="none" stroke="#0077BB" strokeWidth="0.8" opacity="0.6" />
        <polyline points="375,120 395,115 415,125 430,145 435,175 430,205 415,230 395,240 375,230 360,205 358,175 365,145 375,120" fill="none" stroke="#0055AA" strokeWidth="0.8" opacity="0.5" />
        <polyline points="455,60 480,50 510,45 545,50 580,55 615,60 645,70 665,90 670,115 655,135 630,145 600,140 570,130 540,120 510,115 480,110 460,95 455,75 455,60" fill="none" stroke="#0077BB" strokeWidth="0.8" opacity="0.6" />
        <polyline points="625,250 650,240 675,245 690,265 685,290 665,305 640,300 620,280 618,260 625,250" fill="none" stroke="#0055AA" strokeWidth="0.8" opacity="0.5" />
        <line x1="160" y1="105" x2="365" y2="75" stroke="#00AAFF" strokeWidth="0.6" opacity="0.35" strokeDasharray="4,3" />
        <line x1="420" y1="75" x2="460" y2="75" stroke="#00AAFF" strokeWidth="0.6" opacity="0.35" strokeDasharray="4,3" />
        <line x1="395" y1="175" x2="560" y2="148" stroke="#00AAFF" strokeWidth="1" opacity="0.6" strokeDasharray="3,2" />
        <line x1="665" y1="100" x2="650" y2="240" stroke="#00AAFF" strokeWidth="0.5" opacity="0.3" strokeDasharray="4,3" />
        {[[160,105],[395,72],[155,210],[415,175],[665,100],[650,250],[480,80]].map(([x,y],i) => (
          <g key={`city${i}`}>
            <circle cx={x} cy={y} r="3" fill="#00AAFF" opacity="0.5" />
            <circle cx={x} cy={y} r="1.5" fill="#00CCFF" opacity="0.9" />
          </g>
        ))}
        <g filter="url(#indiaGlow)">
          <circle cx="560" cy="148" r="18" fill="#D4AF37" opacity="0.08">
            <animate attributeName="r" values="12;22;12" dur="2.5s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.15;0;0.15" dur="2.5s" repeatCount="indefinite" />
          </circle>
          <circle cx="560" cy="148" r="10" fill="#D4AF37" opacity="0.15">
            <animate attributeName="r" values="7;14;7" dur="2.5s" repeatCount="indefinite" begin="0.3s" />
            <animate attributeName="opacity" values="0.2;0;0.2" dur="2.5s" repeatCount="indefinite" begin="0.3s" />
          </circle>
          <circle cx="560" cy="148" r="5" fill="#D4AF37" opacity="0.95" />
          <circle cx="560" cy="148" r="2.5" fill="#FFF8E7" />
        </g>
        <text x="572" y="144" fontSize="9" fill="#D4AF37" fontWeight="bold" opacity="0.95">Paonta Sahib</text>
        <text x="572" y="155" fontSize="7.5" fill="#D4AF37" opacity="0.7">Himachal Pradesh</text>
        {[[200,150],[350,200],[500,100],[650,180],[300,300],[450,320],[700,130]].map(([x,y],i) => (
          <circle key={`p${i}`} cx={x} cy={y} r="1" fill="#00AAFF" opacity="0.4">
            <animate attributeName="opacity" values="0.2;0.7;0.2" dur={`${2+i*0.4}s`} repeatCount="indefinite" />
          </circle>
        ))}
      </svg>
      <div className="absolute bottom-3 left-4 flex items-center gap-2">
        <div className="h-2 w-2 rounded-full bg-luxury-gold animate-pulse" />
        <span className="text-xs font-medium text-luxury-gold">Blossom Cafe · Paonta Sahib, HP</span>
      </div>
      <div className="absolute top-3 right-4">
        <span className="text-[10px] text-blue-400/60 font-mono">LIVE NETWORK</span>
      </div>
    </div>
  );
}


// ── Floating Admin Navbar ─────────────────────────────────────────────────────
function AdminNavbar({ activeTab, setActiveTab, onToggleCafe, cafeStatus }: {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onToggleCafe: () => void;
  cafeStatus: boolean | null;
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'bookings', label: 'Table Bookings', icon: CalendarDays },
    { id: 'events', label: 'Event Queries', icon: CalendarRange },
    { id: 'orders', label: 'Orders', icon: ShoppingBag },
    { id: 'analytics', label: 'Analytics', icon: BarChart2 },
    { id: 'menu', label: 'Edit Menu', icon: UtensilsCrossed },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="sticky top-4 z-[100] px-4">
      <div className="mx-auto max-w-7xl overflow-visible relative">
        <div className="flex items-center gap-2 rounded-2xl px-4 py-2.5 shadow-2xl overflow-visible" style={{background: "linear-gradient(135deg, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.65) 100%)", backdropFilter: "blur(40px) saturate(200%)", WebkitBackdropFilter: "blur(40px) saturate(200%)", border: "1px solid rgba(255,255,255,0.15)", boxShadow: "0 8px 32px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.1)"}}>
          {/* Home button */}
          <Link href="/" className="mr-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-luxury-gray-light bg-luxury-gray/40 text-luxury-light/70 transition-colors hover:border-luxury-gold hover:text-luxury-gold">
            <Home className="h-4 w-4" />
          </Link>

          {/* Nav tabs - scrollable on mobile */}
          <div className="flex flex-1 items-center gap-1 overflow-x-auto scrollbar-none">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-luxury-gold text-black'
                    : 'text-luxury-light/60 hover:bg-luxury-gray/40 hover:text-luxury-light'
                }`}
              >
                <tab.icon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Order Bell - hide when profile expanded */}
          {!profileOpen && <OrderBell onNewOrder={() => {}} />}
          {/* Cafe Open/Closed Toggle */}
          <button
            onClick={onToggleCafe}
            className={`flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-all ${cafeStatus ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20' : 'border-red-500/40 bg-red-500/10 text-red-400 hover:bg-red-500/20'}`}
          >
            <span className="relative flex h-1.5 w-1.5">
              {cafeStatus && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />}
              <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${cafeStatus ? 'bg-emerald-400' : 'bg-red-400'}`} />
            </span>
            <span className="hidden sm:inline">{cafeStatus ? 'Open' : 'Closed'}</span>
          </button>

          {/* Profile — inline expand */}
          {profileOpen ? (
            <div className="flex shrink-0 items-center gap-1.5 ml-2">
              {/* Dashboard button */}
              <button
                onClick={() => { setActiveTab('dashboard'); setProfileOpen(false); }}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition-all ${activeTab !== 'print' ? 'bg-luxury-gold text-black' : 'border border-luxury-gray-light text-luxury-light/70 hover:border-luxury-gold hover:text-luxury-gold'}`}
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Dashboard</span>
              </button>
              {/* Kitchen button */}
              <button
                onClick={() => { setActiveTab('print'); setProfileOpen(false); }}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition-all ${activeTab === 'print' ? 'bg-luxury-gold text-black' : 'border border-luxury-gray-light text-luxury-light/70 hover:border-luxury-gold hover:text-luxury-gold'}`}
              >
                <ChefHat className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Kitchen</span>
              </button>
              {/* Sign out */}
              <form method="POST" action="/api/admin/logout">
                <button
                  type="submit"
                  className="flex items-center gap-1.5 rounded-xl border border-red-500/40 px-3 py-2 text-xs font-medium text-red-400 transition-all hover:bg-red-500/10"
                >
                  <span className="hidden sm:inline">Sign Out</span>
                  <span className="sm:hidden">↩</span>
                </button>
              </form>
              {/* Close */}
              <button
                onClick={() => setProfileOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-luxury-gray-light text-luxury-light/50 hover:border-luxury-gold hover:text-luxury-gold"
              >
                ✕
              </button>
            </div>
          ) : (
            <button
              onClick={() => setProfileOpen(true)}
              className="ml-2 flex shrink-0 items-center gap-1.5 rounded-xl border border-luxury-gray-light bg-luxury-gray/40 px-3 py-2 text-xs font-medium text-luxury-light/80 transition-colors hover:border-luxury-gold"
            >
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-luxury-gold text-[10px] font-bold text-black">
                A
              </div>
              <ChevronDown className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Dashboard Tab ─────────────────────────────────────────────────────────────
function DashboardTab({ cafeOpenOverride }: { cafeOpenOverride?: boolean | null }) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  async function loadStats() {
    setRefreshing(true);
    try {
      const now = new Date();
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();

      // Today's orders
      const { data: todayOrders } = await supabase
        .from('orders')
        .select('id, pricing, status, delivery_info, created_at, order_number')
        .gte('created_at', todayStart)
        .order('created_at', { ascending: false });

      // Table bookings today
      const { count: bookingsCount } = await supabase
        .from('reservations')
        .select('id', { count: 'exact', head: true })
        .gte('created_at', todayStart);

      // Event queries
      const { count: eventsCount } = await supabase
        .from('event_bookings')
        .select('id', { count: 'exact', head: true })
        .gte('created_at', todayStart);

      // Menu items count
      const { data: menuData } = await supabase
        .from('menu_items')
        .select('is_available');
      const menuAvailable = (menuData || []).filter((m: any) => m.is_available).length;
      const menuUnavailable = (menuData || []).filter((m: any) => !m.is_available).length;

      // Cafe status
      const { data: cafeStatus } = await supabase
        .from('settings')
        .select('value')
        .eq('key', 'cafe_open')
        .single();
      const cafeOpen = cafeStatus?.value !== 'false';

      // Monthly revenue + expenses for dashboard
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0,10);
      const monthEnd = new Date(now.getFullYear(), now.getMonth()+1, 0).toISOString().slice(0,10);

      const { data: monthOrders } = await supabase
        .from('orders')
        .select('pricing')
        .gte('created_at', monthStart)
        .lte('created_at', monthEnd + 'T23:59:59')
        .not('status', 'eq', 'cancelled');
      const monthOrderRevenue = (monthOrders || []).reduce((sum: number, o: any) => sum + (o.pricing?.total || 0), 0);

      const { data: monthExpenses } = await supabase
        .from('expenses')
        .select('amount, category')
        .gte('date', monthStart)
        .lte('date', monthEnd);
      const monthManualRevenue = (monthExpenses || []).filter((e: any) => e.category === 'Manual Revenue').reduce((sum: number, e: any) => sum + Number(e.amount), 0);
      const monthTotalRevenue = monthOrderRevenue + monthManualRevenue;
      const monthTotalExpenses = (monthExpenses || []).filter((e: any) => e.category !== 'Manual Revenue').reduce((sum: number, e: any) => sum + Number(e.amount), 0);
      const monthNetProfit = monthTotalRevenue - monthTotalExpenses;

      // Today manual revenue
      const todayStr = format(now, 'yyyy-MM-dd');
      const { data: todayManual } = await supabase
        .from('expenses')
        .select('amount')
        .eq('category', 'Manual Revenue')
        .eq('date', todayStr);
      const todayManualRevenue = (todayManual || []).reduce((sum: number, e: any) => sum + Number(e.amount), 0);

      // Week revenue - last 7 days
      const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
      const { data: weekOrders } = await supabase
        .from('orders')
        .select('created_at, pricing')
        .gte('created_at', weekStart)
        .not('status', 'eq', 'cancelled');

      // Calculate stats
      const todayOrderRevenue = (todayOrders || [])
        .filter((o) => o.status !== 'cancelled')
        .reduce((sum: number, o: any) => sum + (o.pricing?.total || 0), 0);
      const todayRevenue = todayOrderRevenue + todayManualRevenue;

      const pendingOrders = (todayOrders || [])
        .filter((o) => ['pending', 'confirmed', 'preparing'].includes(o.status)).length;

      // Week revenue by day - include manual revenue
      const weekManualStart = format(new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd');
      const weekManualEnd = format(now, 'yyyy-MM-dd');
      const { data: weekManualData } = await supabase
        .from('expenses')
        .select('amount, date')
        .eq('category', 'Manual Revenue')
        .gte('date', weekManualStart)
        .lte('date', weekManualEnd);

      const dayMap: Record<string, number> = {};
      DAYS.forEach((d) => (dayMap[d] = 0));

      // Add order revenue
      (weekOrders || []).forEach((o: any) => {
        const dayName = format(new Date(o.created_at), 'EEE');
        if (dayMap[dayName] !== undefined) {
          dayMap[dayName] += o.pricing?.total || 0;
        }
      });

      // Add manual revenue
      (weekManualData || []).forEach((e: any) => {
        const dayName = format(new Date(e.date), 'EEE');
        if (dayMap[dayName] !== undefined) {
          dayMap[dayName] += Number(e.amount);
        }
      });

      const weekRevenue = DAYS.map((d) => ({ day: d, amount: dayMap[d] }));

      // Order breakdown
      const statusCounts: Record<string, number> = {};
      (todayOrders || []).forEach((o: any) => {
        statusCounts[o.status] = (statusCounts[o.status] || 0) + 1;
      });
      const orderBreakdown = [
        { name: 'Completed', value: statusCounts['completed'] || 0, color: '#22C55E' },
        { name: 'Preparing', value: statusCounts['preparing'] || 0, color: '#D4AF37' },
        { name: 'Pending', value: statusCounts['pending'] || 0, color: '#F59E0B' },
        { name: 'Cancelled', value: statusCounts['cancelled'] || 0, color: '#EF4444' },
      ];

      // Recent orders with customer name
      const recentOrders = (todayOrders || []).slice(0, 8).map((o: any) => ({
        id: o.id,
        orderNumber: o.order_number,
        customerName: o.delivery_info?.name || 'Guest',
        status: o.status,
        total: o.pricing?.total || 0,
        type: o.delivery_info?.type || 'delivery',
        time: new Date(o.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      }));

      setStats({
        todayRevenue,
        todayOrders: (todayOrders || []).length,
        pendingOrders,
        tableBookings: bookingsCount || 0,
        eventQueries: eventsCount || 0,
        menuAvailable,
        menuUnavailable,
        cafeOpen,
        monthTotalRevenue,
        monthTotalExpenses,
        monthNetProfit,
        weekRevenue,
        orderBreakdown,
        recentOrders,
      });
    } catch (err) {
      console.error('Dashboard load error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => { loadStats(); }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-luxury-light/50">Loading real-time data...</div>
      </div>
    );
  }

  const s = stats!;

  async function toggleCafeStatus() {
    if (!stats) return;
    const newVal = !stats.cafeOpen;
    try {
      await supabase.from('settings').upsert({ key: 'cafe_open', value: String(newVal), updated_at: new Date().toISOString() });
      setStats(prev => prev ? { ...prev, cafeOpen: newVal } : prev);
    } catch(err) { console.error(err); }
  }


  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold sm:text-3xl drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">Dashboard</h1>
          <p className="mt-0.5 text-sm text-luxury-light/80 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · Live data
          </p>
        </div>
        <Button
          variant="outline"
          onClick={loadStats}
          className="min-h-touch border-luxury-gray-light bg-luxury-dark/30 hover:border-luxury-gold"
          disabled={refreshing}
        >
          <RefreshCw className={`mr-2 h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: "Today's Revenue", value: `₹${s.todayRevenue.toLocaleString('en-IN')}`, icon: TrendingUp, color: 'text-luxury-gold' },
          { label: 'Total Orders', value: String(s.todayOrders), icon: ShoppingBag, color: 'text-blue-400' },
          { label: 'Pending Orders', value: String(s.pendingOrders), icon: Clock, color: 'text-amber-400' },
          { label: 'Table Bookings', value: String(s.tableBookings), icon: CalendarDays, color: 'text-emerald-400' },
          { label: 'Event Queries', value: String(s.eventQueries), icon: Users, color: 'text-purple-400' },
        ].map((k, i) => (
          <motion.div key={k.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card className="p-4 transition-all hover:border-luxury-gold shadow-2xl" style={{background: "linear-gradient(135deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.55) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: "16px", boxShadow: "0 8px 32px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)"}}>
              <div className="flex items-start justify-between">
                <div className="text-xs text-luxury-light/60">{k.label}</div>
                <k.icon className={`h-4 w-4 ${k.color}`} />
              </div>
              <div className={`mt-2 text-2xl font-bold ${k.color}`}>{k.value}</div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Revenue Chart + Clock */}
      <div className="grid gap-6 lg:grid-cols-[1fr_260px]">
        <Card className="p-4 shadow-2xl" style={{background: "linear-gradient(135deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.55) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: "16px", boxShadow: "0 8px 32px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)"}}>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold">Revenue — Last 7 Days</div>
              <div className="text-xs text-luxury-light/50">Live from database</div>
            </div>
            <div className="text-xl font-bold text-luxury-gold">
              ₹{s.weekRevenue.reduce((a, b) => a + b.amount, 0).toLocaleString('en-IN')}
            </div>
          </div>
          <div className="mt-4 h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={s.weekRevenue} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2A2A2A" vertical={false} />
                <XAxis dataKey="day" stroke="rgba(245,245,245,0.4)" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis stroke="rgba(245,245,245,0.4)" tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: '#1E1E1E', border: '1px solid #2A2A2A', color: '#F5F5F5', borderRadius: 12 }}
                  formatter={(v: number) => [`₹${v.toLocaleString('en-IN')}`, 'Revenue']}
                  cursor={{ fill: 'rgba(212,175,55,0.05)' }}
                />
                <Bar dataKey="amount" fill="#D4AF37" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="flex items-center justify-center p-4 shadow-2xl" style={{background: "linear-gradient(135deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.55) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: "16px", boxShadow: "0 8px 32px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)"}}>
          <MechanicalClock />
        </Card>
      </div>

      {/* Pie + Map + Quick Stats */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-4 shadow-2xl" style={{background: "linear-gradient(135deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.55) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: "16px", boxShadow: "0 8px 32px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)"}}>
          <div className="text-sm font-semibold">This Month — P&L</div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[
                    { name: 'Revenue', value: s.monthTotalRevenue, color: '#34D399' },
                    { name: 'Expenses', value: s.monthTotalExpenses, color: '#F87171' },
                    { name: 'Profit', value: Math.max(0, s.monthNetProfit), color: '#D4AF37' },
                  ].filter(d => d.value > 0)}
                  cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={3} dataKey="value"
                >
                  {[{ color: '#34D399' }, { color: '#F87171' }, { color: '#D4AF37' }].map((e, i) => (
                    <Cell key={i} fill={e.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#1E1E1E', border: '1px solid #2A2A2A', color: '#F5F5F5', borderRadius: 12 }}
                  formatter={(v: number) => [`₹${v.toLocaleString('en-IN')}`, '']} />
                <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ color: '#F5F5F5', fontSize: 11 }}>{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 border-t border-white/10 pt-2 grid grid-cols-3 gap-1 text-center">
            <div><div className="text-[10px] text-luxury-light/40">Revenue</div><div className="text-xs font-bold text-emerald-400">₹{s.monthTotalRevenue.toLocaleString('en-IN')}</div></div>
            <div><div className="text-[10px] text-luxury-light/40">Expenses</div><div className="text-xs font-bold text-red-400">₹{s.monthTotalExpenses.toLocaleString('en-IN')}</div></div>
            <div><div className="text-[10px] text-luxury-light/40">Net</div><div className={`text-xs font-bold ${s.monthNetProfit >= 0 ? 'text-luxury-gold' : 'text-red-400'}`}>₹{s.monthNetProfit.toLocaleString('en-IN')}</div></div>
          </div>
        </Card>

        <Card className="p-4 shadow-2xl" style={{background: "linear-gradient(135deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.55) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: "16px", boxShadow: "0 8px 32px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)"}}>
          <div className="mb-3 text-sm font-semibold">
            <MapPin className="mr-1.5 inline h-4 w-4 text-luxury-gold" />
            Location — Paonta Sahib
          </div>
          <WorldGlobe />
        </Card>

        <Card className="p-4 shadow-2xl" style={{background: "linear-gradient(135deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.55) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: "16px", boxShadow: "0 8px 32px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)"}}>
          <div className="text-sm font-semibold">Quick Stats</div>
          <div className="mt-3 space-y-2">
            {[
              { label: 'Avg Order Value', value: s.todayOrders > 0 ? `₹${Math.round(s.todayRevenue / s.todayOrders).toLocaleString('en-IN')}` : s.monthTotalRevenue > 0 ? `₹${Math.round(s.monthTotalRevenue / Math.max(1, s.todayOrders)).toLocaleString('en-IN')}` : '₹0', icon: '💰' },
              { label: 'Pending Right Now', value: String(s.pendingOrders), icon: '⏳' },
              { label: 'Table Bookings', value: String(s.tableBookings), icon: '🪑' },
              { label: 'Event Queries', value: String(s.eventQueries), icon: '🎪' },
              { label: 'Available Items', value: String(s.menuAvailable), icon: '✅' },
              { label: 'Unavailable Items', value: String(s.menuUnavailable), icon: '❌' },

            ].map((stat) => (
              <div key={stat.label} className="flex items-center justify-between px-3 py-2" style={{background: "rgba(0,0,0,0.6)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", boxShadow: "0 4px 12px rgba(0,0,0,0.4)"}}>
                <div className="flex items-center gap-2">
                  <span>{stat.icon}</span>
                  <span className="text-xs text-luxury-light/60">{stat.label}</span>
                </div>
                <span className="text-sm font-semibold text-luxury-gold">{stat.value}</span>
              </div>
            ))}
            {/* Cafe Status — read only display */}
            <div className="flex items-center justify-between px-3 py-2" style={{background: "rgba(0,0,0,0.6)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", boxShadow: "0 4px 12px rgba(0,0,0,0.4)"}}>
              <div className="flex items-center gap-2">
                <span>{s.cafeOpen ? '🟢' : '🔴'}</span>
                <span className="text-xs text-luxury-light/60">Cafe Status</span>
              </div>
              <span className={`text-sm font-semibold ${(cafeOpenOverride ?? s.cafeOpen) ? 'text-emerald-400' : 'text-red-400'}`}>
                {(cafeOpenOverride ?? s.cafeOpen) ? 'Open' : 'Closed'}
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* Recent Orders */}
      <Card className="p-4 shadow-2xl" style={{background: "linear-gradient(135deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.55) 100%)", backdropFilter: "blur(24px) saturate(180%)", WebkitBackdropFilter: "blur(24px) saturate(180%)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: "16px", boxShadow: "0 8px 32px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)"}}>
        <div className="mb-3 text-sm font-semibold">Recent Orders — Live</div>
        {s.recentOrders.length === 0 ? (
          <div className="py-8 text-center text-sm text-luxury-light/40">No orders today yet</div>
        ) : (
          <div className="space-y-2">
            {s.recentOrders.map((o) => (
              <div key={o.id} className="flex items-center justify-between px-3 py-3 transition-all hover:scale-[1.01]" style={{background: "rgba(0,0,0,0.6)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", boxShadow: "0 4px 12px rgba(0,0,0,0.4)"}}>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{o.orderNumber}</span>
                    <span className="text-sm text-luxury-light/80">· {o.customerName}</span>
                    <span className="rounded-full bg-luxury-gray px-2 py-0.5 text-[10px] capitalize text-luxury-light/50">{o.type}</span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-2">
                    <span className={`text-xs font-medium capitalize ${STATUS_COLOR[o.status] ?? 'text-luxury-light'}`}>{o.status}</span>
                    <span className="text-xs text-luxury-light/40">· {o.time}</span>
                  </div>
                </div>
                <div className="shrink-0 text-sm font-bold text-luxury-gold">₹{o.total.toLocaleString('en-IN')}</div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

// ── Placeholder tabs ──────────────────────────────────────────────────────────

// ── Table Bookings Tab ────────────────────────────────────────────────────────
function TableBookingsTab() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'today'|'tomorrow'|'upcoming'|'all'>('today');
  const [search, setSearch] = useState('');
  const [updating, setUpdating] = useState<string | null>(null);
  const [allBookings, setAllBookings] = useState<any[]>([]);

  async function loadBookings() {
    setLoading(true);
    try {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const tomorrow = addDays(today, 1);
      const sevenDaysLater = addDays(today, 7);

      // Always load all 7-day bookings for stats
      const { data: allData } = await supabase
        .from('reservations')
        .select('*')
        .gte('date', format(today, 'yyyy-MM-dd'))
        .lte('date', format(sevenDaysLater, 'yyyy-MM-dd'));
      setAllBookings(allData || []);

      let query = supabase
        .from('reservations')
        .select('*')
        .order('date', { ascending: true })
        .order('time_slot', { ascending: true });

      if (filter === 'today') {
        query = query.eq('date', format(today, 'yyyy-MM-dd'));
      } else if (filter === 'tomorrow') {
        query = query.eq('date', format(tomorrow, 'yyyy-MM-dd'));
      } else if (filter === 'upcoming') {
        query = query.gte('date', format(today, 'yyyy-MM-dd'));
      }

      const { data } = await query;
      setBookings(data || []);
    } catch (err) { console.error(err); }
    setLoading(false);
  }

  async function updateStatus(id: string, status: string) {
    setUpdating(id);
    await supabase.from('reservations').update({ status, updated_at: new Date().toISOString() }).eq('id', id);
    await loadBookings();
    setUpdating(null);
  }

  useEffect(() => {
    loadBookings();
    const interval = setInterval(loadBookings, 30000);
    return () => clearInterval(interval);
  }, [filter]);

  const filtered = bookings.filter(b => {
    if (!search) return true;
    const name = b.customer_info?.name?.toLowerCase() || '';
    const phone = b.customer_info?.phone || '';
    return name.includes(search.toLowerCase()) || phone.includes(search);
  });

  const counts = {
    pending: allBookings.filter(b => b.status === 'pending').length,
    confirmed: allBookings.filter(b => b.status === 'confirmed').length,
    completed: allBookings.filter(b => b.status === 'completed').length,
    cancelled: allBookings.filter(b => b.status === 'cancelled').length,
  };

  const statusConfig: Record<string, { label: string; color: string; bg: string }> = {
    pending:   { label: 'Pending',   color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/30' },
    confirmed: { label: 'Confirmed', color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/30' },
    completed: { label: 'Completed', color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/30' },
    cancelled: { label: 'Cancelled', color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/30' },
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Table Bookings</h2>
          <p className="text-sm text-luxury-light/50 mt-0.5">Real-time reservations from website</p>
        </div>
        <button
          onClick={loadBookings}
          className="flex items-center gap-2 rounded-xl border border-luxury-gray-light px-3 py-2 text-xs text-luxury-light/60 hover:border-luxury-gold hover:text-luxury-gold transition-all"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          { label: 'Total (7 days)', count: allBookings.length, color: 'text-luxury-gold', border: 'border-luxury-gold/20' },
          { label: 'Pending', count: counts.pending, color: 'text-yellow-400', border: 'border-yellow-500/20' },
          { label: 'Confirmed', count: counts.confirmed, color: 'text-emerald-400', border: 'border-emerald-500/20' },
          { label: 'Completed', count: counts.completed, color: 'text-blue-400', border: 'border-blue-500/20' },
          { label: 'Cancelled', count: counts.cancelled, color: 'text-red-400', border: 'border-red-500/20' },
        ].map(s => (
          <div key={s.label} className={`rounded-xl border ${s.border} p-3`} style={{background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(12px)'}}>
            <div className={`text-2xl font-bold ${s.color}`}>{s.count}</div>
            <div className="text-xs text-luxury-light/50 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters + Search */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1.5 flex-wrap">
          {(['today', 'tomorrow', 'upcoming', 'all'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium capitalize transition-all ${filter === f ? 'bg-luxury-gold text-black' : 'border border-luxury-gray-light text-luxury-light/60 hover:border-luxury-gold'}`}
            >
              {f}
            </button>
          ))}
        </div>
        <input
          type="text"
          placeholder="Search by name or phone..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="rounded-xl border border-luxury-gray-light bg-luxury-dark/40 px-3 py-2 text-sm text-luxury-light placeholder:text-luxury-light/30 focus:border-luxury-gold focus:outline-none sm:w-64"
        />
      </div>

      {/* Bookings List */}
      {/* Show subtle loading indicator instead of full spinner */}
      {loading && bookings.length > 0 && (
        <div className="flex items-center gap-2 text-xs text-luxury-light/30">
          <div className="h-3 w-3 animate-spin rounded-full border border-luxury-gold/40 border-t-transparent" />
          Refreshing...
        </div>
      )}
      {!loading && filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <CalendarDays className="h-12 w-12 text-luxury-light/20 mb-3" />
          <div className="text-luxury-light/40 text-sm">No bookings found</div>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(b => {
            const cfg = statusConfig[b.status] || statusConfig.pending;
            const isUpdating = updating === b.id;
            return (
              <div
                key={b.id}
                className="rounded-2xl border border-white/10 p-4 transition-all hover:border-luxury-gold/40"
                style={{background: 'linear-gradient(135deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.4) 100%)', backdropFilter: 'blur(16px)'}}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  {/* Left info */}
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-luxury-light">{b.customer_info?.name || 'Guest'}</span>
                      <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium ${cfg.bg} ${cfg.color}`}>
                        {cfg.label}
                      </span>
                      <span className="text-xs text-luxury-light/40 font-mono">{b.reservation_number?.replace("RES-", "BLS-") || "-"}</span>
                    </div>
                    <div className="flex flex-wrap gap-3 text-xs text-luxury-light/60">
                      <span className="flex items-center gap-1">
                        <CalendarDays className="h-3 w-3" />
                        {b.date ? format(new Date(b.date), 'EEE, dd MMM yyyy') : '-'}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {b.time_slot}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {b.guests} {b.guests === 1 ? 'guest' : 'guests'}
                      </span>
                      {b.occasion && (
                        <span className="flex items-center gap-1">
                          🎉 {b.occasion}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-3 text-xs text-luxury-light/60">
                      <span>📞 {b.customer_info?.phone || '-'}</span>
                      {b.customer_info?.email && <span>✉️ {b.customer_info.email}</span>}
                      {b.table_number && <span>🪑 Table {b.table_number}</span>}
                    </div>
                    {b.special_requests && (
                      <div className="rounded-lg border border-luxury-gold/20 bg-luxury-gold/5 px-3 py-2 text-xs text-luxury-light/70">
                        💬 {b.special_requests}
                      </div>
                    )}
                  </div>

                  {/* Action buttons */}
                  <div className="flex flex-wrap gap-2 sm:flex-col sm:items-end">
                    {b.status === 'pending' && (
                      <>
                        <button
                          onClick={() => updateStatus(b.id, 'confirmed')}
                          disabled={isUpdating}
                          className="flex items-center gap-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 px-3 py-1.5 text-xs font-medium text-emerald-400 hover:bg-emerald-500/30 transition-all disabled:opacity-50"
                        >
                          {isUpdating ? '...' : '✓ Confirm'}
                        </button>
                        <button
                          onClick={() => updateStatus(b.id, 'cancelled')}
                          disabled={isUpdating}
                          className="flex items-center gap-1.5 rounded-xl bg-red-500/10 border border-red-500/30 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-500/20 transition-all disabled:opacity-50"
                        >
                          ✕ Cancel
                        </button>
                      </>
                    )}
                    {b.status === 'confirmed' && (
                      <>
                        <button
                          onClick={() => updateStatus(b.id, 'completed')}
                          disabled={isUpdating}
                          className="flex items-center gap-1.5 rounded-xl bg-blue-500/20 border border-blue-500/40 px-3 py-1.5 text-xs font-medium text-blue-400 hover:bg-blue-500/30 transition-all disabled:opacity-50"
                        >
                          {isUpdating ? '...' : '✓ Complete'}
                        </button>
                        <button
                          onClick={() => updateStatus(b.id, 'cancelled')}
                          disabled={isUpdating}
                          className="flex items-center gap-1.5 rounded-xl bg-red-500/10 border border-red-500/30 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-500/20 transition-all disabled:opacity-50"
                        >
                          ✕ Cancel
                        </button>
                      </>
                    )}
                    {(b.status === 'completed' || b.status === 'cancelled') && (
                      <button
                        onClick={() => updateStatus(b.id, 'pending')}
                        disabled={isUpdating}
                        className="flex items-center gap-1.5 rounded-xl border border-luxury-gray-light px-3 py-1.5 text-xs font-medium text-luxury-light/50 hover:border-luxury-gold hover:text-luxury-gold transition-all disabled:opacity-50"
                      >
                        ↺ Reopen
                      </button>
                    )}
                    {/* Payment info */}
                    {b.payment_info?.status === 'paid' && (
                      <span className="text-[10px] text-emerald-400/70">💳 ₹{b.payment_info.amount} paid</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}


// ── Event Queries Tab ─────────────────────────────────────────────────────────
function EventQueriesTab() {
  const [queries, setQueries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all'|'inquiry'|'quoted'|'confirmed'|'completed'|'cancelled'>('all');
  const [noteEditing, setNoteEditing] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');

  async function loadQueries() {
    setLoading(true);
    try {
      const { data } = await supabase
        .from('event_bookings')
        .select('*')
        .order('created_at', { ascending: false });
      setQueries(data || []);
    } catch(err) { console.error(err); }
    setLoading(false);
  }

  async function updateStatus(id: string, status: string) {
    setUpdating(id);
    await supabase.from('event_bookings').update({ status, updated_at: new Date().toISOString() }).eq('id', id);
    await loadQueries();
    setUpdating(null);
  }

  async function saveNote(id: string) {
    await supabase.from('event_bookings').update({ admin_notes: noteText, updated_at: new Date().toISOString() }).eq('id', id);
    setNoteEditing(null);
    await loadQueries();
  }

  useEffect(() => {
    loadQueries();
    const interval = setInterval(loadQueries, 30000);
    return () => clearInterval(interval);
  }, []);

  const statusConfig: Record<string, { label: string; color: string; bg: string }> = {
    inquiry:   { label: 'New Query', color: 'text-blue-400',    bg: 'bg-blue-500/10 border-blue-500/30' },
    quoted:    { label: 'Quote Sent',    color: 'text-yellow-400',  bg: 'bg-yellow-500/10 border-yellow-500/30' },
    confirmed: { label: 'Confirmed', color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/30' },
    completed: { label: 'Completed', color: 'text-purple-400',  bg: 'bg-purple-500/10 border-purple-500/30' },
    cancelled: { label: 'Cancelled', color: 'text-red-400',     bg: 'bg-red-500/10 border-red-500/30' },
  };

  const counts = {
    all: queries.length,
    inquiry: queries.filter(q => q.status === 'inquiry').length,
    quoted: queries.filter(q => q.status === 'quoted').length,
    confirmed: queries.filter(q => q.status === 'confirmed').length,
    completed: queries.filter(q => q.status === 'completed').length,
    cancelled: queries.filter(q => q.status === 'cancelled').length,
  };

  const filtered = queries.filter(q => {
    const matchFilter = filter === 'all' || q.status === filter;
    const matchSearch = !search ||
      q.customer_info?.name?.toLowerCase().includes(search.toLowerCase()) ||
      q.customer_info?.phone?.includes(search) ||
      q.event_type?.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Event Queries</h2>
          <p className="text-sm text-luxury-light/50 mt-0.5">All event booking requests from website</p>
        </div>
        <button
          onClick={loadQueries}
          className="flex items-center gap-2 rounded-xl border border-luxury-gray-light px-3 py-2 text-xs text-luxury-light/60 hover:border-luxury-gold hover:text-luxury-gold transition-all"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
        {(['all', 'inquiry', 'quoted', 'confirmed', 'completed', 'cancelled'] as const).map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`rounded-xl border p-3 text-left transition-all ${filter === s ? 'border-luxury-gold bg-luxury-gold/10' : 'border-white/10 hover:border-luxury-gold/40'}`}
            style={{background: filter === s ? undefined : 'rgba(0,0,0,0.4)', backdropFilter: 'blur(12px)'}}
          >
            <div className={`text-2xl font-bold ${filter === s ? 'text-luxury-gold' : statusConfig[s]?.color || 'text-luxury-light'}`}>
              {counts[s]}
            </div>
            <div className="text-[10px] text-luxury-light/50 mt-0.5 capitalize">{s}</div>
          </button>
        ))}
      </div>

      {/* Search */}
      <input
        type="text"
        placeholder="Search by name, phone or event type..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        className="w-full rounded-xl border border-luxury-gray-light bg-luxury-dark/40 px-4 py-2.5 text-sm text-luxury-light placeholder:text-luxury-light/30 focus:border-luxury-gold focus:outline-none"
      />

      {/* List */}
      {loading && queries.length > 0 && (
        <div className="flex items-center gap-2 text-xs text-luxury-light/30">
          <div className="h-3 w-3 animate-spin rounded-full border border-luxury-gold/40 border-t-transparent" />
          Refreshing...
        </div>
      )}
      {!loading && filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <CalendarRange className="h-12 w-12 text-luxury-light/20 mb-3" />
          <div className="text-luxury-light/40 text-sm">No event queries found</div>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(q => {
            const cfg = statusConfig[q.status] || statusConfig.inquiry;
            const isUpdating = updating === q.id;
            const isEditingNote = noteEditing === q.id;
            return (
              <div
                key={q.id}
                className="rounded-2xl border border-white/10 p-4 transition-all hover:border-luxury-gold/40"
                style={{background: 'linear-gradient(135deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.4) 100%)', backdropFilter: 'blur(16px)'}}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  {/* Left */}
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-luxury-light">{q.customer_info?.name || 'Guest'}</span>
                      <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium ${cfg.bg} ${cfg.color}`}>
                        {cfg.label}
                      </span>
                      <span className="text-xs text-luxury-gold font-mono">{q.booking_number}</span>
                    </div>

                    <div className="flex flex-wrap gap-3 text-xs text-luxury-light/60">
                      <span>📞 {q.customer_info?.phone || '-'}</span>
                      {q.customer_info?.email && <span>✉️ {q.customer_info.email}</span>}
                      <span>🎉 {q.event_type}</span>
                      <span>👥 {q.expected_guests} guests</span>
                      {q.event_date && <span>📅 {format(new Date(q.event_date), 'EEE, dd MMM yyyy')}</span>}
                    </div>

                    {q.requirements && (
                      <div className="rounded-lg border border-luxury-gold/20 bg-luxury-gold/5 px-3 py-2 text-xs text-luxury-light/70">
                        💬 {q.requirements}
                      </div>
                    )}

                    {q.pricing?.quoted_amount && (
                      <div className="text-xs text-emerald-400">
                        💰 Quoted: ₹{q.pricing.quoted_amount}
                        {q.pricing.advance_paid && ` · Advance: ₹${q.pricing.advance_paid}`}
                      </div>
                    )}

                    {/* Admin Notes */}
                    <div>
                      {isEditingNote ? (
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={noteText}
                            onChange={e => setNoteText(e.target.value)}
                            placeholder="Add admin note..."
                            className="flex-1 rounded-lg border border-luxury-gray-light bg-black/40 px-3 py-1.5 text-xs text-luxury-light focus:border-luxury-gold focus:outline-none"
                          />
                          <button onClick={() => saveNote(q.id)} className="rounded-lg bg-luxury-gold px-3 py-1.5 text-xs font-medium text-black">Save</button>
                          <button onClick={() => setNoteEditing(null)} className="rounded-lg border border-luxury-gray-light px-3 py-1.5 text-xs text-luxury-light/50">Cancel</button>
                        </div>
                      ) : (
                        <button
                          onClick={() => { setNoteEditing(q.id); setNoteText(q.admin_notes || ''); }}
                          className="text-xs text-luxury-light/30 hover:text-luxury-gold transition-colors"
                        >
                          {q.admin_notes ? `📝 ${q.admin_notes}` : '+ Add admin note'}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap gap-2 sm:flex-col sm:items-end">
                    {q.status === 'inquiry' && (
                      <>
                        <button onClick={() => updateStatus(q.id, 'quoted')} disabled={isUpdating}
                          className="rounded-xl bg-yellow-500/20 border border-yellow-500/40 px-3 py-1.5 text-xs font-medium text-yellow-400 hover:bg-yellow-500/30 transition-all disabled:opacity-50">
                          {isUpdating ? '...' : '💰 Send Quote'}
                        </button>
                        <button onClick={() => updateStatus(q.id, 'confirmed')} disabled={isUpdating}
                          className="rounded-xl bg-emerald-500/20 border border-emerald-500/40 px-3 py-1.5 text-xs font-medium text-emerald-400 hover:bg-emerald-500/30 transition-all disabled:opacity-50">
                          ✓ Confirm
                        </button>
                        <button onClick={() => updateStatus(q.id, 'cancelled')} disabled={isUpdating}
                          className="rounded-xl bg-red-500/10 border border-red-500/30 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-500/20 transition-all disabled:opacity-50">
                          ✕ Cancel
                        </button>
                      </>
                    )}
                    {q.status === 'quoted' && (
                      <>
                        <button onClick={() => updateStatus(q.id, 'confirmed')} disabled={isUpdating}
                          className="rounded-xl bg-emerald-500/20 border border-emerald-500/40 px-3 py-1.5 text-xs font-medium text-emerald-400 hover:bg-emerald-500/30 transition-all disabled:opacity-50">
                          {isUpdating ? '...' : '✓ Confirm'}
                        </button>
                        <button onClick={() => updateStatus(q.id, 'cancelled')} disabled={isUpdating}
                          className="rounded-xl bg-red-500/10 border border-red-500/30 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-500/20 transition-all disabled:opacity-50">
                          ✕ Cancel
                        </button>
                      </>
                    )}
                    {q.status === 'confirmed' && (
                      <button onClick={() => updateStatus(q.id, 'completed')} disabled={isUpdating}
                        className="rounded-xl bg-purple-500/20 border border-purple-500/40 px-3 py-1.5 text-xs font-medium text-purple-400 hover:bg-purple-500/30 transition-all disabled:opacity-50">
                        {isUpdating ? '...' : '✓ Complete'}
                      </button>
                    )}
                    {(q.status === 'completed' || q.status === 'cancelled') && (
                      <button onClick={() => updateStatus(q.id, 'inquiry')} disabled={isUpdating}
                        className="rounded-xl border border-luxury-gray-light px-3 py-1.5 text-xs font-medium text-luxury-light/50 hover:border-luxury-gold hover:text-luxury-gold transition-all disabled:opacity-50">
                        ↺ Reopen
                      </button>
                    )}
                    {/* Call button */}
                    {q.customer_info?.phone && (
                      
                      <a
                        className="flex items-center gap-1 rounded-xl border border-luxury-gray-light px-3 py-1.5 text-xs font-medium text-luxury-light/50 hover:border-luxury-gold hover:text-luxury-gold transition-all"
                      >
                        📞 Call
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}



// ── Week Revenue Grid ─────────────────────────────────────────────────────────
function WeekRevenueGrid({ expenses, addingRevenue, setAddingRevenue, loadData, deleteExpense }: {
  expenses: any[];
  addingRevenue: boolean;
  setAddingRevenue: (v: boolean) => void;
  loadData: () => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
}) {
  const [unlocked, setUnlocked] = useState<string[]>([]);
  const todayStr = format(new Date(), 'yyyy-MM-dd');

  // Get this week Mon-Sun
  const now = new Date();
  const dayOfWeek = now.getDay(); // 0=Sun, 1=Mon...
  const monday = addDays(now, -(dayOfWeek === 0 ? 6 : dayOfWeek - 1));

  const days = Array.from({length: 7}, (_, i) => {
    const d = addDays(monday, i);
    return {
      date: d,
      dateStr: format(d, 'yyyy-MM-dd'),
      dayName: format(d, 'EEE'),
      dateLabel: format(d, 'dd MMM'),
      isToday: format(d, 'yyyy-MM-dd') === todayStr,
      isPast: d < new Date(new Date().setHours(0,0,0,0)),
    };
  });

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
      {days.map(({ date, dateStr, dayName, dateLabel, isToday, isPast }) => {
        const existing = expenses.find(e => e.category === 'Manual Revenue' && e.date === dateStr);
        const isFuture = date > new Date(new Date().setHours(23,59,59,999));
        const isLocked = isPast && !isToday && existing && !unlocked.includes(dateStr);
        const isUnlocked = unlocked.includes(dateStr);

        return (
          <div
            key={dateStr}
            className={`rounded-xl border p-3 transition-all ${
              isToday
                ? 'border-luxury-gold bg-luxury-gold/10 ring-1 ring-luxury-gold/30'
                : existing
                ? 'border-emerald-500/40 bg-emerald-500/5'
                : isFuture
                ? 'border-white/5 bg-black/10 opacity-40'
                : 'border-white/10 bg-black/20'
            }`}
          >
            {/* Day header */}
            <div className="flex items-center justify-between mb-1">
              <div className={`text-xs font-semibold ${isToday ? 'text-luxury-gold' : 'text-luxury-light/70'}`}>
                {dayName}
              </div>
              {isToday && (
                <span className="text-[9px] bg-luxury-gold text-black px-1.5 py-0.5 rounded-full font-bold">TODAY</span>
              )}
            </div>
            <div className="text-[10px] text-luxury-light/30 mb-2">{dateLabel}</div>

            {/* Future day */}
            {isFuture ? (
              <div className="text-[10px] text-luxury-light/20 text-center py-2">—</div>
            ) : existing && isLocked ? (
              /* Locked past entry */
              <div className="space-y-1.5">
                <div className="text-sm font-bold text-emerald-400">₹{Number(existing.amount).toLocaleString('en-IN')}</div>
                <button
                  onClick={() => setUnlocked(p => [...p, dateStr])}
                  className="flex items-center gap-1 text-[10px] text-luxury-light/30 hover:text-luxury-gold transition-colors"
                >
                  🔒 Edit
                </button>
              </div>
            ) : existing && (isToday || isUnlocked) ? (
              /* Editable entry */
              <div className="space-y-1.5">
                <div className="text-sm font-bold text-emerald-400">₹{Number(existing.amount).toLocaleString('en-IN')}</div>
                <button
                  onClick={async () => {
                    await deleteExpense(existing.id);
                    if (isUnlocked) setUnlocked(p => p.filter(d => d !== dateStr));
                  }}
                  className="text-[10px] text-red-400/50 hover:text-red-400 transition-colors"
                >
                  ✕ Remove
                </button>
              </div>
            ) : (
              /* Add entry */
              <div className="flex flex-col gap-1.5">
                <input
                  type="number"
                  placeholder="₹ 0"
                  id={`rev-${dateStr}`}
                  className="w-full rounded-lg border border-luxury-gray-light bg-black/40 px-2 py-1.5 text-xs text-luxury-light placeholder:text-luxury-light/20 focus:border-luxury-gold focus:outline-none"
                />
                <button
                  onClick={async () => {
                    const input = document.getElementById(`rev-${dateStr}`) as HTMLInputElement;
                    if (!input?.value) return;
                    setAddingRevenue(true);
                    await supabase.from('expenses').insert({
                      category: 'Manual Revenue',
                      description: `Manual revenue — ${dayName} ${dateLabel}`,
                      amount: Number(input.value),
                      date: dateStr,
                    });
                    await loadData();
                    setAddingRevenue(false);
                    setUnlocked(p => p.filter(d => d !== dateStr));
                  }}
                  disabled={addingRevenue}
                  className="w-full rounded-lg bg-emerald-500/20 border border-emerald-500/30 py-1 text-[10px] font-medium text-emerald-400 hover:bg-emerald-500/30 transition-all disabled:opacity-50"
                >
                  + Add
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}


// ── Orders Tab ────────────────────────────────────────────────────────────────
function OrdersTab() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'today'|'week'|'all'>('today');
  const [statusFilter, setStatusFilter] = useState<'all'|'pending'|'confirmed'|'preparing'|'completed'|'cancelled'>('all');
  const [search, setSearch] = useState('');
  const [updating, setUpdating] = useState<string|null>(null);
  const [typeFilter, setTypeFilter] = useState<'all'|'delivery'|'takeaway'|'dine-in'>('all');

  async function loadOrders() {
    setLoading(true);
    try {
      const now = new Date();
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
      const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();

      let query = supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (filter === 'today') query = query.gte('created_at', todayStart);
      else if (filter === 'week') query = query.gte('created_at', weekStart);

      const { data } = await query;
      setOrders(data || []);
    } catch(err) { console.error(err); }
    setLoading(false);
  }

  async function updateStatus(id: string, status: string) {
    setUpdating(id);
    await supabase.from('orders').update({ status, updated_at: new Date().toISOString() }).eq('id', id);
    await loadOrders();
    setUpdating(null);
  }

  useEffect(() => {
    loadOrders();
    const interval = setInterval(loadOrders, 30000);
    return () => clearInterval(interval);
  }, [filter]);

  const STATUS_COLORS: Record<string, string> = {
    pending: 'text-yellow-400',
    confirmed: 'text-blue-400',
    preparing: 'text-orange-400',
    completed: 'text-emerald-400',
    cancelled: 'text-red-400',
  };

  const STATUS_BG: Record<string, string> = {
    pending: 'bg-yellow-500/10 border-yellow-500/30',
    confirmed: 'bg-blue-500/10 border-blue-500/30',
    preparing: 'bg-orange-500/10 border-orange-500/30',
    completed: 'bg-emerald-500/10 border-emerald-500/30',
    cancelled: 'bg-red-500/10 border-red-500/30',
  };

  const filtered = orders.filter(o => {
    const matchStatus = statusFilter === 'all' || o.status === statusFilter;
    const name = o.delivery_info?.name?.toLowerCase() || '';
    const phone = o.delivery_info?.phone || '';
    const num = o.order_number || '';
    const matchSearch = !search || name.includes(search.toLowerCase()) || phone.includes(search) || num.includes(search);
    const matchType = typeFilter === 'all' || (o.delivery_info?.type || 'delivery') === typeFilter;
    return matchStatus && matchSearch && matchType;
  });

  const totalRevenue = filtered
    .filter(o => o.status !== 'cancelled')
    .reduce((sum, o) => sum + (o.pricing?.total || 0), 0);

  const counts = {
    total: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    confirmed: orders.filter(o => o.status === 'confirmed').length,
    preparing: orders.filter(o => o.status === 'preparing').length,
    completed: orders.filter(o => o.status === 'completed').length,
    cancelled: orders.filter(o => o.status === 'cancelled').length,
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-semibold">Orders</h2>
          <p className="text-sm text-luxury-light/50 mt-0.5">All customer orders — real time</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="text-sm font-bold text-luxury-gold">₹{totalRevenue.toLocaleString('en-IN')}</div>
          <span className="text-xs text-luxury-light/40">revenue</span>
          <button onClick={loadOrders}
            className="flex items-center gap-1.5 rounded-xl border border-luxury-gray-light px-3 py-2 text-xs text-luxury-light/60 hover:border-luxury-gold transition-all">
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </div>
      </div>

      {/* Order type filter */}
      <div className="flex gap-2 flex-wrap">
        {(['all', 'delivery', 'takeaway', 'dine-in'] as const).map(t => (
          <button key={t} onClick={() => setTypeFilter(t)}
            className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-all ${typeFilter === t ? 'bg-luxury-gold text-black' : 'border border-luxury-gray-light text-luxury-light/60 hover:border-luxury-gold'}`}>
            {t === 'all' ? '🍽 All Orders' : t === 'delivery' ? '🛵 Delivery' : t === 'takeaway' ? '🛍 Takeaway' : '🪑 Dine-in'}
          </button>
        ))}
      </div>

      {/* Period filter */}
      <div className="flex gap-2 flex-wrap">
        {(['today', 'week', 'all'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`rounded-xl px-3 py-1.5 text-xs font-medium capitalize transition-all ${filter === f ? 'bg-luxury-gold text-black' : 'border border-luxury-gray-light text-luxury-light/60 hover:border-luxury-gold'}`}>
            {f === 'today' ? 'Today' : f === 'week' ? 'This Week' : 'All Orders'}
          </button>
        ))}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
        {[
          { key: 'all', label: 'Total', count: counts.total, color: 'text-luxury-gold' },
          { key: 'pending', label: 'Pending', count: counts.pending, color: 'text-yellow-400' },
          { key: 'confirmed', label: 'Confirmed', count: counts.confirmed, color: 'text-blue-400' },
          { key: 'preparing', label: 'Preparing', count: counts.preparing, color: 'text-orange-400' },
          { key: 'completed', label: 'Completed', count: counts.completed, color: 'text-emerald-400' },
          { key: 'cancelled', label: 'Cancelled', count: counts.cancelled, color: 'text-red-400' },
        ].map(s => (
          <button key={s.key}
            onClick={() => setStatusFilter(s.key as any)}
            className={`rounded-xl border p-3 text-left transition-all ${statusFilter === s.key ? 'border-luxury-gold bg-luxury-gold/10' : 'border-white/10 hover:border-luxury-gold/40'}`}
            style={{background: statusFilter === s.key ? undefined : 'rgba(0,0,0,0.4)', backdropFilter: 'blur(12px)'}}>
            <div className={`text-2xl font-bold ${s.color}`}>{s.count}</div>
            <div className="text-[10px] text-luxury-light/50 mt-0.5">{s.label}</div>
          </button>
        ))}
      </div>

      {/* Search */}
      <input type="text" placeholder="Search by name, phone or order number..."
        value={search} onChange={e => setSearch(e.target.value)}
        className="w-full rounded-xl border border-luxury-gray-light bg-luxury-dark/40 px-4 py-2.5 text-sm text-luxury-light placeholder:text-luxury-light/30 focus:border-luxury-gold focus:outline-none" />

      {/* Orders list */}
      {loading && orders.length === 0 ? (
        <div className="flex items-center justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-luxury-gold border-t-transparent" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <ShoppingBag className="h-12 w-12 text-luxury-light/20 mb-3" />
          <div className="text-luxury-light/40 text-sm">No orders found</div>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(o => {
            const isUpdating = updating === o.id;
            const items = o.items || [];
            const deliveryInfo = o.delivery_info || {};
            const pricing = o.pricing || {};
            return (
              <div key={o.id} className="rounded-2xl border border-white/10 p-4 transition-all hover:border-luxury-gold/40"
                style={{background: 'linear-gradient(135deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.4) 100%)', backdropFilter: 'blur(16px)'}}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  {/* Left */}
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-luxury-gold font-mono text-sm">{o.order_number}</span>
                      <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium ${STATUS_BG[o.status] || ''} ${STATUS_COLORS[o.status] || ''}`}>
                        {o.status}
                      </span>
                      <span className="text-xs text-luxury-light/40">
                        {new Date(o.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    {/* Customer info */}
                    <div className="flex flex-wrap gap-3 text-xs text-luxury-light/60">
                      <span>👤 {deliveryInfo.name || 'Guest'}</span>
                      {deliveryInfo.phone && <span>📞 {deliveryInfo.phone}</span>}
                      <span className="capitalize">🛵 {deliveryInfo.type || 'delivery'}</span>
                      {deliveryInfo.type === 'delivery' && deliveryInfo.address && (
                        <span>📍 {deliveryInfo.address}</span>
                      )}
                    </div>

                    {/* Items */}
                    {items.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {items.map((item: any, i: number) => (
                          <span key={i} className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[10px] text-luxury-light/70">
                            {item.name} x{item.qty}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Pricing */}
                    <div className="flex gap-3 text-xs">
                      <span className="text-luxury-light/40">Subtotal: ₹{(pricing.subtotal || 0).toLocaleString('en-IN')}</span>
                      {pricing.deliveryFee > 0 && <span className="text-luxury-light/40">+ Delivery: ₹{pricing.deliveryFee}</span>}
                      {pricing.discount > 0 && <span className="text-emerald-400">- Discount: ₹{pricing.discount}</span>}
                    </div>
                  </div>

                  {/* Right - total + actions */}
                  <div className="flex flex-col items-end gap-2">
                    <div className="text-xl font-bold text-luxury-gold">₹{(pricing.total || 0).toLocaleString('en-IN')}</div>

                    {/* Countdown for pending orders */}
                    {o.status === 'pending' && (
                      <OrderCountdown
                        createdAt={o.created_at}
                        onExpire={async () => { stopOrderBell(); await updateStatus(o.id, 'cancelled'); }}
                      />
                    )}
                    {/* Action buttons */}
                    <div className="flex flex-wrap gap-1.5 justify-end">
                      {o.status === 'pending' && (
                        <>
                          <button onClick={() => { stopOrderBell(); updateStatus(o.id, 'confirmed'); }} disabled={isUpdating}
                            className="rounded-xl bg-blue-500/20 border border-blue-500/40 px-3 py-1.5 text-xs font-medium text-blue-400 hover:bg-blue-500/30 transition-all disabled:opacity-50">
                            {isUpdating ? '...' : '✓ Confirm'}
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm('Are you sure you want to cancel this order? Money will be refunded within 24-48 hours.')) {
                                stopOrderBell();
                                updateStatus(o.id, 'cancelled');
                              }
                            }}
                            disabled={isUpdating}
                            className="rounded-xl bg-red-500/10 border border-red-500/30 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-500/20 transition-all disabled:opacity-50">
                            ✕ Cancel
                          </button>
                        </>
                      )}
                      {o.status === 'confirmed' && (
                        <button onClick={() => updateStatus(o.id, 'preparing')} disabled={isUpdating}
                          className="rounded-xl bg-orange-500/20 border border-orange-500/40 px-3 py-1.5 text-xs font-medium text-orange-400 hover:bg-orange-500/30 transition-all disabled:opacity-50">
                          {isUpdating ? '...' : '🍳 Preparing'}
                        </button>
                      )}
                      {o.status === 'preparing' && (
                        <button onClick={() => updateStatus(o.id, 'completed')} disabled={isUpdating}
                          className="rounded-xl bg-emerald-500/20 border border-emerald-500/40 px-3 py-1.5 text-xs font-medium text-emerald-400 hover:bg-emerald-500/30 transition-all disabled:opacity-50">
                          {isUpdating ? '...' : '✓ Completed'}
                        </button>
                      )}
                      {o.status === 'completed' && (
                        <span className="text-xs text-emerald-400/60">✓ Done</span>
                      )}
                      {(o.status === 'cancelled') && (
                        <button
                          onClick={() => {
                            if (window.confirm('Reopen this order? It will be set to Confirmed.')) {
                              updateStatus(o.id, 'confirmed');
                            }
                          }}
                          disabled={isUpdating}
                          className="rounded-xl border border-luxury-gray-light px-3 py-1.5 text-xs text-luxury-light/50 hover:border-luxury-gold hover:text-luxury-gold transition-all">
                          ↺ Reopen
                        </button>
                      )}
                      {/* Call customer */}
                      {deliveryInfo.phone && (
                        <a href={'tel:' + deliveryInfo.phone}
                          className="rounded-xl border border-luxury-gray-light px-3 py-1.5 text-xs text-luxury-light/50 hover:border-luxury-gold hover:text-luxury-gold transition-all">
                          📞 Call
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}


// ── Order Countdown ───────────────────────────────────────────────────────────
function OrderCountdown({ createdAt, onExpire }: { createdAt: string; onExpire: () => void }) {
  const created = new Date(createdAt).getTime();
  const deadline = created + 5 * 60 * 1000;
  const initialRemaining = Math.max(0, Math.floor((deadline - Date.now()) / 1000));
  const [secondsLeft, setSecondsLeft] = useState(initialRemaining);
  const hasExpiredRef = useRef(false);

  useEffect(() => {
    // If already expired on mount, show expired but don't auto-cancel
    if (initialRemaining === 0) return;

    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.floor((deadline - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining === 0 && !hasExpiredRef.current) {
        hasExpiredRef.current = true;
        onExpire();
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [createdAt]);

  if (secondsLeft === 0) return <span className="text-xs text-red-400">⏰ Time expired — auto cancelled</span>;

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const isUrgent = secondsLeft < 60;

  return (
    <span className={`text-xs font-mono font-bold ${isUrgent ? 'text-red-400 animate-pulse' : 'text-yellow-400'}`}>
      ⏱ {mins}:{secs.toString().padStart(2, '0')}
    </span>
  );
}

// ── Analytics Tab ─────────────────────────────────────────────────────────────
function AnalyticsTab() {
  const [period, setPeriod] = useState<'thisMonth'|'lastMonth'|'thisYear'>('thisMonth');
  const [expenses, setExpenses] = useState<any[]>([]);
  const [revenue, setRevenue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [newExp, setNewExp] = useState({ category: 'Inventory', description: '', amount: '', date: new Date().toISOString().slice(0,10) });
  const [deleting, setDeleting] = useState<string|null>(null);
  const [manualRevenue, setManualRevenue] = useState('');
  const [addingRevenue, setAddingRevenue] = useState(false);
  const [todayManual, setTodayManual] = useState(0);

  const EXPENSE_CATEGORIES = ['Inventory', 'Vegetables & Fruits', 'Oil & Spices', 'Bread & Bakery', 'Beverages Stock', 'Electricity Bill', 'Water Bill', 'Rent', 'Staff Salary', 'Packaging', 'Maintenance', 'Other'];

  async function loadData() {
    setLoading(true);
    try {
      const now = new Date();
      let startDate: string, endDate: string;

      if (period === 'thisMonth') {
        startDate = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0,10);
        endDate = new Date(now.getFullYear(), now.getMonth()+1, 0).toISOString().slice(0,10);
      } else if (period === 'lastMonth') {
        startDate = new Date(now.getFullYear(), now.getMonth()-1, 1).toISOString().slice(0,10);
        endDate = new Date(now.getFullYear(), now.getMonth(), 0).toISOString().slice(0,10);
      } else {
        startDate = new Date(now.getFullYear(), 0, 1).toISOString().slice(0,10);
        endDate = new Date(now.getFullYear(), 11, 31).toISOString().slice(0,10);
      }

      // Load expenses
      const { data: expData } = await supabase
        .from('expenses')
        .select('*')
        .gte('date', startDate)
        .lte('date', endDate)
        .order('date', { ascending: false });
      setExpenses(expData || []);

      // Load revenue from orders
      const { data: orders } = await supabase
        .from('orders')
        .select('pricing')
        .gte('created_at', startDate)
        .lte('created_at', endDate + 'T23:59:59');
      const orderRevenue = (orders || []).reduce((sum: number, o: any) => sum + (o.pricing?.total || 0), 0);

      // Load manual revenue entries from expenses with category 'Manual Revenue'
      const { data: manualRev } = await supabase
        .from('expenses')
        .select('amount')
        .eq('category', 'Manual Revenue')
        .gte('date', startDate)
        .lte('date', endDate);
      const manualRevTotal = (manualRev || []).reduce((sum: number, r: any) => sum + Number(r.amount), 0);

      setRevenue(orderRevenue + manualRevTotal);
      setTodayManual(manualRevTotal);
    } catch(err) { console.error(err); }
    setLoading(false);
  }

  async function addExpense() {
    if (!newExp.description.trim() || !newExp.amount) return;
    setAdding(true);
    await supabase.from('expenses').insert({
      category: newExp.category,
      description: newExp.description.trim(),
      amount: Number(newExp.amount),
      date: newExp.date,
    });
    setNewExp({ category: 'Inventory', description: '', amount: '', date: new Date().toISOString().slice(0,10) });
    await loadData();
    setAdding(false);
  }

  async function addManualRevenue() {
    if (!manualRevenue) return;
    setAddingRevenue(true);
    await supabase.from('expenses').insert({
      category: 'Manual Revenue',
      description: 'Manual revenue entry',
      amount: Number(manualRevenue),
      date: new Date().toISOString().slice(0,10),
    });
    setManualRevenue('');
    await loadData();
    setAddingRevenue(false);
  }

  async function deleteExpense(id: string) {
    setDeleting(id);
    await supabase.from('expenses').delete().eq('id', id);
    await loadData();
    setDeleting(null);
  }

  useEffect(() => { loadData(); }, [period]);

  const totalExpenses = expenses.filter(e => e.category !== 'Manual Revenue').reduce((sum, e) => sum + Number(e.amount), 0);
  const netProfit = revenue - totalExpenses;

  // Group expenses by category for pie chart
  const expenseByCategory = EXPENSE_CATEGORIES.map(cat => ({
    name: cat,
    value: expenses.filter(e => e.category === cat).reduce((sum, e) => sum + Number(e.amount), 0)
  })).filter(e => e.value > 0);

  const PIE_COLORS = ['#D4AF37', '#60A5FA', '#34D399', '#F87171', '#A78BFA', '#FB923C', '#38BDF8', '#4ADE80', '#F472B6', '#FACC15', '#818CF8', '#94A3B8'];

  const periodLabel = period === 'thisMonth' ? 'This Month' : period === 'lastMonth' ? 'Last Month' : 'This Year';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-semibold">Analytics</h2>
          <p className="text-sm text-luxury-light/50 mt-0.5">Revenue, expenses and net profit</p>
        </div>
        <div className="flex gap-2">
          {(['thisMonth', 'lastMonth', 'thisYear'] as const).map(p => (
            <button key={p}
              onClick={() => setPeriod(p)}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-all ${period === p ? 'bg-luxury-gold text-black' : 'border border-luxury-gray-light text-luxury-light/60 hover:border-luxury-gold'}`}>
              {p === 'thisMonth' ? 'This Month' : p === 'lastMonth' ? 'Last Month' : 'This Year'}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { label: 'Total Revenue', value: revenue, color: 'text-emerald-400', icon: '💰', border: 'border-emerald-500/20' },
          { label: 'Total Expenses', value: totalExpenses, color: 'text-red-400', icon: '💸', border: 'border-red-500/20' },
          { label: 'Net Profit', value: netProfit, color: netProfit >= 0 ? 'text-luxury-gold' : 'text-red-400', icon: netProfit >= 0 ? '📈' : '📉', border: netProfit >= 0 ? 'border-luxury-gold/20' : 'border-red-500/20' },
        ].map(card => (
          <div key={card.label} className={`rounded-2xl border ${card.border} p-5`} style={{background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(16px)'}}>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">{card.icon}</span>
              <span className="text-xs text-luxury-light/50">{card.label} — {periodLabel}</span>
            </div>
            <div className={`text-3xl font-bold ${card.color}`}>
              ₹{Math.abs(card.value).toLocaleString('en-IN')}
            </div>
            {card.label === 'Net Profit' && (
              <div className={`text-xs mt-1 ${netProfit >= 0 ? 'text-emerald-400/60' : 'text-red-400/60'}`}>
                {netProfit >= 0 ? 'Profitable period' : 'Loss period'}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Expense Breakdown Pie */}
        <div className="rounded-2xl border border-white/10 p-4" style={{background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(16px)'}}>
          <div className="text-sm font-semibold mb-4">Expense Breakdown</div>
          {expenseByCategory.length === 0 ? (
            <div className="flex h-48 items-center justify-center text-sm text-luxury-light/30">No expenses recorded</div>
          ) : (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={expenseByCategory} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                    {expenseByCategory.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#1E1E1E', border: '1px solid #2A2A2A', color: '#F5F5F5', borderRadius: 12 }}
                    formatter={(v: number) => [`₹${v.toLocaleString('en-IN')}`, '']} />
                  <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ color: '#F5F5F5', fontSize: 10 }}>{v}</span>} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Revenue vs Expenses Bar */}
        <div className="rounded-2xl border border-white/10 p-4" style={{background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(16px)'}}>
          <div className="text-sm font-semibold mb-4">Revenue vs Expenses</div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[{ name: periodLabel, Revenue: revenue, Expenses: totalExpenses, Profit: Math.max(0, netProfit) }]} barSize={40}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2A2A2A" vertical={false} />
                <XAxis dataKey="name" stroke="rgba(245,245,245,0.4)" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis stroke="rgba(245,245,245,0.4)" tick={{ fontSize: 11 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: '#1E1E1E', border: '1px solid #2A2A2A', color: '#F5F5F5', borderRadius: 12 }}
                  formatter={(v: number) => [`₹${v.toLocaleString('en-IN')}`, '']} />
                <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ color: '#F5F5F5', fontSize: 11 }}>{v}</span>} />
                <Bar dataKey="Revenue" fill="#34D399" radius={[6,6,0,0]} />
                <Bar dataKey="Expenses" fill="#F87171" radius={[6,6,0,0]} />
                <Bar dataKey="Profit" fill="#D4AF37" radius={[6,6,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Add Manual Revenue - 7 days */}
      <div className="rounded-2xl border border-emerald-500/20 p-4" style={{background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(16px)'}}>
        <div className="text-sm font-semibold text-emerald-400 mb-1">💰 Add Revenue by Day</div>
        <p className="text-xs text-luxury-light/40 mb-4">Enter cash/manual revenue for each day. Online orders are counted automatically.</p>
        <WeekRevenueGrid expenses={expenses} addingRevenue={addingRevenue} setAddingRevenue={setAddingRevenue} loadData={loadData} deleteExpense={deleteExpense} />
      </div>

      {/* Add Expense */}
      <div className="rounded-2xl border border-white/10 p-4" style={{background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(16px)'}}>
        <div className="text-sm font-semibold mb-3">➕ Add Expense</div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <select value={newExp.category} onChange={e => setNewExp(p => ({...p, category: e.target.value}))}
            className="rounded-xl border border-luxury-gray-light bg-black/40 px-3 py-2.5 text-sm text-luxury-light focus:border-luxury-gold focus:outline-none">
            {EXPENSE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <input type="text" placeholder="Description (e.g. 2L oil)"
            value={newExp.description} onChange={e => setNewExp(p => ({...p, description: e.target.value}))}
            className="rounded-xl border border-luxury-gray-light bg-black/40 px-3 py-2.5 text-sm text-luxury-light placeholder:text-luxury-light/30 focus:border-luxury-gold focus:outline-none" />
          <input type="number" placeholder="Amount in ₹"
            value={newExp.amount} onChange={e => setNewExp(p => ({...p, amount: e.target.value}))}
            className="rounded-xl border border-luxury-gray-light bg-black/40 px-3 py-2.5 text-sm text-luxury-light placeholder:text-luxury-light/30 focus:border-luxury-gold focus:outline-none" />
          <input type="date" value={newExp.date} onChange={e => setNewExp(p => ({...p, date: e.target.value}))}
            className="rounded-xl border border-luxury-gray-light bg-black/40 px-3 py-2.5 text-sm text-luxury-light focus:border-luxury-gold focus:outline-none" />
        </div>
        <button onClick={addExpense} disabled={adding || !newExp.description.trim() || !newExp.amount}
          className="mt-3 rounded-xl bg-luxury-gold px-6 py-2.5 text-sm font-medium text-black hover:bg-luxury-gold-light transition-all disabled:opacity-50">
          {adding ? 'Adding...' : 'Add Expense'}
        </button>
      </div>

      {/* Expenses List */}
      <div className="rounded-2xl border border-white/10 p-4" style={{background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(16px)'}}>
        <div className="text-sm font-semibold mb-3">📋 Expense Records — {periodLabel}</div>
        {loading ? (
          <div className="flex items-center gap-2 text-xs text-luxury-light/30 py-4">
            <div className="h-3 w-3 animate-spin rounded-full border border-luxury-gold/40 border-t-transparent" />
            Loading...
          </div>
        ) : expenses.filter(e => e.category !== 'Manual Revenue').length === 0 ? (
          <div className="py-8 text-center text-sm text-luxury-light/30">No expenses recorded for this period</div>
        ) : (
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {expenses.filter(e => e.category !== 'Manual Revenue').map(e => (
              <div key={e.id} className="flex items-center justify-between rounded-xl border border-white/5 bg-white/3 px-3 py-2.5">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-medium text-luxury-gold">{e.category}</span>
                    <span className="text-xs text-luxury-light/60">{e.description}</span>
                  </div>
                  <div className="text-[10px] text-luxury-light/30 mt-0.5">{format(new Date(e.date), 'dd MMM yyyy')}</div>
                </div>
                <div className="flex items-center gap-3 ml-3">
                  <span className="text-sm font-semibold text-red-400">₹{Number(e.amount).toLocaleString('en-IN')}</span>
                  <button onClick={() => deleteExpense(e.id)} disabled={deleting === e.id}
                    className="text-luxury-light/20 hover:text-red-400 transition-colors text-xs">
                    {deleting === e.id ? '...' : '✕'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
        {/* Total */}
        {expenses.filter(e => e.category !== 'Manual Revenue').length > 0 && (
          <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
            <span className="text-sm text-luxury-light/50">Total Expenses</span>
            <span className="text-lg font-bold text-red-400">₹{totalExpenses.toLocaleString('en-IN')}</span>
          </div>
        )}
      </div>

      {/* Net Profit Summary */}
      <div className={`rounded-2xl border p-6 text-center ${netProfit >= 0 ? 'border-luxury-gold/30 bg-luxury-gold/5' : 'border-red-500/30 bg-red-500/5'}`}>
        <div className="text-4xl mb-2">{netProfit >= 0 ? '🎉' : '⚠️'}</div>
        <div className="text-sm text-luxury-light/50 mb-1">{periodLabel} Net Profit</div>
        <div className={`text-4xl font-bold ${netProfit >= 0 ? 'text-luxury-gold' : 'text-red-400'}`}>
          {netProfit < 0 ? '-' : ''}₹{Math.abs(netProfit).toLocaleString('en-IN')}
        </div>
        <div className="text-xs text-luxury-light/30 mt-2">
          Revenue ₹{revenue.toLocaleString('en-IN')} − Expenses ₹{totalExpenses.toLocaleString('en-IN')}
        </div>
      </div>
    </div>
  );
}


// ── Settings Tab ──────────────────────────────────────────────────────────────
function SettingsTab() {
  const [saving, setSaving] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [loadingCoupons, setLoadingCoupons] = useState(true);
  const [newCoupon, setNewCoupon] = useState({ code: '', type: 'percentage', value: '', minOrder: '', limit: '' });
  const [addingCoupon, setAddingCoupon] = useState(false);

  // Settings state
  const [phone1, setPhone1] = useState('+91 8894254818');
  const [phone2, setPhone2] = useState('+91 8894644818');
  const [whatsapp, setWhatsapp] = useState('+91 8894254818');
  const [instagram, setInstagram] = useState('blossomcafe');
  const [facebook, setFacebook] = useState('');
  const [youtube, setYoutube] = useState('');

  async function loadSettings() {
    const { data } = await supabase.from('settings').select('*');
    if (!data) return;
    data.forEach((s: any) => {
      if (s.key === 'phone1') setPhone1(s.value);
      if (s.key === 'phone2') setPhone2(s.value);
      if (s.key === 'whatsapp') setWhatsapp(s.value);
      if (s.key === 'instagram') setInstagram(s.value);
      if (s.key === 'facebook') setFacebook(s.value);
      if (s.key === 'youtube') setYoutube(s.value);
    });
  }

  async function loadCoupons() {
    setLoadingCoupons(true);
    const { data } = await supabase.from('coupons').select('*').order('created_at', { ascending: false });
    setCoupons(data || []);
    setLoadingCoupons(false);
  }

  useEffect(() => {
    loadSettings();
    loadCoupons();
  }, []);

  async function saveSetting(key: string, value: string, label: string) {
    setSaving(key);
    await supabase.from('settings').upsert({ key, value, updated_at: new Date().toISOString() });
    // Update local state so SettingRow gets new value
    if (key === 'phone1') setPhone1(value);
    if (key === 'phone2') setPhone2(value);
    if (key === 'whatsapp') setWhatsapp(value);
    if (key === 'instagram') setInstagram(value);
    if (key === 'facebook') setFacebook(value);
    if (key === 'youtube') setYoutube(value);
    setSaving(null);
    setSaved(key);
    setTimeout(() => setSaved(null), 2000);
  }

  async function addCoupon() {
    if (!newCoupon.code || !newCoupon.value) return;
    setAddingCoupon(true);
    await supabase.from('coupons').insert({
      code: newCoupon.code.toUpperCase().trim(),
      discount_type: newCoupon.type,
      discount_value: Number(newCoupon.value),
      minimum_order: Number(newCoupon.minOrder) || 0,
      usage_limit: newCoupon.limit ? Number(newCoupon.limit) : null,
      used_count: 0,
      is_active: true,
    });
    setNewCoupon({ code: '', type: 'percentage', value: '', minOrder: '', limit: '' });
    await loadCoupons();
    setAddingCoupon(false);
  }

  async function toggleCoupon(id: string, isActive: boolean) {
    await supabase.from('coupons').update({ is_active: !isActive }).eq('id', id);
    await loadCoupons();
  }

  async function deleteCoupon(id: string) {
    if (!window.confirm('Delete this coupon?')) return;
    await supabase.from('coupons').delete().eq('id', id);
    await loadCoupons();
  }

  async function generateFirstOrderCoupon() {
    const code = 'WELCOME' + Math.floor(100 + Math.random() * 900);
    await supabase.from('coupons').insert({
      code,
      discount_type: 'percentage',
      discount_value: 10,
      minimum_order: 200,
      usage_limit: 1,
      used_count: 0,
      is_active: true,
    });
    await loadCoupons();
  }

  function SettingRow({ label, value, onSave, settingKey, placeholder }: any) {
    const [editing, setEditing] = useState(false);
    const [localVal, setLocalVal] = useState(value);

    useEffect(() => {
      if (!editing) setLocalVal(value);
    }, [value]);

    return (
      <div className="flex items-center gap-3">
        <div className="w-32 text-xs text-luxury-light/50 shrink-0">{label}</div>
        <input
          type="text"
          value={localVal}
          onChange={e => setLocalVal(e.target.value)}
          placeholder={placeholder}
          disabled={!editing}
          className={`flex-1 rounded-xl border px-3 py-2 text-sm text-luxury-light placeholder:text-luxury-light/20 focus:outline-none transition-all ${editing ? 'border-luxury-gold bg-black/60' : 'border-luxury-gray-light/30 bg-black/20 text-luxury-light/60'}`}
        />
        {editing ? (
          <div className="flex gap-2 shrink-0">
            <button
              onClick={async () => {
                await onSave(settingKey, localVal, label);
                setEditing(false);
              }}
              disabled={saving === settingKey}
              className="rounded-xl bg-luxury-gold px-4 py-2 text-xs font-medium text-black hover:bg-luxury-gold-light transition-all disabled:opacity-50"
            >
              {saved === settingKey ? '✓ Saved' : saving === settingKey ? '...' : 'Save'}
            </button>
            <button
              onClick={() => { setEditing(false); setLocalVal(value); }}
              className="rounded-xl border border-luxury-gray-light px-3 py-2 text-xs text-luxury-light/50 hover:border-red-400 hover:text-red-400 transition-all"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={() => setEditing(true)}
            className="rounded-xl border border-luxury-gray-light px-4 py-2 text-xs text-luxury-light/60 hover:border-luxury-gold hover:text-luxury-gold transition-all shrink-0"
          >
            ✏️ Edit
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Settings</h2>
        <p className="text-sm text-luxury-light/50 mt-0.5">Manage your cafe settings, contact info and coupons</p>
      </div>

      {/* Contact Settings */}
      <div className="rounded-2xl border border-white/10 p-5 space-y-4" style={{background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(16px)'}}>
        <div className="text-sm font-semibold text-luxury-gold">📞 Contact Information</div>
        <p className="text-xs text-luxury-light/40">These will update the contact numbers shown on the website.</p>
        <div className="space-y-3">
          <SettingRow label="Phone 1" value={phone1} onSave={saveSetting} settingKey="phone1" placeholder="+91 XXXXXXXXXX" />
          <SettingRow label="Phone 2" value={phone2} onSave={saveSetting} settingKey="phone2" placeholder="+91 XXXXXXXXXX" />
          <SettingRow label="WhatsApp" value={whatsapp} onSave={saveSetting} settingKey="whatsapp" placeholder="+91 XXXXXXXXXX" />
        </div>
      </div>

      {/* Social Media Settings */}
      <div className="rounded-2xl border border-white/10 p-5 space-y-4" style={{background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(16px)'}}>
        <div className="text-sm font-semibold text-luxury-gold">📱 Social Media</div>
        <p className="text-xs text-luxury-light/40">Enter just the username, not the full URL.</p>
        <div className="space-y-3">
          <SettingRow label="Instagram" value={instagram} onSave={saveSetting} settingKey="instagram" placeholder="username" />
          <SettingRow label="Facebook" value={facebook} onSave={saveSetting} settingKey="facebook" placeholder="username or page name" />
          <SettingRow label="YouTube" value={youtube} onSave={saveSetting} settingKey="youtube" placeholder="channel name" />
        </div>
      </div>

      {/* Coupons */}
      <div className="rounded-2xl border border-white/10 p-5 space-y-4" style={{background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(16px)'}}>
        <div className="flex items-center justify-between">
          <div className="text-sm font-semibold text-luxury-gold">🎟️ Discount Coupons</div>
          <button
            onClick={generateFirstOrderCoupon}
            className="rounded-xl border border-luxury-gold/40 px-3 py-1.5 text-xs text-luxury-gold hover:bg-luxury-gold/10 transition-all"
          >
            + Generate Welcome Coupon
          </button>
        </div>

        {/* Add new coupon */}
        <div className="rounded-xl border border-white/5 bg-black/20 p-4 space-y-3">
          <div className="text-xs text-luxury-light/50 font-medium">Create New Coupon</div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            <input type="text" placeholder="Code (e.g. SAVE20)"
              value={newCoupon.code} onChange={e => setNewCoupon(p => ({...p, code: e.target.value.toUpperCase()}))}
              className="rounded-xl border border-luxury-gray-light bg-black/40 px-3 py-2 text-sm text-luxury-light placeholder:text-luxury-light/20 focus:border-luxury-gold focus:outline-none" />
            <select value={newCoupon.type} onChange={e => setNewCoupon(p => ({...p, type: e.target.value}))}
              className="rounded-xl border border-luxury-gray-light bg-black/40 px-3 py-2 text-sm text-luxury-light focus:border-luxury-gold focus:outline-none">
              <option value="percentage">% Percentage</option>
              <option value="fixed">₹ Fixed Amount</option>
            </select>
            <input type="number" placeholder={newCoupon.type === 'percentage' ? 'Discount %' : 'Discount ₹'}
              value={newCoupon.value} onChange={e => setNewCoupon(p => ({...p, value: e.target.value}))}
              className="rounded-xl border border-luxury-gray-light bg-black/40 px-3 py-2 text-sm text-luxury-light placeholder:text-luxury-light/20 focus:border-luxury-gold focus:outline-none" />
            <input type="number" placeholder="Min order ₹"
              value={newCoupon.minOrder} onChange={e => setNewCoupon(p => ({...p, minOrder: e.target.value}))}
              className="rounded-xl border border-luxury-gray-light bg-black/40 px-3 py-2 text-sm text-luxury-light placeholder:text-luxury-light/20 focus:border-luxury-gold focus:outline-none" />
            <input type="number" placeholder="Usage limit (blank=∞)"
              value={newCoupon.limit} onChange={e => setNewCoupon(p => ({...p, limit: e.target.value}))}
              className="rounded-xl border border-luxury-gray-light bg-black/40 px-3 py-2 text-sm text-luxury-light placeholder:text-luxury-light/20 focus:border-luxury-gold focus:outline-none" />
          </div>
          <button onClick={addCoupon} disabled={addingCoupon || !newCoupon.code || !newCoupon.value}
            className="rounded-xl bg-luxury-gold px-6 py-2 text-sm font-medium text-black hover:bg-luxury-gold-light transition-all disabled:opacity-50">
            {addingCoupon ? 'Adding...' : '+ Add Coupon'}
          </button>
        </div>

        {/* Coupons list */}
        {loadingCoupons ? (
          <div className="flex items-center gap-2 text-xs text-luxury-light/30 py-2">
            <div className="h-3 w-3 animate-spin rounded-full border border-luxury-gold/40 border-t-transparent" />
            Loading...
          </div>
        ) : coupons.length === 0 ? (
          <div className="py-6 text-center text-sm text-luxury-light/30">No coupons yet</div>
        ) : (
          <div className="space-y-2">
            {coupons.map(c => (
              <div key={c.id} className={`flex items-center justify-between rounded-xl border px-4 py-3 transition-all ${c.is_active ? 'border-emerald-500/20 bg-emerald-500/5' : 'border-white/5 bg-black/20 opacity-50'}`}>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-sm font-bold text-luxury-gold">{c.code}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${c.is_active ? 'border-emerald-500/30 text-emerald-400' : 'border-red-500/30 text-red-400'}`}>
                      {c.is_active ? 'Active' : 'Inactive'}
                    </span>
                    <span className="text-xs text-luxury-light/50">
                      {c.discount_type === 'percentage' ? `${c.discount_value}% off` : `₹${c.discount_value} off`}
                    </span>
                    {c.minimum_order > 0 && <span className="text-xs text-luxury-light/30">Min ₹{c.minimum_order}</span>}
                    {c.usage_limit && <span className="text-xs text-luxury-light/30">Used {c.used_count}/{c.usage_limit}</span>}
                  </div>
                </div>
                <div className="flex gap-2 ml-3">
                  <button onClick={() => toggleCoupon(c.id, c.is_active)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-all ${c.is_active ? 'border-red-500/30 text-red-400 hover:bg-red-500/10' : 'border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10'}`}>
                    {c.is_active ? 'Disable' : 'Enable'}
                  </button>
                  <button onClick={() => deleteCoupon(c.id)}
                    className="rounded-lg border border-luxury-gray-light px-3 py-1.5 text-xs text-luxury-light/30 hover:border-red-500/30 hover:text-red-400 transition-all">
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function PlaceholderTab({ title, back }: { title: string; back: () => void }) {
  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <Button variant="outline" onClick={back} className="min-h-touch border-luxury-gray-light bg-luxury-dark/30 hover:border-luxury-gold">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </Button>
        <h1 className="text-2xl font-semibold">{title}</h1>
      </div>
      <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-8 text-center">
        <div className="text-4xl mb-3">🚧</div>
        <div className="text-luxury-light/60">This section is being connected to live data.</div>
      </Card>
    </div>
  );
}

// ── Print Dashboard Tab ───────────────────────────────────────────────────────
function PrintTab({ back }: { back: () => void }) {
  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <Button variant="outline" onClick={back} className="min-h-touch border-luxury-gray-light bg-luxury-dark/30 hover:border-luxury-gold">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </Button>
        <h1 className="text-2xl font-semibold">Print Dashboard</h1>
        <span className="rounded-full bg-luxury-gold/10 px-3 py-1 text-xs text-luxury-gold">Walk-in Orders</span>
      </div>
      <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-8 text-center">
        <ChefHat className="mx-auto mb-3 h-12 w-12 text-luxury-gold" />
        <div className="text-lg font-semibold">Kitchen Print Mode</div>
        <div className="mt-2 text-sm text-luxury-light/60">Select items from menu → Add to cart → Print Bill</div>
        <Link href="/admin/kitchen">
          <Button className="mt-4 min-h-touch bg-luxury-gold text-black hover:bg-luxury-gold-light">
            Open Kitchen Mode
          </Button>
        </Link>
      </Card>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export function AdminDashboardClient() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [cafeOpen, setCafeOpen] = useState<boolean | null>(null);

  useEffect(() => {
    // Load initial status
    supabase.from('settings').select('value').eq('key', 'cafe_open').single()
      .then(({ data }) => setCafeOpen(data?.value !== 'false'));

    // Auto open at 9am, auto close at 10pm — check every minute
    async function checkAutoHours() {
      const now = new Date();
      const hour = now.getHours();
      const isBusinessHours = hour >= 9 && hour < 22; // 9am to 10pm

      const { data } = await supabase.from('settings').select('value').eq('key', 'cafe_open').single();
      const currentlyOpen = data?.value !== 'false';

      if (isBusinessHours && !currentlyOpen) {
        // Auto open at 9am
        await supabase.from('settings').upsert({ key: 'cafe_open', value: 'true', updated_at: new Date().toISOString() });
        setCafeOpen(true);
      } else if (!isBusinessHours && currentlyOpen) {
        // Auto close at 10pm
        await supabase.from('settings').upsert({ key: 'cafe_open', value: 'false', updated_at: new Date().toISOString() });
        setCafeOpen(false);
      }
    }

    checkAutoHours(); // Run immediately on load
    const interval = setInterval(checkAutoHours, 60 * 1000); // Check every minute
    return () => clearInterval(interval);
  }, []);

  async function toggleCafeStatus() {
    const newVal = !(cafeOpen ?? true);
    await supabase.from('settings').upsert({ key: 'cafe_open', value: String(newVal), updated_at: new Date().toISOString() });
    setCafeOpen(newVal);
  }

  function renderTab() {
    switch (activeTab) {
      case 'dashboard': return <DashboardTab cafeOpenOverride={cafeOpen} />;
      case 'bookings': return <TableBookingsTab />;
      case 'events': return <EventQueriesTab />;
      case 'orders': return <OrdersTab />
      case 'analytics': return <AnalyticsTab />;
      case 'menu': return (
        <div>
          <div className="mb-6 flex items-center gap-3">
            <Button variant="outline" onClick={() => setActiveTab('dashboard')} className="min-h-touch border-luxury-gray-light bg-luxury-dark/30 hover:border-luxury-gold">
              <ArrowLeft className="mr-2 h-4 w-4" /> Back
            </Button>
            <h1 className="text-2xl font-semibold">Menu Editor</h1>
          </div>
          <Link href="/admin/menu">
            <Button className="min-h-touch bg-luxury-gold text-black hover:bg-luxury-gold-light">
              Open Full Menu Editor →
            </Button>
          </Link>
        </div>
      );
      case 'settings': return <SettingsTab />;
      case 'print': return <PrintTab back={() => setActiveTab('dashboard')} />;
      default: return <DashboardTab />;
    }
  }


  return (
    <div className="relative min-h-screen bg-luxury-dark text-luxury-light">
      <SplineBackground visible={activeTab === 'dashboard'} />
      <div className="relative z-10 pt-4">
        <AdminNavbar activeTab={activeTab} setActiveTab={setActiveTab} onToggleCafe={toggleCafeStatus} cafeStatus={cafeOpen} />
      </div>
      <div className="relative z-[10] mx-auto max-w-7xl px-4 py-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            {renderTab()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
