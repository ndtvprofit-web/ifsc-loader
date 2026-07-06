import { fetchBanks } from '@/lib/api/ifsc';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get('q') || undefined;
    const data = await fetchBanks(q);
    return new NextResponse(JSON.stringify(data), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error: any) {
    console.error("BANKS API ERROR:", error);
    return NextResponse.json({ error: error.message || 'Failed to fetch banks', stack: error.stack }, { status: 500 });
  }
}
