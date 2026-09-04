"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { buildGuestLink, generateGuestToken, hashGuestToken } from "@/lib/guestToken";
import type { RsvpStatus } from "@/types/database";

export async function createGuestAction(eventId: string, formData: FormData): Promise<{ link: string }> {
  const supabase = await createClient();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) throw new Error("Name ist erforderlich.");

  const { data: guest, error } = await supabase
    .from("guests")
    .insert({
      event_id: eventId,
      name,
      email: String(formData.get("email") ?? "") || null,
      phone: String(formData.get("phone") ?? "") || null,
      category: String(formData.get("category") ?? "") || null,
      plus_one_allowed: formData.get("plus_one_allowed") === "on",
      rsvp_status: "eingeladen",
      invitation_sent: false,
    })
    .select()
    .single();

  if (error || !guest) throw new Error("Gast konnte nicht angelegt werden.");

  const rawToken = generateGuestToken();
  await supabase.from("guest_tokens").insert({
    guest_id: guest.id,
    token_hash: hashGuestToken(rawToken),
  });

  revalidatePath(`/dashboard/${eventId}/guests`);
  revalidatePath(`/dashboard/${eventId}`);

  return { link: buildGuestLink(rawToken) };
}

export async function regenerateGuestLinkAction(eventId: string, guestId: string): Promise<{ link: string }> {
  const supabase = await createClient();

  // Invalidate previous links for this guest before issuing a new one.
  await supabase.from("guest_tokens").delete().eq("guest_id", guestId);

  const rawToken = generateGuestToken();
  await supabase.from("guest_tokens").insert({
    guest_id: guestId,
    token_hash: hashGuestToken(rawToken),
  });

  revalidatePath(`/dashboard/${eventId}/guests`);
  return { link: buildGuestLink(rawToken) };
}

export async function updateGuestStatusAction(eventId: string, guestId: string, status: RsvpStatus) {
  const supabase = await createClient();
  await supabase.from("guests").update({ rsvp_status: status }).eq("id", guestId);
  revalidatePath(`/dashboard/${eventId}/guests`);
  revalidatePath(`/dashboard/${eventId}`);
}

export async function markInvitationSentAction(eventId: string, guestId: string, sent: boolean) {
  const supabase = await createClient();
  await supabase.from("guests").update({ invitation_sent: sent }).eq("id", guestId);
  revalidatePath(`/dashboard/${eventId}/guests`);
}

export async function deleteGuestAction(eventId: string, guestId: string) {
  const supabase = await createClient();
  await supabase.from("guests").delete().eq("id", guestId);
  revalidatePath(`/dashboard/${eventId}/guests`);
  revalidatePath(`/dashboard/${eventId}`);
}
