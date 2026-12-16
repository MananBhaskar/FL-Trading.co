import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getBackendBaseUrl } from '@/lib/backendUrl';

const REMOTE_API_BASE = getBackendBaseUrl();

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    if (REMOTE_API_BASE) {
      try {
        const upstream = await fetch(`${REMOTE_API_BASE}/api/products/${encodeURIComponent(id)}`, {
          cache: 'no-store',
        });
        if (upstream.ok) {
          const data = await upstream.json();
          return NextResponse.json(data, { headers: { 'Cache-Control': 'no-store' } });
        }
      } catch {
        // Fallback cleanly to local store when remote backend is unreachable
      }
    }

    const product = db.getProductById(id);
    if (!product) {
      return NextResponse.json(
        { success: false, error: `Product with ID '${id}' not found.` },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: product,
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to retrieve product details' },
      { status: 500 }
    );
  }
}
