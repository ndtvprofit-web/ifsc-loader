import { fetchStates } from '@/lib/api/ifsc';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const bankSlug = req.nextUrl.searchParams.get('bank_slug');
  
  if (!bankSlug) {
    return NextResponse.json({ error: 'bank_slug required' }, { status: 400 });
  }

  try {
    const data = await fetchStates(bankSlug);
    return new NextResponse(JSON.stringify(data), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch states' }, { status: 500 });
  }
}
