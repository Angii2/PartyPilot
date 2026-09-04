import { createClient } from "@/lib/supabase/server";

export interface DashboardOverview {
  guests: { total: number; eingeladen: number; zugesagt: number; abgesagt: number; offen: number };
  tasks: { total: number; offen: number; erledigt: number };
  budget: { planned: number; actual: number; total: number | null; available: number | null };
  food: { guestCount: number; preferenceCount: number; allergyCount: number };
  music: { total: number };
}

export async function getDashboardOverview(eventId: string): Promise<DashboardOverview> {
  const supabase = await createClient();

  const [guestsRes, tasksRes, budgetRes, rsvpRes, musicRes, eventRes] = await Promise.all([
    supabase.from("guests").select("rsvp_status").eq("event_id", eventId),
    supabase.from("tasks").select("status").eq("event_id", eventId),
    supabase.from("budget_items").select("planned_amount, actual_amount").eq("event_id", eventId),
    supabase.from("rsvp_responses").select("food_preference, allergies").eq("event_id", eventId),
    supabase.from("music_suggestions").select("id", { count: "exact", head: true }).eq("event_id", eventId),
    supabase.from("events").select("budget_total, guest_count_estimate").eq("id", eventId).single(),
  ]);

  const guests = guestsRes.data ?? [];
  const tasks = tasksRes.data ?? [];
  const budgetItems = budgetRes.data ?? [];
  const rsvps = rsvpRes.data ?? [];

  const planned = budgetItems.reduce((sum, i) => sum + Number(i.planned_amount ?? 0), 0);
  const actual = budgetItems.reduce((sum, i) => sum + Number(i.actual_amount ?? 0), 0);
  const total = eventRes.data?.budget_total ?? null;

  return {
    guests: {
      total: guests.length,
      eingeladen: guests.filter((g) => g.rsvp_status === "eingeladen").length,
      zugesagt: guests.filter((g) => g.rsvp_status === "zugesagt").length,
      abgesagt: guests.filter((g) => g.rsvp_status === "abgesagt").length,
      offen: guests.filter((g) => g.rsvp_status === "offen").length,
    },
    tasks: {
      total: tasks.length,
      offen: tasks.filter((t) => t.status !== "erledigt").length,
      erledigt: tasks.filter((t) => t.status === "erledigt").length,
    },
    budget: {
      planned,
      actual,
      total,
      available: total != null ? total - actual : null,
    },
    food: {
      guestCount: eventRes.data?.guest_count_estimate ?? guests.length,
      preferenceCount: rsvps.filter((r) => r.food_preference).length,
      allergyCount: rsvps.filter((r) => r.allergies).length,
    },
    music: { total: musicRes.count ?? 0 },
  };
}
