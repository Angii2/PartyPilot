-- PartyPilot - initial schema
-- Core domain tables for events, questionnaires, guests, RSVPs, tasks,
-- budget, food, shopping list, music, feed, photos and AI recommendations.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- users (host profiles, mirrors auth.users)
-- ---------------------------------------------------------------------
create table if not exists public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- events
-- ---------------------------------------------------------------------
create type public.event_type as enum (
  'kindergeburtstag',
  'erwachsenengeburtstag',
  'taufe',
  'party',
  'sonstiges'
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.users (id) on delete cascade,
  title text not null,
  event_type public.event_type not null,
  custom_type_label text,
  description text,
  date date,
  start_time time,
  end_time time,
  location text,
  address text,
  latitude double precision,
  longitude double precision,
  slug text not null unique,
  guest_count_estimate int,
  budget_total numeric(10, 2),
  status text not null default 'planning' check (status in ('planning', 'active', 'completed', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists events_owner_id_idx on public.events (owner_id);

-- ---------------------------------------------------------------------
-- event_modules (feature toggles per event, e.g. music, photos)
-- ---------------------------------------------------------------------
create table if not exists public.event_modules (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  module_type text not null,
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  unique (event_id, module_type)
);

-- ---------------------------------------------------------------------
-- event_questions / event_answers (dynamic questionnaire, incl. AI-generated)
-- ---------------------------------------------------------------------
create table if not exists public.event_questions (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  question text not null,
  question_type text not null default 'text' check (question_type in ('text', 'number', 'select', 'multiselect', 'boolean', 'date')),
  options jsonb,
  required boolean not null default false,
  source text not null default 'template' check (source in ('template', 'ai')),
  "order" int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.event_answers (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  question_id uuid references public.event_questions (id) on delete cascade,
  question_key text,
  answer jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists event_answers_event_id_idx on public.event_answers (event_id);

-- ---------------------------------------------------------------------
-- guests / guest_tokens
-- ---------------------------------------------------------------------
create table if not exists public.guests (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  name text not null,
  email text,
  phone text,
  category text,
  plus_one_allowed boolean not null default false,
  invitation_sent boolean not null default false,
  rsvp_status text not null default 'offen' check (rsvp_status in ('eingeladen', 'zugesagt', 'abgesagt', 'offen')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists guests_event_id_idx on public.guests (event_id);

create table if not exists public.guest_tokens (
  id uuid primary key default gen_random_uuid(),
  guest_id uuid not null references public.guests (id) on delete cascade,
  -- store only a hash of the token; the raw token is never persisted
  token_hash text not null unique,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists guest_tokens_guest_id_idx on public.guest_tokens (guest_id);

-- ---------------------------------------------------------------------
-- rsvp_responses (guest-submitted details beyond simple status)
-- ---------------------------------------------------------------------
create table if not exists public.rsvp_responses (
  id uuid primary key default gen_random_uuid(),
  guest_id uuid not null references public.guests (id) on delete cascade,
  event_id uuid not null references public.events (id) on delete cascade,
  attending boolean,
  plus_one_name text,
  food_preference text,
  allergies text,
  message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (guest_id)
);

-- ---------------------------------------------------------------------
-- tasks
-- ---------------------------------------------------------------------
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  title text not null,
  description text,
  deadline date,
  assignee_guest_id uuid references public.guests (id) on delete set null,
  assignee_name text,
  status text not null default 'offen' check (status in ('offen', 'in_bearbeitung', 'erledigt')),
  source text not null default 'manual' check (source in ('manual', 'ai')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists tasks_event_id_idx on public.tasks (event_id);

-- ---------------------------------------------------------------------
-- budget_items
-- ---------------------------------------------------------------------
create table if not exists public.budget_items (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  category text not null,
  label text not null,
  planned_amount numeric(10, 2) not null default 0,
  actual_amount numeric(10, 2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists budget_items_event_id_idx on public.budget_items (event_id);

-- ---------------------------------------------------------------------
-- food_items (menu / snacks / cake / drinks planning)
-- ---------------------------------------------------------------------
create table if not exists public.food_items (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  category text not null check (category in ('menu', 'snacks', 'kuchen', 'getraenke')),
  name text not null,
  notes text,
  quantity text,
  created_at timestamptz not null default now()
);

create index if not exists food_items_event_id_idx on public.food_items (event_id);

-- ---------------------------------------------------------------------
-- shopping_items
-- ---------------------------------------------------------------------
create table if not exists public.shopping_items (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  category text not null,
  name text not null,
  quantity text,
  checked boolean not null default false,
  source text not null default 'manual' check (source in ('manual', 'ai')),
  created_at timestamptz not null default now()
);

create index if not exists shopping_items_event_id_idx on public.shopping_items (event_id);

-- ---------------------------------------------------------------------
-- music_suggestions (simple list, no ranking/voting)
-- ---------------------------------------------------------------------
create table if not exists public.music_suggestions (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  guest_id uuid references public.guests (id) on delete set null,
  requested_by_name text,
  song_title text not null,
  artist text,
  message text,
  status text not null default 'wunsch' check (status in ('wunsch', 'angenommen', 'nicht_gewuenscht', 'gespielt')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists music_suggestions_event_id_idx on public.music_suggestions (event_id);

-- ---------------------------------------------------------------------
-- event_posts (simple feed)
-- ---------------------------------------------------------------------
create table if not exists public.event_posts (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  author_id uuid references public.users (id) on delete set null,
  message text not null,
  emoji text,
  created_at timestamptz not null default now()
);

create index if not exists event_posts_event_id_idx on public.event_posts (event_id);

-- ---------------------------------------------------------------------
-- photos
-- ---------------------------------------------------------------------
create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  uploaded_by_guest_id uuid references public.guests (id) on delete set null,
  uploaded_by_user_id uuid references public.users (id) on delete set null,
  storage_path text not null,
  caption text,
  created_at timestamptz not null default now()
);

create index if not exists photos_event_id_idx on public.photos (event_id);

-- ---------------------------------------------------------------------
-- ai_recommendations
-- ---------------------------------------------------------------------
create table if not exists public.ai_recommendations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  category text not null check (category in ('ablauf', 'spiele', 'deko', 'essen', 'einkauf', 'budget', 'sonstiges')),
  title text not null,
  body text not null,
  is_suggestion boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists ai_recommendations_event_id_idx on public.ai_recommendations (event_id);

-- ---------------------------------------------------------------------
-- event_settings
-- ---------------------------------------------------------------------
create table if not exists public.event_settings (
  event_id uuid primary key references public.events (id) on delete cascade,
  timezone text not null default 'Europe/Vienna',
  guest_can_upload_photos boolean not null default true,
  guest_can_suggest_songs boolean not null default true,
  guest_can_see_task_list boolean not null default true,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- updated_at helper trigger
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare
  t text;
begin
  for t in select unnest(array[
    'users', 'events', 'event_answers', 'guests', 'rsvp_responses',
    'tasks', 'budget_items', 'music_suggestions'
  ])
  loop
    execute format(
      'drop trigger if exists set_updated_at on public.%I; create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at();',
      t, t
    );
  end loop;
end;
$$;
