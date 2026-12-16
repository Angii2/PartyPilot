import "server-only";
import { createServiceRoleClient } from "@/lib/supabase/server";

/**
 * Deletes events for good: first their photo files in storage, then the
 * event rows (all event data is removed by ON DELETE CASCADE).
 * Callers must have checked that the events may be deleted.
 */
export async function deleteEventsCompletely(eventIds: string[]): Promise<number> {
  if (eventIds.length === 0) return 0;
  const supabase = createServiceRoleClient();

  const { data: photos } = await supabase.from("photos").select("storage_path").in("event_id", eventIds);
  const paths = (photos ?? []).map((p) => p.storage_path).filter(Boolean);
  for (let i = 0; i < paths.length; i += 100) {
    await supabase.storage.from("event-photos").remove(paths.slice(i, i + 100));
  }

  const { error } = await supabase.from("events").delete().in("id", eventIds);
  if (error) throw new Error(`Löschen fehlgeschlagen: ${error.message}`);
  return eventIds.length;
}
