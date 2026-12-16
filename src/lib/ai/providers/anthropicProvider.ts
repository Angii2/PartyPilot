import "server-only";
import type {
  AiProvider,
  ChatMessage,
  EventContext,
  EventPlan,
  GeneratedQuestion,
  RecommendationItem,
  ShoppingListItem,
  TaskSuggestion,
} from "../types";
import { MockAiProvider } from "./mockProvider";

const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages";

function contextBlock(ctx: EventContext): string {
  return [
    `Eventtyp: ${ctx.customTypeLabel ?? ctx.eventType}`,
    `Titel: ${ctx.title}`,
    ctx.forWhom ? `Für: ${ctx.forWhom}` : null,
    ctx.date ? `Datum: ${ctx.date}` : null,
    ctx.location ? `Location: ${ctx.location}` : null,
    ctx.guestCount ? `Gäste: ${ctx.guestCount}` : null,
    ctx.budgetTotal ? `Budget: ${ctx.budgetTotal} €` : null,
    `Weitere Angaben: ${JSON.stringify(ctx.answers)}`,
  ]
    .filter(Boolean)
    .join("\n");
}

const SYSTEM_PROMPT = `Du bist Party Pilot, der freundliche KI-Planungsassistent der App Party Pilot für private Feiern (keine Hochzeiten).
Du erhältst strukturierte Eventdaten als Kontext. Antworte immer auf Deutsch, konkret und alltagstauglich.
Gib Empfehlungen immer als Vorschlag/Richtwert aus, nie als feststehende Tatsache oder Garantie.
Erfinde niemals lokale Anbieter, Adressen, Preise oder Verfügbarkeiten - dafür gibt es eine separate Karten-/Places-Suche.
Wenn ein JSON-Format verlangt wird, antworte AUSSCHLIESSLICH mit validem JSON ohne Erklärtext drumherum.`;

/**
 * Real LLM-backed provider. Talks to the Anthropic Messages API directly
 * (no SDK dependency needed) so it stays a thin, swappable adapter behind
 * the AiProvider interface - the rest of the app never talks to Anthropic
 * directly. Falls back to the mock provider's shape on any parse failure so
 * a flaky response never breaks the UI.
 */
export class AnthropicAiProvider implements AiProvider {
  readonly name = "anthropic";
  private readonly apiKey: string;
  private readonly model: string;
  private readonly fallback = new MockAiProvider();

  constructor(apiKey: string, model = "claude-sonnet-5") {
    this.apiKey = apiKey;
    this.model = model;
  }

  private async complete(prompt: string, maxTokens = 1024): Promise<string> {
    const res = await fetch(ANTHROPIC_API_URL, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": this.apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: this.model,
        max_tokens: maxTokens,
        system: SYSTEM_PROMPT,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!res.ok) {
      throw new Error(`Anthropic API error ${res.status}: ${await res.text()}`);
    }

    const data = (await res.json()) as { content: { type: string; text?: string }[] };
    return data.content.find((b) => b.type === "text")?.text ?? "";
  }

  private parseJson<T>(raw: string): T | null {
    try {
      const match = raw.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
      return JSON.parse(match ? match[0] : raw) as T;
    } catch {
      return null;
    }
  }

  async generateEventPlan(ctx: EventContext): Promise<EventPlan> {
    try {
      const raw = await this.complete(
        `Erstelle einen Partyplan für folgendes Event.\n${contextBlock(ctx)}\n\nAntworte als JSON: {"phases":[{"label":string,"daysBeforeEvent":number,"tasks":string[]}],"recommendations":[{"category":"ablauf"|"spiele"|"deko"|"essen"|"einkauf"|"budget"|"sonstiges","title":string,"body":string}]}`
      );
      const parsed = this.parseJson<EventPlan>(raw);
      if (parsed?.phases && parsed?.recommendations) return parsed;
    } catch {
      // fall through to mock
    }
    return this.fallback.generateEventPlan(ctx);
  }

  async generateRecommendations(ctx: EventContext): Promise<RecommendationItem[]> {
    try {
      const raw = await this.complete(
        `Gib 4-6 kurze Empfehlungen für folgendes Event als JSON-Array zurück.\n${contextBlock(ctx)}\n\nFormat: [{"category":"ablauf"|"spiele"|"deko"|"essen"|"einkauf"|"budget"|"sonstiges","title":string,"body":string}]`
      );
      const parsed = this.parseJson<RecommendationItem[]>(raw);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      // fall through to mock
    }
    return this.fallback.generateRecommendations(ctx);
  }

  async generateShoppingList(ctx: EventContext): Promise<ShoppingListItem[]> {
    try {
      const raw = await this.complete(
        `Erstelle eine Einkaufsliste (Getränke, Essen, Deko, Sonstiges) für folgendes Event als JSON-Array.\n${contextBlock(ctx)}\n\nFormat: [{"category":string,"name":string,"quantity":string}]`
      );
      const parsed = this.parseJson<ShoppingListItem[]>(raw);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      // fall through to mock
    }
    return this.fallback.generateShoppingList(ctx);
  }

  async generateTaskList(ctx: EventContext): Promise<TaskSuggestion[]> {
    try {
      const raw = await this.complete(
        `Erstelle eine Aufgabenliste mit ungefährem Vorlauf in Tagen vor dem Event, als JSON-Array.\n${contextBlock(ctx)}\n\nFormat: [{"title":string,"description":string,"daysBeforeEvent":number}]`
      );
      const parsed = this.parseJson<TaskSuggestion[]>(raw);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      // fall through to mock
    }
    return this.fallback.generateTaskList(ctx);
  }

  async answerEventQuestion(ctx: EventContext, question: string, history: ChatMessage[]): Promise<string> {
    try {
      const historyText = history.map((m) => `${m.role === "user" ? "Gastgeber" : "Assistent"}: ${m.content}`).join("\n");
      const raw = await this.complete(
        `Eventkontext:\n${contextBlock(ctx)}\n\nBisheriger Chatverlauf:\n${historyText}\n\nFrage des Gastgebers: ${question}\n\nAntworte hilfreich, konkret und kurz auf Deutsch.`,
        600
      );
      if (raw.trim()) return raw.trim();
    } catch {
      // fall through to mock
    }
    return this.fallback.answerEventQuestion(ctx, question, history);
  }

  async generateEventQuestions(
    ctx: Pick<EventContext, "eventType" | "answers">,
    freeTextDescription: string
  ): Promise<GeneratedQuestion[]> {
    try {
      const raw = await this.complete(
        `Ein Gastgeber plant eine Feier vom Typ "Sonstiges" und beschreibt sie so: "${freeTextDescription}".\nSchlage 2-5 zusätzliche, sinnvolle Fragen vor, um den Plan zu personalisieren. Antworte als JSON-Array.\nFormat: [{"question":string,"type":"text"|"number"|"select"|"multiselect"|"boolean"|"date","options":string[]}]`
      );
      const parsed = this.parseJson<GeneratedQuestion[]>(raw);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      // fall through to mock
    }
    return this.fallback.generateEventQuestions(ctx, freeTextDescription);
  }
}
