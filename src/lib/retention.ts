/**
 * Automatic deletion (Art. 5 (1) e DSGVO - storage limitation).
 *
 * - Sensitive guest details (allergies, food wishes, messages, pick-up and
 *   emergency contacts, e-mail and
 *   phone numbers, guest links) are removed `sensitiveDays` after the party.
 * - The whole event incl. photos is deleted `eventDays` after the party.
 *
 * Both can be changed with RETENTION_SENSITIVE_DAYS / RETENTION_EVENT_DAYS.
 */
export const RETENTION = {
  sensitiveDays: positiveInt(process.env.RETENTION_SENSITIVE_DAYS, 30),
  eventDays: positiveInt(process.env.RETENTION_EVENT_DAYS, 365),
};

function positiveInt(value: string | undefined, fallback: number): number {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : fallback;
}

/** ISO date (YYYY-MM-DD): events dated before this are due. */
export function retentionCutoff(days: number, today: Date = new Date()): string {
  const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString().slice(0, 10);
}
