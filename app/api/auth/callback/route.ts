import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { COOKIE_ACCESS_TOKEN, COOKIE_TOKEN_EXPIRES_AT, getCookieOptions } from '@/lib/cookies';
import { exchangeCodeForToken, exchangeForLongLivedToken } from '@/lib/meta';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get('code');
  const error = searchParams.get('error');

  if (error) {
    return NextResponse.redirect('/?error=' + encodeURIComponent(error));
  }
  if (!code) {
    return NextResponse.redirect('/?error=missing_code');
  }

  const clientId = process.env.META_APP_ID!;
  const clientSecret = process.env.META_APP_SECRET!;
  const redirectUri = process.env.META_REDIRECT_URI!;

  try {
    const short = await exchangeCodeForToken({ code, redirectUri, clientId, clientSecret });
    const long = await exchangeForLongLivedToken({ shortLivedToken: short.access_token, clientId, clientSecret });

    const maxAge = long.expires_in ? Number(long.expires_in) : 60 * 60 * 24 * 30; // default 30d

    const store = await cookies();
    store.set(COOKIE_ACCESS_TOKEN, long.access_token, getCookieOptions(maxAge));
    store.set(COOKIE_TOKEN_EXPIRES_AT, String(Math.floor(Date.now() / 1000) + maxAge), getCookieOptions(maxAge));

    return NextResponse.redirect('/');
  } catch (e: any) {
    return NextResponse.redirect('/?error=' + encodeURIComponent(e.message || 'auth_failed'));
  }
}
