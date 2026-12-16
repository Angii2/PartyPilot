"use server";

import { revalidatePath } from "next/cache";
import { getOccasion, offers } from "@/lib/events/occasions";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { getGuestByToken } from "@/lib/guest/getGuestByToken";

export async function submitRsvpAction(rawToken: string, formData: FormData) {
  const session = await getGuestByToken(rawToken);
  if (!session) throw new Error("Ungültiger oder abgelaufener Link.");

  const supabase = createServiceRoleClient();
  const attendingValue = String(formData.get("attending") ?? "");
  const attending = attendingValue === "yes" ? true : attendingValue === "no" ? false : null;

  const { data: settings } = await supabase
    .from("event_settings")
    .select("ask_meal_choice, ask_kids_pickup")
    .eq("event_id", session.event.id)
    .maybeSingle();
  const occasion = getOccasion(session.event.event_type);
  const mealRaw = String(formData.get("meal_choice") ?? "");
  const mealChoice =
    attending && settings?.ask_meal_choice && occasion.mealOptions.includes(mealRaw) ? mealRaw : null;
  const askPickup = Boolean(attending && settings?.ask_kids_pickup && offers(session.event.event_type, "kidsPickup"));

  await supabase.from("rsvp_responses").upsert(
    {
      guest_id: session.guest.id,
      event_id: session.event.id,
      attending,
      plus_one_name: String(formData.get("plus_one_name") ?? "") || null,
      food_preference: String(formData.get("food_preference") ?? "") || null,
      // Allergies are health data (Art. 9 DSGVO): only stored with explicit consent.
      allergies: formData.get("health_consent") === "on" ? String(formData.get("allergies") ?? "").trim() || null : null,
      message: String(formData.get("message") ?? "") || null,
      meal_choice: mealChoice,
      pickup_info: askPickup ? String(formData.get("pickup_info") ?? "").trim().slice(0, 200) || null : null,
      emergency_contact: askPickup ? String(formData.get("emergency_contact") ?? "").trim().slice(0, 200) || null : null,
    },
    { onConflict: "guest_id" }
  );

  await supabase
    .from("guests")
    .update({ rsvp_status: attending === true ? "zugesagt" : attending === false ? "abgesagt" : "offen" })
    .eq("id", session.guest.id);

  revalidatePath(`/guest/${rawToken}`);
}

export async function addGuestSongWishAction(rawToken: string, formData: FormData) {
  const session = await getGuestByToken(rawToken);
  if (!session) throw new Error("Ungültiger oder abgelaufener Link.");

  const songTitle = String(formData.get("song_title") ?? "").trim();
  if (!songTitle) return;
  if (!offers(session.event.event_type, "songs")) return;

  const supabase = createServiceRoleClient();
  const { data: songSettings } = await supabase
    .from("event_settings")
    .select("guest_can_suggest_songs")
    .eq("event_id", session.event.id)
    .maybeSingle();
  if (!songSettings?.guest_can_suggest_songs) return;
  await supabase.from("music_suggestions").insert({
    event_id: session.event.id,
    guest_id: session.guest.id,
    requested_by_name: session.guest.name,
    song_title: songTitle,
    artist: String(formData.get("artist") ?? "") || null,
    message: String(formData.get("message") ?? "") || null,
    status: "wunsch",
  });

  revalidatePath(`/guest/${rawToken}`);
}

export async function uploadGuestPhotoAction(rawToken: string, formData: FormData) {
  const session = await getGuestByToken(rawToken);
  if (!session) throw new Error("Ungültiger oder abgelaufener Link.");

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return;

  const supabase = createServiceRoleClient();
  const path = `${session.event.id}/${crypto.randomUUID()}-${file.name}`;
  const { error: uploadError } = await supabase.storage.from("event-photos").upload(path, file);
  if (uploadError) throw new Error("Foto konnte nicht hochgeladen werden.");

  await supabase.from("photos").insert({
    event_id: session.event.id,
    uploaded_by_guest_id: session.guest.id,
    storage_path: path,
  });

  revalidatePath(`/guest/${rawToken}`);
}

export async function claimTaskAction(rawToken: string, taskId: string, claim: boolean) {
  const session = await getGuestByToken(rawToken);
  if (!session) throw new Error("Ungültiger oder abgelaufener Link.");

  const supabase = createServiceRoleClient();
  // Guests may only ever change the assignment of tasks belonging to their
  // own event - enforced explicitly here since this write uses the
  // service-role client and therefore bypasses RLS.
  await supabase
    .from("tasks")
    .update({
      assignee_guest_id: claim ? session.guest.id : null,
      assignee_name: claim ? session.guest.name : null,
    })
    .eq("id", taskId)
    .eq("event_id", session.event.id);

  revalidatePath(`/guest/${rawToken}`);
}

async function wishlistGuard(rawToken: string, itemId: string) {
  const session = await getGuestByToken(rawToken);
  if (!session) throw new Error("Ungültiger oder abgelaufener Link.");
  const supabase = createServiceRoleClient();
  const [{ data: settings }, { data: item }] = await Promise.all([
    supabase.from("event_settings").select("guest_can_see_wishlist").eq("event_id", session.event.id).maybeSingle(),
    supabase.from("wishlist_items").select("*").eq("id", itemId).eq("event_id", session.event.id).maybeSingle(),
  ]);
  if (!offers(session.event.event_type, "wishlist") || !settings || settings.guest_can_see_wishlist === false) {
    throw new Error("Die Wunschliste ist nicht freigegeben.");
  }
  if (!item) throw new Error("Diesen Wunsch gibt es nicht mehr.");
  return { session, supabase, item };
}

/**
 * Reserves a wish for the guest behind the token. For a group gift the
 * guest pledges an amount instead. Returns a message for the UI rather than
 * throwing when someone else was faster.
 */
export async function reserveWishAction(
  rawToken: string,
  itemId: string,
  amountEuro?: string
): Promise<{ ok: boolean; message?: string }> {
  const { session, supabase, item } = await wishlistGuard(rawToken, itemId);

  let amountCents: number | null = null;
  if (item.is_group_gift) {
    const n = Number(String(amountEuro ?? "").replace(",", "."));
    if (!Number.isFinite(n) || n <= 0 || n > 100_000) return { ok: false, message: "Bitte einen Betrag angeben." };
    amountCents = Math.round(n * 100);
  }

  const { error } = await supabase.from("wishlist_reservations").upsert(
    { item_id: item.id, event_id: session.event.id, guest_id: session.guest.id, amount_cents: amountCents },
    { onConflict: "item_id,guest_id" }
  );
  revalidatePath(`/guest/${rawToken}`);
  if (error) return { ok: false, message: "Schade – das hat gerade jemand anderes reserviert." };
  return { ok: true };
}

export async function releaseWishAction(rawToken: string, itemId: string) {
  const { session, supabase, item } = await wishlistGuard(rawToken, itemId);
  await supabase.from("wishlist_reservations").delete().eq("item_id", item.id).eq("guest_id", session.guest.id);
  revalidatePath(`/guest/${rawToken}`);
}

const CONTRIBUTION_KINDS = ["rede", "spiel", "musik", "video", "ueberraschung", "sonstiges"] as const;

/** Wedding guests register a speech, game or surprise so the couple's planners can plan the evening. */
export async function addContributionAction(rawToken: string, formData: FormData) {
  const session = await getGuestByToken(rawToken);
  if (!session) throw new Error("Ungültiger oder abgelaufener Link.");
  if (!offers(session.event.event_type, "contributions")) return;

  const supabase = createServiceRoleClient();
  const { data: settings } = await supabase
    .from("event_settings")
    .select("guest_can_add_contributions")
    .eq("event_id", session.event.id)
    .maybeSingle();
  if (!settings?.guest_can_add_contributions) return;

  const kindRaw = String(formData.get("kind") ?? "");
  const kind = (CONTRIBUTION_KINDS as readonly string[]).includes(kindRaw)
    ? (kindRaw as (typeof CONTRIBUTION_KINDS)[number])
    : "sonstiges";
  const description = String(formData.get("description") ?? "").trim().slice(0, 500);
  if (!description) return;
  const minutes = Number(formData.get("duration_minutes"));

  await supabase.from("program_contributions").insert({
    event_id: session.event.id,
    guest_id: session.guest.id,
    kind,
    description,
    duration_minutes: Number.isFinite(minutes) && minutes >= 1 && minutes <= 120 ? Math.round(minutes) : null,
  });
  revalidatePath(`/guest/${rawToken}`);
}
