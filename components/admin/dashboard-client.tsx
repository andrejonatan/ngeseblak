'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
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

// ── 3D World Map ──────────────────────────────────────────────────────────────
function WorldMap3D() {
  return (
    <div className="relative h-48 overflow-hidden rounded-2xl bg-[#0D1B2A]">
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 800 400" preserveAspectRatio="xMidYMid meet">
        <defs>
          <radialGradient id="globeGrad" cx="40%" cy="35%" r="60%">
            <stop offset="0%" stopColor="#1a3a5c" />
            <stop offset="100%" stopColor="#0D1B2A" />
          </radialGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="2" result="coloredBlur" />
            <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {/* Ocean background */}
        <rect width="800" height="400" fill="url(#globeGrad)" />

        {/* Grid lines - parallels */}
        {[-60,-30,0,30,60].map(lat => {
          const y = (90 - lat) * (400 / 180);
          return <line key={lat} x1="0" y1={y} x2="800" y2={y} stroke="#1E3A5F" strokeWidth="0.5" />;
        })}
        {/* Grid lines - meridians */}
        {[0,60,120,180,240,300,360].map(lon => {
          const x = lon * (800 / 360);
          return <line key={lon} x1={x} y1="0" x2={x} y2="400" stroke="#1E3A5F" strokeWidth="0.5" />;
        })}

        {/* Continents - simplified SVG paths */}
        {/* North America */}
        <path d="M 80 80 L 160 60 L 200 100 L 220 160 L 180 200 L 140 220 L 100 200 L 70 150 Z"
          fill="#2D4A1E" stroke="#3D6A2E" strokeWidth="1" />
        {/* South America */}
        <path d="M 150 240 L 190 220 L 210 260 L 220 320 L 190 360 L 160 350 L 140 300 Z"
          fill="#2D4A1E" stroke="#3D6A2E" strokeWidth="1" />
        {/* Europe */}
        <path d="M 360 60 L 420 50 L 450 80 L 440 120 L 400 130 L 370 110 Z"
          fill="#2D4A1E" stroke="#3D6A2E" strokeWidth="1" />
        {/* Africa */}
        <path d="M 370 140 L 430 130 L 460 160 L 460 260 L 430 310 L 390 320 L 360 280 L 350 200 Z"
          fill="#2D4A1E" stroke="#3D6A2E" strokeWidth="1" />
        {/* Asia */}
        <path d="M 460 40 L 620 30 L 680 80 L 700 140 L 660 160 L 600 150 L 540 120 L 480 100 Z"
          fill="#2D4A1E" stroke="#3D6A2E" strokeWidth="1" />
        {/* India */}
        <path d="M 570 140 L 610 130 L 630 180 L 600 220 L 570 200 Z"
          fill="#3D6A2E" stroke="#4D8A3E" strokeWidth="1.5" />
        {/* Australia */}
        <path d="M 620 240 L 700 220 L 730 260 L 720 310 L 680 330 L 640 310 L 610 270 Z"
          fill="#2D4A1E" stroke="#3D6A2E" strokeWidth="1" />

        {/* India location pin */}
        <g transform="translate(592, 155)" filter="url(#glow)">
          <circle r="12" fill="#D4AF37" opacity="0.2">
            <animate attributeName="r" values="8;16;8" dur="2s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.4;0;0.4" dur="2s" repeatCount="indefinite" />
          </circle>
          <circle r="5" fill="#D4AF37" />
          <circle r="2.5" fill="#0A0A0A" />
        </g>

        {/* Label */}
        <rect x="610" y="145" width="80" height="18" rx="9" fill="#D4AF37" />
        <text x="650" y="157" textAnchor="middle" fontSize="8" fill="#0A0A0A" fontWeight="700">Paonta Sahib</text>
      </svg>

      {/* Overlay gradient */}
      <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-luxury-gray/40 to-transparent" />
      <div className="absolute bottom-2 left-3 text-[10px] font-medium tracking-widest text-luxury-gold/60 uppercase">
        📍 Blossom Cafe · HP, India
      </div>
    </div>
  );
}

// ── Floating Admin Navbar ─────────────────────────────────────────────────────
function AdminNavbar({ activeTab, setActiveTab }: {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setProfileOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'bookings', label: 'Table Bookings', icon: CalendarDays },
    { id: 'events', label: 'Event Queries', icon: CalendarRange },
    { id: 'analytics', label: 'Analytics', icon: BarChart2 },
    { id: 'menu', label: 'Edit Menu', icon: UtensilsCrossed },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="sticky top-4 z-50 px-4">
      <div className="mx-auto max-w-7xl">
        <div className="flex items-center gap-2 rounded-2xl border border-luxury-gray-light/50 bg-luxury-dark/90 px-4 py-2.5 shadow-2xl backdrop-blur-xl">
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

          {/* Profile dropdown */}
          <div className="relative ml-2 shrink-0" ref={ref}>
            <button
              onClick={() => setProfileOpen((p) => !p)}
              className="flex items-center gap-1.5 rounded-xl border border-luxury-gray-light bg-luxury-gray/40 px-3 py-2 text-xs font-medium text-luxury-light/80 transition-colors hover:border-luxury-gold"
            >
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-luxury-gold text-[10px] font-bold text-black">
                A
              </div>
              <ChevronDown className={`h-3 w-3 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
              {profileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-full mt-2 w-52 overflow-hidden rounded-2xl border border-luxury-gray-light bg-luxury-dark shadow-2xl"
                >
                  <div className="p-1">
                    <button
                      onClick={() => { setActiveTab('dashboard'); setProfileOpen(false); }}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm transition-colors ${
                        activeTab !== 'print'
                          ? 'bg-luxury-gold/10 text-luxury-gold'
                          : 'text-luxury-light/70 hover:bg-luxury-gray/40 hover:text-luxury-light'
                      }`}
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      <div className="text-left">
                        <div className="font-medium">Admin Dashboard</div>
                        <div className="text-[10px] opacity-60">Full management access</div>
                      </div>
                      {activeTab !== 'print' && <div className="ml-auto h-2 w-2 rounded-full bg-luxury-gold" />}
                    </button>
                    <button
                      onClick={() => { setActiveTab('print'); setProfileOpen(false); }}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm transition-colors ${
                        activeTab === 'print'
                          ? 'bg-luxury-gold/10 text-luxury-gold'
                          : 'text-luxury-light/70 hover:bg-luxury-gray/40 hover:text-luxury-light'
                      }`}
                    >
                      <ChefHat className="h-4 w-4" />
                      <div className="text-left">
                        <div className="font-medium">Print Dashboard</div>
                        <div className="text-[10px] opacity-60">Walk-in order & print bill</div>
                      </div>
                      {activeTab === 'print' && <div className="ml-auto h-2 w-2 rounded-full bg-luxury-gold" />}
                    </button>
                  </div>
                  <div className="border-t border-luxury-gray-light p-1">
                    <form method="POST" action="/api/admin/logout">
                      <button
                        type="submit"
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-red-400 transition-colors hover:bg-red-500/10"
                      >
                        <span>Sign Out</span>
                      </button>
                    </form>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Dashboard Tab ─────────────────────────────────────────────────────────────
function DashboardTab() {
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

      // Week revenue - last 7 days
      const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
      const { data: weekOrders } = await supabase
        .from('orders')
        .select('created_at, pricing')
        .gte('created_at', weekStart)
        .not('status', 'eq', 'cancelled');

      // Calculate stats
      const todayRevenue = (todayOrders || [])
        .filter((o) => o.status !== 'cancelled')
        .reduce((sum: number, o: any) => sum + (o.pricing?.total || 0), 0);

      const pendingOrders = (todayOrders || [])
        .filter((o) => ['pending', 'confirmed', 'preparing'].includes(o.status)).length;

      // Week revenue by day
      const dayMap: Record<string, number> = {};
      DAYS.forEach((d) => (dayMap[d] = 0));
      (weekOrders || []).forEach((o: any) => {
        const d = new Date(o.created_at);
        const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
        if (dayMap[dayName] !== undefined) {
          dayMap[dayName] += o.pricing?.total || 0;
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold sm:text-3xl">Dashboard</h1>
          <p className="mt-0.5 text-sm text-luxury-light/50">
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
            <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-4 transition-all hover:border-luxury-gold">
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
        <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-4">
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

        <Card className="flex items-center justify-center border border-luxury-gray-light bg-luxury-gray/40 p-4">
          <MechanicalClock />
        </Card>
      </div>

      {/* Pie + Map + Quick Stats */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-4">
          <div className="text-sm font-semibold">Order Status Today</div>
          {s.orderBreakdown.every((o) => o.value === 0) ? (
            <div className="flex h-48 items-center justify-center text-sm text-luxury-light/40">No orders yet today</div>
          ) : (
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={s.orderBreakdown.filter((o) => o.value > 0)} cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={3} dataKey="value">
                    {s.orderBreakdown.filter((o) => o.value > 0).map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#1E1E1E', border: '1px solid #2A2A2A', color: '#F5F5F5', borderRadius: 12 }} />
                  <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ color: '#F5F5F5', fontSize: 11 }}>{v}</span>} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-4">
          <div className="mb-3 text-sm font-semibold">
            <MapPin className="mr-1.5 inline h-4 w-4 text-luxury-gold" />
            Location — Paonta Sahib
          </div>
          <WorldMap3D />
        </Card>

        <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-4">
          <div className="text-sm font-semibold">Quick Stats</div>
          <div className="mt-3 space-y-2">
            {[
              { label: 'Avg Order Value', value: s.todayOrders > 0 ? `₹${Math.round(s.todayRevenue / s.todayOrders).toLocaleString('en-IN')}` : '₹0', icon: '💰' },
              { label: 'Pending Right Now', value: String(s.pendingOrders), icon: '⏳' },
              { label: 'Table Bookings', value: String(s.tableBookings), icon: '🪑' },
              { label: 'Event Queries', value: String(s.eventQueries), icon: '🎪' },
              { label: 'Menu Items', value: '94', icon: '📋' },
              { label: 'Cafe Status', value: 'Open', icon: '🟢' },
            ].map((stat) => (
              <div key={stat.label} className="flex items-center justify-between rounded-xl border border-luxury-gray-light bg-luxury-dark/20 px-3 py-2">
                <div className="flex items-center gap-2">
                  <span>{stat.icon}</span>
                  <span className="text-xs text-luxury-light/60">{stat.label}</span>
                </div>
                <span className="text-sm font-semibold text-luxury-gold">{stat.value}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent Orders */}
      <Card className="border border-luxury-gray-light bg-luxury-gray/40 p-4">
        <div className="mb-3 text-sm font-semibold">Recent Orders — Live</div>
        {s.recentOrders.length === 0 ? (
          <div className="py-8 text-center text-sm text-luxury-light/40">No orders today yet</div>
        ) : (
          <div className="space-y-2">
            {s.recentOrders.map((o) => (
              <div key={o.id} className="flex items-center justify-between rounded-xl border border-luxury-gray-light bg-luxury-dark/20 px-3 py-3 transition-colors hover:border-luxury-gold">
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

  function renderTab() {
    switch (activeTab) {
      case 'dashboard': return <DashboardTab />;
      case 'bookings': return <PlaceholderTab title="Table Bookings" back={() => setActiveTab('dashboard')} />;
      case 'events': return <PlaceholderTab title="Event Queries" back={() => setActiveTab('dashboard')} />;
      case 'analytics': return <PlaceholderTab title="Analytics" back={() => setActiveTab('dashboard')} />;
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
      case 'settings': return (
        <div>
          <div className="mb-6 flex items-center gap-3">
            <Button variant="outline" onClick={() => setActiveTab('dashboard')} className="min-h-touch border-luxury-gray-light bg-luxury-dark/30 hover:border-luxury-gold">
              <ArrowLeft className="mr-2 h-4 w-4" /> Back
            </Button>
            <h1 className="text-2xl font-semibold">Settings</h1>
          </div>
          <Link href="/admin/settings">
            <Button className="min-h-touch bg-luxury-gold text-black hover:bg-luxury-gold-light">
              Open Settings →
            </Button>
          </Link>
        </div>
      );
      case 'print': return <PrintTab back={() => setActiveTab('dashboard')} />;
      default: return <DashboardTab />;
    }
  }

  return (
    <div className="min-h-screen bg-luxury-dark text-luxury-light">
      <div className="pt-4">
        <AdminNavbar activeTab={activeTab} setActiveTab={setActiveTab} />
      </div>
      <div className="mx-auto max-w-7xl px-4 py-6">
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
