import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { COOKIE_ACCESS_TOKEN } from '@/lib/cookies';
import { apiGet } from '@/lib/meta';

export const dynamic = 'force-dynamic';

export async function GET() {
  const store = await cookies();
  const token = store.get(COOKIE_ACCESS_TOKEN)?.value;
  if (!token) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  try {
    const data = await apiGet<{ data: any[] }>('me/accounts', token, {
      fields: 'name,id,instagram_business_account{id,username}'
    });
    const pages = (data.data || []).map((p) => ({
      id: p.id,
      name: p.name,
      instagram_business_account: p.instagram_business_account || null
    }));
    return NextResponse.json({ pages });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'failed' }, { status: 500 });
  }
}
