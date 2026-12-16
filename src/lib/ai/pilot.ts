import type { ChatMessage, EventStatusSnapshot, PilotChatAnswer, PilotSource } from "./types";

/**
 * Pure helpers for Okti, the Party Pilot chatbot. No I/O here, so the rules
 * for status answers, web-question detection and response parsing can be
 * unit-tested without Supabase or the Anthropic API.
 */

export const OKTI_NAME = "Okti";

const STATUS_LABEL: Record<string, string> = {
  eingeladen: "eingeladen",
  zugesagt: "zugesagt",
  abgesagt: "abgesagt",
  offen: "offen",
  in_bearbeitung: "in Arbeit",
};

function euro(n: number): string {
  return `${n.toLocaleString("de-AT", { minimumFractionDigits: 0, maximumFractionDigits: 2 })} €`;
}

function list(items: string[], max = 8): string {
  if (items.length === 0) return "";
  const shown = items.slice(0, max).join(", ");
  return items.length > max ? `${shown} und ${items.length - max} weitere` : shown;
}

/** The live status as compact text for the model's system prompt. */
export function formatStatusForPrompt(s: EventStatusSnapshot): string {
  const g = s.guestCounts;
  const lines = [
    `Heute: ${s.today}${s.daysUntilEvent != null ? ` (noch ${s.daysUntilEvent} Tage bis zur Feier)` : ""}`,
    `Gäste: ${g.total} insgesamt – ${g.zugesagt} zugesagt, ${g.abgesagt} abgesagt, ${g.eingeladen} eingeladen ohne Antwort, ${g.offen} noch nicht eingeladen.`,
    ...s.guests.map((x) => `  - ${x.name}: ${STATUS_LABEL[x.status] ?? x.status}${x.category ? ` (${x.category})` : ""}`),
    `Aufgaben: ${s.taskCounts.offen} offen, ${s.taskCounts.erledigt} erledigt.`,
    ...s.openTasks.map(
      (t) =>
        `  - ${t.title}${t.deadline ? `, fällig ${t.deadline}` : ""}${t.assignee ? `, zuständig: ${t.assignee}` : ""}${t.status === "in_bearbeitung" ? ", in Arbeit" : ""}`
    ),
    `Budget: ${s.budget.total != null ? `Rahmen ${euro(s.budget.total)}, ` : ""}geplant ${euro(s.budget.planned)}, ausgegeben ${euro(s.budget.actual)}.`,
    ...s.budget.byCategory.map((c) => `  - ${c.category}: geplant ${euro(c.planned)}, ausgegeben ${euro(c.actual)}`),
    `Allergien laut Zusagen: ${s.food.allergies.length ? s.food.allergies.join("; ") : "keine angegeben"}.`,
    `Ernährungswünsche: ${s.food.preferences.length ? s.food.preferences.join("; ") : "keine angegeben"}.`,
    `Wunschliste: ${s.wishlist.taken} von ${s.wishlist.total} Geschenken vergeben${s.wishlist.openTitles.length ? `; noch offen: ${s.wishlist.openTitles.join(", ")}` : ""}.`,
    `Songwünsche: ${s.music.total}${s.music.top.length ? ` – z. B. ${s.music.top.map((m) => (m.artist ? `${m.title} (${m.artist})` : m.title)).join(", ")}` : ""}.`,
  ];
  return lines.join("\n");
}

const WEB_HINTS = [
  "öffnungszeit",
  "geöffnet",
  "offen hat",
  "hat offen",
  "wann hat",
  "adresse von",
  "telefonnummer",
  "telefon",
  "website",
  "webseite",
  "wetter",
  "im internet",
  "im web",
  "google",
  "such mal",
  "suche mal",
  "recherchier",
  "wie teuer ist",
  "was kostet",
  "feiertag",
  "ferien",
];

/** True when a question needs current information from the web. */
export function looksLikeWebQuestion(question: string): boolean {
  const q = question.toLowerCase();
  return WEB_HINTS.some((h) => q.includes(h));
}

/**
 * Answers common status questions straight from the data. Used by the mock
 * provider (no API key) and as a fallback when the API is unreachable.
 * Returns null when the question is not a status question.
 */
export function answerStatusQuestionLocally(s: EventStatusSnapshot, question: string): string | null {
  const q = question.toLowerCase();
  const g = s.guestCounts;

  if (/(zugesagt|zusage|kommt|kommen|gäste|gast|absag|abgesagt|rsvp|geantwortet)/.test(q)) {
    const yes = s.guests.filter((x) => x.status === "zugesagt").map((x) => x.name);
    const waiting = s.guests.filter((x) => x.status === "eingeladen").map((x) => x.name);
    const no = s.guests.filter((x) => x.status === "abgesagt").map((x) => x.name);
    if (g.total === 0) return "Du hast noch keine Gäste angelegt. Unter „Gäste“ kannst du sie hinzufügen – jeder bekommt automatisch einen persönlichen Link.";
    const parts = [`Von ${g.total} Gästen haben ${g.zugesagt} zugesagt${yes.length ? ` (${list(yes)})` : ""}.`];
    if (waiting.length) parts.push(`Noch keine Antwort von: ${list(waiting)}.`);
    if (no.length) parts.push(`Abgesagt: ${list(no)}.`);
    if (g.offen) parts.push(`${g.offen} Gäste sind noch nicht eingeladen.`);
    return parts.join("\n");
  }

  if (/(aufgabe|to-?do|erledig|offen ist|was fehlt|noch zu tun|zu tun)/.test(q)) {
    if (s.taskCounts.total === 0) return "Es gibt noch keine Aufgaben. Unter „Aufgaben“ kannst du welche anlegen oder dir vom Plan vorschlagen lassen.";
    if (s.openTasks.length === 0) return `Alle ${s.taskCounts.erledigt} Aufgaben sind erledigt – stark!`;
    const next = s.openTasks.slice(0, 5).map((t) => `• ${t.title}${t.deadline ? ` (bis ${t.deadline})` : ""}${t.assignee ? ` – ${t.assignee}` : ""}`);
    return `${s.taskCounts.offen} Aufgaben sind offen, ${s.taskCounts.erledigt} erledigt. Als Nächstes:\n${next.join("\n")}`;
  }

  if (/(budget|kosten|ausgegeben|geld|euro|€|sparen)/.test(q)) {
    const b = s.budget;
    const rest = b.total != null ? b.total - b.actual : null;
    const parts = [
      `Ausgegeben: ${euro(b.actual)}, geplant: ${euro(b.planned)}${b.total != null ? `, Rahmen: ${euro(b.total)}` : ""}.`,
    ];
    if (rest != null) parts.push(rest >= 0 ? `Es sind noch ${euro(rest)} übrig.` : `Du liegst ${euro(-rest)} über dem Rahmen.`);
    const top = [...b.byCategory].sort((x, y) => y.actual - x.actual)[0];
    if (top && top.actual > 0) parts.push(`Am meisten ging bisher in „${top.category}“ (${euro(top.actual)}).`);
    return parts.join("\n");
  }

  if (/(allergi|unverträglich|vegan|vegetar|essen|ernährung)/.test(q)) {
    const a = s.food.allergies.length ? `Allergien: ${s.food.allergies.join("; ")}.` : "Bisher hat niemand Allergien angegeben.";
    const p = s.food.preferences.length ? `Ernährungswünsche: ${s.food.preferences.join("; ")}.` : "Keine besonderen Ernährungswünsche.";
    return `${a}\n${p}`;
  }

  if (/(geschenk|wunschliste|reservier|schenken)/.test(q)) {
    const w = s.wishlist;
    if (w.total === 0) return "Die Wunschliste ist noch leer. Unter „Wunschliste“ kannst du Wünsche anlegen – Gäste reservieren sie dann über ihren Link.";
    const open = w.openTitles.length ? `\nNoch offen: ${list(w.openTitles)}.` : "\nAlle Wünsche sind vergeben!";
    return `${w.taken} von ${w.total} Geschenken sind vergeben.${open}`;
  }

  if (/(song|lied|musik|playlist|dj)/.test(q)) {
    if (s.music.total === 0) return "Es gibt noch keine Songwünsche. Gäste können sie über ihren persönlichen Link eintragen.";
    const top = s.music.top.map((m) => `• ${m.title}${m.artist ? ` – ${m.artist}` : ""}`);
    return `${s.music.total} Songwünsche bisher:\n${top.join("\n")}`;
  }

  if (/(wie lange|wie viele tage|countdown|wann ist|noch tage)/.test(q) && s.daysUntilEvent != null) {
    return s.daysUntilEvent > 0 ? `Noch ${s.daysUntilEvent} Tage bis zur Feier!` : s.daysUntilEvent === 0 ? "Heute ist es so weit – viel Spaß!" : "Die Feier liegt schon hinter dir.";
  }

  return null;
}

/** Turns the visible chat into valid API turns: starts with the user, alternates, ends with the new question. */
export function toApiMessages(history: ChatMessage[], question: string, maxTurns = 12): { role: "user" | "assistant"; content: string }[] {
  const turns = [...history.slice(-maxTurns), { role: "user" as const, content: question }].filter((m) => m.content.trim());
  while (turns.length && turns[0]?.role !== "user") turns.shift();
  const merged: { role: "user" | "assistant"; content: string }[] = [];
  for (const m of turns) {
    const last = merged[merged.length - 1];
    if (last && last.role === m.role) last.content += `\n\n${m.content}`;
    else merged.push({ role: m.role, content: m.content });
  }
  return merged;
}

interface ApiBlock {
  type: string;
  text?: string;
  citations?: { type?: string; url?: string; title?: string }[] | null;
}

function hostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/** Collects the answer text and the cited web pages from a Messages API response. */
export function parsePilotResponse(content: ApiBlock[]): PilotChatAnswer {
  const sources: PilotSource[] = [];
  const seen = new Set<string>();
  let usedWebSearch = false;
  let answer = "";

  for (const block of content) {
    if (block.type === "server_tool_use" || block.type === "web_search_tool_result") usedWebSearch = true;
    if (block.type !== "text" || !block.text) continue;
    answer += block.text;
    for (const c of block.citations ?? []) {
      if (!c.url || seen.has(c.url)) continue;
      seen.add(c.url);
      sources.push({ url: c.url, title: c.title?.trim() || hostname(c.url) });
    }
  }

  return { answer: answer.replace(/\n{3,}/g, "\n\n").trim(), sources, usedWebSearch };
}
