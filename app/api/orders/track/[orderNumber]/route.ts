import { NextResponse } from 'next/server';

const statuses = ['Pending', 'Confirmed', 'Preparing', 'Ready', 'Out for Delivery', 'Delivered'] as const;

export async function GET(
  _req: Request,
  { params }: { params: { orderNumber: string } }
) {
  const orderNumber = params.orderNumber;

  // Demo implementation: deterministically map orderNumber to a stage
  // so the UI shows progress without needing DB yet.
  const seed = Array.from(orderNumber).reduce((a, c) => a + c.charCodeAt(0), 0);
  const stage = Math.min(statuses.length - 1, seed % statuses.length);

  return NextResponse.json({
    orderNumber,
    status: statuses[stage],
    updatedAt: new Date().toISOString(),
  });
}

