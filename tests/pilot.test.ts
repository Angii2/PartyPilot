import { describe, expect, it } from "vitest";
import {
  answerStatusQuestionLocally,
  formatStatusForPrompt,
  looksLikeWebQuestion,
  parsePilotResponse,
  toApiMessages,
} from "@/lib/ai/pilot";
import { MockAiProvider } from "@/lib/ai/providers/mockProvider";
import type { EventContext, EventStatusSnapshot } from "@/lib/ai/types";

function snapshot(overrides: Partial<EventStatusSnapshot> = {}): EventStatusSnapshot {
  return {
    today: "2027-03-01",
    daysUntilEvent: 12,
    guests: [
      { name: "Mia", status: "zugesagt", category: "Freunde" },
      { name: "Jonas", status: "zugesagt", category: null },
      { name: "Noah", status: "eingeladen", category: null },
      { name: "Ella", status: "abgesagt", category: null },
    ],
    guestCounts: { total: 4, eingeladen: 1, zugesagt: 2, abgesagt: 1, offen: 0 },
    openTasks: [
      { title: "Torte bestellen", deadline: "2027-03-06", assignee: "Thomas", status: "offen" },
      { title: "Deko kaufen", deadline: null, assignee: null, status: "in_bearbeitung" },
    ],
    taskCounts: { total: 5, offen: 2, erledigt: 3 },
    budget: { total: 300, planned: 280, actual: 180, byCategory: [{ category: "Essen", planned: 150, actual: 120 }] },
    food: { allergies: ["Nüsse"], preferences: ["vegetarisch"] },
    music: { total: 2, top: [{ title: "Fliegerlied", artist: "Donikkl", status: "wunsch" }] },
    wishlist: { total: 3, taken: 1, openTitles: ["Fahrradhelm", "Malkasten"] },
    ...overrides,
  };
}

describe("answerStatusQuestionLocally", () => {
  it("lists who said yes and who has not answered", () => {
    const a = answerStatusQuestionLocally(snapshot(), "Wer hat schon zugesagt?")!;
    expect(a).toContain("2 zugesagt");
    expect(a).toContain("Mia");
    expect(a).toContain("Noah");
    expect(a).toContain("Abgesagt: Ella");
  });

  it("names the next open tasks", () => {
    const a = answerStatusQuestionLocally(snapshot(), "Welche Aufgaben sind offen?")!;
    expect(a).toContain("2 Aufgaben sind offen");
    expect(a).toContain("Torte bestellen (bis 2027-03-06) – Thomas");
  });

  it("computes what is left of the budget", () => {
    const a = answerStatusQuestionLocally(snapshot(), "Wie steht das Budget?")!;
    expect(a).toContain("noch 120 € übrig");
    expect(a).toContain("„Essen“");
  });

  it("reports the wishlist", () => {
    const a = answerStatusQuestionLocally(snapshot(), "Welche Geschenke sind noch offen?")!;
    expect(a).toContain("1 von 3 Geschenken");
    expect(a).toContain("Fahrradhelm, Malkasten");
  });

  it("reports allergies", () => {
    expect(answerStatusQuestionLocally(snapshot(), "Gibt es Allergien?")).toContain("Nüsse");
  });

  it("returns null for questions it cannot answer from data", () => {
    expect(answerStatusQuestionLocally(snapshot(), "Wann hat die Konditorei offen?")).toBeNull();
  });
});

describe("looksLikeWebQuestion", () => {
  it("detects opening-hours and similar questions", () => {
    expect(looksLikeWebQuestion("Öffnungszeiten der Konditorei Zuckerwerk?")).toBe(true);
    expect(looksLikeWebQuestion("Wie wird das Wetter am Samstag?")).toBe(true);
    expect(looksLikeWebQuestion("Wer hat zugesagt?")).toBe(false);
  });
});

describe("toApiMessages", () => {
  it("drops a leading greeting, merges repeated roles and ends with the question", () => {
    const msgs = toApiMessages(
      [
        { role: "assistant", content: "Hallo!" },
        { role: "user", content: "Erste Frage" },
        { role: "assistant", content: "Antwort" },
        { role: "assistant", content: "Nachtrag" },
      ],
      "Zweite Frage"
    );
    expect(msgs.map((m) => m.role)).toEqual(["user", "assistant", "user"]);
    expect(msgs[1]?.content).toBe("Antwort\n\nNachtrag");
    expect(msgs[2]?.content).toBe("Zweite Frage");
  });
});

describe("parsePilotResponse", () => {
  it("joins text and collects unique cited sources", () => {
    const res = parsePilotResponse([
      { type: "server_tool_use" },
      { type: "web_search_tool_result" },
      {
        type: "text",
        text: "Die Konditorei hat Sa 8–17 Uhr offen.",
        citations: [
          { type: "web_search_result_location", url: "https://example.at/kontakt", title: "Kontakt" },
          { type: "web_search_result_location", url: "https://example.at/kontakt", title: "Kontakt" },
        ],
      },
      { type: "text", text: " Bitte vorher anrufen.", citations: [{ url: "https://www.maps.example.com/x" }] },
    ]);
    expect(res.usedWebSearch).toBe(true);
    expect(res.answer).toBe("Die Konditorei hat Sa 8–17 Uhr offen. Bitte vorher anrufen.");
    expect(res.sources).toEqual([
      { url: "https://example.at/kontakt", title: "Kontakt" },
      { url: "https://www.maps.example.com/x", title: "maps.example.com" },
    ]);
  });
});

describe("formatStatusForPrompt", () => {
  it("includes counts, names and open tasks", () => {
    const text = formatStatusForPrompt(snapshot());
    expect(text).toContain("noch 12 Tage");
    expect(text).toContain("Mia: zugesagt (Freunde)");
    expect(text).toContain("Torte bestellen, fällig 2027-03-06, zuständig: Thomas");
  });
});

describe("MockAiProvider.chatWithPilot", () => {
  const ctx: EventContext = { eventId: "e1", eventType: "kindergeburtstag", title: "Lenas Party", answers: {} };

  it("answers status questions from data", async () => {
    const res = await new MockAiProvider().chatWithPilot(ctx, snapshot(), "Wie viele Gäste kommen?", []);
    expect(res.answer).toContain("2 zugesagt");
  });

  it("points web questions to the vendor search", async () => {
    const res = await new MockAiProvider().chatWithPilot(ctx, snapshot(), "Öffnungszeiten vom Spielplatz?", []);
    expect(res.answer).toContain("Dienstleister");
    expect(res.sources).toEqual([]);
  });
});

describe("Okti per occasion", () => {
  it("explains the gift note instead of a wishlist at a wedding", async () => {
    const { answerStatusQuestionLocally } = await import("@/lib/ai/pilot");
    const s = { ...snapshot(), occasion: "hochzeit" as const, giftNote: "Beitrag zur Hochzeitsreise" };
    expect(answerStatusQuestionLocally(s, "Welche Geschenke sind noch offen?")).toContain("Hochzeitsreise");
  });

  it("reports booked vendors, also when asked about the Gasthaus", async () => {
    const { answerStatusQuestionLocally } = await import("@/lib/ai/pilot");
    const s = {
      ...snapshot(),
      occasion: "taufe" as const,
      vendors: [{ name: "Gasthaus Linde", category: "restaurant", status: "gebucht" }],
    };
    expect(answerStatusQuestionLocally(s, "Haben wir schon ein Gasthaus?")).toContain("Gasthaus Linde");
  });

  it("points to the vendor search instead of searching the web", async () => {
    const { NO_WEB_ANSWER } = await import("@/lib/ai/pilot");
    const { MockAiProvider } = await import("@/lib/ai/providers/mockProvider");
    const res = await new MockAiProvider().chatWithPilot(
      { eventType: "taufe", answers: {} } as never,
      snapshot(),
      "Wann hat die Konditorei offen?",
      []
    );
    expect(res.answer).toBe(NO_WEB_ANSWER);
    expect(res.usedWebSearch).toBe(false);
  });
});
