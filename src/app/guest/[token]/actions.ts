"use server";

import { revalidatePath } from "next/cache";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { getGuestByToken } from "@/lib/guest/getGuestByToken";

export async function submitRsvpAction(rawToken: string, formData: FormData) {
  const session = await getGuestByToken(rawToken);
  if (!session) throw new Error("Ungültiger oder abgelaufener Link.");

  const supabase = createServiceRoleClient();
  const attendingValue = String(formData.get("attending") ?? "");
  const attending = attendingValue === "yes" ? true : attendingValue === "no" ? false : null;

  await supabase.from("rsvp_responses").upsert(
    {
      guest_id: session.guest.id,
      event_id: session.event.id,
      attending,
      plus_one_name: String(formData.get("plus_one_name") ?? "") || null,
      food_preference: String(formData.get("food_preference") ?? "") || null,
      allergies: String(formData.get("allergies") ?? "") || null,
      message: String(formData.get("message") ?? "") || null,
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

  const supabase = createServiceRoleClient();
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
