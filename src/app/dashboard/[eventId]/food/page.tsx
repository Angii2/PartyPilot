import { createClient } from "@/lib/supabase/server";
import { FoodView } from "./food-view";

export default async function FoodPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  const supabase = await createClient();
  const [{ data: foodItems }, { data: shoppingItems }] = await Promise.all([
    supabase.from("food_items").select("*").eq("event_id", eventId).order("created_at"),
    supabase.from("shopping_items").select("*").eq("event_id", eventId).order("category"),
  ]);

  return (
    <div>
      <h1 className="mb-1 font-display text-2xl font-semibold text-ink">Essen & Einkaufsliste</h1>
      <p className="mb-6 text-sm text-ink/60">Plane Menü, Snacks und Getränke – die Einkaufsliste hält alles fest.</p>
      <FoodView eventId={eventId} foodItems={foodItems ?? []} shoppingItems={shoppingItems ?? []} />
    </div>
  );
}
