import type { EventType } from "@/types/database";

export interface EventTypeDef {
  type: EventType;
  emoji: string;
  label: string;
  description: string;
}

// Weddings are intentionally excluded from selection and marketing (spec §1).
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
  return EVENT_TYPES.find((t) => t.type === type) ?? EVENT_TYPES[4]!;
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
    { key: "adults_count", label: "Anzahl Erwachsene", type: "number" },
    { key: "kids_count", label: "Anzahl Kinder", type: "number" },
    { key: "church_location", label: "Kirche / Location", type: "text" },
    { key: "food", label: "Essen", type: "text" },
    { key: "coffee_cake", label: "Kaffee & Kuchen", type: "text" },
    { key: "decoration", label: "Dekoration", type: "text" },
    { key: "music", label: "Musik", type: "text" },
    { key: "photographer", label: "Fotograf gewünscht?", type: "boolean" },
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
