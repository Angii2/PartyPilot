"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function deletePhotoAction(eventId: string, photoId: string, storagePath: string) {
  const supabase = await createClient();
  await supabase.storage.from("event-photos").remove([storagePath]);
  await supabase.from("photos").delete().eq("id", photoId);
  revalidatePath(`/dashboard/${eventId}/photos`);
}
