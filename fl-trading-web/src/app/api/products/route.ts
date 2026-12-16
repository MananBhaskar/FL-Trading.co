import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getBackendBaseUrl } from '@/lib/backendUrl';

const REMOTE_API_BASE = getBackendBaseUrl();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const qs = searchParams.toString();

    if (REMOTE_API_BASE) {
      try {
        const upstream = await fetch(`${REMOTE_API_BASE}/api/products${qs ? `?${qs}` : ''}`, {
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

    const category = searchParams.get('category') || undefined;
    const search = searchParams.get('search') || undefined;
    const inStockOnly = searchParams.get('inStockOnly') === 'true';

    const allProducts = db.getProducts();
    const filteredProducts = db.getProducts({ category, search, inStockOnly });

    const categoriesSet = new Set<string>(['ALL']);
    allProducts.forEach((p) => {
      if (p.category) categoriesSet.add(p.category);
    });

    const starterKit = allProducts.find((p) => p.isStarterKit) || allProducts[0];
    const repurchasePack = allProducts.find((p) => p.id === 'skyfee-single-pack') || allProducts[1];

    return NextResponse.json(
      {
        success: true,
        data: {
          products: filteredProducts,
          total: filteredProducts.length,
          categories: Array.from(categoriesSet),
          starterKit,
          repurchasePack,
        },
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to load public products' },
      { status: 500 }
    );
  }
}
