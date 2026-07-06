import { fetchDistricts } from '@/lib/api/ifsc';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const bankSlug = req.nextUrl.searchParams.get('bank_slug');
  const stateSlug = req.nextUrl.searchParams.get('state_slug');
  
  if (!bankSlug || !stateSlug) {
    return NextResponse.json({ error: 'bank_slug and state_slug required' }, { status: 400 });
  }

  try {
    const data = await fetchDistricts(bankSlug, stateSlug);
    return new NextResponse(JSON.stringify(data), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch districts' }, { status: 500 });
  }
}
