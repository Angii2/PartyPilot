import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { EventStatusSnapshot } from "@/lib/ai/types";
import { summarizeWishlist } from "@/lib/wishlist";

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/**
 * Loads everything Okti may report on for one event. Runs with the host's
 * own Supabase session, so RLS limits it to events the host owns.
 */
export async function getEventStatusSnapshot(eventId: string, eventDate: string | null): Promise<EventStatusSnapshot> {
  const supabase = await createClient();

  const [
    guestsRes,
    tasksRes,
    budgetRes,
    eventRes,
    rsvpRes,
    musicRes,
    musicCount,
    wishItemsRes,
    wishResRes,
    scheduleRes,
    settingsRes,
    vendorsRes,
  ] = await Promise.all([
    supabase.from("guests").select("name, rsvp_status, category").eq("event_id", eventId).order("name"),
    supabase.from("tasks").select("title, deadline, assignee_name, status").eq("event_id", eventId).order("deadline", { ascending: true, nullsFirst: false }),
    supabase.from("budget_items").select("category, planned_amount, actual_amount").eq("event_id", eventId),
    supabase.from("events").select("budget_total, event_type").eq("id", eventId).single(),
    supabase.from("rsvp_responses").select("food_preference, allergies, meal_choice").eq("event_id", eventId),
    supabase.from("music_suggestions").select("song_title, artist, status").eq("event_id", eventId).neq("status", "nicht_gewuenscht").order("created_at", { ascending: false }).limit(8),
    supabase.from("music_suggestions").select("id", { count: "exact", head: true }).eq("event_id", eventId),
    supabase.from("wishlist_items").select("*").eq("event_id", eventId),
    supabase.from("wishlist_reservations").select("*").eq("event_id", eventId),
    supabase.from("event_schedule").select("time_label, title").eq("event_id", eventId).order("sort_order"),
    supabase.from("event_settings").select("gift_note").eq("event_id", eventId).maybeSingle(),
    supabase.from("vendor_shortlist").select("name, category, status").eq("event_id", eventId).order("created_at"),
  ]);
  const meals: Record<string, number> = {};
  for (const r of rsvpRes.data ?? []) if (r.meal_choice) meals[r.meal_choice] = (meals[r.meal_choice] ?? 0) + 1;
  const wishlist = summarizeWishlist(wishItemsRes.data ?? [], wishResRes.data ?? []);

  const guests = guestsRes.data ?? [];
  const tasks = tasksRes.data ?? [];
  const budgetItems = budgetRes.data ?? [];
  const rsvps = rsvpRes.data ?? [];

  const byCategory = new Map<string, { planned: number; actual: number }>();
  for (const item of budgetItems) {
    const entry = byCategory.get(item.category) ?? { planned: 0, actual: 0 };
    entry.planned += Number(item.planned_amount ?? 0);
    entry.actual += Number(item.actual_amount ?? 0);
    byCategory.set(item.category, entry);
  }

  const today = new Date();
  const daysUntilEvent = eventDate
    ? Math.round((Date.parse(`${eventDate}T00:00:00Z`) - Date.parse(`${isoDate(today)}T00:00:00Z`)) / 86_400_000)
    : null;

  const openTasks = tasks.filter((t) => t.status !== "erledigt");

  return {
    today: isoDate(today),
    daysUntilEvent,
    guests: guests.slice(0, 60).map((g) => ({ name: g.name, status: g.rsvp_status, category: g.category })),
    guestCounts: {
      total: guests.length,
      eingeladen: guests.filter((g) => g.rsvp_status === "eingeladen").length,
      zugesagt: guests.filter((g) => g.rsvp_status === "zugesagt").length,
      abgesagt: guests.filter((g) => g.rsvp_status === "abgesagt").length,
      offen: guests.filter((g) => g.rsvp_status === "offen").length,
    },
    openTasks: openTasks.slice(0, 25).map((t) => ({ title: t.title, deadline: t.deadline, assignee: t.assignee_name, status: t.status })),
    taskCounts: { total: tasks.length, offen: openTasks.length, erledigt: tasks.length - openTasks.length },
    budget: {
      total: eventRes.data?.budget_total ?? null,
      planned: budgetItems.reduce((sum, i) => sum + Number(i.planned_amount ?? 0), 0),
      actual: budgetItems.reduce((sum, i) => sum + Number(i.actual_amount ?? 0), 0),
      byCategory: [...byCategory.entries()].map(([category, v]) => ({ category, ...v })),
    },
    food: {
      allergies: rsvps.map((r) => r.allergies).filter((a): a is string => !!a && a.trim().length > 0),
      preferences: rsvps.map((r) => r.food_preference).filter((p): p is string => !!p && p.trim().length > 0),
    },
    music: {
      total: musicCount.count ?? 0,
      top: (musicRes.data ?? []).map((m) => ({ title: m.song_title, artist: m.artist, status: m.status })),
    },
    wishlist: {
      total: wishlist.total,
      taken: wishlist.taken,
      openTitles: wishlist.items.filter((w) => w.state === "open").map((w) => w.title).slice(0, 20),
    },
    occasion: eventRes.data?.event_type,
    schedule: (scheduleRes.data ?? []).map((x) => ({ time: x.time_label, title: x.title })),
    giftNote: settingsRes.data?.gift_note ?? null,
    meals,
    vendors: (vendorsRes.data ?? []).slice(0, 30),
  };
}
