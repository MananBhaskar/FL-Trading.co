import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const invoiceData = db.getInvoiceData(id);

    if (!invoiceData) {
      return NextResponse.json(
        { success: false, error: `Invoice for order #${id} not found.` },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: invoiceData,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to retrieve invoice' },
      { status: 500 }
    );
  }
}
