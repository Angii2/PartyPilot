"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function upsertBudgetItemAction(eventId: string, formData: FormData) {
  const supabase = await createClient();
  const category = String(formData.get("category") ?? "").trim();
  const label = String(formData.get("label") ?? category).trim();
  if (!category) return;

  await supabase.from("budget_items").insert({
    event_id: eventId,
    category,
    label: label || category,
    planned_amount: Number(formData.get("planned_amount") ?? 0) || 0,
    actual_amount: 0,
  });

  revalidatePath(`/dashboard/${eventId}/budget`);
}

export async function updateBudgetAmountsAction(
  eventId: string,
  itemId: string,
  planned: number,
  actual: number
) {
  const supabase = await createClient();
  await supabase
    .from("budget_items")
    .update({ planned_amount: planned || 0, actual_amount: actual || 0 })
    .eq("id", itemId);
  revalidatePath(`/dashboard/${eventId}/budget`);
  revalidatePath(`/dashboard/${eventId}`);
}

export async function deleteBudgetItemAction(eventId: string, itemId: string) {
  const supabase = await createClient();
  await supabase.from("budget_items").delete().eq("id", itemId);
  revalidatePath(`/dashboard/${eventId}/budget`);
}

export async function updateTotalBudgetAction(eventId: string, total: number) {
  const supabase = await createClient();
  await supabase
    .from("events")
    .update({ budget_total: total || null })
    .eq("id", eventId);
  revalidatePath(`/dashboard/${eventId}/budget`);
  revalidatePath(`/dashboard/${eventId}`);
}
