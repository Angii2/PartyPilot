import type { EventType } from "@/types/database";

/**
 * What belongs to which occasion - the single place that decides which
 * modules the host sees, which sections a guest sees, which vendors make
 * sense and which settings a new event starts with.
 *
 *  "on"       offered and switched on for new events
 *  "optional" offered, but switched off until the host turns it on
 *  "off"      not offered at all for this occasion
 *
 * Based on how these celebrations usually run in Austria, e.g.: weddings get
 * money or personal gifts rather than a gift registry and need a schedule
 * (ceremony, Agape, dinner), meal choice, dress code and accommodation info;
 * a christening is a church service followed by a family meal - no music
 * requests, no party vendors.
 */
export type ModuleMode = "on" | "optional" | "off";

export type ModuleKey =
  | "wishlist" // gift wishlist with reservations
  | "songs" // guests send song requests; host music page
  | "guestTasks" // guests take on tasks / bring something
  | "photos" // guests upload photos
  | "schedule" // programme of the day shown to guests
  | "contributions" // guests register speeches, games, songs (weddings)
  | "mealChoice" // RSVP asks for a menu choice
  | "kidsPickup" // RSVP asks for pick-up time and emergency contact
  | "giftNote" // a short note on gifts instead of a wishlist
  | "dresscode"
  | "accommodation"
  | "vendors";

export type VendorCategory =
  | "location"
  | "restaurant"
  | "catering"
  | "konditorei"
  | "fotograf"
  | "videograf"
  | "dj"
  | "band"
  | "floristik"
  | "brautmode"
  | "friseur_makeup"
  | "trauredner"
  | "juwelier"
  | "hotel"
  | "shuttle"
  | "partyraum_kinder"
  | "kinderanimation"
  | "huepfburg"
  | "partyshop"
  | "getraenke"
  | "fotobox"
  | "zeltverleih"
  | "taufzubehoer";

export const VENDOR_LABELS: Record<VendorCategory, string> = {
  location: "Location & Festsaal",
  restaurant: "Restaurant & Gasthaus",
  catering: "Catering",
  konditorei: "Konditorei & Torten",
  fotograf: "Fotograf",
  videograf: "Videograf",
  dj: "DJ",
  band: "Band & Live-Musik",
  floristik: "Floristik",
  brautmode: "Brautmode & Anzug",
  friseur_makeup: "Friseur & Make-up",
  trauredner: "Trauredner",
  juwelier: "Juwelier & Ringe",
  hotel: "Hotel für Gäste",
  shuttle: "Shuttle & Hochzeitsauto",
  partyraum_kinder: "Indoor-Spielplatz & Partyraum",
  kinderanimation: "Kinderanimation & Zauberer",
  huepfburg: "Hüpfburg-Verleih",
  partyshop: "Partyshop & Deko",
  getraenke: "Getränkehandel",
  fotobox: "Fotobox",
  zeltverleih: "Zelt- & Möbelverleih",
  taufzubehoer: "Taufkerze & Taufkleid",
};

/** Search phrase sent to the map search for each category. */
export const VENDOR_QUERIES: Record<VendorCategory, string> = {
  location: "Hochzeitslocation Festsaal Eventlocation",
  restaurant: "Restaurant Gasthaus mit Nebenraum für Familienfeier",
  catering: "Catering Partyservice",
  konditorei: "Konditorei Motivtorte",
  fotograf: "Fotograf Hochzeit Familie",
  videograf: "Videograf Hochzeitsvideo",
  dj: "DJ für Feiern",
  band: "Band Live-Musik Hochzeit",
  floristik: "Floristik Blumen Hochzeit",
  brautmode: "Brautmode",
  friseur_makeup: "Brautfrisur Make-up Artist",
  trauredner: "Trauredner freie Trauung",
  juwelier: "Juwelier Eheringe",
  hotel: "Hotel",
  shuttle: "Shuttle Service Hochzeitsauto",
  partyraum_kinder: "Indoor-Spielplatz Kindergeburtstag",
  kinderanimation: "Kinderanimation Zauberer Kindergeburtstag",
  huepfburg: "Hüpfburg Verleih",
  partyshop: "Partyshop Partydeko",
  getraenke: "Getränkehandel Getränke Lieferung",
  fotobox: "Fotobox mieten",
  zeltverleih: "Partyzelt Verleih Festgarnitur",
  taufzubehoer: "Taufkerze Taufkleid Geschäft",
};

export interface OccasionProfile {
  /** Who the celebration is for, in the guests' words */
  honoreeLabel: string;
  modules: Record<ModuleKey, ModuleMode>;
  /** Vendors that make sense, most important first */
  vendors: VendorCategory[];
  /** Name of the guest-task section ("Wo du helfen kannst" vs. "Wer bringt was mit?") */
  guestTasksTitle: string;
  /** Example programme suggested when the host starts the schedule */
  scheduleTemplate: { time: string; title: string }[];
  /** Placeholder for the gift note */
  giftNoteExample: string;
  mealOptions: string[];
}

const ALL_OFF: Record<ModuleKey, ModuleMode> = {
  wishlist: "off",
  songs: "off",
  guestTasks: "off",
  photos: "off",
  schedule: "off",
  contributions: "off",
  mealChoice: "off",
  kidsPickup: "off",
  giftNote: "off",
  dresscode: "off",
  accommodation: "off",
  vendors: "off",
};

export const OCCASIONS: Record<EventType, OccasionProfile> = {
  kindergeburtstag: {
    honoreeLabel: "Geburtstagskind",
    modules: {
      ...ALL_OFF,
      wishlist: "on",
      kidsPickup: "on",
      schedule: "optional",
      guestTasks: "optional",
      // Photos of other people's children: only when the host decides to.
      photos: "optional",
      songs: "optional",
      vendors: "on",
    },
    vendors: ["konditorei", "partyraum_kinder", "kinderanimation", "partyshop", "huepfburg", "catering"],
    guestTasksTitle: "Wer bringt was mit?",
    scheduleTemplate: [
      { time: "15:00", title: "Ankommen" },
      { time: "15:30", title: "Spiele" },
      { time: "16:30", title: "Torte" },
      { time: "18:00", title: "Abholen" },
    ],
    giftNoteExample: "",
    mealOptions: [],
  },
  erwachsenengeburtstag: {
    honoreeLabel: "Geburtstagskind",
    modules: {
      ...ALL_OFF,
      songs: "on",
      photos: "on",
      giftNote: "on",
      wishlist: "optional",
      guestTasks: "optional",
      schedule: "optional",
      dresscode: "optional",
      vendors: "on",
    },
    vendors: ["location", "catering", "dj", "getraenke", "konditorei", "fotobox", "partyshop"],
    guestTasksTitle: "Wer bringt was mit?",
    scheduleTemplate: [
      { time: "19:00", title: "Empfang" },
      { time: "20:00", title: "Buffet" },
      { time: "22:00", title: "Party" },
    ],
    giftNoteExample: "Keine Geschenke nötig – wer möchte, kann zu einem gemeinsamen Geschenk beitragen.",
    mealOptions: [],
  },
  hochzeit: {
    honoreeLabel: "Brautpaar",
    modules: {
      ...ALL_OFF,
      schedule: "on",
      mealChoice: "on",
      giftNote: "on",
      dresscode: "on",
      accommodation: "on",
      songs: "on",
      contributions: "on",
      photos: "on",
      vendors: "on",
    },
    vendors: ["location", "catering", "fotograf", "dj", "band", "floristik", "konditorei", "brautmode", "friseur_makeup", "trauredner", "juwelier", "videograf", "hotel", "shuttle", "fotobox"],
    guestTasksTitle: "",
    scheduleTemplate: [
      { time: "13:00", title: "Trauung" },
      { time: "14:00", title: "Agape & Gratulation" },
      { time: "15:00", title: "Fotos mit dem Brautpaar" },
      { time: "18:00", title: "Abendessen" },
      { time: "21:00", title: "Eröffnungstanz & Torte" },
      { time: "21:30", title: "Party" },
    ],
    giftNoteExample: "Das größte Geschenk ist, dass ihr mit uns feiert. Wer uns trotzdem etwas schenken möchte: Wir freuen uns über einen Beitrag zu unserer Hochzeitsreise.",
    mealOptions: ["Fleisch", "Fisch", "Vegetarisch", "Vegan", "Kindermenü"],
  },
  taufe: {
    honoreeLabel: "Täufling",
    modules: {
      ...ALL_OFF,
      schedule: "on",
      photos: "on",
      mealChoice: "optional",
      giftNote: "optional",
      wishlist: "optional",
      vendors: "on",
    },
    vendors: ["restaurant", "konditorei", "fotograf", "taufzubehoer", "floristik"],
    guestTasksTitle: "",
    scheduleTemplate: [
      { time: "10:00", title: "Tauffeier in der Kirche" },
      { time: "11:00", title: "Agape vor der Kirche" },
      { time: "12:00", title: "Mittagessen im Gasthaus" },
      { time: "14:30", title: "Kaffee & Tauftorte" },
    ],
    giftNoteExample: "Wir freuen uns über eine Kleinigkeit mit Erinnerungswert – oder einen Beitrag zum Sparbuch.",
    mealOptions: ["Fleisch", "Vegetarisch", "Kindermenü"],
  },
  party: {
    honoreeLabel: "Gastgeber",
    modules: {
      ...ALL_OFF,
      songs: "on",
      guestTasks: "on",
      photos: "on",
      schedule: "optional",
      dresscode: "optional",
      giftNote: "optional",
      vendors: "on",
    },
    vendors: ["getraenke", "catering", "dj", "zeltverleih", "location", "partyshop", "fotobox"],
    guestTasksTitle: "Wer bringt was mit?",
    scheduleTemplate: [
      { time: "16:00", title: "Ankommen" },
      { time: "18:00", title: "Grillen" },
      { time: "21:00", title: "Musik & Tanz" },
    ],
    giftNoteExample: "Bitte keine Geschenke – bringt einfach gute Laune mit!",
    mealOptions: [],
  },
  sonstiges: {
    honoreeLabel: "Gastgeber",
    modules: {
      ...ALL_OFF,
      schedule: "on",
      guestTasks: "on",
      photos: "on",
      songs: "optional",
      wishlist: "optional",
      giftNote: "optional",
      mealChoice: "optional",
      dresscode: "optional",
      vendors: "on",
    },
    vendors: ["location", "restaurant", "catering", "konditorei", "getraenke", "fotograf", "dj"],
    guestTasksTitle: "Wo du helfen kannst",
    scheduleTemplate: [],
    giftNoteExample: "",
    mealOptions: ["Fleisch", "Vegetarisch", "Vegan"],
  },
};

export function getOccasion(type: EventType): OccasionProfile {
  return OCCASIONS[type] ?? OCCASIONS.sonstiges;
}

/** Whether the occasion offers a module at all (on or optional). */
export function offers(type: EventType, key: ModuleKey): boolean {
  return getOccasion(type).modules[key] !== "off";
}

/** Guest settings a new event starts with, derived from the occasion. */
export function defaultGuestSettings(type: EventType) {
  const m = getOccasion(type).modules;
  return {
    guest_can_see_wishlist: m.wishlist === "on",
    guest_can_suggest_songs: m.songs === "on",
    guest_can_upload_photos: m.photos === "on",
    guest_can_see_task_list: m.guestTasks === "on",
  };
}

/* ------------------------------------------------------------------------ */
/* Areas in the host's menu                                                  */
/* ------------------------------------------------------------------------ */

/**
 * The host's menu starts small: guests, tasks and the one area that matters
 * most for the occasion. Everything else the occasion offers can be added
 * with one tap ("+ Bereich hinzufügen") and removed again.
 */
export type AreaKey = "ablauf" | "wunschliste" | "musik" | "essen" | "budget" | "dienstleister" | "fotos" | "neuigkeiten";

export const AREA_INFO: Record<AreaKey, { label: string; description: string }> = {
  ablauf: { label: "Ablauf & Infos", description: "Programm des Tages, Dresscode, Anfahrt und Hinweise für Gäste" },
  wunschliste: { label: "Wunschliste", description: "Gäste reservieren Geschenke, nichts kommt doppelt" },
  musik: { label: "Musik", description: "Songwünsche der Gäste und eure Playlist" },
  essen: { label: "Essen", description: "Allergien, Essenswünsche und Einkaufsliste" },
  budget: { label: "Budget", description: "Was ist geplant, was schon ausgegeben?" },
  dienstleister: { label: "Dienstleister", description: "Anbieter suchen, merken und als gebucht markieren" },
  fotos: { label: "Fotos", description: "Gäste laden ihre Fotos hoch" },
  neuigkeiten: { label: "Neuigkeiten", description: "Kurze Nachrichten an alle Gäste" },
};

const AREA_MODULE: Partial<Record<AreaKey, ModuleKey>> = {
  ablauf: "schedule",
  wunschliste: "wishlist",
  musik: "songs",
  dienstleister: "vendors",
  fotos: "photos",
};

const AREA_ORDER: AreaKey[] = ["ablauf", "wunschliste", "musik", "essen", "budget", "dienstleister", "fotos", "neuigkeiten"];

/** The area that is always in the menu for this occasion. */
export function mainArea(type: EventType): AreaKey {
  switch (type) {
    case "kindergeburtstag":
      return "wunschliste";
    case "erwachsenengeburtstag":
    case "party":
      return "musik";
    default:
      return "ablauf";
  }
}

/** Areas this occasion offers at all (main area first). */
export function offeredAreas(type: EventType): AreaKey[] {
  const offered = AREA_ORDER.filter((a) => {
    const m = AREA_MODULE[a];
    return !m || offers(type, m);
  });
  const main = mainArea(type);
  return [main, ...offered.filter((a) => a !== main)];
}

/** Extra areas a new event starts with, besides the main one. */
export function startAreas(type: EventType): AreaKey[] {
  return type === "hochzeit" ? ["budget", "dienstleister"] : [];
}

/**
 * Areas shown in the menu. `enabled` null = an event from before this
 * setting existed: show everything the occasion offers, so nothing a host
 * already used disappears.
 */
export function visibleAreas(type: EventType, enabled: readonly string[] | null | undefined): AreaKey[] {
  const offered = offeredAreas(type);
  if (enabled == null) return offered;
  const main = mainArea(type);
  return offered.filter((a) => a === main || enabled.includes(a));
}

/** Offered areas that are not in the menu yet - candidates for "+ Bereich hinzufügen". */
export function hiddenAreas(type: EventType, enabled: readonly string[] | null | undefined): AreaKey[] {
  const visible = new Set(visibleAreas(type, enabled));
  return offeredAreas(type).filter((a) => !visible.has(a));
}

export function isAreaKey(value: string): value is AreaKey {
  return value in AREA_INFO;
}
