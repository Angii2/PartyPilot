import type { EventType } from "@/types/database";

export type OccasionArt = "balloons" | "night" | "rings" | "candle" | "confetti" | "plane";

export interface OccasionTheme {
  name: string;
  art: OccasionArt;
  /** Page background */
  bg: string;
  /** Invitation card + story background */
  hero: string;
  /** Text on the hero */
  heroInk: string;
  /** Muted text on the hero */
  heroMuted: string;
  /** Buttons and highlights on the guest page */
  accent: string;
  /** Text on accent buttons */
  accentInk: string;
  /** Background for countdown tiles on the hero */
  tile: string;
  /** Tailwind font class for headings */
  fontClass: string;
  /** Extra title styling, e.g. italic for weddings */
  titleClass: string;
}

/**
 * One look per occasion. The guest page and the story invitation read these
 * values, so a wedding invitation feels different from a kids' party.
 * All text/background pairs meet WCAG AA contrast.
 */
export const OCCASION_THEMES: Record<EventType, OccasionTheme> = {
  kindergeburtstag: {
    name: "Bunt & verspielt",
    art: "balloons",
    bg: "#FFF7EF",
    hero: "#FFE1EC",
    heroInk: "#2B1B33",
    heroMuted: "#5C4A63",
    accent: "#C2366D",
    accentInk: "#FFFFFF",
    tile: "#FFFFFF",
    fontClass: "font-logo",
    titleClass: "font-extrabold tracking-tight",
  },
  erwachsenengeburtstag: {
    name: "Nacht & Glitzer",
    art: "night",
    bg: "#F6F4FA",
    hero: "#1E1B2E",
    heroInk: "#FFFFFF",
    heroMuted: "#CFC8E2",
    accent: "#86590C",
    accentInk: "#FFFFFF",
    tile: "#2E2945",
    fontClass: "font-display",
    titleClass: "font-semibold",
  },
  hochzeit: {
    name: "Elegant & romantisch",
    art: "rings",
    bg: "#FBF8F4",
    hero: "#F3ECE3",
    heroInk: "#3A2F2A",
    heroMuted: "#6E5F55",
    accent: "#7D5A3F",
    accentInk: "#FFFFFF",
    tile: "#FFFDFA",
    fontClass: "font-display",
    titleClass: "font-medium italic",
  },
  taufe: {
    name: "Sanft & hell",
    art: "candle",
    bg: "#F6F9FC",
    hero: "#E2EDF6",
    heroInk: "#1F2A37",
    heroMuted: "#4E5D6E",
    accent: "#36607E",
    accentInk: "#FFFFFF",
    tile: "#FFFFFF",
    fontClass: "font-display",
    titleClass: "font-medium",
  },
  party: {
    name: "Bunt & laut",
    art: "confetti",
    bg: "#F1FAF9",
    hero: "#1B6B6A",
    heroInk: "#FFFFFF",
    heroMuted: "#CDEDEA",
    accent: "#C2366D",
    accentInk: "#FFFFFF",
    tile: "#22807F",
    fontClass: "font-logo",
    titleClass: "font-extrabold tracking-tight",
  },
  sonstiges: {
    name: "Freundlich",
    art: "plane",
    bg: "#FBF8F3",
    hero: "#E1F7FD",
    heroInk: "#1F2A33",
    heroMuted: "#4A5A63",
    accent: "#1B6B6A",
    accentInk: "#FFFFFF",
    tile: "#FFFFFF",
    fontClass: "font-display",
    titleClass: "font-semibold",
  },
};

export function getOccasionTheme(type: EventType): OccasionTheme {
  return OCCASION_THEMES[type] ?? OCCASION_THEMES.sonstiges;
}

/** Milliseconds until the event starts; null if there is no date. */
export function msUntilEvent(date: string | null, startTime: string | null, now: Date = new Date()): number | null {
  if (!date) return null;
  const time = startTime ? startTime.slice(0, 5) : "00:00";
  const target = new Date(`${date}T${time}:00`);
  if (Number.isNaN(target.getTime())) return null;
  return target.getTime() - now.getTime();
}

export function splitCountdown(ms: number): { days: number; hours: number; minutes: number; seconds: number } {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(total / 86_400),
    hours: Math.floor((total % 86_400) / 3_600),
    minutes: Math.floor((total % 3_600) / 60),
    seconds: total % 60,
  };
}
