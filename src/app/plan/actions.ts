"use server";

import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AiPlannerService, buildEventContext } from "@/lib/ai/aiPlannerService";
import {
  GENERAL_QUESTIONS,
  EVENT_TYPE_QUESTIONS,
  getEventTypeDef,
  type QuestionDef,
  isActiveEventType,
} from "@/lib/events/eventTypes";
import type { EventType } from "@/types/database";
import { slugify } from "@/lib/utils";
import { defaultGuestSettings, getOccasion, startAreas } from "@/lib/events/occasions";

const DEFAULT_BUDGET_CATEGORIES: Record<EventType, string[]> = {
  kindergeburtstag: ["Essen", "Getränke", "Deko", "Spiele & Aktivitäten", "Mitgebsel", "Location", "Sonstiges"],
  erwachsenengeburtstag: ["Essen", "Getränke", "Location", "Musik / DJ", "Deko", "Sonstiges"],
  taufe: ["Essen im Gasthaus", "Tauftorte & Kaffee", "Taufkerze & Taufkleid", "Einladungen & Dankeskarten", "Fotograf", "Blumenschmuck", "Sonstiges"],
  hochzeit: ["Location", "Essen & Getränke", "Torte", "Fotograf", "Musik / DJ / Band", "Blumen & Deko", "Kleidung & Ringe", "Papeterie", "Sonstiges"],
  party: ["Getränke", "Essen", "Location", "Musik / DJ", "Deko", "Sonstiges"],
  sonstiges: ["Essen", "Getränke", "Location", "Deko", "Sonstiges"],
};

export async function generateSonstigesQuestionsAction(description: string) {
  const questions = await AiPlannerService.generateEventQuestions(
    { eventType: "sonstiges", answers: {} },
    description
  );
  return questions;
}

interface CreateEventInput {
  eventType: EventType;
  customLabel?: string;
  answers: Record<string, unknown>;
  aiQuestions: { question: string; type: QuestionDef["type"]; options?: string[] }[];
}

export async function createEventAction(input: CreateEventInput) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?redirect=/plan");
  }

  if (!isActiveEventType(input.eventType)) {
    throw new Error("Dieser Anlass ist derzeit nicht verfügbar.");
  }

  const typeDef = getEventTypeDef(input.eventType);
  const forWhom = (input.answers["for_whom"] as string) || "";
  const title =
    input.eventType === "sonstiges" && input.customLabel
      ? input.customLabel
      : forWhom
        ? `${forWhom} – ${typeDef.label}`
        : typeDef.label;

  const slug = `${slugify(title) || "feier"}-${randomBytes(3).toString("hex")}`;

  const guestCountRaw = Number(input.answers["guest_count"]);
  const budgetRaw = Number(input.answers["budget"]);

  const { data: event, error: eventError } = await supabase
    .from("events")
    .insert({
      owner_id: user.id,
      title,
      event_type: input.eventType,
      custom_type_label: input.eventType === "sonstiges" ? input.customLabel ?? null : null,
      date: (input.answers["date"] as string) || null,
      start_time: (input.answers["start_time"] as string) || null,
      location: (input.answers["location"] as string) || null,
      guest_count_estimate: Number.isFinite(guestCountRaw) && guestCountRaw > 0 ? guestCountRaw : null,
      budget_total: Number.isFinite(budgetRaw) && budgetRaw > 0 ? budgetRaw : null,
      slug,
      status: "planning",
    })
    .select()
    .single();

  if (eventError || !event) {
    throw new Error(eventError?.message ?? "Event konnte nicht erstellt werden.");
  }

  // Persist the questionnaire (template + AI-generated) and the host's answers.
  const templateQuestions: QuestionDef[] = [...GENERAL_QUESTIONS, ...EVENT_TYPE_QUESTIONS[input.eventType]];

  const questionRows = [
    ...templateQuestions.map((q, i) => ({
      event_id: event.id,
      question: q.label,
      question_type: q.type === "time" ? "text" : q.type,
      options: q.options ?? null,
      required: q.required ?? false,
      source: "template" as const,
      order: i,
      _key: q.key,
    })),
    ...input.aiQuestions.map((q, i) => ({
      event_id: event.id,
      question: q.question,
      question_type: q.type === "time" ? "text" : q.type,
      options: q.options ?? null,
      required: false,
      source: "ai" as const,
      order: templateQuestions.length + i,
      _key: `ai_${i}`,
    })),
  ];

  const { data: insertedQuestions } = await supabase
    .from("event_questions")
    .insert(questionRows.map(({ _key, ...row }) => row))
    .select();

  const answerRows = Object.entries(input.answers)
    .filter(([, value]) => value !== "" && value !== undefined && value !== null)
    .map(([key, value]) => {
      const matchedQuestion = insertedQuestions?.find(
        (_, idx) => questionRows[idx]?._key === key
      );
      return {
        event_id: event.id,
        question_id: matchedQuestion?.id ?? null,
        question_key: key,
        answer: value as never,
      };
    });

  if (answerRows.length > 0) {
    await supabase.from("event_answers").insert(answerRows);
  }

  // Start with the modules that fit this occasion: e.g. no wishlist and no
  // song requests for a christening, menu choice and gift note for a wedding.
  const occasion = getOccasion(input.eventType);
  await supabase.from("event_settings").insert({
    event_id: event.id,
    ...defaultGuestSettings(input.eventType),
    ask_meal_choice: occasion.modules.mealChoice === "on",
    ask_kids_pickup: occasion.modules.kidsPickup === "on",
    guest_can_add_contributions: occasion.modules.contributions === "on",
    // The menu starts small; more areas are one tap away.
    enabled_areas: startAreas(input.eventType),
    gift_note: occasion.modules.giftNote === "on" && occasion.giftNoteExample ? occasion.giftNoteExample : null,
  });
  if (occasion.scheduleTemplate.length > 0 && occasion.modules.schedule === "on") {
    await supabase.from("event_schedule").insert(
      occasion.scheduleTemplate.map((item, i) => ({
        event_id: event.id,
        time_label: item.time,
        title: item.title,
        sort_order: i,
      }))
    );
  }

  const budgetCategories = DEFAULT_BUDGET_CATEGORIES[input.eventType];
  await supabase.from("budget_items").insert(
    budgetCategories.map((category) => ({
      event_id: event.id,
      category,
      label: category,
      planned_amount: 0,
      actual_amount: 0,
    }))
  );

  // Kick off the AI plan: recommendations, task list and shopping list, all
  // stored so the dashboard renders instantly without waiting on the AI
  // provider again.
  const context = buildEventContext(event, input.answers);
  const [plan, shoppingList] = await Promise.all([
    AiPlannerService.generateEventPlan(context),
    AiPlannerService.generateShoppingList(context),
  ]);

  if (plan.recommendations.length > 0) {
    await supabase.from("ai_recommendations").insert(
      plan.recommendations.map((r) => ({
        event_id: event.id,
        category: r.category,
        title: r.title,
        body: r.body,
        is_suggestion: true,
      }))
    );
  }

  const eventDate = event.date ? new Date(event.date) : null;
  const taskRows = plan.phases.flatMap((phase) =>
    phase.tasks.map((title) => {
      let deadline: string | null = null;
      if (eventDate) {
        const d = new Date(eventDate);
        d.setDate(d.getDate() - phase.daysBeforeEvent);
        deadline = d.toISOString().slice(0, 10);
      }
      return {
        event_id: event.id,
        title,
        description: `Vorschlag für: ${phase.label}`,
        deadline,
        status: "offen" as const,
        source: "ai" as const,
      };
    })
  );
  if (taskRows.length > 0) {
    await supabase.from("tasks").insert(taskRows);
  }

  if (shoppingList.length > 0) {
    await supabase.from("shopping_items").insert(
      shoppingList.map((item) => ({
        event_id: event.id,
        category: item.category,
        name: item.name,
        quantity: item.quantity ?? null,
        checked: false,
        source: "ai" as const,
      }))
    );
  }

  await supabase.from("event_posts").insert({
    event_id: event.id,
    author_id: user.id,
    message: `🎉 „${title}“ wurde geplant! Der KI-Assistent hat einen ersten Plan erstellt.`,
    emoji: "🎉",
  });

  redirect(`/dashboard/${event.id}`);
}
