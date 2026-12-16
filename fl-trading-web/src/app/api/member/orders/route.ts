import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization') || '';
    const member = db.verifySession(authHeader);
    const { searchParams } = new URL(request.url);
    const queryMemberId = searchParams.get('memberId');

    const targetMemberId = member ? member.id : queryMemberId;
    if (!targetMemberId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Session required to view orders' },
        { status: 401 }
      );
    }

    const orders = db.getOrders(targetMemberId);

    const completedOrders = orders.filter((o) => o.fulfillmentStatus === 'Delivered').length;
    const pendingOrders = orders.filter((o) => o.fulfillmentStatus !== 'Delivered').length;
    const totalAmountSpent = orders.reduce((sum, o) => sum + o.amount, 0);
    const totalBVGenerated = orders.reduce((sum, o) => sum + o.bv, 0);

    return NextResponse.json({
      success: true,
      data: {
        orders,
        summary: {
          totalOrders: orders.length,
          completedOrders,
          pendingOrders,
          totalAmountSpent,
          totalBVGenerated,
        },
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch member orders' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization') || '';
    const member = db.verifySession(authHeader);
    const body = await request.json();

    const targetMemberId = member ? member.id : body.memberId;
    if (!targetMemberId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Session required to place order' },
        { status: 401 }
      );
    }

    const newOrder = db.createOrder(body, targetMemberId);

    return NextResponse.json(
      {
        success: true,
        message: `Order #${newOrder.orderId} created successfully.`,
        data: newOrder,
      },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create order' },
      { status: 500 }
    );
  }
}
