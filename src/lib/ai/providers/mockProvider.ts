import type {
  AiProvider,
  ChatMessage,
  EventContext,
  EventPlan,
  GeneratedQuestion,
  RecommendationItem,
  ShoppingListItem,
  TaskSuggestion,
} from "../types";
import type { EventStatusSnapshot, PilotChatAnswer, PlanPhase } from "../types";
import type { EventType } from "@/types/database";
import { NO_WEB_ANSWER, answerStatusQuestionLocally, looksLikeWebQuestion } from "../pilot";

/**
 * Deterministic, rule-based stand-in for a real LLM provider. It never
 * invents local businesses, prices or facts it cannot derive from the
 * event's own answers - only ranges and rules of thumb, always phrased as
 * suggestions (spec §6/§38). This keeps the whole product demoable with
 * zero external accounts, and is swapped for a real provider purely by
 * setting AI_PROVIDER in the environment.
 */

function guestCount(ctx: EventContext): number {
  const raw = ctx.answers["guest_count"] ?? ctx.answers["guest_count_detail"] ?? ctx.guestCount;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : 15;
}

function childAge(ctx: EventContext): number | null {
  const raw = ctx.answers["child_age"];
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : null;
}

function budget(ctx: EventContext): number | null {
  const raw = ctx.answers["budget"] ?? ctx.budgetTotal;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : null;
}

function occasionLabel(ctx: EventContext): string {
  switch (ctx.eventType) {
    case "kindergeburtstag":
      return "den Kindergeburtstag";
    case "erwachsenengeburtstag":
      return "den Geburtstag";
    case "taufe":
      return "die Taufe";
    case "hochzeit":
      return "die Hochzeit";
    case "party":
      return "die Feier";
    default:
      return ctx.customTypeLabel ? `„${ctx.customTypeLabel}“` : "deine Feier";
  }
}

/**
 * Typical to-dos per occasion (Austria). Each occasion only gets what fits:
 * no music at a christening, no wishlist at a wedding, pick-up times at a
 * kids' party.
 */
const PLAN_PHASES: Record<EventType, PlanPhase[]> = {
  kindergeburtstag: [
    { label: "4 Wochen vorher", daysBeforeEvent: 28, tasks: ["Gästeliste mit dem Geburtstagskind machen", "Einladungen verschicken", "Wunschliste anlegen"] },
    { label: "2 Wochen vorher", daysBeforeEvent: 14, tasks: ["Spiele und Programm überlegen", "Torte bestellen oder Backen planen", "Deko besorgen"] },
    { label: "3 Tage vorher", daysBeforeEvent: 3, tasks: ["Allergien der Kinder prüfen", "Mitgebsel packen", "Einkaufen"] },
    { label: "Am Tag selbst", daysBeforeEvent: 0, tasks: ["Deko aufbauen", "Abholzeiten im Blick behalten"] },
  ],
  erwachsenengeburtstag: [
    { label: "6 Wochen vorher", daysBeforeEvent: 42, tasks: ["Location reservieren", "Gästeliste erstellen"] },
    { label: "4 Wochen vorher", daysBeforeEvent: 28, tasks: ["Einladungen verschicken", "Catering oder Buffet planen"] },
    { label: "2 Wochen vorher", daysBeforeEvent: 14, tasks: ["DJ oder Playlist organisieren", "Torte bestellen"] },
    { label: "3 Tage vorher", daysBeforeEvent: 3, tasks: ["Getränke kaufen", "Deko besorgen"] },
    { label: "Am Tag selbst", daysBeforeEvent: 0, tasks: ["Deko aufbauen", "Musik testen"] },
  ],
  hochzeit: [
    { label: "12–10 Monate vorher", daysBeforeEvent: 330, tasks: ["Budget festlegen", "Location und Termin fixieren", "Gästeliste grob erstellen"] },
    { label: "9–6 Monate vorher", daysBeforeEvent: 240, tasks: ["Fotograf buchen", "Band oder DJ buchen", "Trauredner bzw. Kirche anfragen", "Save-the-Date verschicken"] },
    { label: "6–3 Monate vorher", daysBeforeEvent: 150, tasks: ["Trauung beim Standesamt anmelden", "Brautkleid und Anzug aussuchen", "Einladungen mit Menüwahl verschicken", "Zimmerkontingent reservieren"] },
    { label: "3–1 Monate vorher", daysBeforeEvent: 60, tasks: ["Menü verkosten", "Hochzeitstorte bestellen", "Floristik festlegen", "Ringe bestellen"] },
    { label: "Letzte Wochen", daysBeforeEvent: 14, tasks: ["Sitzplan erstellen", "Ablauf mit Trauzeugen und Location abstimmen", "Programmpunkte der Gäste sichten"] },
    { label: "Am Tag selbst", daysBeforeEvent: 0, tasks: ["Ringe einpacken", "Ansprechperson für Dienstleister festlegen"] },
  ],
  taufe: [
    { label: "6–8 Wochen vorher", daysBeforeEvent: 49, tasks: ["Taufe beim Pfarramt anmelden", "Paten fragen", "Termin für das Taufgespräch ausmachen"] },
    { label: "4 Wochen vorher", daysBeforeEvent: 28, tasks: ["Einladungen verschicken", "Tisch im Gasthaus reservieren", "Taufkerze und Taufkleid besorgen"] },
    { label: "2 Wochen vorher", daysBeforeEvent: 14, tasks: ["Tauftorte bestellen", "Fotograf anfragen (optional)", "Taufspruch aussuchen"] },
    { label: "Am Tag selbst", daysBeforeEvent: 0, tasks: ["Taufkerze, Taufkleid und Stammbuch mitnehmen"] },
    { label: "Danach", daysBeforeEvent: -14, tasks: ["Dankeskarten mit Fotos verschicken"] },
  ],
  party: [
    { label: "3 Wochen vorher", daysBeforeEvent: 21, tasks: ["Einladungen verschicken", "Nachbarn informieren"] },
    { label: "1 Woche vorher", daysBeforeEvent: 7, tasks: ["Mitbring-Liste verteilen", "Playlist erstellen", "Grill und Zelt klären"] },
    { label: "2 Tage vorher", daysBeforeEvent: 2, tasks: ["Getränke und Eis besorgen"] },
    { label: "Am Tag selbst", daysBeforeEvent: 0, tasks: ["Aufbauen", "Musik testen"] },
  ],
  sonstiges: [
    { label: "4 Wochen vorher", daysBeforeEvent: 28, tasks: ["Gäste einladen", "Location bestätigen"] },
    { label: "2 Wochen vorher", daysBeforeEvent: 14, tasks: ["Essen planen", "Ablauf festlegen"] },
    { label: "3 Tage vorher", daysBeforeEvent: 3, tasks: ["Einkaufen"] },
    { label: "Am Tag selbst", daysBeforeEvent: 0, tasks: ["Vorbereiten und aufbauen"] },
  ],
};

export class MockAiProvider implements AiProvider {
  readonly name = "mock";

  async generateEventPlan(ctx: EventContext): Promise<EventPlan> {
    const recommendations = await this.generateRecommendations(ctx);
    return { phases: PLAN_PHASES[ctx.eventType] ?? PLAN_PHASES.sonstiges, recommendations };
  }

  async generateRecommendations(ctx: EventContext): Promise<RecommendationItem[]> {
    const guests = guestCount(ctx);
    const b = budget(ctx);
    const recs: RecommendationItem[] = [];

    if (ctx.eventType === "kindergeburtstag") {
      const age = childAge(ctx);
      const ageText = age ? `zwischen ${Math.max(age - 1, 3)} und ${age + 1} Jahren` : "im passenden Alter";
      recs.push({
        category: "spiele",
        title: "Spiele-Mix für die Kinder",
        body: `Für ${guests} Kinder ${ageText} empfehlen wir etwa 3–4 einfache Gruppenspiele und eine ruhigere Aktivität für zwischendurch, zum Beispiel zum Ausruhen nach dem Toben.`,
      });
      recs.push({
        category: "essen",
        title: "Essen für Kinder",
        body: "Kindgerechte, unkomplizierte Snacks (z. B. Fingerfood, kleine Portionen) kommen meist besser an als ein klassisches Menü.",
      });
    } else if (ctx.eventType === "erwachsenengeburtstag" || ctx.eventType === "party") {
      recs.push({
        category: "ablauf",
        title: "Zeitlicher Ablauf",
        body: `Für ${guests} Gäste empfiehlt sich ein grober Ablauf mit Begrüßung, Essen und einem musikalischen Höhepunkt ab dem späteren Abend.`,
      });
      recs.push({
        category: "essen",
        title: "Essen & Getränke",
        body: "Ein Buffet oder Fingerfood-Stationen sind bei größeren Gruppen meist entspannter zu organisieren als ein Sitzmenü.",
      });
    } else if (ctx.eventType === "hochzeit") {
      recs.push({
        category: "ablauf",
        title: "Früh buchen",
        body: "Location, Fotograf und Musik sind an beliebten Samstagen oft 9–12 Monate im Voraus vergeben – diese drei am besten zuerst anfragen.",
      });
      recs.push({
        category: "ablauf",
        title: "Tagesablauf mit Puffer",
        body: `Für ${guests} Gäste lohnt sich ein Ablauf mit Agape nach der Trauung, Zeit für Fotos und einem klaren Startpunkt für Essen und Reden.`,
      });
      recs.push({
        category: "sonstiges",
        title: "Geschenk-Hinweis statt Wunschliste",
        body: "Bei Hochzeiten sind Geldgeschenke oder ein Beitrag zur Hochzeitsreise üblich. Ein kurzer, freundlicher Hinweis auf der Gästeseite hilft deinen Gästen mehr als eine Wunschliste.",
      });
    } else if (ctx.eventType === "taufe") {
      recs.push({
        category: "ablauf",
        title: "Ablauf rund um die Zeremonie",
        body: "Üblich ist nach der Taufe ein Mittagessen im Gasthaus mit der Familie und den Paten, danach Kaffee und Tauftorte. Reserviere früh einen Nebenraum – Musik oder Programm braucht es meist nicht.",
      });
      recs.push({
        category: "ablauf",
        title: "Rechtzeitig anmelden",
        body: "Die Taufe am besten etwa sechs Wochen vorher beim Pfarramt anmelden; dort wird auch das Taufgespräch vereinbart.",
      });
    } else {
      recs.push({
        category: "ablauf",
        title: "Grobe Struktur für deine Feier",
        body: `Für ${occasionLabel(ctx)} mit ${guests} Gästen empfehlen wir einen groben Zeitplan mit klarem Beginn, einem kulinarischen Höhepunkt und genug Puffer für Spontanes.`,
      });
    }

    recs.push({
      category: "einkauf",
      title: "Getränkemenge",
      body: `Für deine Gästezahl könnten ungefähr ${Math.round(guests * 2)}–${Math.round(guests * 2.6)} Getränke (ca. 0,3–0,5 l pro Person und Stunde) sinnvoll sein – je nach Dauer und Wetter.`,
    });

    if (b) {
      recs.push({
        category: "budget",
        title: "Budget im Blick",
        body: `Bei einem Budget von ca. ${Math.round(b)} € fließt erfahrungsgemäß der größte Teil in Essen und Location. Es kann sich lohnen, Deko und Mitgebsel bewusst schlank zu halten.`,
      });
    }

    recs.push({
      category: "deko",
      title: "Deko-Idee",
      body: ctx.answers["motto"]
        ? `Passend zu deinem Motto „${ctx.answers["motto"]}“ wirken wenige, aber stimmige Akzente (z. B. Farbschema + 2–3 Deko-Elemente) oft hochwertiger als viele kleine Einzelteile.`
        : "Ein einheitliches Farbschema mit 2–3 wiederkehrenden Deko-Elementen wirkt stimmiger als viele unterschiedliche Einzelteile.",
    });

    return recs;
  }

  async generateShoppingList(ctx: EventContext): Promise<ShoppingListItem[]> {
    const guests = guestCount(ctx);
    const items: ShoppingListItem[] = [
      { category: "Getränke", name: "Wasser", quantity: `${Math.max(6, Math.round(guests * 0.6))} Flaschen` },
      { category: "Getränke", name: "Apfelschorle", quantity: `${Math.max(4, Math.round(guests * 0.4))} Flaschen` },
      { category: "Getränke", name: "Softdrinks", quantity: `${Math.max(4, Math.round(guests * 0.4))} Flaschen` },
    ];

    if (ctx.eventType === "hochzeit" || ctx.eventType === "taufe") {
      // Food and drinks usually come from the venue or the Gasthaus.
      return ctx.eventType === "hochzeit"
        ? [
            { category: "Papeterie", name: "Einladungen & Menükarten", quantity: `${guests} Stück` },
            { category: "Papeterie", name: "Tischkarten", quantity: `${guests} Stück` },
            { category: "Deko", name: "Gastgeschenke", quantity: `${guests} Stück` },
          ]
        : [
            { category: "Taufe", name: "Taufkerze", quantity: "1" },
            { category: "Taufe", name: "Taufkleid bzw. -outfit", quantity: "1" },
            { category: "Papeterie", name: "Einladungen und Dankeskarten", quantity: `${guests} Stück` },
            { category: "Deko", name: "Tischblumen für das Gasthaus", quantity: "2–3" },
          ];
    }

    if (ctx.eventType === "kindergeburtstag") {
      items.push(
        { category: "Essen", name: "Würstchen", quantity: `${Math.round(guests * 1.5)} Stück` },
        { category: "Essen", name: "Brötchen", quantity: `${Math.round(guests * 1.5)} Stück` },
        { category: "Essen", name: "Rohkost & Dip", quantity: "2–3 Schüsseln" },
        { category: "Deko", name: "Luftballons", quantity: "1 Packung" },
        { category: "Deko", name: "Servietten", quantity: `${guests} Stück` },
        { category: "Deko", name: "Tischdecke", quantity: "1–2 Stück" },
        { category: "Sonstiges", name: "Mitgebsel", quantity: `${guests} Stück` }
      );
    } else {
      items.push(
        { category: "Essen", name: "Fingerfood-Auswahl", quantity: `für ${guests} Personen` },
        { category: "Essen", name: "Salate", quantity: "2–3 Sorten" },
        { category: "Deko", name: "Kerzen / Lichterketten", quantity: "nach Bedarf" },
        { category: "Deko", name: "Servietten", quantity: `${guests} Stück` }
      );
    }

    return items;
  }

  async generateTaskList(ctx: EventContext): Promise<TaskSuggestion[]> {
    return (PLAN_PHASES[ctx.eventType] ?? PLAN_PHASES.sonstiges).flatMap((phase) =>
      phase.tasks.map((title) => ({ title, daysBeforeEvent: phase.daysBeforeEvent }))
    );
  }

  async answerEventQuestion(ctx: EventContext, question: string, _history: ChatMessage[]): Promise<string> {
    const q = question.toLowerCase();
    const guests = guestCount(ctx);
    const b = budget(ctx);

    if (q.includes("fehlt")) {
      return `Für ${occasionLabel(ctx)} mit ${guests} Gästen würde ich als Nächstes prüfen: Sind alle Einladungen raus, steht das Essen und ist die Deko besorgt? Schau gerne im Bereich „Aufgaben“ nach, was noch offen ist – das ist ein Vorschlag, keine vollständige Analyse.`;
    }
    if (q.includes("einkaufsliste") || q.includes("brauche ich")) {
      return `Für ${guests} Personen würde ich grob mit ${Math.max(6, Math.round(guests * 0.6))} Flaschen Wasser und ausreichend Fingerfood rechnen. Eine konkrete Liste findest du im Bereich „Essen & Einkaufsliste“ – die Mengen dort sind ebenfalls nur Richtwerte.`;
    }
    if (q.includes("spiel")) {
      return "Für Gruppen bewähren sich meist 3–4 einfache Spiele mit klaren Regeln plus eine ruhige Aktivität zum Ausklang. Das ist eine allgemeine Empfehlung, kein Universalrezept.";
    }
    if (q.includes("zeitplan") || q.includes("ablauf")) {
      return "Ein grober Rahmen könnte so aussehen: Begrüßung, Hauptaktivität/Essen, gemütlicher Ausklang. Genaue Uhrzeiten hängen stark von eurer Location und Gästezahl ab – das ist nur ein Vorschlag zur Orientierung.";
    }
    if (q.includes("budget") || (b && q.includes("sparen"))) {
      return b
        ? `Bei ca. ${Math.round(b)} € Budget fließt oft der größte Teil in Essen und Location. Wenn du sparen möchtest, ist Deko meist der Bereich mit dem größten Spielraum – das ist eine allgemeine Einschätzung, keine Garantie.`
        : "Sobald du ein ungefähres Budget hinterlegst, kann ich gezieltere Hinweise geben, wo sich sparen lässt.";
    }
    if (q.includes("deko")) {
      return ctx.answers["motto"]
        ? `Zu „${ctx.answers["motto"]}“ passt oft ein reduziertes Farbschema mit 2–3 wiederkehrenden Elementen – wirkt stimmiger als viele einzelne Deko-Stücke.`
        : "Ein einheitliches Farbschema mit wenigen, aber wiederkehrenden Deko-Elementen wirkt meist hochwertiger als viele Einzelteile.";
    }

    return `Das kann ich dir noch nicht abschließend beantworten, aber grundsätzlich gilt für ${occasionLabel(ctx)} mit ${guests} Gästen: kleine, klare Entscheidungen früh treffen (Location, Essen, Musik) und den Rest Schritt für Schritt im Dashboard planen. Das ist ein allgemeiner Hinweis, keine individuelle Beratung.`;
  }

  async generateEventQuestions(
    ctx: Pick<EventContext, "eventType" | "answers">,
    freeTextDescription: string
  ): Promise<GeneratedQuestion[]> {
    const text = freeTextDescription.toLowerCase();
    const questions: GeneratedQuestion[] = [];

    if (text.includes("garten") || text.includes("outdoor") || text.includes("draußen")) {
      questions.push({ question: "Gibt es einen Ausweichplan bei schlechtem Wetter?", type: "boolean" });
    }
    if (text.includes("kind") || text.includes("kinder")) {
      questions.push({ question: "Wie viele Kinder werden ungefähr dabei sein?", type: "number" });
    }
    if (text.includes("musik") || text.includes("dj") || text.includes("party")) {
      questions.push({ question: "Soll es einen DJ oder eine Playlist geben?", type: "boolean" });
    }
    if (text.includes("jubiläum") || text.includes("jahre") || /\d{2}\./.test(text)) {
      questions.push({ question: "Gibt es ein bestimmtes Motto oder Farbschema?", type: "text" });
    }

    // Always ask about dietary needs and a rough budget if not already covered.
    questions.push({ question: "Gibt es Allergien oder besondere Ernährungswünsche?", type: "text" });

    return questions;
  }

  async chatWithPilot(
    ctx: EventContext,
    status: EventStatusSnapshot,
    question: string,
    history: ChatMessage[]
  ): Promise<PilotChatAnswer> {
    const fromStatus = answerStatusQuestionLocally(status, question);
    if (fromStatus) return { answer: fromStatus, sources: [], usedWebSearch: false };
    if (looksLikeWebQuestion(question)) {
      return { answer: NO_WEB_ANSWER, sources: [], usedWebSearch: false };
    }
    return { answer: await this.answerEventQuestion(ctx, question, history), sources: [], usedWebSearch: false };
  }
}
