import { createClient } from "@/lib/supabase/server";
import { DjView } from "./dj-view";

export default async function DjPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  const supabase = await createClient();
  const { data: songs } = await supabase
    .from("music_suggestions")
    .select("*")
    .eq("event_id", eventId)
    .order("created_at", { ascending: false });

  return (
    <div>
      <h1 className="mb-1 font-display text-2xl font-semibold text-ink">DJ-Ansicht</h1>
      <p className="mb-6 text-sm text-ink/60">Songwünsche im Überblick – ohne Rankings, ohne Votes.</p>
      <DjView eventId={eventId} songs={songs ?? []} />
    </div>
  );
}
