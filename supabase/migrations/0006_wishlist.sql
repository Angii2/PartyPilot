-- Party Pilot - wishlist with reservations
--
-- Hosts add gift wishes; guests reserve them through their personal link so
-- nothing is given twice. Group gifts collect contributions from several
-- guests. Guests never see who reserved what (enforced in the server code,
-- which is the only way guests reach this data - see 0002_rls.sql).

create table if not exists public.wishlist_items (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  description text check (description is null or char_length(description) <= 1000),
  url text check (url is null or (url ~* '^https?://' and char_length(url) <= 2000)),
  price_cents integer check (price_cents is null or price_cents >= 0),
  is_group_gift boolean not null default false,
  target_cents integer check (target_cents is null or target_cents > 0),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists wishlist_items_event_id_idx on public.wishlist_items (event_id);

create table if not exists public.wishlist_reservations (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.wishlist_items (id) on delete cascade,
  event_id uuid not null references public.events (id) on delete cascade,
  guest_id uuid not null references public.guests (id) on delete cascade,
  amount_cents integer check (amount_cents is null or amount_cents > 0),
  created_at timestamptz not null default now(),
  unique (item_id, guest_id)
);
create index if not exists wishlist_reservations_event_id_idx on public.wishlist_reservations (event_id);
create index if not exists wishlist_reservations_item_id_idx on public.wishlist_reservations (item_id);

-- A normal (non-group) wish can be reserved by exactly one guest. Checked in
-- the database as well as in the app so two guests clicking at the same
-- moment cannot both win.
create or replace function public.enforce_single_reservation()
returns trigger
language plpgsql
as $$
declare
  v_group boolean;
  v_event uuid;
begin
  select is_group_gift, event_id into v_group, v_event
  from public.wishlist_items where id = new.item_id for update;

  if v_event is null or v_event <> new.event_id then
    raise exception 'wishlist item does not belong to this event';
  end if;

  if not v_group and exists (
    select 1 from public.wishlist_reservations
    where item_id = new.item_id and guest_id <> new.guest_id
  ) then
    raise exception 'wishlist item already reserved' using errcode = 'unique_violation';
  end if;

  return new;
end;
$$;

drop trigger if exists wishlist_single_reservation on public.wishlist_reservations;
create trigger wishlist_single_reservation
  before insert on public.wishlist_reservations
  for each row execute function public.enforce_single_reservation();

drop trigger if exists set_updated_at on public.wishlist_items;
create trigger set_updated_at before update on public.wishlist_items
  for each row execute function public.set_updated_at();

alter table public.wishlist_items enable row level security;
alter table public.wishlist_reservations enable row level security;

do $$
declare
  t text;
begin
  for t in select unnest(array['wishlist_items', 'wishlist_reservations'])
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

alter table public.event_settings
  add column if not exists guest_can_see_wishlist boolean not null default true,
  add column if not exists wishlist_surprise_mode boolean not null default false;
