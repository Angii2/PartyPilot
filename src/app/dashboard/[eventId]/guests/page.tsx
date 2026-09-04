import { createClient } from "@/lib/supabase/server";
import { GuestsView } from "./guests-view";

export default async function GuestsPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  const supabase = await createClient();
  const { data: guests } = await supabase
    .from("guests")
    .select("*")
    .eq("event_id", eventId)
    .order("created_at", { ascending: false });

  return (
    <div>
      <h1 className="mb-1 font-display text-2xl font-semibold text-ink">Gäste</h1>
      <p className="mb-6 text-sm text-ink/60">
        Verwalte deine Gästeliste und teile persönliche Links – ganz ohne Account für deine Gäste.
      </p>
      <GuestsView eventId={eventId} guests={guests ?? []} />
    </div>
  );
}
