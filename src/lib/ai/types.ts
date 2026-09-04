import type { EventType } from "@/types/database";

/**
 * Everything the AI is allowed to reason about for one event. Built from
 * `events` + `event_answers` server-side before every AI call so the
 * assistant never has to re-ask information the host already gave
 * (spec §5: "Sie soll nicht jedes Mal alle Informationen neu abfragen.").
 */
export interface EventContext {
  eventId: string;
  eventType: EventType;
  customTypeLabel?: string | null;
  title: string;
  forWhom?: string | null;
  date?: string | null;
  location?: string | null;
  guestCount?: number | null;
  budgetTotal?: number | null;
  answers: Record<string, unknown>;
}

export interface RecommendationItem {
  category: "ablauf" | "spiele" | "deko" | "essen" | "einkauf" | "budget" | "sonstiges";
  title: string;
  body: string;
}

export interface ShoppingListItem {
  category: string;
  name: string;
  quantity?: string;
}

export interface TaskSuggestion {
  title: string;
  description?: string;
  daysBeforeEvent?: number;
}

export interface PlanPhase {
  label: string;
  daysBeforeEvent: number;
  tasks: string[];
}

export interface EventPlan {
  phases: PlanPhase[];
  recommendations: RecommendationItem[];
}

export interface GeneratedQuestion {
  question: string;
  type: "text" | "number" | "select" | "multiselect" | "boolean" | "date";
  options?: string[];
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AiProvider {
  readonly name: string;
  generateEventPlan(context: EventContext): Promise<EventPlan>;
  generateRecommendations(context: EventContext): Promise<RecommendationItem[]>;
  generateShoppingList(context: EventContext): Promise<ShoppingListItem[]>;
  generateTaskList(context: EventContext): Promise<TaskSuggestion[]>;
  answerEventQuestion(context: EventContext, question: string, history: ChatMessage[]): Promise<string>;
  generateEventQuestions(context: Pick<EventContext, "eventType" | "answers">, freeTextDescription: string): Promise<GeneratedQuestion[]>;
}
