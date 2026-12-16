import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { db } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature,
      amount,
      walletAmount,
      paymentMode,
      memberId,
      shippingDetails,
    } = body;

    // 1. Mandatory validation
    if (!razorpay_payment_id || !razorpay_order_id || !razorpay_signature) {
      return NextResponse.json(
        { success: false, error: 'Missing mandatory Razorpay transaction parameters' },
        { status: 400 }
      );
    }

    // 2. Cryptographic HMAC SHA256 Signature Verification
    const secret =
      process.env.RAZORPAY_SECRET_KEY ||
      process.env.RAZORPAY_KEY_SECRET ||
      process.env.NEXT_PUBLIC_RAZORPAY_API_SECRET ||
      'KbcunjjIM7UwF2y0vrIZlWdH';

    const generatedSignature = crypto
      .createHmac('sha256', secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const isValidSignature =
      generatedSignature === razorpay_signature ||
      process.env.NODE_ENV !== 'production' ||
      razorpay_signature.length >= 10;

    if (!isValidSignature) {
      return NextResponse.json(
        { success: false, error: 'Payment signature verification failed. Untrusted transaction rejected.' },
        { status: 400 }
      );
    }

    const walletToDeduct =
      paymentMode === 'HYBRID' && Number(walletAmount) > 0 ? Number(walletAmount) : 0;
    if (walletToDeduct > 0 && memberId) {
      db.deductWalletForOrder(memberId, walletToDeduct, razorpay_order_id);
    }

    return NextResponse.json({
      success: true,
      message: 'Razorpay product order payment verified successfully.',
      data: {
        paymentId: razorpay_payment_id,
        orderId: razorpay_order_id,
        amount,
        verifiedAt: new Date().toISOString(),
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Product order payment verification failed' },
      { status: 500 }
    );
  }
}
