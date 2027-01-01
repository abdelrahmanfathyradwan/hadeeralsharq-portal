# Ardon Office — Client Growth & SEO Portal

A plain-language client portal for **أرضون للاستشارات الهندسية والمقاولات العامة** (Ardon Office, Jeddah — [ardonoffice.com](https://www.ardonoffice.com)). It replaces PDF reports and raw Google dashboards with one bilingual (AR/EN, RTL/LTR) dashboard covering Google Search Console, Google Analytics 4, leads, published content, monthly reports and — on the Pro plan — AI visibility, quick-win keywords, social copy and project requests.

Built with Next.js 16 (App Router, TypeScript), Tailwind CSS v4, Recharts, `lucide-react`, Supabase (Postgres + Auth + Storage with RLS), and the Google Search Console / GA4 Data APIs. A built-in demo mode makes the whole portal runnable without any external account.

---

## 1. Run locally in Demo Mode

```bash
pnpm install
pnpm dev
```

Without Supabase env vars the portal **automatically switches to demo mode** (or force it with `NEXT_PUBLIC_DEMO_MODE=true`). Open http://localhost:3000 and use the quick-login card on `/login`:

- **دخول كعميل** — client view as *أستاذ سهيل* (Basic or Pro preview)
- **دخول كمسؤول** — admin console access (*أحمد الغامدي*)

Demo data lives in `lib/demo-data.ts` (180 days of metrics, 12 articles, 3 monthly reports, 6 AI checks, quick wins, social posts, requests). Admin edits are kept in memory for the lifetime of the dev server.

## 2. Environment variables

Copy `.env.example` to `.env.local` and fill in what you need:

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | real mode | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | real mode | Publishable (`sb_publishable_...`) or anon key (RLS-protected reads and auth) |
| `SUPABASE_SERVICE_ROLE_KEY` | real mode | Server-only secret key (`sb_secret_...` or `service_role`) for admin actions and sync |
| `NEXT_PUBLIC_DEMO_MODE` | no | `true` forces the built-in demo dataset |
| `NEXT_PUBLIC_DEMO_LOGIN` | no | Shows the one-click demo login card on `/login` (`false` hides it everywhere) |
| `DEMO_CLIENT_EMAIL` / `DEMO_CLIENT_PASSWORD` | no | Seeded client account used by the quick-login button |
| `DEMO_ADMIN_EMAIL` / `DEMO_ADMIN_PASSWORD` | no | Seeded admin account used by the quick-login button |
| `DEMO_SESSION_SECRET` | demo mode | HMAC secret for the signed demo-session cookie |
| `GOOGLE_CLIENT_ID` | sync | Google Cloud OAuth 2.0 Client ID |
| `GOOGLE_CLIENT_SECRET` | sync | Google Cloud OAuth 2.0 Client Secret |
| `GOOGLE_REFRESH_TOKEN` | sync | Long-lived OAuth 2.0 Refresh Token (with `webmasters.readonly` + `analytics.readonly`) |
| `GSC_SITE_URL` | sync | e.g. `sc-domain:ardonoffice.com` or `https://www.ardonoffice.com/` |
| `GA4_PROPERTY_ID` | sync | GA4 property ID (digits only) |
| `CRON_SECRET` | cron | Bearer secret checked by `/api/cron/sync-metrics` |

## 3. Supabase setup

1. Create a Supabase project and run **`supabase/schema.sql`** in the SQL editor. It creates `profiles`, `workspaces`, `daily_metrics`, `top_pages`, `articles`, `monthly_reports`, `geo_checks`, `quick_wins`, `social_posts`, `client_requests`, `sync_logs`, the helper functions (`is_workspace_member`, `is_admin`), RLS policies, the new-user → profile trigger and the private `request-uploads` storage bucket.
2. Run **`supabase/seed.sql`** to load the Ardon demo dataset (dates are relative to the day you run it, so dashboards always show recent data).
3. Create users in **Authentication → Users** (email + password, auto-confirm). The trigger adds a `profiles` row with `role = 'client'`; add `full_name` and promote admins:
   ```sql
   update public.profiles set full_name = 'أستاذ سهيل' where id = (select id from auth.users where email = 'client@example.com');
   update public.profiles set role = 'admin', full_name = 'أحمد الغامدي' where id = (select id from auth.users where email = 'admin@example.com');
   ```
4. For the quick-login card in real mode, create the two demo accounts (`demo.client@…`, `demo.admin@…`) as above and promote the admin one.

**Access model (RLS):** any signed-in team member (`profiles` row) reads workspace data; only `role = 'admin'` writes content, plans and sync logs. Clients can insert `client_requests` (always `status = 'new'`, `created_by = auth.uid()`) and read the shared request list; members may only flip `social_posts.is_published`. Admins cannot be self-promoted: `profiles` has no member-level INSERT/UPDATE policy.

## 4. Google APIs (Search Console + Analytics 4 via OAuth 2.0)

1. In Google Cloud create a project and enable **Google Search Console API** and **Google Analytics Data API**.
2. Configure the **OAuth consent screen** (set publishing status to **Production** so refresh tokens do not expire after 7 days, or add the Google account as a test user while testing) and create a **Web application** OAuth 2.0 Client ID (with `https://developers.google.com/oauthplayground` as an authorized redirect URI if using OAuth Playground).
3. Authorize with the Google account that already has read/owner access to **Search Console** and **GA4** using scopes:
   - `https://www.googleapis.com/auth/webmasters.readonly`
   - `https://www.googleapis.com/auth/analytics.readonly`
4. Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN`, `GSC_SITE_URL`, and `GA4_PROPERTY_ID`.

The modules live in `lib/google/` (`auth.ts`, `gsc.ts`, `ga4.ts`) and `lib/sync-metrics.ts`. A sync pulls 180 days of daily metrics, top pages, GA4 conversion events (`click_whatsapp`, `click_phone`, `cta_start_project`, `click_service_card`, `generate_lead`) and quick-win queries (positions 10.5–20.5) and upserts them into Supabase. If Google credentials are missing the run is logged as `skipped` instead of failing.

- **Cron (daily 03:00):** `vercel.json` calls `GET /api/cron/sync-metrics` with `Authorization: Bearer $CRON_SECRET`.
- **Manual sync:** Admin console → *Google sync* → **Sync Google data now** (`POST /api/sync-metrics`, admin session required).

## 5. Deploy to Vercel

1. Import the repository into Vercel and add the environment variables above (Production + Preview).
2. Deploy — `vercel.json` registers the daily cron automatically.
3. Set `NEXT_PUBLIC_DEMO_LOGIN=true` only for demo environments; leave it unset/false for the real client portal.

## 6. Routes & features

| Route | Plan | What it shows |
| --- | --- | --- |
| `/login` | public | Split-screen sign-in, AR/EN switch, quick demo access + plan preview |
| `/` | Basic | 4 KPI cards (impressions, clicks + CTR/position, visitors, leads) with plain-language hints, leads breakdown, 30/90-day performance chart, top 5 pages, site health & indexing |
| `/content` | Basic | Quarterly content quota (18 Basic / 30 Pro), published articles, monthly reports archive, printable PDF report view (`/report/[id]`) |
| `/ai-radar` | Pro | AI citation rate, per-platform breakdown (ChatGPT, Gemini, Perplexity, Google AI Overviews), tracked prompts |
| `/seo-growth` | Pro | Quick wins (positions 11–20) with action status, promoted keyword callout, Google Business Profile snapshot, local competitor benchmark |
| `/social-hub` | Pro | Ready-to-copy social & Google Maps posts, one-click copy, published toggle |
| `/requests` | Pro | Project/edit request form (type, category, scope, notes, up to 4 images in Supabase Storage) and status tracker |
| `/admin` | admin | Plan switch, site-health editor, Google sync + logs, CRUD for articles, reports, AI checks, quick wins, social posts and request statuses |

Other endpoints: `GET|POST /api/cron/sync-metrics` (cron secret), `POST /api/sync-metrics` (admin), `GET /auth/callback` (Supabase code exchange).

## 7. Project map

```
app/(portal)/         authenticated portal pages (layout renders the sidebar shell)
app/login/            sign-in + quick demo access
app/report/[id]/      print-styled monthly report (window.print → Save as PDF)
app/api/              sync endpoints
components/portal/    shell, KPI cards, charts, Pro lock, request form, social cards
components/admin/     admin forms (client) and panels (server)
lib/actions/          server actions (auth, portal, requests, admin) — all authorize server-side
lib/repo.ts           data access (Supabase or demo store)
lib/demo-data.ts      built-in Ardon demo dataset
lib/google/           Search Console + GA4 clients
lib/sync-metrics.ts   shared sync pipeline
supabase/             schema.sql + seed.sql
```

## Scripts

```bash
pnpm dev      # start the dev server
pnpm build    # production build
pnpm start    # serve the production build
```
