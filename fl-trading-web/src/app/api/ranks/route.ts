import { NextResponse } from 'next/server';
import { RANKS_DATA } from '@/data/planData';
import { getBackendBaseUrl } from '@/lib/backendUrl';

const REMOTE_API_BASE = getBackendBaseUrl();

export async function GET() {
  try {
    if (REMOTE_API_BASE) {
      try {
        const upstream = await fetch(`${REMOTE_API_BASE}/api/ranks`, {
          cache: 'no-store',
        });
        if (upstream.ok) {
          const data = await upstream.json();
          return NextResponse.json(data, { headers: { 'Cache-Control': 'no-store' } });
        }
      } catch {
        // Fallback cleanly when remote backend is unreachable
      }
    }

    return NextResponse.json(
      {
        success: true,
        data: RANKS_DATA,
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to load ranks catalog' },
      { status: 500 }
    );
  }
}
