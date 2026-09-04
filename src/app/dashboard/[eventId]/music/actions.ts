"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { MusicStatus } from "@/types/database";

export async function updateSongStatusAction(eventId: string, songId: string, status: MusicStatus) {
  const supabase = await createClient();
  await supabase.from("music_suggestions").update({ status }).eq("id", songId);
  revalidatePath(`/dashboard/${eventId}/music`);
  revalidatePath(`/dashboard/${eventId}/music/dj`);
}

export async function addSongAsHostAction(eventId: string, formData: FormData) {
  const supabase = await createClient();
  const songTitle = String(formData.get("song_title") ?? "").trim();
  if (!songTitle) return;

  await supabase.from("music_suggestions").insert({
    event_id: eventId,
    song_title: songTitle,
    artist: String(formData.get("artist") ?? "") || null,
    message: String(formData.get("message") ?? "") || null,
    requested_by_name: "Gastgeber",
    status: "wunsch",
  });

  revalidatePath(`/dashboard/${eventId}/music`);
}

export async function deleteSongAction(eventId: string, songId: string) {
  const supabase = await createClient();
  await supabase.from("music_suggestions").delete().eq("id", songId);
  revalidatePath(`/dashboard/${eventId}/music`);
}
