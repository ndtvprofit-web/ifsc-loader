import { fetchBranches } from '@/lib/api/ifsc';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const bankSlug = req.nextUrl.searchParams.get('bank_slug');
  const stateSlug = req.nextUrl.searchParams.get('state_slug');
  const districtSlug = req.nextUrl.searchParams.get('district_slug');
  
  if (!bankSlug || !stateSlug || !districtSlug) {
    return NextResponse.json({ error: 'bank_slug, state_slug, and district_slug required' }, { status: 400 });
  }

  try {
    const data = await fetchBranches(bankSlug, stateSlug, districtSlug);
    return new NextResponse(JSON.stringify(data), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch branches' }, { status: 500 });
  }
}
