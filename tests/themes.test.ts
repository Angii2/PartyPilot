import { describe, expect, it } from "vitest";
import { EVENT_TYPES } from "@/lib/events/eventTypes";
import { OCCASION_THEMES, getOccasionTheme, msUntilEvent, splitCountdown } from "@/lib/events/themes";

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}
function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x! + 0.05) / (y! + 0.05);
}

describe("occasion themes", () => {
  it("has a look for every occasion", () => {
    for (const t of EVENT_TYPES) expect(getOccasionTheme(t.type).name).toBeTruthy();
  });

  it("keeps text readable (WCAG AA 4.5:1)", () => {
    for (const theme of Object.values(OCCASION_THEMES)) {
      expect(contrast(theme.heroInk, theme.hero)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(theme.heroMuted, theme.hero)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(theme.accentInk, theme.accent)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(theme.heroInk, theme.tile)).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe("countdown", () => {
  it("counts down to date and start time", () => {
    const now = new Date("2027-03-12T14:00:00");
    const ms = msUntilEvent("2027-03-13", "15:00:00", now)!;
    expect(splitCountdown(ms)).toEqual({ days: 1, hours: 1, minutes: 0, seconds: 0 });
  });

  it("returns null without a date and never goes below zero", () => {
    expect(msUntilEvent(null, null)).toBeNull();
    expect(splitCountdown(-5000)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  });
});
