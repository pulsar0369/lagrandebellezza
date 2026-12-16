-- =============================================================================
-- La Grande Bellezza Hair & Beauty — initial schema
--
-- Principles
--   * Fresha is the single source of truth for appointments. There is NO
--     appointments table and NO customer database here, by design.
--   * Every table has Row Level Security enabled. Public visitors (anon role)
--     can only read published content. Staff (profiles.role owner|editor) manage
--     content. Enquiries are never readable by the public.
--   * Business facts (address, phone, hours, prices…) start EMPTY. They are
--     entered by the owner in /admin/settings — nothing here is invented.
-- =============================================================================

create extension if not exists pgcrypto with schema extensions;

-- -----------------------------------------------------------------------------
-- Enumerated types
-- -----------------------------------------------------------------------------
create type public.staff_role as enum ('owner', 'editor');
create type public.publication_status as enum ('draft', 'published', 'archived');
create type public.enquiry_status as enum ('new', 'in_progress', 'contacted', 'closed');
create type public.enquiry_category as enum ('general', 'colour', 'cut', 'treatment', 'bridal', 'other');
create type public.gallery_kind as enum ('single', 'before_after');
create type public.testimonial_source as enum ('google', 'fresha', 'instagram', 'in_salon', 'other');

-- -----------------------------------------------------------------------------
-- Shared helpers
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- profiles — one row per ADMIN user. Visitors never have accounts.
-- A Supabase Auth user without a profile row has no access at all.
-- -----------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  role public.staff_role not null default 'editor',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- Role helpers. SECURITY DEFINER so policies can consult profiles without
-- recursive RLS evaluation. They only ever answer about auth.uid().
create or replace function public.current_staff_role()
returns public.staff_role
language sql
stable
security definer
set search_path = ''
as $$
  select p.role from public.profiles p
  where p.id = (select auth.uid()) and p.is_active
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.is_active
  )
$$;

create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.is_active and p.role = 'owner'
  )
$$;

-- Never allow the last active owner to be demoted, deactivated or removed.
create or replace function public.protect_last_owner()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  remaining integer;
begin
  if (tg_op = 'DELETE' and old.role = 'owner' and old.is_active)
     or (tg_op = 'UPDATE' and old.role = 'owner' and old.is_active
         and (new.role <> 'owner' or not new.is_active)) then
    select count(*) into remaining from public.profiles
      where role = 'owner' and is_active and id <> old.id;
    if remaining = 0 then
      raise exception 'Cannot remove the last active owner' using errcode = 'P0001';
    end if;
  end if;
  return coalesce(new, old);
end;
$$;

create trigger profiles_protect_last_owner
  before update or delete on public.profiles
  for each row execute function public.protect_last_owner();

-- -----------------------------------------------------------------------------
-- Service catalogue
-- -----------------------------------------------------------------------------
create table public.service_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (char_length(name) between 1 and 120),
  description text,
  image_path text,
  image_alt text,
  display_order integer not null default 0,
  status public.publication_status not null default 'draft',
  seo_title text,
  seo_description text,
  -- Future locales: { "en": { "name": "...", "description": "..." } }
  translations jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index service_categories_public_idx on public.service_categories (status, display_order);
create trigger service_categories_updated_at before update on public.service_categories
  for each row execute function public.set_updated_at();

create table public.services (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.service_categories (id) on delete set null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (char_length(name) between 1 and 120),
  short_description text check (char_length(short_description) <= 300),
  description text,
  image_path text,
  image_alt text,
  -- Optional. Only shown when the owner enters it. Never invented.
  price_from numeric(8, 2) check (price_from is null or price_from >= 0),
  price_note text,
  duration_minutes integer check (duration_minutes is null or duration_minutes between 5 and 600),
  is_featured boolean not null default false,
  status public.publication_status not null default 'draft',
  -- Service-specific official Fresha link; falls back to the global link.
  fresha_url text check (fresha_url is null or fresha_url ~ '^https://'),
  display_order integer not null default 0,
  seo_title text,
  seo_description text,
  translations jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index services_public_idx on public.services (status, display_order);
create index services_category_idx on public.services (category_id);
create index services_featured_idx on public.services (is_featured) where is_featured;
create trigger services_updated_at before update on public.services
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Transformations gallery
-- -----------------------------------------------------------------------------
create table public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  kind public.gallery_kind not null default 'single',
  title text check (char_length(title) <= 160),
  description text,
  category_id uuid references public.service_categories (id) on delete set null,
  service_id uuid references public.services (id) on delete set null,
  image_path text not null,
  image_alt text not null default '',
  image_width integer,
  image_height integer,
  before_image_path text,
  before_image_alt text,
  is_featured boolean not null default false,
  -- GDPR: the owner must confirm the client consented to publication of
  -- identifiable images. Publishing without it is blocked at database level.
  consent_confirmed boolean not null default false,
  status public.publication_status not null default 'draft',
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint gallery_before_after_needs_before
    check (kind = 'single' or before_image_path is not null),
  constraint gallery_publish_requires_consent
    check (status <> 'published' or consent_confirmed)
);
create index gallery_public_idx on public.gallery_items (status, display_order);
create index gallery_category_idx on public.gallery_items (category_id);
create index gallery_service_idx on public.gallery_items (service_id);
create trigger gallery_items_updated_at before update on public.gallery_items
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Team
-- -----------------------------------------------------------------------------
create table public.team_members (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  full_name text not null check (char_length(full_name) between 1 and 120),
  role_title text,
  bio text,
  specialisations text[] not null default '{}',
  portrait_path text,
  portrait_alt text,
  instagram_url text check (instagram_url is null or instagram_url ~ '^https://'),
  display_order integer not null default 0,
  status public.publication_status not null default 'draft',
  translations jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index team_public_idx on public.team_members (status, display_order);
create trigger team_members_updated_at before update on public.team_members
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Testimonials — only genuine, approved reviews.
-- -----------------------------------------------------------------------------
create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  display_name text not null check (char_length(display_name) between 1 and 80),
  body text not null check (char_length(body) between 1 and 1500),
  rating smallint check (rating is null or rating between 1 and 5),
  source public.testimonial_source not null default 'other',
  source_url text check (source_url is null or source_url ~ '^https://'),
  review_date date,
  status public.publication_status not null default 'draft',
  display_order integer not null default 0,
  approved_by uuid references public.profiles (id) on delete set null,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index testimonials_public_idx on public.testimonials (status, display_order);
create trigger testimonials_updated_at before update on public.testimonials
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Enquiries — PRIVATE. No public read, no public direct insert.
-- Inserted only through public.submit_enquiry() from the server.
-- -----------------------------------------------------------------------------
create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone text check (phone is null or char_length(phone) <= 40),
  category public.enquiry_category not null default 'general',
  message text not null check (char_length(message) between 10 and 4000),
  privacy_acknowledged_at timestamptz not null,
  -- Separate, optional, never implied by the privacy acknowledgement.
  marketing_consent boolean not null default false,
  status public.enquiry_status not null default 'new',
  internal_notes text,
  closed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index enquiries_status_idx on public.enquiries (status, created_at desc);
create index enquiries_created_idx on public.enquiries (created_at desc);
create trigger enquiries_updated_at before update on public.enquiries
  for each row execute function public.set_updated_at();

create or replace function public.enquiry_track_closed()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'closed' and (old.status is distinct from 'closed') then
    new.closed_at = now();
  elsif new.status <> 'closed' then
    new.closed_at = null;
  end if;
  return new;
end;
$$;
create trigger enquiries_track_closed before update on public.enquiries
  for each row execute function public.enquiry_track_closed();

-- -----------------------------------------------------------------------------
-- Promotions (optional homepage/announcement content)
-- -----------------------------------------------------------------------------
create table public.promotions (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 160),
  body text,
  cta_label text,
  cta_url text check (cta_url is null or cta_url ~ '^(https://|/)'),
  image_path text,
  image_alt text,
  starts_at timestamptz,
  ends_at timestamptz,
  status public.publication_status not null default 'draft',
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint promotions_valid_window check (ends_at is null or starts_at is null or ends_at > starts_at)
);
create index promotions_public_idx on public.promotions (status, starts_at, ends_at);
create trigger promotions_updated_at before update on public.promotions
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Journal
-- -----------------------------------------------------------------------------
create table public.blog_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  description text,
  display_order integer not null default 0,
  translations jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger blog_categories_updated_at before update on public.blog_categories
  for each row execute function public.set_updated_at();

create table public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  -- i18n: each language version is its own row; versions share translation_group.
  locale text not null default 'it' check (locale ~ '^[a-z]{2}$'),
  translation_group uuid not null default gen_random_uuid(),
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 1 and 200),
  excerpt text check (char_length(excerpt) <= 400),
  -- Plain text with light Markdown (## headings, paragraphs, lists, links).
  -- Rendered by a safe renderer that never injects raw HTML.
  body text not null default '',
  cover_image_path text,
  cover_image_alt text,
  category_id uuid references public.blog_categories (id) on delete set null,
  author_name text,
  author_team_member_id uuid references public.team_members (id) on delete set null,
  status public.publication_status not null default 'draft',
  -- A future date schedules the article: RLS hides it until then.
  published_at timestamptz,
  seo_title text,
  seo_description text,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint blog_posts_locale_slug_unique unique (locale, slug),
  constraint blog_posts_translation_unique unique (translation_group, locale),
  constraint blog_posts_published_has_date check (status <> 'published' or published_at is not null)
);
create index blog_posts_public_idx on public.blog_posts (status, locale, published_at desc);
create index blog_posts_category_idx on public.blog_posts (category_id);
create trigger blog_posts_updated_at before update on public.blog_posts
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Curated Instagram (manual selection; no scraping, no API assumptions).
-- -----------------------------------------------------------------------------
create table public.instagram_posts (
  id uuid primary key default gen_random_uuid(),
  image_path text not null,
  image_alt text not null default '',
  permalink text check (permalink is null or permalink ~ '^https://(www\.)?instagram\.com/'),
  caption text,
  status public.publication_status not null default 'draft',
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index instagram_posts_public_idx on public.instagram_posts (status, display_order);
create trigger instagram_posts_updated_at before update on public.instagram_posts
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Site settings — single row. All business facts start NULL until the owner
-- confirms them. Only public information belongs here (it is world-readable).
-- -----------------------------------------------------------------------------
create table public.site_settings (
  id smallint primary key default 1 check (id = 1),
  salon_name text not null default 'La Grande Bellezza Hair & Beauty',
  tagline text,
  logo_path text,
  logo_alt text,
  -- Contact (owner must confirm)
  address_line text,
  postal_code text,
  city text default 'Arese',
  province text default 'MI',
  country_code text not null default 'IT',
  latitude numeric(9, 6),
  longitude numeric(9, 6),
  phone text,
  whatsapp text,
  email text,
  -- [{ "day": "monday", "closed": false, "open": "09:00", "close": "19:00" }, ...]
  opening_hours jsonb,
  -- Links (owner must confirm)
  fresha_booking_url text check (fresha_booking_url is null or fresha_booking_url ~ '^https://'),
  instagram_url text check (instagram_url is null or instagram_url ~ '^https://'),
  facebook_url text check (facebook_url is null or facebook_url ~ '^https://'),
  tiktok_url text check (tiktok_url is null or tiktok_url ~ '^https://'),
  google_maps_url text check (google_maps_url is null or google_maps_url ~ '^https://'),
  google_reviews_url text check (google_reviews_url is null or google_reviews_url ~ '^https://'),
  -- Homepage editorial content (defaults are brand copy, not business facts)
  hero_eyebrow text,
  hero_title text,
  hero_subtitle text,
  hero_text text,
  hero_primary_cta text,
  hero_secondary_cta text,
  hero_image_path text,
  hero_image_alt text,
  manifesto_title text,
  manifesto_body text,
  manifesto_image_path text,
  manifesto_image_alt text,
  philosophy_title text,
  philosophy_body text,
  philosophy_image_path text,
  philosophy_image_alt text,
  about_title text,
  about_intro text,
  about_body text,
  about_image_path text,
  about_image_alt text,
  booking_cta_title text,
  booking_cta_text text,
  -- SEO defaults
  seo_default_title text,
  seo_default_description text,
  og_image_path text,
  -- Footer & legal (Italian law requires company details incl. P.IVA)
  footer_note text,
  legal_company_name text,
  legal_vat_number text,
  legal_address text,
  legal_rea text,
  translations jsonb not null default '{}'::jsonb,
  updated_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger site_settings_updated_at before update on public.site_settings
  for each row execute function public.set_updated_at();

insert into public.site_settings (id) values (1) on conflict do nothing;

-- -----------------------------------------------------------------------------
-- Booking CTA click counter — anonymous aggregate counts only (no cookies,
-- no IP, no identifiers). These are CLICKS, not completed bookings.
-- -----------------------------------------------------------------------------
create table public.cta_clicks (
  day date not null,
  source text not null check (char_length(source) <= 60),
  target text not null default 'global' check (char_length(target) <= 120),
  clicks integer not null default 0,
  primary key (day, source, target)
);

create or replace function public.record_cta_click(p_source text, p_target text)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.cta_clicks (day, source, target, clicks)
  values ((now() at time zone 'Europe/Rome')::date, left(p_source, 60), left(coalesce(p_target, 'global'), 120), 1)
  on conflict (day, source, target) do update set clicks = public.cta_clicks.clicks + 1;
$$;

-- -----------------------------------------------------------------------------
-- Rate limiting for public endpoints (fixed window, keyed by a salted hash).
-- -----------------------------------------------------------------------------
create table public.rate_limits (
  key text not null,
  window_start timestamptz not null,
  hits integer not null default 0,
  primary key (key, window_start)
);
create index rate_limits_window_idx on public.rate_limits (window_start);

create or replace function public.check_rate_limit(p_key text, p_max integer, p_window_seconds integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  w timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  current_hits integer;
begin
  insert into public.rate_limits (key, window_start, hits) values (p_key, w, 1)
  on conflict (key, window_start) do update set hits = public.rate_limits.hits + 1
  returning hits into current_hits;
  -- opportunistic cleanup of old windows
  delete from public.rate_limits where window_start < now() - interval '2 days';
  return current_hits <= p_max;
end;
$$;

-- Server-side enquiry submission. Granted to service_role ONLY, so the rate
-- limit cannot be bypassed by calling it with the public anon key.
create or replace function public.submit_enquiry(
  p_name text,
  p_email text,
  p_phone text,
  p_category public.enquiry_category,
  p_message text,
  p_marketing_consent boolean,
  p_rate_key text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_id uuid;
begin
  if not public.check_rate_limit('enquiry:' || p_rate_key, 5, 3600) then
    raise exception 'rate_limited' using errcode = 'P0429';
  end if;
  insert into public.enquiries (name, email, phone, category, message, privacy_acknowledged_at, marketing_consent)
  values (p_name, lower(p_email), nullif(p_phone, ''), p_category, p_message, now(), coalesce(p_marketing_consent, false))
  returning id into new_id;
  return new_id;
end;
$$;

-- -----------------------------------------------------------------------------
-- Admin activity log (written by triggers; contains no customer PII).
-- -----------------------------------------------------------------------------
create table public.admin_activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles (id) on delete set null,
  action text not null check (action in ('insert', 'update', 'delete')),
  entity_type text not null,
  entity_id uuid,
  summary jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index admin_activity_logs_created_idx on public.admin_activity_logs (created_at desc);
create index admin_activity_logs_actor_idx on public.admin_activity_logs (actor_id);

create or replace function public.log_admin_activity()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor uuid := (select auth.uid());
  rec jsonb := to_jsonb(coalesce(new, old));
  label text;
  details jsonb := '{}'::jsonb;
begin
  -- Only record changes made by signed-in staff (not migrations/seeds/service role).
  if actor is null or not exists (select 1 from public.profiles where id = actor) then
    return coalesce(new, old);
  end if;
  if tg_table_name = 'enquiries' then
    -- Never copy customer data into the log.
    label := null;
    if tg_op = 'UPDATE' then
      details := jsonb_build_object('status', new.status::text);
    end if;
  elsif tg_table_name = 'profiles' then
    label := rec ->> 'role';
  else
    label := coalesce(rec ->> 'name', rec ->> 'title', rec ->> 'full_name', rec ->> 'display_name', rec ->> 'slug');
  end if;
  insert into public.admin_activity_logs (actor_id, action, entity_type, entity_id, summary)
  values (actor, lower(tg_op), tg_table_name,
          case when tg_table_name = 'site_settings' then null else (rec ->> 'id')::uuid end,
          details || case when label is null then '{}'::jsonb else jsonb_build_object('label', left(label, 160)) end);
  return coalesce(new, old);
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['services','service_categories','gallery_items','team_members','testimonials',
                           'enquiries','promotions','blog_posts','blog_categories','instagram_posts',
                           'site_settings','profiles']
  loop
    execute format('create trigger %I_activity after insert or update or delete on public.%I
                    for each row execute function public.log_admin_activity()', t, t);
  end loop;
end $$;

-- -----------------------------------------------------------------------------
-- Data retention: delete CLOSED enquiries older than N days.
-- The retention period is a business/legal decision — confirm with your
-- privacy advisor. Called daily by /api/cron/retention (service role).
-- -----------------------------------------------------------------------------
create or replace function public.purge_old_enquiries(p_retention_days integer)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  deleted integer;
begin
  if p_retention_days < 30 then
    raise exception 'Retention period must be at least 30 days';
  end if;
  delete from public.enquiries
   where status = 'closed'
     and coalesce(closed_at, updated_at) < now() - make_interval(days => p_retention_days);
  get diagnostics deleted = row_count;
  return deleted;
end;
$$;

-- =============================================================================
-- Row Level Security
-- =============================================================================
alter table public.profiles enable row level security;
alter table public.service_categories enable row level security;
alter table public.services enable row level security;
alter table public.gallery_items enable row level security;
alter table public.team_members enable row level security;
alter table public.testimonials enable row level security;
alter table public.enquiries enable row level security;
alter table public.promotions enable row level security;
alter table public.blog_categories enable row level security;
alter table public.blog_posts enable row level security;
alter table public.instagram_posts enable row level security;
alter table public.site_settings enable row level security;
alter table public.cta_clicks enable row level security;
alter table public.rate_limits enable row level security;
alter table public.admin_activity_logs enable row level security;

-- profiles: users see themselves; owners see and manage everyone.
create policy "profiles: read own or owner" on public.profiles
  for select to authenticated using (id = (select auth.uid()) or public.is_owner());
create policy "profiles: owner inserts" on public.profiles
  for insert to authenticated with check (public.is_owner());
create policy "profiles: owner updates" on public.profiles
  for update to authenticated using (public.is_owner()) with check (public.is_owner());
create policy "profiles: owner deletes" on public.profiles
  for delete to authenticated using (public.is_owner() and id <> (select auth.uid()));

-- Published content: readable by everyone. Staff: full management.
do $$
declare t text;
begin
  foreach t in array array['service_categories','services','gallery_items','team_members','testimonials','instagram_posts']
  loop
    execute format('create policy "%1$s: public reads published" on public.%1$I
                    for select to anon, authenticated using (status = ''published'' or public.is_staff())', t);
    execute format('create policy "%1$s: staff inserts" on public.%1$I
                    for insert to authenticated with check (public.is_staff())', t);
    execute format('create policy "%1$s: staff updates" on public.%1$I
                    for update to authenticated using (public.is_staff()) with check (public.is_staff())', t);
    execute format('create policy "%1$s: staff deletes" on public.%1$I
                    for delete to authenticated using (public.is_staff())', t);
  end loop;
end $$;

create policy "blog_posts: public reads published" on public.blog_posts
  for select to anon, authenticated
  using ((status = 'published' and published_at <= now()) or public.is_staff());
create policy "blog_posts: staff inserts" on public.blog_posts
  for insert to authenticated with check (public.is_staff());
create policy "blog_posts: staff updates" on public.blog_posts
  for update to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "blog_posts: staff deletes" on public.blog_posts
  for delete to authenticated using (public.is_staff());

create policy "blog_categories: public reads" on public.blog_categories
  for select to anon, authenticated using (true);
create policy "blog_categories: staff inserts" on public.blog_categories
  for insert to authenticated with check (public.is_staff());
create policy "blog_categories: staff updates" on public.blog_categories
  for update to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "blog_categories: staff deletes" on public.blog_categories
  for delete to authenticated using (public.is_staff());

create policy "promotions: public reads active" on public.promotions
  for select to anon, authenticated
  using ((status = 'published'
          and (starts_at is null or starts_at <= now())
          and (ends_at is null or ends_at > now()))
         or public.is_staff());
create policy "promotions: staff inserts" on public.promotions
  for insert to authenticated with check (public.is_staff());
create policy "promotions: staff updates" on public.promotions
  for update to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "promotions: staff deletes" on public.promotions
  for delete to authenticated using (public.is_staff());

-- Site settings: public read (public info only); only the OWNER edits
-- business details. Editors may still edit homepage copy through
-- the server, which writes only whitelisted columns for editors.
create policy "site_settings: public reads" on public.site_settings
  for select to anon, authenticated using (true);
create policy "site_settings: staff updates" on public.site_settings
  for update to authenticated using (public.is_staff()) with check (public.is_staff());

-- Column-level guard: editors cannot change business/contact/legal/booking fields.
create or replace function public.guard_site_settings()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is not null and not public.is_owner() then
    if (new.salon_name, new.logo_path, new.address_line, new.postal_code, new.city, new.province,
        new.country_code, new.latitude, new.longitude, new.phone, new.whatsapp, new.email,
        new.opening_hours, new.fresha_booking_url, new.instagram_url, new.facebook_url,
        new.tiktok_url, new.google_maps_url, new.google_reviews_url, new.legal_company_name,
        new.legal_vat_number, new.legal_address, new.legal_rea)
       is distinct from
       (old.salon_name, old.logo_path, old.address_line, old.postal_code, old.city, old.province,
        old.country_code, old.latitude, old.longitude, old.phone, old.whatsapp, old.email,
        old.opening_hours, old.fresha_booking_url, old.instagram_url, old.facebook_url,
        old.tiktok_url, old.google_maps_url, old.google_reviews_url, old.legal_company_name,
        old.legal_vat_number, old.legal_address, old.legal_rea) then
      raise exception 'Only the owner can change business, contact, booking or legal details'
        using errcode = '42501';
    end if;
  end if;
  new.updated_by := coalesce((select auth.uid()), new.updated_by);
  return new;
end;
$$;
create trigger site_settings_guard before update on public.site_settings
  for each row execute function public.guard_site_settings();

-- Enquiries: staff only. No insert policy — inserts go through submit_enquiry().
create policy "enquiries: staff reads" on public.enquiries
  for select to authenticated using (public.is_staff());
create policy "enquiries: staff updates" on public.enquiries
  for update to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "enquiries: staff deletes" on public.enquiries
  for delete to authenticated using (public.is_staff());

create policy "cta_clicks: staff reads" on public.cta_clicks
  for select to authenticated using (public.is_staff());

-- rate_limits: no policies → only service role / definer functions.

create policy "activity: owner reads all, editors read own" on public.admin_activity_logs
  for select to authenticated using (public.is_owner() or actor_id = (select auth.uid()));

-- =============================================================================
-- Grants (explicit; RLS still applies on top)
-- =============================================================================
revoke all on all tables in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;

grant select on public.service_categories, public.services, public.gallery_items, public.team_members,
  public.testimonials, public.promotions, public.blog_categories, public.blog_posts,
  public.instagram_posts, public.site_settings
  to anon, authenticated;

grant insert, update, delete on public.service_categories, public.services, public.gallery_items,
  public.team_members, public.testimonials, public.promotions, public.blog_categories,
  public.blog_posts, public.instagram_posts
  to authenticated;
grant update on public.site_settings to authenticated;
grant select, update, delete on public.enquiries to authenticated;
grant select, insert, update, delete on public.profiles to authenticated;
grant select on public.cta_clicks, public.admin_activity_logs to authenticated;

grant execute on function public.is_staff(), public.is_owner(), public.current_staff_role() to anon, authenticated;
grant execute on function public.submit_enquiry(text, text, text, public.enquiry_category, text, boolean, text) to service_role;
grant execute on function public.record_cta_click(text, text) to service_role;
grant execute on function public.check_rate_limit(text, integer, integer) to service_role;
grant execute on function public.purge_old_enquiries(integer) to service_role;
grant all on all tables in schema public to service_role;

-- =============================================================================
-- Storage buckets (public-read images; staff-only writes)
-- =============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('site-assets',    'site-assets',    true, 8388608, array['image/webp','image/jpeg','image/png','image/avif','image/svg+xml']),
  ('service-images', 'service-images', true, 8388608, array['image/webp','image/jpeg','image/png','image/avif']),
  ('gallery-images', 'gallery-images', true, 8388608, array['image/webp','image/jpeg','image/png','image/avif']),
  ('team-images',    'team-images',    true, 8388608, array['image/webp','image/jpeg','image/png','image/avif']),
  ('blog-images',    'blog-images',    true, 8388608, array['image/webp','image/jpeg','image/png','image/avif'])
on conflict (id) do nothing;

create policy "site images: staff upload" on storage.objects
  for insert to authenticated
  with check (bucket_id in ('site-assets','service-images','gallery-images','team-images','blog-images')
              and public.is_staff());
create policy "site images: staff update" on storage.objects
  for update to authenticated
  using (bucket_id in ('site-assets','service-images','gallery-images','team-images','blog-images')
         and public.is_staff());
create policy "site images: staff delete" on storage.objects
  for delete to authenticated
  using (bucket_id in ('site-assets','service-images','gallery-images','team-images','blog-images')
         and public.is_staff());
create policy "site images: staff list" on storage.objects
  for select to authenticated
  using (bucket_id in ('site-assets','service-images','gallery-images','team-images','blog-images')
         and public.is_staff());
