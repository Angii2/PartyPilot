"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function createPostAction(eventId: string, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const message = String(formData.get("message") ?? "").trim();
  if (!message) return;

  await supabase.from("event_posts").insert({
    event_id: eventId,
    author_id: user?.id ?? null,
    message,
    emoji: String(formData.get("emoji") ?? "") || null,
  });

  revalidatePath(`/dashboard/${eventId}/feed`);
}

export async function deletePostAction(eventId: string, postId: string) {
  const supabase = await createClient();
  await supabase.from("event_posts").delete().eq("id", postId);
  revalidatePath(`/dashboard/${eventId}/feed`);
}
