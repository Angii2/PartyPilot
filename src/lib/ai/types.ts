import type { EventType, MusicStatus, RsvpStatus, TaskStatus } from "@/types/database";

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

/**
 * Live status of one event, loaded fresh before every chatbot answer so Okti
 * can answer "Wie viele Gäste haben zugesagt?" from real data.
 */
export interface EventStatusSnapshot {
  today: string;
  daysUntilEvent: number | null;
  guests: { name: string; status: RsvpStatus; category: string | null }[];
  guestCounts: { total: number; eingeladen: number; zugesagt: number; abgesagt: number; offen: number };
  openTasks: { title: string; deadline: string | null; assignee: string | null; status: TaskStatus }[];
  taskCounts: { total: number; offen: number; erledigt: number };
  budget: { total: number | null; planned: number; actual: number; byCategory: { category: string; planned: number; actual: number }[] };
  food: { allergies: string[]; preferences: string[] };
  music: { total: number; top: { title: string; artist: string | null; status: MusicStatus }[] };
  wishlist: { total: number; taken: number; openTitles: string[] };
  /** Occasion, so Okti does not talk about a wishlist at a wedding or songs at a christening */
  occasion?: EventType;
  schedule?: { time: string; title: string }[];
  giftNote?: string | null;
  meals?: Record<string, number>;
  vendors?: { name: string; category: string; status: string }[];
}

export interface PilotSource {
  title: string;
  url: string;
}

export interface PilotChatAnswer {
  answer: string;
  /** Web pages the answer drew on; always shown as clickable links in the chat. */
  sources: PilotSource[];
  usedWebSearch: boolean;
}

export interface AiProvider {
  readonly name: string;
  generateEventPlan(context: EventContext): Promise<EventPlan>;
  generateRecommendations(context: EventContext): Promise<RecommendationItem[]>;
  generateShoppingList(context: EventContext): Promise<ShoppingListItem[]>;
  generateTaskList(context: EventContext): Promise<TaskSuggestion[]>;
  answerEventQuestion(context: EventContext, question: string, history: ChatMessage[]): Promise<string>;
  generateEventQuestions(context: Pick<EventContext, "eventType" | "answers">, freeTextDescription: string): Promise<GeneratedQuestion[]>;
  /** Okti, the chatbot: answers from the live event status and, where available, the web. */
  chatWithPilot(context: EventContext, status: EventStatusSnapshot, question: string, history: ChatMessage[]): Promise<PilotChatAnswer>;
}
