import type { EventType } from "@/types/database";

export interface EventTypeDef {
  type: EventType;
  emoji: string;
  label: string;
  description: string;
}

export const EVENT_TYPES: EventTypeDef[] = [
  {
    type: "kindergeburtstag",
    emoji: "🎂",
    label: "Kindergeburtstag",
    description: "Spiele, Kuchen und gute Laune für die Kleinen.",
  },
  {
    type: "erwachsenengeburtstag",
    emoji: "🎉",
    label: "Erwachsenengeburtstag",
    description: "Der große Tag – von entspannt bis ausgelassen.",
  },
  {
    type: "hochzeit",
    emoji: "💍",
    label: "Hochzeit",
    description: "Trauung, Fest und alle Gäste im Blick.",
  },
  {
    type: "taufe",
    emoji: "👶",
    label: "Taufe",
    description: "Ein besonderer Tag im Kreis der Familie.",
  },
  {
    type: "party",
    emoji: "🥳",
    label: "Party / Feier",
    description: "Motto, Musik und gute Stimmung.",
  },
  {
    type: "sonstiges",
    emoji: "✨",
    label: "Sonstiges",
    description: "Jubiläum, Familienfest, Vereinsfeier & mehr.",
  },
];

export function getEventTypeDef(type: EventType): EventTypeDef {
  return EVENT_TYPES.find((t) => t.type === type) ?? EVENT_TYPES.find((t) => t.type === "sonstiges")!;
}

export type QuestionType = "text" | "number" | "select" | "multiselect" | "boolean" | "date" | "time";

export interface QuestionDef {
  key: string;
  label: string;
  type: QuestionType;
  options?: string[];
  required?: boolean;
  placeholder?: string;
  helpText?: string;
}

export const GENERAL_QUESTIONS: QuestionDef[] = [
  { key: "for_whom", label: "Für wen ist die Feier?", type: "text", required: true, placeholder: "z. B. Lena, unsere Tochter" },
  { key: "date", label: "Datum", type: "date", required: true },
  { key: "start_time", label: "Uhrzeit", type: "time" },
  { key: "location", label: "Ort", type: "text", placeholder: "z. B. Garten zu Hause, Wien" },
  { key: "guest_count", label: "Wie viele Gäste werden erwartet?", type: "number", required: true, placeholder: "z. B. 15" },
  { key: "budget", label: "Ungefähres Budget (€)", type: "number", placeholder: "z. B. 300" },
];

export const EVENT_TYPE_QUESTIONS: Record<EventType, QuestionDef[]> = {
  kindergeburtstag: [
    { key: "child_age", label: "Alter des Kindes", type: "number", required: true },
    { key: "kids_count", label: "Anzahl Kinder", type: "number" },
    { key: "adults_count", label: "Anzahl Erwachsene", type: "number" },
    { key: "motto", label: "Motto", type: "text", placeholder: "z. B. Piraten, Prinzessinnen, Dino" },
    { key: "indoor_outdoor", label: "Drinnen oder draußen?", type: "select", options: ["Drinnen", "Draußen", "Beides"] },
    { key: "games", label: "Gewünschte Spiele", type: "text", placeholder: "z. B. Schatzsuche, Sackhüpfen" },
    { key: "food", label: "Essen", type: "text" },
    { key: "cake", label: "Kuchen", type: "text" },
    { key: "allergies", label: "Allergien", type: "text" },
    { key: "supervision", label: "Betreuung geplant?", type: "boolean" },
    { key: "goodie_bags", label: "Mitgebsel gewünscht?", type: "boolean" },
  ],
  erwachsenengeburtstag: [
    { key: "age_group", label: "Alter / Altersgruppe", type: "text" },
    { key: "motto", label: "Motto", type: "text" },
    { key: "guest_count_detail", label: "Anzahl Gäste (genauer)", type: "number" },
    { key: "food", label: "Essen", type: "text" },
    { key: "drinks", label: "Getränke", type: "text" },
    { key: "music", label: "Musik", type: "text" },
    { key: "dj", label: "DJ gewünscht?", type: "boolean" },
    { key: "location_detail", label: "Location", type: "text" },
    { key: "dresscode", label: "Dresscode", type: "text" },
    { key: "special_wishes", label: "Besondere Wünsche", type: "text" },
  ],
  taufe: [
    { key: "child_name", label: "Name des Täuflings", type: "text", placeholder: "z. B. Emil" },
    { key: "church_location", label: "Kirche bzw. Pfarre", type: "text", placeholder: "z. B. Pfarrkirche St. Peter" },
    { key: "registered", label: "Schon beim Pfarramt angemeldet?", type: "boolean", helpText: "Üblich ist etwa sechs Wochen vorher, inkl. Taufgespräch." },
    { key: "godparents", label: "Paten", type: "text", placeholder: "z. B. Tante Julia" },
    { key: "adults_count", label: "Anzahl Erwachsene", type: "number" },
    { key: "kids_count", label: "Anzahl Kinder", type: "number" },
    { key: "celebration", label: "Feier danach", type: "select", options: ["Mittagessen im Gasthaus", "Kaffee & Tauftorte zu Hause", "Beides", "Keine Feier"] },
    { key: "restaurant", label: "Gasthaus / Restaurant", type: "text", placeholder: "z. B. Gasthaus Zum Lindenbaum" },
    { key: "baptism_cake", label: "Tauftorte", type: "text" },
    { key: "photographer", label: "Fotograf gewünscht?", type: "boolean" },
    { key: "special_wishes", label: "Besondere Wünsche", type: "text" },
  ],
  hochzeit: [
    { key: "couple_names", label: "Wer heiratet?", type: "text", required: true, placeholder: "z. B. Anna & Marco" },
    { key: "ceremony_type", label: "Art der Trauung", type: "select", options: ["Standesamt", "Kirchlich", "Freie Trauung", "Standesamt + kirchlich/frei"] },
    { key: "ceremony_location", label: "Ort der Trauung", type: "text", placeholder: "z. B. Standesamt Wien-Hietzing" },
    { key: "location_detail", label: "Location für das Fest", type: "text" },
    { key: "adults_count", label: "Anzahl Erwachsene", type: "number" },
    { key: "kids_count", label: "Anzahl Kinder", type: "number" },
    { key: "kids_invited", label: "Sind Kinder eingeladen?", type: "boolean" },
    { key: "food", label: "Essen", type: "select", options: ["Menü", "Buffet", "Flying Dinner", "Noch offen"] },
    { key: "cake", label: "Hochzeitstorte", type: "text" },
    { key: "music", label: "Musik", type: "select", options: ["DJ", "Band", "Playlist", "Noch offen"] },
    { key: "photographer", label: "Fotograf gewünscht?", type: "boolean" },
    { key: "dresscode", label: "Dresscode", type: "text", placeholder: "z. B. festlich, Black Tie, sommerlich" },
    { key: "seating_plan", label: "Sitzplan gewünscht?", type: "boolean" },
    { key: "overnight_guests", label: "Brauchen Gäste eine Unterkunft?", type: "boolean" },
    { key: "gifts", label: "Geschenke", type: "select", options: ["Geldgeschenk / Beitrag zur Hochzeitsreise", "Keine Geschenke", "Noch offen"] },
    { key: "special_wishes", label: "Besondere Wünsche", type: "text" },
  ],
  party: [
    { key: "party_kind", label: "Art der Party", type: "text", placeholder: "z. B. Gartenparty, Motto-Party" },
    { key: "motto", label: "Motto", type: "text" },
    { key: "music_genre", label: "Musikrichtung", type: "text" },
    { key: "dj", label: "DJ gewünscht?", type: "boolean" },
    { key: "drinks", label: "Getränke", type: "text" },
    { key: "food", label: "Essen", type: "text" },
    { key: "location_detail", label: "Location", type: "text" },
    { key: "dresscode", label: "Dresscode", type: "text" },
    { key: "mood", label: "Gewünschte Stimmung", type: "text", placeholder: "z. B. entspannt, ausgelassen" },
  ],
  sonstiges: [
    { key: "occasion_description", label: "Was möchtest du feiern?", type: "text", required: true, placeholder: "z. B. 50. Geburtstag meines Mannes im Garten" },
  ],
};

export function getQuestionsForEventType(type: EventType): QuestionDef[] {
  return [...GENERAL_QUESTIONS, ...EVENT_TYPE_QUESTIONS[type]];
}

/**
 * Occasions offered right now. Party Pilot starts with birthdays only; the
 * other occasions stay in the code and come back by setting
 * NEXT_PUBLIC_EVENT_TYPES (comma-separated, e.g. "kindergeburtstag,erwachsenengeburtstag,taufe").
 * Events created earlier keep working whatever this says.
 */
const DEFAULT_ACTIVE: EventType[] = ["kindergeburtstag", "erwachsenengeburtstag"];

export const ACTIVE_EVENT_TYPE_KEYS: EventType[] = (() => {
  const raw = process.env.NEXT_PUBLIC_EVENT_TYPES;
  if (!raw) return DEFAULT_ACTIVE;
  const known = new Set(EVENT_TYPES.map((t) => t.type));
  const list = raw
    .split(",")
    .map((s) => s.trim())
    .filter((s): s is EventType => known.has(s as EventType));
  return list.length > 0 ? list : DEFAULT_ACTIVE;
})();

export const ACTIVE_EVENT_TYPES: EventTypeDef[] = EVENT_TYPES.filter((t) => ACTIVE_EVENT_TYPE_KEYS.includes(t.type));

export function isActiveEventType(type: EventType): boolean {
  return ACTIVE_EVENT_TYPE_KEYS.includes(type);
}
