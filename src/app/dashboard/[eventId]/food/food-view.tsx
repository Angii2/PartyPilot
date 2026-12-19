"use client";

import { useState, useTransition } from "react";
import { Plus, Sparkles, Trash2, Loader2, Check } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import type { FoodCategory, FoodItemRow, ShoppingItemRow } from "@/types/database";
import { cn } from "@/lib/utils";
import {
  addFoodItemAction,
  addShoppingItemAction,
  deleteFoodItemAction,
  deleteShoppingItemAction,
  regenerateShoppingListAction,
  toggleShoppingItemAction,
} from "./actions";

const FOOD_CATEGORY_LABELS: Record<FoodCategory, string> = {
  menu: "Menü",
  snacks: "Snacks",
  kuchen: "Kuchen",
  getraenke: "Getränke",
};

export function FoodView({
  eventId,
  foodItems,
  shoppingItems,
}: {
  eventId: string;
  foodItems: FoodItemRow[];
  shoppingItems: ShoppingItemRow[];
}) {
  const [isPending, startTransition] = useTransition();

  const shoppingByCategory = shoppingItems.reduce<Record<string, ShoppingItemRow[]>>((acc, item) => {
    (acc[item.category] ??= []).push(item);
    return acc;
  }, {});

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Menü, Snacks, Kuchen & Getränke</CardTitle>
          <CardDescription>Was soll es bei deiner Feier geben?</CardDescription>
        </CardHeader>

        <div className="space-y-4">
          {(Object.keys(FOOD_CATEGORY_LABELS) as FoodCategory[]).map((cat) => (
            <div key={cat}>
              <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-ink/40">
                {FOOD_CATEGORY_LABELS[cat]}
              </h4>
              <ul className="mb-1.5 space-y-1">
                {foodItems
                  .filter((f) => f.category === cat)
                  .map((item) => (
                    <li key={item.id} className="flex items-center justify-between rounded-xl2 bg-cream px-3 py-2 text-sm">
                      <span>
                        {item.name}
                        {item.quantity && <span className="text-ink/40"> · {item.quantity}</span>}
                      </span>
                      <button
                        onClick={() => startTransition(() => deleteFoodItemAction(eventId, item.id))}
                        className="text-ink/25 hover:text-red-500"
                        aria-label="Löschen"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                {foodItems.filter((f) => f.category === cat).length === 0 && (
                  <li className="text-xs text-ink/35">Noch nichts geplant</li>
                )}
              </ul>
            </div>
          ))}
        </div>

        <form
          className="mt-4 grid grid-cols-2 gap-2 border-t border-black/5 pt-4"
          action={(formData) => startTransition(() => addFoodItemAction(eventId, formData))}
        >
          <Input name="name" placeholder="z. B. Pizzabrötchen" required className="col-span-2" />
          <Select name="category" defaultValue="menu">
            {(Object.keys(FOOD_CATEGORY_LABELS) as FoodCategory[]).map((cat) => (
              <option key={cat} value={cat}>
                {FOOD_CATEGORY_LABELS[cat]}
              </option>
            ))}
          </Select>
          <Input name="quantity" placeholder="Menge (optional)" />
          <Button type="submit" variant="outline" className="col-span-2" disabled={isPending}>
            <Plus className="h-4 w-4" /> Hinzufügen
          </Button>
        </form>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Einkaufsliste</CardTitle>
          <CardDescription>Automatisch aus deiner Planung erstellt – als Richtwert.</CardDescription>
        </CardHeader>

        <div className="mb-4 flex justify-end">
          <Button
            variant="outline"
            size="sm"
            onClick={() => startTransition(() => regenerateShoppingListAction(eventId))}
            disabled={isPending}
          >
            {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            Vorschläge aktualisieren
          </Button>
        </div>

        <div className="space-y-4">
          {Object.entries(shoppingByCategory).map(([category, items]) => (
            <div key={category}>
              <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-ink/40">{category}</h4>
              <ul className="space-y-1">
                {items.map((item) => (
                  <li key={item.id} className="flex items-center gap-2 rounded-xl2 bg-cream px-3 py-2 text-sm">
                    <button
                      onClick={() =>
                        startTransition(() => toggleShoppingItemAction(eventId, item.id, !item.checked))
                      }
                      className={cn(
                        "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition",
                        item.checked ? "border-mint-500 bg-mint-500 text-white" : "border-black/20 bg-white"
                      )}
                      aria-label="Erledigt markieren"
                    >
                      {item.checked && <Check className="h-3.5 w-3.5" />}
                    </button>
                    <span className={cn("flex-1", item.checked && "text-ink/35 line-through")}>
                      {item.name}
                      {item.quantity && <span className="text-ink/40"> · {item.quantity}</span>}
                    </span>
                    {item.source === "ai" && <Badge tone="mint">KI</Badge>}
                    <button
                      onClick={() => startTransition(() => deleteShoppingItemAction(eventId, item.id))}
                      className="text-ink/25 hover:text-red-500"
                      aria-label="Löschen"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {shoppingItems.length === 0 && (
            <EmptyState
              title="Noch keine Einkaufsliste"
              description='Klicke oben auf „Vorschläge aktualisieren“ – Party Pilot erstellt dir eine erste Liste.'
            />
          )}
        </div>

        <form
          className="mt-4 grid grid-cols-3 gap-2 border-t border-black/5 pt-4"
          action={(formData) => startTransition(() => addShoppingItemAction(eventId, formData))}
        >
          <Input name="name" placeholder="Artikel" required />
          <Input name="category" placeholder="Kategorie" defaultValue="Sonstiges" />
          <Input name="quantity" placeholder="Menge" />
          <Button type="submit" variant="outline" className="col-span-3" disabled={isPending}>
            <Plus className="h-4 w-4" /> Hinzufügen
          </Button>
        </form>
      </Card>
    </div>
  );
}
