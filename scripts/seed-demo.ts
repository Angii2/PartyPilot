/**
 * Seeds the demo event described in the spec (§34): "Lenas 10. Geburtstag" -
 * 15 kids, 8 adults, garden, 300€ budget, pirate theme - with realistic
 * guests, RSVPs, tasks, budget, food, shopping list, song wishes and AI
 * recommendations (generated for real via AiPlannerService, using the mock
 * provider unless AI_PROVIDER=anthropic is configured).
 *
 * Usage: npm run seed
 * Requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.
 */
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";
import { AiPlannerService, buildEventContext } from "../src/lib/ai/aiPlannerService";
import { generateGuestToken, hashGuestToken } from "../src/lib/guestToken";
import type { Database, EventType } from "../src/types/database";

config({ path: ".env.local" });

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY in .env.local - see .env.example."
  );
  process.exit(1);
}

const supabase = createClient<Database>(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const DEMO_EMAIL = "demo@partypilot.app";
const DEMO_PASSWORD = "PartyPilot123!";
const DEMO_SLUG = "lenas-10-geburtstag-demo";

function daysFromNow(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

async function ensureDemoHost(): Promise<string> {
  const { data: created, error } = await supabase.auth.admin.createUser({
    email: DEMO_EMAIL,
    password: DEMO_PASSWORD,
    email_confirm: true,
    user_metadata: { full_name: "Anna Musterfrau" },
  });

  if (created?.user) {
    console.log(`Created demo host ${DEMO_EMAIL} (password: ${DEMO_PASSWORD})`);
    return created.user.id;
  }

  console.log(`Demo host ${DEMO_EMAIL} already exists (${error?.message}) - reusing it.`);
  const { data: existing, error: lookupError } = await supabase
    .from("users")
    .select("id")
    .eq("email", DEMO_EMAIL)
    .single();

  if (lookupError || !existing) {
    throw new Error(`Could not find or create demo host: ${lookupError?.message}`);
  }
  return existing.id;
}

async function main() {
  const ownerId = await ensureDemoHost();

  // Idempotent: wipe any previous run of the demo event (cascades to all children).
  await supabase.from("events").delete().eq("slug", DEMO_SLUG);

  const eventDate = daysFromNow(35);

  const { data: event, error: eventError } = await supabase
    .from("events")
    .insert({
      owner_id: ownerId,
      title: "Lenas 10. Geburtstag",
      event_type: "kindergeburtstag" as EventType,
      date: eventDate,
      start_time: "14:00",
      end_time: "17:30",
      location: "Garten zu Hause",
      address: "Musterstraße 1, 1010 Wien",
      guest_count_estimate: 15,
      budget_total: 300,
      slug: DEMO_SLUG,
      status: "planning",
    })
    .select()
    .single();

  if (eventError || !event) throw new Error(`Could not create demo event: ${eventError?.message}`);
  console.log(`Created event "${event.title}" (${event.id})`);

  const answers = {
    for_whom: "Lena",
    date: eventDate,
    location: "Garten zu Hause",
    guest_count: 15,
    budget: 300,
    child_age: 10,
    kids_count: 15,
    adults_count: 8,
    motto: "Piraten",
    indoor_outdoor: "Draußen",
    games: "Schatzsuche, Sackhüpfen, Dosenwerfen",
    allergies: "Eine Nussallergie bekannt",
    supervision: true,
    goodie_bags: true,
  };

  await supabase.from("event_answers").insert(
    Object.entries(answers).map(([key, value]) => ({
      event_id: event.id,
      question_key: key,
      answer: value as never,
    }))
  );

  await supabase.from("event_settings").insert({ event_id: event.id });

  // --- Budget -----------------------------------------------------------
  await supabase.from("budget_items").insert([
    { event_id: event.id, category: "Essen", label: "Essen", planned_amount: 90, actual_amount: 45 },
    { event_id: event.id, category: "Getränke", label: "Getränke", planned_amount: 35, actual_amount: 20 },
    { event_id: event.id, category: "Deko", label: "Deko", planned_amount: 50, actual_amount: 50 },
    { event_id: event.id, category: "Spiele & Aktivitäten", label: "Spiele & Aktivitäten", planned_amount: 35, actual_amount: 15 },
    { event_id: event.id, category: "Mitgebsel", label: "Mitgebsel", planned_amount: 45, actual_amount: 0 },
    { event_id: event.id, category: "Location", label: "Location", planned_amount: 0, actual_amount: 0 },
    { event_id: event.id, category: "Sonstiges", label: "Sonstiges", planned_amount: 45, actual_amount: 10 },
  ]);

  // --- Guests -------------------------------------------------------------
  const kidGuests = [
    { name: "Mia", rsvp: "zugesagt" as const },
    { name: "Ben", rsvp: "zugesagt" as const },
    { name: "Sophie", rsvp: "zugesagt" as const },
    { name: "Finn", rsvp: "zugesagt" as const },
    { name: "Emma", rsvp: "offen" as const },
    { name: "Noah", rsvp: "zugesagt" as const },
    { name: "Lea", rsvp: "abgesagt" as const },
    { name: "Paul", rsvp: "eingeladen" as const },
    { name: "Anna", rsvp: "zugesagt" as const },
    { name: "Luis", rsvp: "eingeladen" as const },
    { name: "Mila", rsvp: "zugesagt" as const },
    { name: "Jonas", rsvp: "offen" as const },
  ];
  const adultGuests = [
    { name: "Familie Weber", rsvp: "zugesagt" as const },
    { name: "Familie Bauer", rsvp: "zugesagt" as const },
    { name: "Oma & Opa", rsvp: "zugesagt" as const },
    { name: "Familie Hofer", rsvp: "eingeladen" as const },
  ];

  const guestRows = [
    ...kidGuests.map((g) => ({
      event_id: event.id,
      name: g.name,
      category: "Kind",
      rsvp_status: g.rsvp,
      invitation_sent: g.rsvp !== "eingeladen",
    })),
    ...adultGuests.map((g) => ({
      event_id: event.id,
      name: g.name,
      category: "Erwachsene",
      plus_one_allowed: true,
      rsvp_status: g.rsvp,
      invitation_sent: true,
    })),
  ];

  const { data: insertedGuests } = await supabase.from("guests").insert(guestRows).select();
  console.log(`Created ${insertedGuests?.length ?? 0} guests`);

  // A couple of demo guest links to try the guest dashboard with.
  const sampleGuests = (insertedGuests ?? []).slice(0, 3);
  const demoLinks: string[] = [];
  for (const guest of sampleGuests) {
    const rawToken = generateGuestToken();
    await supabase.from("guest_tokens").insert({ guest_id: guest.id, token_hash: hashGuestToken(rawToken) });
    demoLinks.push(`  ${guest.name}: /guest/${rawToken}`);
  }

  const zugesagtGuests = (insertedGuests ?? []).filter((g) => g.rsvp_status === "zugesagt");
  if (zugesagtGuests.length > 0) {
    await supabase.from("rsvp_responses").insert([
      {
        guest_id: zugesagtGuests[0]!.id,
        event_id: event.id,
        attending: true,
        food_preference: "vegetarisch",
        allergies: "Nüsse",
        message: "Wir freuen uns riesig!",
      },
      ...(zugesagtGuests[1]
        ? [
            {
              guest_id: zugesagtGuests[1]!.id,
              event_id: event.id,
              attending: true,
              food_preference: "keine Einschränkungen",
              allergies: null,
            },
          ]
        : []),
    ]);
  }

  // --- Tasks ----------------------------------------------------------
  await supabase.from("tasks").insert([
    { event_id: event.id, title: "Gästeliste erstellen", status: "erledigt", source: "manual", deadline: daysFromNow(-5) },
    { event_id: event.id, title: "Einladungen verschicken", status: "erledigt", source: "manual", deadline: daysFromNow(7) },
    { event_id: event.id, title: "Location bestätigen", status: "erledigt", source: "manual", deadline: daysFromNow(7) },
    { event_id: event.id, title: "Kuchen bestellen", status: "in_bearbeitung", assignee_name: "Anna Musterfrau", source: "manual", deadline: daysFromNow(32) },
    { event_id: event.id, title: "Deko besorgen (Piraten-Motto)", status: "offen", source: "manual", deadline: daysFromNow(21) },
    { event_id: event.id, title: "Schatzsuche vorbereiten", status: "offen", source: "manual", deadline: daysFromNow(28) },
    { event_id: event.id, title: "Getränke kaufen", status: "offen", source: "ai", deadline: daysFromNow(32) },
    { event_id: event.id, title: "Mitgebsel packen", status: "offen", source: "ai", deadline: daysFromNow(32) },
  ]);

  // --- Food -------------------------------------------------------------
  await supabase.from("food_items").insert([
    { event_id: event.id, category: "menu", name: "Würstchen im Brot", quantity: "20 Stück" },
    { event_id: event.id, category: "snacks", name: "Rohkost mit Dip", quantity: "3 Schüsseln" },
    { event_id: event.id, category: "kuchen", name: "Piratenschiff-Kuchen", quantity: "1 großer Kuchen" },
    { event_id: event.id, category: "getraenke", name: "Apfelschorle", quantity: "8 Flaschen" },
  ]);

  await supabase.from("shopping_items").insert([
    { event_id: event.id, category: "Getränke", name: "Wasser", quantity: "10 Flaschen", checked: true, source: "ai" },
    { event_id: event.id, category: "Getränke", name: "Apfelschorle", quantity: "8 Flaschen", checked: false, source: "ai" },
    { event_id: event.id, category: "Essen", name: "Würstchen", quantity: "20 Stück", checked: false, source: "manual" },
    { event_id: event.id, category: "Deko", name: "Piratenflaggen", quantity: "1 Set", checked: true, source: "manual" },
    { event_id: event.id, category: "Sonstiges", name: "Mitgebsel-Tüten", quantity: "15 Stück", checked: false, source: "ai" },
  ]);

  // --- Music --------------------------------------------------------------
  await supabase.from("music_suggestions").insert([
    { event_id: event.id, requested_by_name: "Mia", song_title: "Er gehört zu mir", artist: "Marius Müller-Westernhagen", status: "wunsch" },
    { event_id: event.id, requested_by_name: "Familie Weber", song_title: "Ein Stern", artist: "Die Prinzen", message: "Lenas Lieblingslied!", status: "angenommen" },
    { event_id: event.id, requested_by_name: "Ben", song_title: "Piraten Ahoi", artist: "Kinderlieder", status: "wunsch" },
    { event_id: event.id, requested_by_name: "Anna Musterfrau", song_title: "Happy Birthday", status: "gespielt" },
  ]);

  // --- Feed -----------------------------------------------------------
  await supabase.from("event_posts").insert([
    { event_id: event.id, author_id: ownerId, message: "🎉 Lenas 10. Geburtstag wurde geplant! Der KI-Assistent hat einen ersten Plan erstellt.", emoji: "🎉" },
    { event_id: event.id, author_id: ownerId, message: "Der Kuchen ist in Arbeit – Piratenschiff-Design 🏴‍☠️", emoji: "🍰" },
    { event_id: event.id, author_id: ownerId, message: "Hier könnt ihr eure Songwünsche eintragen!", emoji: "🎵" },
  ]);

  // --- AI recommendations (generated live via AiPlannerService) --------
  const answersMap: Record<string, unknown> = Object.fromEntries(
    Object.entries(answers)
  );
  const context = buildEventContext(event, answersMap);
  const recommendations = await AiPlannerService.generateRecommendations(context);
  if (recommendations.length > 0) {
    await supabase.from("ai_recommendations").insert(
      recommendations.map((r) => ({
        event_id: event.id,
        category: r.category,
        title: r.title,
        body: r.body,
        is_suggestion: true,
      }))
    );
  }

  console.log("\nDemo event ready:");
  console.log(`  Host login: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
  console.log(`  Dashboard: /dashboard/${event.id}`);
  console.log("  Sample guest links (no login needed):");
  demoLinks.forEach((l) => console.log(l));
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
