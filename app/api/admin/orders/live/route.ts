import { NextResponse } from 'next/server';

const statuses = ['Pending', 'Confirmed', 'Preparing', 'Ready'] as const;

function makeOrders() {
  const now = Date.now();
  return Array.from({ length: 12 }).map((_, i) => {
    const orderNumber = `BC${new Date().toISOString().slice(2, 10).replaceAll('-', '')}${1000 + i}`;
    const stage = (Math.floor(now / 15000) + i) % statuses.length;
    return {
      orderNumber,
      status: statuses[stage],
      totalInr: 399 + (i % 5) * 150,
      items: 1 + (i % 4),
      updatedAt: new Date(now - i * 60_000).toISOString(),
    };
  });
}

export async function GET() {
  return NextResponse.json({ orders: makeOrders(), polledAt: new Date().toISOString() });
}

