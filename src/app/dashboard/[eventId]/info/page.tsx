import { createClient } from "@/lib/supabase/server";
import { getEventForHost } from "@/lib/data/events";
import { getOccasion } from "@/lib/events/occasions";
import { InfoView } from "./info-view";

export default async function InfoPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  const event = await getEventForHost(eventId);
  const supabase = await createClient();
  const [{ data: settings }, { data: schedule }, { data: contributions }, { data: meals }] = await Promise.all([
    supabase.from("event_settings").select("*").eq("event_id", eventId).maybeSingle(),
    supabase.from("event_schedule").select("*").eq("event_id", eventId).order("sort_order"),
    supabase.from("program_contributions").select("*").eq("event_id", eventId).order("created_at"),
    supabase.from("rsvp_responses").select("meal_choice").eq("event_id", eventId).not("meal_choice", "is", null),
  ]);

  const mealCounts: Record<string, number> = {};
  for (const r of meals ?? []) {
    if (r.meal_choice) mealCounts[r.meal_choice] = (mealCounts[r.meal_choice] ?? 0) + 1;
  }

  const guestIds = [...new Set((contributions ?? []).map((c) => c.guest_id).filter((id): id is string => Boolean(id)))];
  const { data: guests } = guestIds.length
    ? await supabase.from("guests").select("id, name").in("id", guestIds)
    : { data: [] as { id: string; name: string }[] };
  const guestName = new Map((guests ?? []).map((g) => [g.id, g.name]));

  const occasion = getOccasion(event.event_type);

  return (
    <div>
      <h1 className="mb-1 font-display text-2xl font-semibold text-ink">Ablauf & Infos für Gäste</h1>
      <p className="mb-6 text-sm text-ink/60">
        Alles, was deine Gäste vorab wissen sollten – passend zur {occasion.honoreeLabel === "Brautpaar" ? "Hochzeit" : "Feier"}.
      </p>
      <InfoView
        eventId={eventId}
        eventType={event.event_type}
        settings={settings ?? null}
        schedule={schedule ?? []}
        contributions={(contributions ?? []).map((c) => ({
          id: c.id,
          kind: c.kind,
          description: c.description,
          duration: c.duration_minutes,
          guestName: c.guest_id ? guestName.get(c.guest_id) ?? null : null,
        }))}
        mealCounts={mealCounts}
      />
    </div>
  );
}
