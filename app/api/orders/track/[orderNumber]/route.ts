import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';

export async function GET(
  _req: Request,
  { params }: { params: { orderNumber: string } }
) {
  const orderNumber = params.orderNumber;

  try {
    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('order_number, status, updated_at')
      .eq('order_number', orderNumber)
      .single();

    if (error || !data) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    return NextResponse.json({
      orderNumber: data.order_number,
      status: data.status,
      updatedAt: data.updated_at,
    });
  } catch {
    return NextResponse.json({ error: 'Failed to fetch order' }, { status: 500 });
  }
}
