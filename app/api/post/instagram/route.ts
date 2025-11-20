import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { COOKIE_ACCESS_TOKEN } from '@/lib/cookies';
import { apiGet, apiPost } from '@/lib/meta';

export async function POST(req: Request) {
  const { igUserId, caption, imageUrl } = await req.json();
  if (!igUserId) return NextResponse.json({ error: 'Missing igUserId' }, { status: 400 });
  if (!imageUrl) return NextResponse.json({ error: 'Instagram requires imageUrl' }, { status: 400 });

  const store = await cookies();
  const userToken = store.get(COOKIE_ACCESS_TOKEN)?.value;
  if (!userToken) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  try {
    // We need a page access token linked to this IG user. Find the page via igUserId by expanding business_accounts.
    // Easiest: call /me/accounts to find a page that has this ig account, then fetch its page token.
    const pages = await apiGet<{ data: any[] }>('me/accounts', userToken, {
      fields: 'id,name,instagram_business_account{id}'
    });
    const page = (pages.data || []).find((p) => p.instagram_business_account?.id === igUserId);
    if (!page) return NextResponse.json({ error: 'Linked Facebook Page not found for this IG account' }, { status: 400 });

    const pageInfo = await apiGet<{ access_token: string }>(`${page.id}`, userToken, { fields: 'access_token' });
    const pageToken = pageInfo.access_token;

    // Step 1: Create media container
    const container = await apiPost<{ id: string }>(`${igUserId}/media`, pageToken, {
      image_url: imageUrl,
      caption: caption || undefined
    });

    // Step 2: Publish container immediately
    const publish = await apiPost<{ id: string }>(`${igUserId}/media_publish`, pageToken, {
      creation_id: container.id
    });

    return NextResponse.json({ id: publish.id, creation_id: container.id, scheduled: false });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'failed' }, { status: 500 });
  }
}
