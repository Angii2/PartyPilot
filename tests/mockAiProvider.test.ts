import { describe, expect, it } from "vitest";
import { MockAiProvider } from "@/lib/ai/providers/mockProvider";
import type { EventContext } from "@/lib/ai/types";

const provider = new MockAiProvider();

function makeContext(overrides: Partial<EventContext> = {}): EventContext {
  return {
    eventId: "evt-1",
    eventType: "kindergeburtstag",
    title: "Lenas 10. Geburtstag",
    guestCount: 15,
    budgetTotal: 300,
    answers: { child_age: 10, guest_count: 15, budget: 300 },
    ...overrides,
  };
}

describe("MockAiProvider", () => {
  it("never invents a provider name other than mock", () => {
    expect(provider.name).toBe("mock");
  });

  it("generates a plan with phases and recommendations", async () => {
    const plan = await provider.generateEventPlan(makeContext());
    expect(plan.phases.length).toBeGreaterThan(0);
    expect(plan.recommendations.length).toBeGreaterThan(0);
    for (const phase of plan.phases) {
      expect(phase.tasks.length).toBeGreaterThan(0);
    }
  });

  it("scales the shopping list with guest count", async () => {
    const small = await provider.generateShoppingList(makeContext({ guestCount: 10, answers: { guest_count: 10 } }));
    const large = await provider.generateShoppingList(makeContext({ guestCount: 40, answers: { guest_count: 40 } }));

    const smallWater = small.find((i) => i.name === "Wasser");
    const largeWater = large.find((i) => i.name === "Wasser");
    expect(smallWater?.quantity).toBeDefined();
    expect(largeWater?.quantity).toBeDefined();
    expect(largeWater!.quantity).not.toEqual(smallWater!.quantity);
  });

  it("phrases budget recommendations as suggestions, not guarantees", async () => {
    const recs = await provider.generateRecommendations(makeContext());
    const budgetRec = recs.find((r) => r.category === "budget");
    expect(budgetRec).toBeDefined();
    expect(budgetRec!.body.toLowerCase()).toMatch(/ca\.|könnte|erfahrungsgemäß/);
  });

  it("answers contextually without re-asking known information", async () => {
    const answer = await provider.answerEventQuestion(makeContext(), "Was fehlt noch?", []);
    expect(answer).toContain("15");
    expect(answer.length).toBeGreaterThan(0);
  });

  it("always asks about allergies for free-text (Sonstiges) events", async () => {
    const questions = await provider.generateEventQuestions(
      { eventType: "sonstiges", answers: {} },
      "Gartenparty zum 50. Geburtstag meines Mannes"
    );
    expect(questions.some((q) => q.question.toLowerCase().includes("allerg"))).toBe(true);
    expect(questions.some((q) => q.question.toLowerCase().includes("wetter"))).toBe(true);
  });
});
