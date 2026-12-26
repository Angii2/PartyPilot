import { createClient } from "@/lib/supabase/server";
import { FoodView } from "./food-view";
import { GuestDietCard } from "@/components/dashboard/guest-diet-card";

export default async function FoodPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  const supabase = await createClient();
  const [{ data: foodItems }, { data: shoppingItems }, { data: rsvps }, { data: guests }] = await Promise.all([
    supabase.from("food_items").select("*").eq("event_id", eventId).order("created_at"),
    supabase.from("shopping_items").select("*").eq("event_id", eventId).order("category"),
    supabase
      .from("rsvp_responses")
      .select("guest_id, attending, allergies, food_preference, meal_choice")
      .eq("event_id", eventId),
    supabase.from("guests").select("id, name").eq("event_id", eventId),
  ]);
  const nameOf = new Map((guests ?? []).map((g) => [g.id, g.name]));
  const diets = (rsvps ?? [])
    .filter((r) => r.attending !== false)
    .map((r) => ({
      name: nameOf.get(r.guest_id) ?? "Gast",
      allergies: r.allergies,
      food: r.food_preference,
      meal: r.meal_choice,
    }));

  return (
    <div>
      <h1 className="mb-1 font-display text-2xl font-semibold text-ink">Essen & Einkaufsliste</h1>
      <p className="mb-6 text-sm text-ink/60">Plane Menü, Snacks und Getränke – die Einkaufsliste hält alles fest.</p>
      <GuestDietCard guests={diets} />
      <FoodView eventId={eventId} foodItems={foodItems ?? []} shoppingItems={shoppingItems ?? []} />
    </div>
  );
}
