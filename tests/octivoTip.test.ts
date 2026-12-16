import { describe, expect, it } from "vitest";
import { computeOctivoTip } from "@/lib/octivoTip";
import type { DashboardOverview } from "@/lib/data/overview";

function makeOverview(overrides: Partial<DashboardOverview> = {}): DashboardOverview {
  return {
    guests: { total: 5, eingeladen: 1, zugesagt: 3, abgesagt: 1, offen: 0 },
    tasks: { total: 4, offen: 0, erledigt: 4 },
    budget: { planned: 100, actual: 20, total: 300, available: 280 },
    food: { guestCount: 5, preferenceCount: 1, allergyCount: 0 },
    music: { total: 2 },
    wishlist: { total: 3, taken: 1, open: 2 },
    ...overrides,
  };
}

describe("computeOctivoTip", () => {
  it("prioritizes inviting guests when there are none yet", () => {
    const tip = computeOctivoTip(makeOverview({ guests: { total: 0, eingeladen: 0, zugesagt: 0, abgesagt: 0, offen: 0 } }), 2);
    expect(tip.action).toBe("guests");
  });

  it("surfaces open task count once guests exist", () => {
    const tip = computeOctivoTip(makeOverview({ tasks: { total: 3, offen: 3, erledigt: 0 } }), 2);
    expect(tip.action).toBe("tasks");
    expect(tip.message).toContain("3");
  });

  it("uses singular phrasing for exactly one open task", () => {
    const tip = computeOctivoTip(makeOverview({ tasks: { total: 1, offen: 1, erledigt: 0 } }), 0);
    expect(tip.message).toBe("Dir fehlt noch 1 Aufgabe.");
  });

  it("points at recommendations once tasks are done", () => {
    const tip = computeOctivoTip(makeOverview(), 3);
    expect(tip.action).toBe("recommendations");
    expect(tip.message).toContain("3");
  });

  it("falls back to a local-search nudge when nothing else is pending", () => {
    const tip = computeOctivoTip(makeOverview(), 0);
    expect(tip.action).toBe("local");
  });
});
