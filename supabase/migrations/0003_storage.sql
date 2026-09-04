-- PartyPilot - Storage bucket for event photos
--
-- Photos are stored under `event-photos/<event_id>/<filename>`. Uploads and
-- reads always go through server code (host session or validated guest
-- token) using the service role key, so the bucket itself stays private and
-- these policies are a defense-in-depth backstop rather than the primary
-- access path.

insert into storage.buckets (id, name, public)
values ('event-photos', 'event-photos', false)
on conflict (id) do nothing;

create policy "event_photos_owner_select" on storage.objects
  for select using (
    bucket_id = 'event-photos'
    and public.is_event_owner((storage.foldername(name))[1]::uuid)
  );

create policy "event_photos_owner_insert" on storage.objects
  for insert with check (
    bucket_id = 'event-photos'
    and public.is_event_owner((storage.foldername(name))[1]::uuid)
  );

create policy "event_photos_owner_delete" on storage.objects
  for delete using (
    bucket_id = 'event-photos'
    and public.is_event_owner((storage.foldername(name))[1]::uuid)
  );
