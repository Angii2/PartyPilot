import "server-only";
import type { AiProvider, ChatMessage, EventContext, EventStatusSnapshot } from "./types";
import { MockAiProvider } from "./providers/mockProvider";
import { AnthropicAiProvider } from "./providers/anthropicProvider";
import type { EventRow } from "@/types/database";

/**
 * Single entry point for every AI capability in Party Pilot (spec §25).
 * The rest of the app calls these functions and never talks to a provider
 * directly, so swapping AI_PROVIDER (mock -> anthropic -> anything else)
 * never touches calling code.
 */
function getProvider(): AiProvider {
  const providerName = process.env.AI_PROVIDER ?? "mock";
  if (providerName === "anthropic" && process.env.ANTHROPIC_API_KEY) {
    return new AnthropicAiProvider(process.env.ANTHROPIC_API_KEY, process.env.ANTHROPIC_MODEL);
  }
  return new MockAiProvider();
}

export function buildEventContext(
  event: EventRow,
  answers: Record<string, unknown>
): EventContext {
  return {
    eventId: event.id,
    eventType: event.event_type,
    customTypeLabel: event.custom_type_label,
    title: event.title,
    forWhom: (answers["for_whom"] as string) ?? null,
    date: event.date,
    location: event.location,
    guestCount: event.guest_count_estimate ?? (answers["guest_count"] as number) ?? null,
    budgetTotal: event.budget_total ?? (answers["budget"] as number) ?? null,
    answers,
  };
}

export const AiPlannerService = {
  providerName(): string {
    return getProvider().name;
  },
  generateEventPlan(ctx: EventContext) {
    return getProvider().generateEventPlan(ctx);
  },
  generateRecommendations(ctx: EventContext) {
    return getProvider().generateRecommendations(ctx);
  },
  generateShoppingList(ctx: EventContext) {
    return getProvider().generateShoppingList(ctx);
  },
  generateTaskList(ctx: EventContext) {
    return getProvider().generateTaskList(ctx);
  },
  answerEventQuestion(ctx: EventContext, question: string, history: ChatMessage[] = []) {
    return getProvider().answerEventQuestion(ctx, question, history);
  },
  generateEventQuestions(ctx: Pick<EventContext, "eventType" | "answers">, freeTextDescription: string) {
    return getProvider().generateEventQuestions(ctx, freeTextDescription);
  },
  chatWithPilot(ctx: EventContext, status: EventStatusSnapshot, question: string, history: ChatMessage[] = []) {
    return getProvider().chatWithPilot(ctx, status, question, history);
  },
};
