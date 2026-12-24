# Stacklivo Social AI Agent

Production-ready social scheduling dashboard for **Stacklivo Solution, Multan, Pakistan** (Founder: Fahad Muneer).

## What it does
- Dark glassmorphism dashboard: Overview/Create (`/`), Content Queue (`/queue`), Facebook Groups Hub (`/groups`), admin Login (`/login`).
- Gemini AI generates 1 main caption, hashtags, and 5 unique Facebook Group captions.
- Schedule or draft posts in MySQL.
- Publish now or by cron to a Facebook Page and Instagram Business account through the official Meta Graph API.
- Groups are manual by design: copy a unique caption, open the group, paste, and post yourself. A 10-groups-per-day safety tracker warns before spam risk.
- Admin password gate protects the UI and APIs. Only the cron endpoint is public, and it requires `CRON_SECRET`.

## Folder structure
```text
app/
  page.js                 Overview + create post
  queue/page.js           Content queue/history
  groups/page.js          Facebook Groups hub
  login/page.js           Admin login
  api/ai/generate/        Gemini captions
  api/posts/              Post CRUD + publish
  api/groups/             Group CRUD + shared tracker
  api/cron/publish/       Scheduled publisher
  api/auth/               Login/logout
components/               Sidebar, PostCard, GroupCard
lib/                      db.js, auth.js, gemini.js, meta.js, publish.js
schema.sql                MySQL tables
middleware.js             Admin gate
```

## Local run
1. Copy `.env.example` to `.env.local` and fill every value.
2. Run `npm install`.
3. Run `npm run dev`.
4. Open `http://localhost:3000` and log in with `ADMIN_PASSWORD`.

The app creates tables automatically from `schema.sql` on first database use. You can also import `schema.sql` manually in Aiven.

## Deployment: GitHub → Aiven → Vercel → cron-job.org

### 1. GitHub
Create a new repository, upload this project (never upload `.env.local`), and push to `main`.

### 2. Aiven MySQL (free tier)
1. Create an Aiven MySQL service.
2. Copy host, port, user, password, and database name.
3. Keep SSL enabled. In Vercel set `MYSQL_SSL=true`.
4. Optional: run `schema.sql` in the Aiven SQL editor. The app also auto-creates tables.

### 3. Gemini
Create a Gemini API key in Google AI Studio and set `GEMINI_API_KEY`. Default model: `gemini-2.5-flash`.

### 4. Meta Facebook Page + Instagram
1. Create a Meta developer app at developers.facebook.com.
2. Connect the Facebook Page and the Instagram Business/Creator account to the same Meta Business portfolio. Instagram must be linked to the Facebook Page.
3. Add the Facebook Login / Graph API permissions needed for Page posting and Instagram publishing, typically `pages_manage_posts`, `pages_read_engagement`, `instagram_basic`, and `instagram_content_publish`.
4. Generate a long-lived Page access token for the Page.
5. Set `META_PAGE_ID`, `META_PAGE_ACCESS_TOKEN`, and `META_IG_USER_ID` in Vercel.
6. Important: Meta may require App Review and business verification before the app can publish for accounts that are not app admins/testers. While the app is in development mode, only people with a role in the app can be used for testing.
7. Instagram publishing requires a public image URL. Text-only Instagram posts are not supported by the Graph API.

### 5. Vercel
1. Import the GitHub repository into Vercel.
2. Add every variable from `.env.example` in Project Settings → Environment Variables.
3. Use a strong `ADMIN_PASSWORD`, a long random `SESSION_SECRET`, and a long random `CRON_SECRET`.
4. Deploy. After changing environment variables, redeploy.

### 6. cron-job.org
Create a free cron job that calls this URL every 5 minutes:

```text
https://YOUR-VERCEL-DOMAIN/api/cron/publish
```

Set request method `GET` and add this header:

```text
Authorization: Bearer YOUR_CRON_SECRET
```

The endpoint publishes up to 5 due scheduled posts per run and records success or the exact Meta error in the queue.

## Safety notes
- Do not share `.env.local`, admin password, Gemini key, Meta token, or cron secret.
- Facebook Groups cannot be safely auto-posted through the official API for normal user groups, so this app intentionally uses copy-and-open manual sharing with unique captions and a daily limit.
- Rotate the Meta token before it expires and update it in Vercel.
