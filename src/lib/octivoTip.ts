import type { DashboardOverview } from "@/lib/data/overview";

export type OctivoTipAction = "guests" | "tasks" | "recommendations" | "local";

export interface OctivoTip {
  message: string;
  action: OctivoTipAction;
}

const ACTION_LINK: Record<OctivoTipAction, { path: string; label: string }> = {
  guests: { path: "guests", label: "Gäste einladen" },
  tasks: { path: "tasks", label: "Aufgaben ansehen" },
  recommendations: { path: "recommendations", label: "Empfehlungen ansehen" },
  local: { path: "local", label: "Anbieter suchen" },
};

/**
 * Picks the single most useful proactive nudge for Party Pilot to surface on the
 * dashboard, e.g. "Dir fehlen noch 3 Aufgaben." Priority is "most actionable
 * first": no guests yet outranks open tasks, which outrank a pointer to
 * existing recommendations, which outranks a generic suggestion to search
 * for local vendors.
 */
export function computeOctivoTip(overview: DashboardOverview, recommendationCount: number): OctivoTip {
  if (overview.guests.total === 0) {
    return { message: "Lass uns deine ersten Gäste einladen – ich helfe dir dabei.", action: "guests" };
  }
  if (overview.tasks.offen > 0) {
    const message =
      overview.tasks.offen === 1 ? "Dir fehlt noch 1 Aufgabe." : `Dir fehlen noch ${overview.tasks.offen} Aufgaben.`;
    return { message, action: "tasks" };
  }
  if (recommendationCount > 0) {
    const message =
      recommendationCount === 1
        ? "Ich habe einen Planungsvorschlag für dich."
        : `Ich habe ${recommendationCount} Planungsvorschläge für dich.`;
    return { message, action: "recommendations" };
  }
  return { message: "Soll ich dir passende Anbieter in deiner Nähe suchen?", action: "local" };
}

export function octivoTipLink(eventId: string, action: OctivoTipAction): { href: string; label: string } {
  const { path, label } = ACTION_LINK[action];
  return { href: `/dashboard/${eventId}/${path}`, label };
}
