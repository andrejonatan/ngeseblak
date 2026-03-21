import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';

export async function GET() {
  try {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('order_number, status, pricing, items, created_at, updated_at')
      .gte('created_at', todayStart.toISOString())
      .in('status', ['pending', 'confirmed', 'preparing', 'ready'])
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) throw error;

    const orders = (data || []).map((o: any) => ({
      orderNumber: o.order_number,
      status: o.status,
      totalInr: o.pricing?.total || 0,
      items: (o.items || []).length,
      updatedAt: o.updated_at,
    }));

    return NextResponse.json({ orders, polledAt: new Date().toISOString() });
  } catch {
    return NextResponse.json({ orders: [], polledAt: new Date().toISOString() });
  }
}
