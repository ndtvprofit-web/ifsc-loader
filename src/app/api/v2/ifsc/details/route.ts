import { fetchIFSCDetails } from '@/lib/api/ifsc';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const ifscCode = req.nextUrl.searchParams.get('ifsc_code');
  
  if (!ifscCode) {
    return NextResponse.json({ error: 'ifsc_code required' }, { status: 400 });
  }

  try {
    const data = await fetchIFSCDetails(ifscCode);
    return new NextResponse(JSON.stringify(data), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch IFSC details' }, { status: 500 });
  }
}
