"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { AiPlannerService, buildEventContext } from "@/lib/ai/aiPlannerService";
import { getEventAnswersMap } from "@/lib/data/events";
import type { FoodCategory } from "@/types/database";

export async function addFoodItemAction(eventId: string, formData: FormData) {
  const supabase = await createClient();
  const name = String(formData.get("name") ?? "").trim();
  const category = String(formData.get("category") ?? "menu") as FoodCategory;
  if (!name) return;

  await supabase.from("food_items").insert({
    event_id: eventId,
    category,
    name,
    notes: String(formData.get("notes") ?? "") || null,
    quantity: String(formData.get("quantity") ?? "") || null,
  });

  revalidatePath(`/dashboard/${eventId}/food`);
}

export async function deleteFoodItemAction(eventId: string, itemId: string) {
  const supabase = await createClient();
  await supabase.from("food_items").delete().eq("id", itemId);
  revalidatePath(`/dashboard/${eventId}/food`);
}

export async function addShoppingItemAction(eventId: string, formData: FormData) {
  const supabase = await createClient();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;

  await supabase.from("shopping_items").insert({
    event_id: eventId,
    category: String(formData.get("category") ?? "Sonstiges"),
    name,
    quantity: String(formData.get("quantity") ?? "") || null,
    checked: false,
    source: "manual",
  });

  revalidatePath(`/dashboard/${eventId}/food`);
}

export async function toggleShoppingItemAction(eventId: string, itemId: string, checked: boolean) {
  const supabase = await createClient();
  await supabase.from("shopping_items").update({ checked }).eq("id", itemId);
  revalidatePath(`/dashboard/${eventId}/food`);
}

export async function deleteShoppingItemAction(eventId: string, itemId: string) {
  const supabase = await createClient();
  await supabase.from("shopping_items").delete().eq("id", itemId);
  revalidatePath(`/dashboard/${eventId}/food`);
}

export async function regenerateShoppingListAction(eventId: string) {
  const supabase = await createClient();
  const { data: event } = await supabase.from("events").select("*").eq("id", eventId).single();
  if (!event) return;

  const { data: existing } = await supabase.from("shopping_items").select("name").eq("event_id", eventId);
  const existingNames = new Set((existing ?? []).map((i) => i.name.toLowerCase()));

  const answers = await getEventAnswersMap(eventId);
  const context = buildEventContext(event, answers);
  const items = await AiPlannerService.generateShoppingList(context);

  const newRows = items
    .filter((i) => !existingNames.has(i.name.toLowerCase()))
    .map((i) => ({
      event_id: eventId,
      category: i.category,
      name: i.name,
      quantity: i.quantity ?? null,
      checked: false,
      source: "ai" as const,
    }));

  if (newRows.length > 0) {
    await supabase.from("shopping_items").insert(newRows);
  }
  revalidatePath(`/dashboard/${eventId}/food`);
}
