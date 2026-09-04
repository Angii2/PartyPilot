import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { EventRow } from "@/types/database";

export async function getEventForHost(eventId: string): Promise<EventRow> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("events").select("*").eq("id", eventId).single();

  if (error || !data) {
    notFound();
  }

  return data;
}

export async function getEventAnswersMap(eventId: string): Promise<Record<string, unknown>> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("event_answers")
    .select("question_key, answer")
    .eq("event_id", eventId);

  const map: Record<string, unknown> = {};
  for (const row of data ?? []) {
    if (row.question_key) map[row.question_key] = row.answer;
  }
  return map;
}
