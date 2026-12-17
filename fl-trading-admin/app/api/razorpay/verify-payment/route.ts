import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import Razorpay from 'razorpay';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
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

    // 1. Checkout signature verification
    if (body?.razorpay_order_id && body?.razorpay_payment_id && body?.razorpay_signature) {
      const expected = crypto
        .createHmac('sha256', keySecret)
        .update(`${body.razorpay_order_id}|${body.razorpay_payment_id}`)
        .digest('hex');

      if (expected !== body.razorpay_signature) {
        return NextResponse.json(
          { success: false, paid: false, error: 'Invalid Razorpay payment signature.' },
          { status: 400 }
        );
      }

      return NextResponse.json({
        success: true,
        paid: true,
        paymentId: body.razorpay_payment_id,
        orderId: body.razorpay_order_id
      });
    }

    // 2. Poll QR Code or Order payment status from Razorpay
    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });

    if (body?.qrId) {
      const qr = await razorpay.qrCode.fetch(String(body.qrId));
      const paid = (qr?.payments_amount_received ?? 0) > 0 || qr?.status === 'closed';
      return NextResponse.json({
        success: true,
        paid,
        status: qr?.status || 'active',
        amountReceived: (qr?.payments_amount_received ?? 0) / 100
      });
    }

    if (body?.orderId) {
      const payments = await razorpay.orders.fetchPayments(String(body.orderId));
      const captured = (payments?.items || []).find(
        (p: { status?: string }) => p.status === 'captured' || p.status === 'authorized'
      );
      return NextResponse.json({
        success: true,
        paid: Boolean(captured),
        paymentId: captured?.id || null,
        status: captured?.status || 'created'
      });
    }

    return NextResponse.json(
      { success: false, paid: false, error: 'Missing orderId, qrId, or Razorpay signature fields.' },
      { status: 400 }
    );
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to verify Razorpay payment';
    return NextResponse.json(
      { success: false, paid: false, error: msg },
      { status: 500 }
    );
  }
}
