"use server";

import { AiPlannerService } from "@/lib/ai/aiPlannerService";
import { demoContext, demoSnapshot, isDemoEnabled } from "@/lib/demo/data";
import type { ChatMessage, PilotChatAnswer } from "@/lib/ai/types";

/** Okti in the demo: real provider (incl. web search if configured), sample event data. */
export async function demoAskAction(question: string, history: ChatMessage[]): Promise<PilotChatAnswer> {
  if (!isDemoEnabled()) throw new Error("Demo ist deaktiviert.");
  const text = question.trim().slice(0, 1000);
  const safeHistory = history.slice(-12).map((m) => ({ role: m.role, content: String(m.content).slice(0, 4000) }));
  return AiPlannerService.chatWithPilot(demoContext(), demoSnapshot(), text, safeHistory);
}
