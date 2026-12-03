-- Bayan website database setup.
-- Run this once in Supabase: SQL Editor -> New query -> paste -> Run.

-- ========== Tables ==========
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name_ar text not null,
  name_en text not null,
  sort_order int not null default 0,
  is_published boolean not null default true,
  importance_ar text, importance_en text,
  scope_ar text, scope_en text,
  beneficiaries_ar text, beneficiaries_en text,
  materials_ar text, materials_en text,
  updated_at timestamptz not null default now()
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  category_slug text not null references public.categories(slug) on update cascade on delete restrict,
  title_ar text not null,
  title_en text not null,
  desc_ar text,
  desc_en text,
  sort_order int not null default 0,
  is_published boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin'))
);

create table if not exists public.analytics_events (
  id bigserial primary key,
  event_type text not null check (event_type in ('pageview', 'service_view', 'whatsapp_click')),
  path text,
  service_slug text,
  referrer_host text,
  created_at timestamptz not null default now()
);
create index if not exists analytics_created_idx on public.analytics_events (created_at);

-- ========== Admin check ==========
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role = 'admin'
  );
$$;

-- ========== Row Level Security ==========
alter table public.categories enable row level security;
alter table public.services enable row level security;
alter table public.site_settings enable row level security;
alter table public.user_roles enable row level security;
alter table public.analytics_events enable row level security;

-- Public visitors: read only published content and settings.
drop policy if exists "public read published categories" on public.categories;
create policy "public read published categories" on public.categories
  for select using (is_published = true or public.is_admin());

drop policy if exists "public read published services" on public.services;
create policy "public read published services" on public.services
  for select using (is_published = true or public.is_admin());

drop policy if exists "public read settings" on public.site_settings;
create policy "public read settings" on public.site_settings
  for select using (true);

-- Only the administrator may change content and settings.
drop policy if exists "admin write categories" on public.categories;
create policy "admin write categories" on public.categories
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin write services" on public.services;
create policy "admin write services" on public.services
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin write settings" on public.site_settings;
create policy "admin write settings" on public.site_settings
  for all using (public.is_admin()) with check (public.is_admin());

-- Roles: only the administrator can see them; nobody can change them from the website.
drop policy if exists "admin read roles" on public.user_roles;
create policy "admin read roles" on public.user_roles
  for select using (public.is_admin());

-- Analytics: anyone may record an event (no personal data is stored); only admin reads.
drop policy if exists "anyone insert analytics" on public.analytics_events;
create policy "anyone insert analytics" on public.analytics_events
  for insert with check (true);

drop policy if exists "admin read analytics" on public.analytics_events;
create policy "admin read analytics" on public.analytics_events
  for select using (public.is_admin());

drop policy if exists "admin delete analytics" on public.analytics_events;
create policy "admin delete analytics" on public.analytics_events
  for delete using (public.is_admin());

-- ========== Create the administrator ==========
-- 1) Supabase -> Authentication -> Users -> "Add user" -> "Create new user".
--    Enter the admin email and a strong password, tick "Auto Confirm User".
-- 2) Then run the line below, replacing the email with the same one:
--
-- insert into public.user_roles (user_id, role)
-- select id, 'admin' from auth.users where email = 'ADMIN_EMAIL_HERE'
-- on conflict (user_id) do nothing;
--
-- 3) Recommended: Authentication -> Sign In / Providers -> disable "Allow new users to sign up".
