import { NextResponse } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { deleteEventsCompletely } from "@/lib/data/deleteEvent";
import { RETENTION, retentionCutoff } from "@/lib/retention";

export const dynamic = "force-dynamic";

/**
 * Daily clean-up (see vercel.json): removes sensitive guest data and, later,
 * whole events after their party date. Vercel Cron sends
 * "Authorization: Bearer <CRON_SECRET>"; without that secret the route
 * refuses to run.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const supabase = createServiceRoleClient();
  const sensitiveCutoff = retentionCutoff(RETENTION.sensitiveDays);
  const eventCutoff = retentionCutoff(RETENTION.eventDays);

  // 1. Sensitive guest details of parties that are over
  const { data: pastEvents } = await supabase.from("events").select("id").lt("date", sensitiveCutoff);
  const pastIds = (pastEvents ?? []).map((e) => e.id);
  if (pastIds.length > 0) {
    await supabase.from("rsvp_responses").update({ allergies: null, food_preference: null, message: null, pickup_info: null, emergency_contact: null }).in("event_id", pastIds);
    await supabase.from("guests").update({ email: null, phone: null }).in("event_id", pastIds);
    const { data: guestRows } = await supabase.from("guests").select("id").in("event_id", pastIds);
    const guestIds = (guestRows ?? []).map((g) => g.id);
    for (let i = 0; i < guestIds.length; i += 200) {
      await supabase.from("guest_tokens").delete().in("guest_id", guestIds.slice(i, i + 200));
    }
  }

  // 2. Whole events long after the party
  const { data: oldEvents } = await supabase.from("events").select("id").lt("date", eventCutoff);
  const deleted = await deleteEventsCompletely((oldEvents ?? []).map((e) => e.id));

  return NextResponse.json({ sensitiveCleaned: pastIds.length, eventsDeleted: deleted, sensitiveCutoff, eventCutoff });
}
