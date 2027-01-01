-- Ardon Office · Client Growth & SEO Portal — database schema
-- Single-workspace model: one row in `workspaces` (Ardon Office, ardonoffice.com).
-- Every signed-in team member (a row in `profiles`) can read workspace data;
-- only `profiles.role = 'admin'` can change it. Clients can submit `client_requests`.
--
-- Run this file once in a fresh Supabase project (SQL editor or `supabase db push`),
-- then run `seed.sql` to load the demo dataset.

-- ------------------------------------------------------------------ tables
create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  domain text not null,
  plan text not null default 'basic' check (plan in ('basic', 'pro')),
  indexed_pages integer not null default 0,
  total_pages integer not null default 0,
  pagespeed_ar integer not null default 0,
  pagespeed_en integer not null default 0,
  gbp_rating numeric(2, 1) not null default 0,
  gbp_reviews integer not null default 0,
  gbp_monthly_updates integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'client' check (role in ('admin', 'client')),
  full_name text,
  created_at timestamptz not null default now()
);

create table if not exists public.daily_metrics (
  date date primary key,
  impressions integer not null default 0,
  clicks integer not null default 0,
  ctr numeric(6, 4) not null default 0,
  avg_position numeric(6, 2) not null default 0,
  users integer not null default 0,
  sessions integer not null default 0,
  click_whatsapp integer not null default 0,
  click_phone integer not null default 0,
  cta_start_project integer not null default 0,
  click_service_card integer not null default 0,
  generate_lead integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.top_pages (
  id uuid primary key default gen_random_uuid(),
  url text not null unique,
  title_ar text not null,
  title_en text not null,
  sessions integer not null default 0,
  clicks integer not null default 0,
  leads integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  title_ar text not null,
  title_en text not null,
  url text not null,
  keyword text not null,
  lang text not null default 'ar' check (lang in ('ar', 'en')),
  type text not null default 'aeo_geo' check (type in ('aeo_geo', 'guide')),
  status text not null default 'published' check (status in ('published', 'draft')),
  published_at date,
  created_at timestamptz not null default now()
);

create table if not exists public.monthly_reports (
  id uuid primary key default gen_random_uuid(),
  month_label text not null,
  month_label_en text not null,
  summary_ar text not null,
  summary_en text not null,
  highlights_json jsonb not null default '[]'::jsonb,
  metrics_snapshot_json jsonb not null default '{}'::jsonb,
  next_steps_ar text not null,
  next_steps_en text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.geo_checks (
  id uuid primary key default gen_random_uuid(),
  prompt text not null,
  prompt_en text,
  platform text not null check (platform in ('chatgpt', 'gemini', 'perplexity', 'ai_overview')),
  cited boolean not null default false,
  excerpt text not null,
  excerpt_en text,
  checked_at timestamptz not null default now()
);

create table if not exists public.quick_wins (
  id uuid primary key default gen_random_uuid(),
  keyword text not null,
  target_url text not null,
  position numeric(5, 2) not null,
  impressions integer not null default 0,
  status text not null default 'in_progress' check (status in ('in_progress', 'optimized', 'page_one')),
  updated_at timestamptz not null default now()
);

create table if not exists public.social_posts (
  id uuid primary key default gen_random_uuid(),
  platform text not null check (platform in ('instagram', 'tiktok', 'google_maps', 'linkedin', 'x')),
  copy_text text not null,
  copy_text_en text,
  article_url text not null,
  article_title text,
  is_published boolean not null default false,
  month_label text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.client_requests (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  request_type text not null check (request_type in ('new_project', 'update_info', 'note')),
  category text check (category in ('villas', 'commercial', 'industrial', 'interior')),
  scope text check (scope in ('design', 'design_supervision', 'design_build')),
  notes text,
  image_urls jsonb not null default '[]'::jsonb,
  status text not null default 'new' check (status in ('new', 'in_progress', 'published')),
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);

create table if not exists public.sync_logs (
  id uuid primary key default gen_random_uuid(),
  status text not null check (status in ('success', 'skipped', 'error')),
  message text not null,
  synced_at timestamptz not null default now()
);

-- ------------------------------------------------------------------ helpers
create or replace function public.is_workspace_member()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.profiles where id = auth.uid());
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

revoke all on function public.is_workspace_member() from public;
revoke all on function public.is_admin() from public;
grant execute on function public.is_workspace_member() to authenticated;
grant execute on function public.is_admin() to authenticated;

-- ------------------------------------------------------------------ grants
grant select on table
  public.workspaces, public.profiles, public.daily_metrics, public.top_pages,
  public.articles, public.monthly_reports, public.geo_checks, public.quick_wins,
  public.social_posts, public.client_requests, public.sync_logs
  to authenticated;

grant insert, update, delete on table
  public.workspaces, public.articles, public.monthly_reports, public.geo_checks,
  public.quick_wins, public.social_posts, public.client_requests, public.sync_logs,
  public.daily_metrics, public.top_pages
  to authenticated;

grant update on table public.profiles to authenticated;

-- Workspace members (not only admins) may flip the published flag on social posts,
-- so the client's marketing team can tick off what they posted. Column-level grant.
revoke update on table public.social_posts from authenticated;
grant update (is_published) on table public.social_posts to authenticated;

grant all on table
  public.workspaces, public.profiles, public.daily_metrics, public.top_pages,
  public.articles, public.monthly_reports, public.geo_checks, public.quick_wins,
  public.social_posts, public.client_requests, public.sync_logs
  to service_role;

-- ------------------------------------------------------------------ row level security
alter table public.workspaces enable row level security;
alter table public.profiles enable row level security;
alter table public.daily_metrics enable row level security;
alter table public.top_pages enable row level security;
alter table public.articles enable row level security;
alter table public.monthly_reports enable row level security;
alter table public.geo_checks enable row level security;
alter table public.quick_wins enable row level security;
alter table public.social_posts enable row level security;
alter table public.client_requests enable row level security;
alter table public.sync_logs enable row level security;

-- workspaces: members read, admins update (plan + site health)
drop policy if exists "workspaces_select_members" on public.workspaces;
create policy "workspaces_select_members" on public.workspaces
  for select to authenticated using (public.is_workspace_member());
drop policy if exists "workspaces_update_admins" on public.workspaces;
create policy "workspaces_update_admins" on public.workspaces
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- profiles: members read their own row, admins read and manage all rows.
-- New rows are created only by the signup trigger (security definer), so a
-- member can never promote themselves.
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());
drop policy if exists "profiles_update_admins" on public.profiles;
create policy "profiles_update_admins" on public.profiles
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- workspace content: every member reads, only admins write
drop policy if exists "daily_metrics_select_members" on public.daily_metrics;
create policy "daily_metrics_select_members" on public.daily_metrics
  for select to authenticated using (public.is_workspace_member());
drop policy if exists "daily_metrics_admin_write" on public.daily_metrics;
create policy "daily_metrics_admin_write" on public.daily_metrics
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "top_pages_select_members" on public.top_pages;
create policy "top_pages_select_members" on public.top_pages
  for select to authenticated using (public.is_workspace_member());
drop policy if exists "top_pages_admin_write" on public.top_pages;
create policy "top_pages_admin_write" on public.top_pages
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "articles_select_members" on public.articles;
create policy "articles_select_members" on public.articles
  for select to authenticated using (public.is_workspace_member());
drop policy if exists "articles_admin_write" on public.articles;
create policy "articles_admin_write" on public.articles
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "monthly_reports_select_members" on public.monthly_reports;
create policy "monthly_reports_select_members" on public.monthly_reports
  for select to authenticated using (public.is_workspace_member());
drop policy if exists "monthly_reports_admin_write" on public.monthly_reports;
create policy "monthly_reports_admin_write" on public.monthly_reports
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "geo_checks_select_members" on public.geo_checks;
create policy "geo_checks_select_members" on public.geo_checks
  for select to authenticated using (public.is_workspace_member());
drop policy if exists "geo_checks_admin_write" on public.geo_checks;
create policy "geo_checks_admin_write" on public.geo_checks
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "quick_wins_select_members" on public.quick_wins;
create policy "quick_wins_select_members" on public.quick_wins
  for select to authenticated using (public.is_workspace_member());
drop policy if exists "quick_wins_admin_write" on public.quick_wins;
create policy "quick_wins_admin_write" on public.quick_wins
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "social_posts_select_members" on public.social_posts;
create policy "social_posts_select_members" on public.social_posts
  for select to authenticated using (public.is_workspace_member());
drop policy if exists "social_posts_admin_write" on public.social_posts;
create policy "social_posts_admin_write" on public.social_posts
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "social_posts_toggle_published_members" on public.social_posts;
create policy "social_posts_toggle_published_members" on public.social_posts
  for update to authenticated
  using (public.is_workspace_member()) with check (public.is_workspace_member());

drop policy if exists "sync_logs_select_members" on public.sync_logs;
create policy "sync_logs_select_members" on public.sync_logs
  for select to authenticated using (public.is_workspace_member());
drop policy if exists "sync_logs_admin_write" on public.sync_logs;
create policy "sync_logs_admin_write" on public.sync_logs
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- client_requests: members read the shared request list and submit new requests
-- (always as `new`, stamped with their own uid); admins move status and delete.
drop policy if exists "client_requests_select_members" on public.client_requests;
create policy "client_requests_select_members" on public.client_requests
  for select to authenticated using (public.is_workspace_member());
drop policy if exists "client_requests_insert_members" on public.client_requests;
create policy "client_requests_insert_members" on public.client_requests
  for insert to authenticated
  with check (public.is_workspace_member() and created_by = auth.uid() and status = 'new');
drop policy if exists "client_requests_admin_update" on public.client_requests;
create policy "client_requests_admin_update" on public.client_requests
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "client_requests_admin_delete" on public.client_requests;
create policy "client_requests_admin_delete" on public.client_requests
  for delete to authenticated using (public.is_admin());

-- ------------------------------------------------------------------ profile trigger
create or replace function public.ardon_handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, role, full_name)
  values (
    new.id,
    'client',
    coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), new.email)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function public.ardon_handle_new_user() from public;

drop trigger if exists ardon_on_auth_user_created on auth.users;
create trigger ardon_on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.ardon_handle_new_user();

-- ------------------------------------------------------------------ storage (request uploads)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'request-uploads',
  'request-uploads',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do nothing;

drop policy if exists "ardon_request_uploads_insert" on storage.objects;
create policy "ardon_request_uploads_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'request-uploads' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "ardon_request_uploads_select" on storage.objects;
create policy "ardon_request_uploads_select" on storage.objects
  for select to authenticated
  using (bucket_id = 'request-uploads');

-- ------------------------------------------------------------------ mini CRM (leads)
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  client_name text not null,
  phone text not null,
  service_type text not null,
  source text not null default 'manual' check (source in ('website', 'whatsapp', 'phone', 'manual')),
  status text not null default 'new' check (status in ('new', 'contacted', 'negotiating', 'won', 'archived')),
  notes text,
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);

alter table public.leads enable row level security;

grant select, insert, update, delete on table public.leads to authenticated;
grant all on table public.leads to service_role;

drop policy if exists "leads_member_select" on public.leads;
create policy "leads_member_select" on public.leads
  for select to authenticated using (public.is_workspace_member());

drop policy if exists "leads_member_insert" on public.leads;
create policy "leads_member_insert" on public.leads
  for insert to authenticated with check (public.is_workspace_member());

drop policy if exists "leads_member_update" on public.leads;
create policy "leads_member_update" on public.leads
  for update to authenticated using (public.is_workspace_member()) with check (public.is_workspace_member());

drop policy if exists "leads_admin_delete" on public.leads;
create policy "leads_admin_delete" on public.leads
  for delete to authenticated using (public.is_admin());
