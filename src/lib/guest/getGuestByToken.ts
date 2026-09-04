import "server-only";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { hashGuestToken } from "@/lib/guestToken";
import type { EventRow, GuestRow } from "@/types/database";

export interface GuestSession {
  guest: GuestRow;
  event: EventRow;
}

/**
 * Resolves a raw guest token (from the URL) to the guest + event it grants
 * access to. Every guest-facing page/action calls this first and scopes all
 * further reads/writes to the returned ids - the token is the only proof of
 * identity a guest ever has (spec §21/§24).
 */
export async function getGuestByToken(rawToken: string): Promise<GuestSession | null> {
  if (!rawToken || rawToken.length < 16) return null;

  const supabase = createServiceRoleClient();
  const tokenHash = hashGuestToken(rawToken);

  const { data: tokenRow } = await supabase
    .from("guest_tokens")
    .select("guest_id, expires_at")
    .eq("token_hash", tokenHash)
    .single();

  if (!tokenRow) return null;
  if (tokenRow.expires_at && new Date(tokenRow.expires_at) < new Date()) return null;

  const { data: guest } = await supabase
    .from("guests")
    .select("*")
    .eq("id", tokenRow.guest_id)
    .single();

  if (!guest) return null;

  const { data: event } = await supabase.from("events").select("*").eq("id", guest.event_id).single();
  if (!event) return null;

  return { guest, event };
}
