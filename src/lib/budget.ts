export interface BudgetShare {
  label: string;
  planned_amount: number;
}

/**
 * Simple, deterministic budget hint (spec §17 example: "Dein geplantes
 * Budget wird aktuell zu 85 % für Essen und Location verwendet ..."). This
 * is plain arithmetic, not an AI call - it only ever states what the
 * numbers already say, so it can never invent a fact.
 */
export function computeBudgetHint(items: BudgetShare[]): string | null {
  const planned = items.reduce((sum, i) => sum + Number(i.planned_amount), 0);
  if (planned === 0) return null;

  const sorted = [...items].sort((a, b) => Number(b.planned_amount) - Number(a.planned_amount));
  const top = sorted.slice(0, 2).filter((i) => Number(i.planned_amount) > 0);
  if (top.length === 0) return null;

  const sum = top.reduce((s, i) => s + Number(i.planned_amount), 0);
  const pct = Math.round((sum / planned) * 100);
  if (pct < 50) return null;

  const labels = top.map((i) => i.label).join(" und ");
  return `Dein geplantes Budget wird aktuell zu ${pct} % für ${labels} verwendet. Frag gern den Party-Assistenten, wo sich sparen lässt.`;
}
