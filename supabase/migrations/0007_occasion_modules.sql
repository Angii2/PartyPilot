-- Party Pilot - occasion-specific modules
--
-- * Guest information per occasion (gift note, dress code, accommodation,
--   arrival, "unplugged" ceremony) and switches for optional modules.
-- * RSVP extras: menu choice (weddings, christenings) and pick-up time /
--   emergency contact (kids' parties). Emergency contacts are removed by the
--   retention job together with allergies.
-- * Programme of the day, programme contributions from guests (speeches,
--   games at weddings) and a vendor shortlist for the host.

alter table public.event_settings
  add column if not exists gift_note text check (gift_note is null or char_length(gift_note) <= 1000),
  add column if not exists dresscode text check (dresscode is null or char_length(dresscode) <= 300),
  add column if not exists accommodation_note text check (accommodation_note is null or char_length(accommodation_note) <= 1500),
  add column if not exists arrival_note text check (arrival_note is null or char_length(arrival_note) <= 1500),
  add column if not exists unplugged_ceremony boolean not null default false,
  add column if not exists show_schedule boolean not null default true,
  add column if not exists ask_meal_choice boolean not null default false,
  add column if not exists ask_kids_pickup boolean not null default false,
  add column if not exists guest_can_add_contributions boolean not null default false;

alter table public.rsvp_responses
  add column if not exists meal_choice text check (meal_choice is null or char_length(meal_choice) <= 100),
  add column if not exists pickup_info text check (pickup_info is null or char_length(pickup_info) <= 200),
  add column if not exists emergency_contact text check (emergency_contact is null or char_length(emergency_contact) <= 200);

create table if not exists public.event_schedule (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  time_label text not null check (char_length(time_label) <= 20),
  title text not null check (char_length(title) between 1 and 200),
  description text check (description is null or char_length(description) <= 500),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists event_schedule_event_id_idx on public.event_schedule (event_id);

create table if not exists public.program_contributions (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  guest_id uuid references public.guests (id) on delete cascade,
  kind text not null check (kind in ('rede', 'spiel', 'musik', 'video', 'ueberraschung', 'sonstiges')),
  description text not null check (char_length(description) between 1 and 500),
  duration_minutes integer check (duration_minutes is null or duration_minutes between 1 and 120),
  created_at timestamptz not null default now()
);
create index if not exists program_contributions_event_id_idx on public.program_contributions (event_id);

create table if not exists public.vendor_shortlist (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  category text not null,
  place_id text,
  name text not null check (char_length(name) between 1 and 200),
  address text,
  phone text,
  website text check (website is null or website ~* '^https?://'),
  maps_url text check (maps_url is null or maps_url ~* '^https?://'),
  rating numeric(2, 1),
  rating_count integer,
  status text not null default 'gemerkt' check (status in ('gemerkt', 'angefragt', 'angebot', 'gebucht', 'abgesagt')),
  note text check (note is null or char_length(note) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (event_id, place_id)
);
create index if not exists vendor_shortlist_event_id_idx on public.vendor_shortlist (event_id);

drop trigger if exists set_updated_at on public.vendor_shortlist;
create trigger set_updated_at before update on public.vendor_shortlist
  for each row execute function public.set_updated_at();

alter table public.event_schedule enable row level security;
alter table public.program_contributions enable row level security;
alter table public.vendor_shortlist enable row level security;

do $$
declare
  t text;
begin
  for t in select unnest(array['event_schedule', 'program_contributions', 'vendor_shortlist'])
  loop
    execute format($f$
      create policy "%1$s_owner_select" on public.%1$I
        for select using (public.is_event_owner(event_id));
      create policy "%1$s_owner_insert" on public.%1$I
        for insert with check (public.is_event_owner(event_id));
      create policy "%1$s_owner_update" on public.%1$I
        for update using (public.is_event_owner(event_id));
      create policy "%1$s_owner_delete" on public.%1$I
        for delete using (public.is_event_owner(event_id));
    $f$, t);
  end loop;
end;
$$;
