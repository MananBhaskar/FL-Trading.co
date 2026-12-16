import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category') || undefined;
    const search = searchParams.get('search') || undefined;
    const inStockOnly = searchParams.get('inStockOnly') === 'true';

    const allProducts = db.getProducts();
    const filteredProducts = db.getProducts({ category, search, inStockOnly });

    const categoriesSet = new Set<string>();
    categoriesSet.add('ALL');
    allProducts.forEach((p) => {
      if (p.category) categoriesSet.add(p.category);
    });

    const starterKit = allProducts.find((p) => p.isStarterKit) || allProducts[0];
    const repurchasePack = allProducts.find((p) => p.id === 'skyfee-single-pack') || allProducts[1];

    return NextResponse.json({
      success: true,
      data: {
        products: filteredProducts,
        total: filteredProducts.length,
        categories: Array.from(categoriesSet),
        starterKit,
        repurchasePack,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to load member products' },
      { status: 500 }
    );
  }
}
