import { NextRequest, NextResponse } from 'next/server';
import Razorpay from 'razorpay';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const rawAmount = Number(body?.amount ?? 0);

    if (!Number.isFinite(rawAmount) || rawAmount <= 0) {
      return NextResponse.json(
        { success: false, error: 'Please enter a valid amount greater than ₹0.' },
        { status: 400 }
      );
    }

    const keyId =
      process.env.RAZORPAY_KEY_ID ||
      process.env.RAZORPAY_KEY ||
      process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
      process.env.NEXT_PUBLIC_RAZORPAY_KEY ||
      '';
    const keySecret =
      process.env.RAZORPAY_KEY_SECRET ||
      process.env.RAZORPAY_SECRET_KEY ||
      process.env.RAZORPAY_API_SECRET ||
      '';

    if (!keyId || !keySecret) {
      return NextResponse.json(
        { success: false, error: 'Razorpay credentials are not configured on the server.' },
        { status: 500 }
      );
    }

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret
    });

    const amountInPaise = Math.round(rawAmount * 100);
    const receipt = `offline_${Date.now()}`;

    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt,
      notes: {
        source: 'admin_offline_order',
        productName: String(body?.productName || 'Offline Order'),
        customerName: String(body?.customerName || ''),
        customerPhone: String(body?.customerPhone || '')
      }
    });

    let qrImageUrl: string | null = null;
    let qrId: string | null = null;

    try {
      const qr = await razorpay.qrCode.create({
        type: 'upi_qr',
        name: 'FL Trading.co Offline Order',
        usage: 'single_use',
        fixed_amount: true,
        payment_amount: amountInPaise,
        description: String(body?.productName || 'Offline Order').slice(0, 250),
        notes: {
          order_id: order.id
        }
      });
      if (qr?.image_url) {
        qrImageUrl = qr.image_url;
        qrId = qr.id;
      }
    } catch {
      // Razorpay QR Codes API may not be enabled in all test accounts;
      // the frontend falls back to generating a dynamic UPI QR for this Razorpay Order ID & amount.
    }

    return NextResponse.json({
      success: true,
      data: {
        orderId: order.id,
        amount: rawAmount,
        amountInPaise,
        currency: order.currency,
        keyId,
        qrId,
        qrImageUrl
      }
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to create Razorpay order';
    return NextResponse.json(
      { success: false, error: msg },
      { status: 500 }
    );
  }
}
