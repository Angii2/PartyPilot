"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

function clean(value: FormDataEntryValue | null, max: number): string | null {
  const text = String(value ?? "").trim().slice(0, max);
  return text.length > 0 ? text : null;
}

export async function saveGuestInfoAction(eventId: string, formData: FormData) {
  const supabase = await createClient();
  const update: {
    gift_note?: string | null;
    dresscode?: string | null;
    accommodation_note?: string | null;
    arrival_note?: string | null;
    unplugged_ceremony?: boolean;
  } = {};
  const fields = new Set(formData.getAll("_fields").map(String));
  if (fields.has("gift_note")) update.gift_note = clean(formData.get("gift_note"), 1000);
  if (fields.has("dresscode")) update.dresscode = clean(formData.get("dresscode"), 300);
  if (fields.has("accommodation_note")) update.accommodation_note = clean(formData.get("accommodation_note"), 1500);
  if (fields.has("arrival_note")) update.arrival_note = clean(formData.get("arrival_note"), 1500);
  if (fields.has("unplugged_ceremony")) update.unplugged_ceremony = formData.get("unplugged_ceremony") === "on";

  await supabase.from("event_settings").update(update).eq("event_id", eventId);
  revalidatePath(`/dashboard/${eventId}/info`);
}

export async function addScheduleItemAction(eventId: string, timeLabel: string, title: string) {
  const t = title.trim().slice(0, 200);
  if (!t) return;
  const supabase = await createClient();
  const { count } = await supabase
    .from("event_schedule")
    .select("id", { count: "exact", head: true })
    .eq("event_id", eventId);
  await supabase.from("event_schedule").insert({
    event_id: eventId,
    time_label: timeLabel.trim().slice(0, 20),
    title: t,
    sort_order: count ?? 0,
  });
  revalidatePath(`/dashboard/${eventId}/info`);
}

export async function deleteScheduleItemAction(eventId: string, itemId: string) {
  const supabase = await createClient();
  await supabase.from("event_schedule").delete().eq("id", itemId).eq("event_id", eventId);
  revalidatePath(`/dashboard/${eventId}/info`);
}

export async function applyScheduleTemplateAction(eventId: string, items: { time: string; title: string }[]) {
  const supabase = await createClient();
  await supabase.from("event_schedule").insert(
    items.slice(0, 20).map((item, i) => ({
      event_id: eventId,
      time_label: item.time.slice(0, 20),
      title: item.title.slice(0, 200),
      sort_order: i,
    }))
  );
  revalidatePath(`/dashboard/${eventId}/info`);
}
