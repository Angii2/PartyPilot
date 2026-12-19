import { describe, expect, it } from "vitest";
import { retentionCutoff } from "@/lib/retention";

describe("retentionCutoff", () => {
  it("counts back whole days from today", () => {
    expect(retentionCutoff(30, new Date("2027-03-31T10:00:00Z"))).toBe("2027-03-01");
    expect(retentionCutoff(365, new Date("2027-03-13T23:30:00Z"))).toBe("2026-03-13");
  });
});
