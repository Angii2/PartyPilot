-- PartyPilot - Row Level Security
--
-- Design:
-- * Hosts authenticate via Supabase Auth. All host-facing reads/writes go
--   through the browser/server using the user's session (anon/authenticated
--   role) and are scoped by `events.owner_id = auth.uid()`.
-- * Guests never get a Supabase Auth session (see section 21 of the spec).
--   Guest access is a capability link: `/guest/[token]`. The token is a
--   high-entropy secret; only its SHA-256 hash is stored (`guest_tokens.token_hash`).
--   All guest-facing reads/writes are performed by trusted server code
--   (Next.js route handlers / server actions) using the Supabase
--   **service role** key, which bypasses RLS by design. Those handlers are
--   responsible for re-validating the raw token against the stored hash and
--   for scoping every query to that guest's single event and, for writes,
--   that guest's own row. This keeps RLS simple and auditable while still
--   guaranteeing guests can only ever reach their own event.
-- * No table grants direct anon/authenticated access to guest data - the
--   service role path is the only way in for unauthenticated guests.

alter table public.users enable row level security;
alter table public.events enable row level security;
alter table public.event_modules enable row level security;
alter table public.event_questions enable row level security;
alter table public.event_answers enable row level security;
alter table public.guests enable row level security;
alter table public.guest_tokens enable row level security;
alter table public.rsvp_responses enable row level security;
alter table public.tasks enable row level security;
alter table public.budget_items enable row level security;
alter table public.food_items enable row level security;
alter table public.shopping_items enable row level security;
alter table public.music_suggestions enable row level security;
alter table public.event_posts enable row level security;
alter table public.photos enable row level security;
alter table public.ai_recommendations enable row level security;
alter table public.event_settings enable row level security;

-- ---------------------------------------------------------------------
-- users: a host can only see/edit their own profile row
-- ---------------------------------------------------------------------
create policy "users_select_own" on public.users
  for select using (auth.uid() = id);
create policy "users_update_own" on public.users
  for update using (auth.uid() = id);
create policy "users_insert_own" on public.users
  for insert with check (auth.uid() = id);

-- ---------------------------------------------------------------------
-- events: host manages only their own events
-- ---------------------------------------------------------------------
create policy "events_select_own" on public.events
  for select using (auth.uid() = owner_id);
create policy "events_insert_own" on public.events
  for insert with check (auth.uid() = owner_id);
create policy "events_update_own" on public.events
  for update using (auth.uid() = owner_id);
create policy "events_delete_own" on public.events
  for delete using (auth.uid() = owner_id);

-- ---------------------------------------------------------------------
-- generic helper: is the current auth user the owner of the given event?
-- ---------------------------------------------------------------------
create or replace function public.is_event_owner(p_event_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.events e
    where e.id = p_event_id and e.owner_id = auth.uid()
  );
$$;

-- ---------------------------------------------------------------------
-- event-scoped tables: host full access via is_event_owner()
-- ---------------------------------------------------------------------
do $$
declare
  t text;
begin
  for t in select unnest(array[
    'event_modules', 'event_questions', 'event_answers', 'guests',
    'rsvp_responses', 'tasks', 'budget_items', 'food_items',
    'shopping_items', 'music_suggestions', 'event_posts', 'photos',
    'ai_recommendations', 'event_settings'
  ])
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

-- ---------------------------------------------------------------------
-- guest_tokens: hosts may view/create tokens for guests of their events;
-- never directly readable by anon/authenticated guests (service role only
-- performs the hash lookup during guest login).
-- ---------------------------------------------------------------------
create policy "guest_tokens_owner_select" on public.guest_tokens
  for select using (
    exists (
      select 1 from public.guests g
      where g.id = guest_tokens.guest_id and public.is_event_owner(g.event_id)
    )
  );
create policy "guest_tokens_owner_insert" on public.guest_tokens
  for insert with check (
    exists (
      select 1 from public.guests g
      where g.id = guest_tokens.guest_id and public.is_event_owner(g.event_id)
    )
  );
create policy "guest_tokens_owner_delete" on public.guest_tokens
  for delete using (
    exists (
      select 1 from public.guests g
      where g.id = guest_tokens.guest_id and public.is_event_owner(g.event_id)
    )
  );
