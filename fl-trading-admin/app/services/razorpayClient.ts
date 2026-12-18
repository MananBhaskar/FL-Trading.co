'use client';

/**
 * Shared Razorpay Checkout helper for Admin Portal payments
 * (offline orders, kit activations, and withdrawal payout settlements).
 */

export interface RazorpayOrderSession {
  orderId: string;
  amount: number;
  keyId: string;
  qrId: string | null;
  qrImageUrl: string | null;
}

export interface LaunchRazorpayPaymentInput {
  amount: number;
  description: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  onSuccess: (verified: { orderId: string; paymentId: string }) => Promise<void> | void;
  onError?: (message: string) => void;
  onDismiss?: () => void;
}

export async function loadRazorpayCheckoutScript(): Promise<void> {
  if (typeof window === 'undefined') return;
  if ((window as unknown as { Razorpay?: unknown }).Razorpay) return;

  await new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Razorpay Checkout script.'));
    document.body.appendChild(script);
  });
}

export async function createRazorpayOrderSession(params: {
  amount: number;
  productName: string;
  customerName?: string;
  customerPhone?: string;
}): Promise<RazorpayOrderSession> {
  const res = await fetch('/api/razorpay/create-order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params)
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success || !json?.data) {
    throw new Error(json?.error || 'Failed to create Razorpay payment order.');
  }
  return {
    orderId: json.data.orderId,
    amount: json.data.amount,
    keyId: json.data.keyId,
    qrId: json.data.qrId || null,
    qrImageUrl: json.data.qrImageUrl || null
  };
}

export async function verifyRazorpaySignature(payload: {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}): Promise<{ paid: boolean; paymentId: string; orderId: string; error?: string }> {
  const res = await fetch('/api/razorpay/verify-payment', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.paid) {
    return {
      paid: false,
      paymentId: payload.razorpay_payment_id,
      orderId: payload.razorpay_order_id,
      error: json?.error || 'Payment verification failed.'
    };
  }
  return {
    paid: true,
    paymentId: payload.razorpay_payment_id,
    orderId: payload.razorpay_order_id
  };
}

export async function launchRazorpayCheckout(input: LaunchRazorpayPaymentInput): Promise<RazorpayOrderSession> {
  const session = await createRazorpayOrderSession({
    amount: input.amount,
    productName: input.description,
    customerName: input.customerName || '',
    customerPhone: input.customerPhone || ''
  });

  await loadRazorpayCheckoutScript();

  const RazorpayCtor = (
    window as unknown as { Razorpay: new (opts: Record<string, unknown>) => { open: () => void } }
  ).Razorpay;

  const rzp = new RazorpayCtor({
    key: session.keyId,
    amount: Math.round(session.amount * 100),
    currency: 'INR',
    name: 'FL Trading.co',
    description: input.description,
    order_id: session.orderId,
    prefill: {
      name: (input.customerName || '').trim(),
      email: (input.customerEmail || '').trim(),
      contact: (input.customerPhone || '').replace(/\D/g, '').slice(-10)
    },
    modal: {
      ondismiss: () => {
        input.onDismiss?.();
      }
    },
    handler: async (response: {
      razorpay_order_id: string;
      razorpay_payment_id: string;
      razorpay_signature: string;
    }) => {
      try {
        const verified = await verifyRazorpaySignature(response);
        if (!verified.paid) {
          input.onError?.(verified.error || 'Payment verification failed.');
          return;
        }
        await input.onSuccess({
          orderId: verified.orderId,
          paymentId: verified.paymentId
        });
      } catch (err: unknown) {
        input.onError?.(err instanceof Error ? err.message : 'Payment processing failed.');
      }
    }
  });

  rzp.open();
  return session;
}
