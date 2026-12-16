import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.name || typeof body.name !== 'string' || body.name.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Product name is required.' },
        { status: 400 }
      );
    }

    if (body.price === undefined || isNaN(Number(body.price)) || Number(body.price) < 0) {
      return NextResponse.json(
        { success: false, error: 'A valid non-negative product price is required.' },
        { status: 400 }
      );
    }

    if (body.bv === undefined || isNaN(Number(body.bv)) || Number(body.bv) < 0) {
      return NextResponse.json(
        { success: false, error: 'A valid non-negative BV value is required.' },
        { status: 400 }
      );
    }

    const createdProduct = db.createProduct(body, 'ADMIN');

    return NextResponse.json(
      {
        success: true,
        message: 'Product created successfully.',
        data: createdProduct,
      },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create product.' },
      { status: 500 }
    );
  }
}
