import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const order = db.getOrderById(id);

    if (!order) {
      return NextResponse.json(
        { success: false, error: `Order #${id} not found.` },
        { status: 404 }
      );
    }

    if (!order.items || order.items.length === 0) {
      return NextResponse.json(
        { success: false, error: `No items available to reorder from order #${id}.` },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Items from Order #${order.orderId} prepared for reorder.`,
      items: order.items,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to reorder items' },
      { status: 500 }
    );
  }
}
