import { describe, expect, it } from "vitest";
import { computeBudgetHint } from "@/lib/budget";

describe("computeBudgetHint", () => {
  it("returns null when nothing is planned yet", () => {
    expect(computeBudgetHint([{ label: "Essen", planned_amount: 0 }])).toBeNull();
  });

  it("returns null when spend is spread out (< 50% in top 2 categories)", () => {
    const items = [
      { label: "Essen", planned_amount: 20 },
      { label: "Getränke", planned_amount: 20 },
      { label: "Deko", planned_amount: 20 },
      { label: "Musik", planned_amount: 20 },
      { label: "Sonstiges", planned_amount: 20 },
    ];
    expect(computeBudgetHint(items)).toBeNull();
  });

  it("flags concentrated spend in the top categories", () => {
    const items = [
      { label: "Essen", planned_amount: 150 },
      { label: "Location", planned_amount: 105 },
      { label: "Deko", planned_amount: 45 },
    ];
    const hint = computeBudgetHint(items);
    expect(hint).toContain("Essen");
    expect(hint).toContain("Location");
    expect(hint).toMatch(/85 %/);
  });
});
