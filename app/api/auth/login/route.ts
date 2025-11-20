import { NextResponse } from 'next/server';

export async function GET() {
  const appId = process.env.META_APP_ID!;
  const redirectUri = process.env.META_REDIRECT_URI!;
  const scopes = [
    'public_profile',
    'pages_show_list',
    'pages_read_engagement',
    'pages_manage_posts',
    'instagram_basic',
    'instagram_content_publish'
  ];

  const url = new URL('https://www.facebook.com/v21.0/dialog/oauth');
  url.searchParams.set('client_id', appId);
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', scopes.join(','));

  return NextResponse.redirect(url.toString());
}
