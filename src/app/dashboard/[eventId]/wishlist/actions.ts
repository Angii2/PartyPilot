"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { parseEuroToCents, safeWishUrl } from "@/lib/wishlist";

function refresh(eventId: string) {
  revalidatePath(`/dashboard/${eventId}/wishlist`);
  revalidatePath(`/dashboard/${eventId}`);
}

export async function addWishAction(eventId: string, formData: FormData) {
  const title = String(formData.get("title") ?? "").trim().slice(0, 200);
  if (!title) return;
  const isGroupGift = formData.get("is_group_gift") === "on";
  const price = parseEuroToCents(formData.get("price"));

  const supabase = await createClient();
  await supabase.from("wishlist_items").insert({
    event_id: eventId,
    title,
    description: String(formData.get("description") ?? "").trim().slice(0, 1000) || null,
    url: safeWishUrl(formData.get("url")),
    price_cents: price,
    is_group_gift: isGroupGift,
    target_cents: isGroupGift ? price : null,
  });
  refresh(eventId);
}

export async function deleteWishAction(eventId: string, itemId: string) {
  const supabase = await createClient();
  await supabase.from("wishlist_items").delete().eq("id", itemId).eq("event_id", eventId);
  refresh(eventId);
}

export async function clearReservationsAction(eventId: string, itemId: string) {
  const supabase = await createClient();
  await supabase.from("wishlist_reservations").delete().eq("item_id", itemId).eq("event_id", eventId);
  refresh(eventId);
}

export async function setSurpriseModeAction(eventId: string, enabled: boolean) {
  const supabase = await createClient();
  await supabase.from("event_settings").update({ wishlist_surprise_mode: enabled }).eq("event_id", eventId);
  refresh(eventId);
}
