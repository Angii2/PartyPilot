-- Party Pilot - the host's menu starts small.
--
-- enabled_areas lists the extra areas (budget, dienstleister, fotos, ...)
-- the host switched on. NULL keeps the old behaviour (everything the occasion
-- offers is shown), so existing events do not lose anything.

alter table public.event_settings
  add column if not exists enabled_areas text[];
