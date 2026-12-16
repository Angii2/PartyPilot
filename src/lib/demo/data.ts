import type { EventStatusSnapshot, EventContext } from "@/lib/ai/types";
import type { EventType, WishlistItemRow, WishlistReservationRow } from "@/types/database";

/**
 * Sample data for the demo mode (/demo). Nothing here touches the database,
 * so the demo works without Supabase and without signing in.
 *
 * The demo is on everywhere except Vercel production, unless DEMO_MODE is
 * set explicitly to "on" or "off".
 */
export function isDemoEnabled(): boolean {
  if (process.env.DEMO_MODE === "on") return true;
  if (process.env.DEMO_MODE === "off") return false;
  return process.env.VERCEL_ENV !== "production";
}

function inDays(days: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export interface DemoEvent {
  id: string;
  event_type: EventType;
  custom_type_label: string | null;
  title: string;
  date: string;
  start_time: string;
  location: string;
  motto: string | null;
  forWhom: string;
}

const BASE: Record<EventType, Omit<DemoEvent, "id" | "event_type" | "custom_type_label" | "date">> = {
  kindergeburtstag: { title: "Lenas 7. Geburtstag", start_time: "15:00:00", location: "Bei uns zu Hause, Wien", motto: "Einhorn & Regenbogen", forWhom: "Lena" },
  erwachsenengeburtstag: { title: "Thomas wird 40", start_time: "19:00:00", location: "Bar Lichtblick, Wien", motto: "80er", forWhom: "Thomas" },
  hochzeit: { title: "Anna & Marco heiraten", start_time: "14:00:00", location: "Gut Wiesenhof, Niederösterreich", motto: null, forWhom: "Anna & Marco" },
  taufe: { title: "Taufe von Emil", start_time: "10:00:00", location: "Pfarrkirche St. Peter, Wien", motto: null, forWhom: "Emil" },
  party: { title: "Sommerfest im Hof", start_time: "16:00:00", location: "Innenhof, Wien", motto: "Tropical", forWhom: "alle Nachbarn" },
  sonstiges: { title: "Omas 80er", start_time: "12:00:00", location: "Gasthaus am See", motto: null, forWhom: "Oma Rosi" },
};

export const DEMO_TYPES = Object.keys(BASE) as EventType[];

export function demoEvent(type: EventType = "kindergeburtstag"): DemoEvent {
  return { id: `demo-${type}`, event_type: type, custom_type_label: null, date: inDays(40), ...BASE[type] };
}

export function demoWishItems(): WishlistItemRow[] {
  const base = { event_id: "demo", created_at: "2027-01-01", updated_at: "2027-01-01" };
  return [
    { ...base, id: "w1", title: "Fahrradhelm, Größe S", description: "am liebsten in Blau", url: "https://example.com/helm", price_cents: 3500, is_group_gift: false, target_cents: null, sort_order: 0 },
    { ...base, id: "w2", title: "Rollschuhe", description: null, url: null, price_cents: 6000, is_group_gift: true, target_cents: 6000, sort_order: 1 },
    { ...base, id: "w3", title: "Buch: Das kleine Gespenst", description: null, url: null, price_cents: 1500, is_group_gift: false, target_cents: null, sort_order: 2 },
    { ...base, id: "w4", title: "Malkasten mit 24 Farben", description: null, url: null, price_cents: 1800, is_group_gift: false, target_cents: null, sort_order: 3 },
    { ...base, id: "w5", title: "Glitzer-Tattoos Einhorn", description: null, url: null, price_cents: 800, is_group_gift: false, target_cents: null, sort_order: 4 },
  ];
}

export function demoReservations(): WishlistReservationRow[] {
  return [
    { id: "r1", item_id: "w3", event_id: "demo", guest_id: "oma", amount_cents: null, created_at: "2027-01-02" },
    { id: "r2", item_id: "w2", event_id: "demo", guest_id: "jonas", amount_cents: 2500, created_at: "2027-01-03" },
  ];
}

export const DEMO_GUEST_NAMES: Record<string, string> = { oma: "Oma & Opa", jonas: "Jonas", demo: "Mia" };

export const DEMO_OPEN_TASKS = [
  { title: "Einhorn-Torte bestellen", deadline: inDays(10), assignee: "Thomas", status: "offen" as const },
  { title: "Allergien an die Konditorei weitergeben", deadline: inDays(10), assignee: null, status: "offen" as const },
  { title: "Nachbarn vorwarnen", deadline: inDays(33), assignee: null, status: "offen" as const },
  { title: "Deko und Mitgebsel kaufen", deadline: inDays(35), assignee: "Oma", status: "in_bearbeitung" as const },
];

export function demoSnapshot(): EventStatusSnapshot {
  return {
    today: inDays(0),
    daysUntilEvent: 40,
    guests: [
      { name: "Mia", status: "zugesagt", category: "Kindergarten" },
      { name: "Jonas", status: "zugesagt", category: "Kindergarten" },
      { name: "Emma", status: "zugesagt", category: "Nachbarschaft" },
      { name: "Sofia", status: "zugesagt", category: "Kindergarten" },
      { name: "Oma & Opa", status: "zugesagt", category: "Familie" },
      { name: "Noah", status: "eingeladen", category: "Kindergarten" },
      { name: "Paul", status: "eingeladen", category: "Schwimmkurs" },
      { name: "Ella", status: "abgesagt", category: "Nachbarschaft" },
    ],
    guestCounts: { total: 8, eingeladen: 2, zugesagt: 5, abgesagt: 1, offen: 0 },
    openTasks: DEMO_OPEN_TASKS,
    taskCounts: { total: 12, offen: 4, erledigt: 8 },
    budget: {
      total: 300,
      planned: 280,
      actual: 185,
      byCategory: [
        { category: "Essen", planned: 120, actual: 95 },
        { category: "Deko", planned: 60, actual: 48 },
        { category: "Mitgebsel", planned: 40, actual: 42 },
        { category: "Torte", planned: 60, actual: 0 },
      ],
    },
    food: { allergies: ["Jonas: Nüsse", "Sofia: Nüsse"], preferences: ["Emma: vegetarisch"] },
    music: {
      total: 4,
      top: [
        { title: "Das rote Pferd", artist: "Markus Becker", status: "wunsch" },
        { title: "Fliegerlied", artist: "Donikkl", status: "angenommen" },
      ],
    },
    wishlist: { total: 5, taken: 1, openTitles: ["Fahrradhelm, Größe S", "Rollschuhe", "Malkasten mit 24 Farben", "Glitzer-Tattoos Einhorn"] },
  };
}

export function demoContext(): EventContext {
  const e = demoEvent("kindergeburtstag");
  return {
    eventId: e.id,
    eventType: e.event_type,
    title: e.title,
    forWhom: e.forWhom,
    date: e.date,
    location: e.location,
    guestCount: 8,
    budgetTotal: 300,
    answers: { motto: e.motto, child_age: 7 },
  };
}
