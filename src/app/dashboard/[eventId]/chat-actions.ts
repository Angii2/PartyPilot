"use server";

import { createClient } from "@/lib/supabase/server";
import { AiPlannerService, buildEventContext } from "@/lib/ai/aiPlannerService";
import { getEventAnswersMap } from "@/lib/data/events";
import type { ChatMessage } from "@/lib/ai/types";

export async function askAssistantAction(eventId: string, question: string, history: ChatMessage[]) {
  const supabase = await createClient();
  const { data: event, error } = await supabase.from("events").select("*").eq("id", eventId).single();
  if (error || !event) {
    throw new Error("Event nicht gefunden.");
  }

  const answers = await getEventAnswersMap(eventId);
  const context = buildEventContext(event, answers);
  return AiPlannerService.answerEventQuestion(context, question, history);
}
