"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { deleteEventsCompletely } from "@/lib/data/deleteEvent";

export async function updateEventDetailsAction(eventId: string, formData: FormData) {
  const supabase = await createClient();
  await supabase
    .from("events")
    .update({
      title: String(formData.get("title") ?? "").trim() || "Meine Feier",
      date: String(formData.get("date") ?? "") || null,
      start_time: String(formData.get("start_time") ?? "") || null,
      location: String(formData.get("location") ?? "") || null,
      address: String(formData.get("address") ?? "") || null,
      guest_count_estimate: Number(formData.get("guest_count_estimate")) || null,
    })
    .eq("id", eventId);

  revalidatePath(`/dashboard/${eventId}`);
  revalidatePath(`/dashboard/${eventId}/settings`);
}

export async function updateEventSettingsAction(eventId: string, formData: FormData) {
  const supabase = await createClient();
  // Only the switches shown for this occasion are sent; the others stay as they are.
  type Toggle =
    | "guest_can_upload_photos"
    | "guest_can_suggest_songs"
    | "guest_can_see_task_list"
    | "guest_can_see_wishlist"
    | "guest_can_add_contributions"
    | "ask_meal_choice"
    | "ask_kids_pickup";
  const allowed = new Set<string>([
    "guest_can_upload_photos",
    "guest_can_suggest_songs",
    "guest_can_see_task_list",
    "guest_can_see_wishlist",
    "guest_can_add_contributions",
    "ask_meal_choice",
    "ask_kids_pickup",
  ]);
  const update: Partial<Record<Toggle, boolean>> = {};
  for (const field of formData.getAll("_fields")) {
    const name = String(field);
    if (allowed.has(name)) update[name as Toggle] = formData.get(name) === "on";
  }
  if (Object.keys(update).length === 0) return;
  await supabase.from("event_settings").update(update).eq("event_id", eventId);

  revalidatePath(`/dashboard/${eventId}/settings`);
}

/** Deletes the whole event incl. guests, photos and all answers (Art. 17 DSGVO). */
export async function deleteEventAction(eventId: string, confirmTitle: string) {
  const supabase = await createClient();
  // RLS: this only finds the event if the signed-in host owns it.
  const { data: event } = await supabase.from("events").select("id, title").eq("id", eventId).single();
  if (!event) throw new Error("Feier nicht gefunden.");
  if (confirmTitle.trim() !== event.title.trim()) throw new Error("Der Titel stimmt nicht überein.");

  await deleteEventsCompletely([event.id]);
  redirect("/plan");
}
