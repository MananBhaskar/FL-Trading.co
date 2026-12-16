import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: Request) {
  try {
    // Verify internal scheduler secret header if in production
    const authHeader = request.headers.get('x-cron-secret');
    if (process.env.CRON_SECRET && authHeader !== process.env.CRON_SECRET) {
      return NextResponse.json({ success: false, error: 'Unauthorized cron worker' }, { status: 401 });
    }

    // Execute weekly Sunday calculations strictly in Indian Standard Time (Asia/Kolkata, UTC+05:30)
    const result = db.executeSundayClosing();

    return NextResponse.json({
      success: true,
      message: 'Weekly calculations executed successfully in Indian Standard Time (Asia/Kolkata)',
      data: result,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Sunday closing execution failed' },
      { status: 500 }
    );
  }
}
