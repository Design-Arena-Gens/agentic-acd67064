import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { COOKIE_ACCESS_TOKEN } from '@/lib/cookies';
import { apiGet, apiPost } from '@/lib/meta';

export async function POST(req: Request) {
  const { pageId, message, link, imageUrl, scheduledUnix } = await req.json();
  if (!pageId) return NextResponse.json({ error: 'Missing pageId' }, { status: 400 });

  const store = await cookies();
  const userToken = store.get(COOKIE_ACCESS_TOKEN)?.value;
  if (!userToken) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  try {
    // Get page access token ad-hoc
    const pageInfo = await apiGet<{ access_token: string }>(`${pageId}`, userToken, { fields: 'access_token' });
    const pageToken = pageInfo.access_token;

    // Choose endpoint
    const isPhoto = Boolean(imageUrl);
    const isScheduled = typeof scheduledUnix === 'number' && scheduledUnix > Math.floor(Date.now() / 1000) + 60;

    if (isPhoto) {
      // Photos endpoint (supports scheduling)
      const payload: Record<string, any> = {
        url: imageUrl,
        caption: message || undefined
      };
      if (isScheduled) {
        payload.published = false;
        payload.scheduled_publish_time = scheduledUnix;
      }
      const res = await apiPost<{ id: string }>(`${pageId}/photos`, pageToken, payload);
      return NextResponse.json({ id: res.id, type: 'photo', scheduled: Boolean(isScheduled) });
    }

    // Feed endpoint (status/link post; supports scheduling)
    const payload: Record<string, any> = {
      message: message || undefined,
      link: link || undefined
    };
    if (isScheduled) {
      payload.published = false;
      payload.scheduled_publish_time = scheduledUnix;
    }
    const res = await apiPost<{ id: string }>(`${pageId}/feed`, pageToken, payload);
    return NextResponse.json({ id: res.id, type: 'feed', scheduled: Boolean(isScheduled) });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'failed' }, { status: 500 });
  }
}
