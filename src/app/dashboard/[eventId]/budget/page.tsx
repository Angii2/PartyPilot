import { createClient } from "@/lib/supabase/server";
import { BudgetView } from "./budget-view";

export default async function BudgetPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  const supabase = await createClient();
  const [{ data: items }, { data: event }] = await Promise.all([
    supabase.from("budget_items").select("*").eq("event_id", eventId).order("created_at"),
    supabase.from("events").select("budget_total").eq("id", eventId).single(),
  ]);

  return (
    <div>
      <h1 className="mb-1 font-display text-2xl font-semibold text-ink">Budget</h1>
      <p className="mb-6 text-sm text-ink/60">Behalte geplante und tatsächliche Kosten im Blick.</p>
      <BudgetView eventId={eventId} items={items ?? []} totalBudget={event?.budget_total ?? null} />
    </div>
  );
}
