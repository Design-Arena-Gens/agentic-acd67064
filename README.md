# Meta Social Post Automation (Facebook & Instagram)

A Next.js app to authenticate with Meta, list your Facebook Pages and connected Instagram Professional accounts, and publish or schedule posts.

## Quick Start

### 1) Install

```bash
npm install
```

### 2) Configure environment

Copy `.env.example` to `.env.local` and fill values:

- `META_APP_ID`: Your Meta App ID
- `META_APP_SECRET`: Your Meta App Secret
- `META_REDIRECT_URI`: Exact redirect URL configured in your Meta app, e.g. `http://localhost:3000/api/auth/callback` for local, `https://agentic-acd67064.vercel.app/api/auth/callback` for prod

> Ensure the same URL is added in Facebook Login settings under Valid OAuth Redirect URIs.

### 3) Run locally

```bash
npm run dev
# http://localhost:3000
```

### 4) Deploy to Vercel

The project is preconfigured for Vercel. Set the same env vars in the Vercel project settings, with:

- `META_REDIRECT_URI` = `https://agentic-acd67064.vercel.app/api/auth/callback`

Then deploy:

```bash
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-acd67064
```

Once live, open `https://agentic-acd67064.vercel.app`.

## Features

- Meta OAuth (long‑lived user token stored in HTTP‑only cookie)
- List Facebook Pages and connected Instagram Business accounts
- Publish Facebook posts (status/link) and photos
- Schedule Facebook posts/photos via `scheduled_publish_time`
- Publish Instagram image posts via Content Publishing API

## Notes

- Instagram Graph API does not support scheduling; posts are published immediately.
- For Facebook scheduling, Meta requires publish time at least a few minutes in the future.
- Your Meta app must have permissions approved for production: `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `instagram_basic`, `instagram_content_publish`.

## Tech

- Next.js App Router, Route Handlers
- Minimal UI in React + CSS

## Scripts

- `dev` – start dev server
- `build` – build for production
- `start` – run production server
- `deploy` – Vercel deploy (uses `$VERCEL_TOKEN`)
