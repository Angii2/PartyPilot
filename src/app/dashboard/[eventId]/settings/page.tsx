import { createClient } from "@/lib/supabase/server";
import { getEventForHost } from "@/lib/data/events";
import { SettingsView } from "./settings-view";
import { RETENTION } from "@/lib/retention";

export default async function SettingsPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  const event = await getEventForHost(eventId);
  const supabase = await createClient();
  const { data: settings } = await supabase.from("event_settings").select("*").eq("event_id", eventId).single();

  return (
    <div>
      <h1 className="mb-1 font-display text-2xl font-semibold text-ink">Einstellungen</h1>
      <p className="mb-6 text-sm text-ink/60">Passe dein Event und die Gäste-Berechtigungen an.</p>
      <SettingsView eventId={eventId} event={event} settings={settings ?? null} retention={RETENTION} />
    </div>
  );
}
