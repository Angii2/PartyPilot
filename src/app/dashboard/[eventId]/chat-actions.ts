"use server";

import { createClient } from "@/lib/supabase/server";
import { AiPlannerService, buildEventContext } from "@/lib/ai/aiPlannerService";
import { getEventAnswersMap } from "@/lib/data/events";
import { getEventStatusSnapshot } from "@/lib/data/eventStatus";
import type { ChatMessage, PilotChatAnswer } from "@/lib/ai/types";

const MAX_QUESTION_LENGTH = 1000;

/**
 * Okti, the octopus chatbot. Loads the event and its live status with the
 * host's own session (RLS keeps other people's events out), then lets the
 * AI provider answer - from the status, or with a web search for things
 * like opening hours.
 */
export async function askPilotAction(eventId: string, question: string, history: ChatMessage[]): Promise<PilotChatAnswer> {
  const text = question.trim().slice(0, MAX_QUESTION_LENGTH);
  if (!text) return { answer: "Frag mich einfach etwas zu deiner Feier!", sources: [], usedWebSearch: false };

  const supabase = await createClient();
  const { data: event, error } = await supabase.from("events").select("*").eq("id", eventId).single();
  if (error || !event) {
    throw new Error("Event nicht gefunden.");
  }

  const [answers, status] = await Promise.all([getEventAnswersMap(eventId), getEventStatusSnapshot(eventId, event.date)]);
  const context = buildEventContext(event, answers);
  const safeHistory = history
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-12)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }));

  return AiPlannerService.chatWithPilot(context, status, text, safeHistory);
}
