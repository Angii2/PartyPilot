"use client";

import { useMemo, useState, useTransition } from "react";
import { Plus, Trash2, Info } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type { BudgetItemRow } from "@/types/database";
import { formatCurrency } from "@/lib/utils";
import { computeBudgetHint } from "@/lib/budget";
import {
  deleteBudgetItemAction,
  updateBudgetAmountsAction,
  updateTotalBudgetAction,
  upsertBudgetItemAction,
} from "./actions";

function BudgetRow({ eventId, item }: { eventId: string; item: BudgetItemRow }) {
  const [planned, setPlanned] = useState(item.planned_amount);
  const [actual, setActual] = useState(item.actual_amount);
  const [isPending, startTransition] = useTransition();

  function save() {
    startTransition(() => updateBudgetAmountsAction(eventId, item.id, planned, actual));
  }

  return (
    <tr className="border-b border-black/5 last:border-0">
      <td className="py-2.5 pr-3 text-sm font-medium text-ink">{item.label}</td>
      <td className="py-2.5 pr-3">
        <Input
          type="number"
          min={0}
          value={planned}
          onChange={(e) => setPlanned(Number(e.target.value))}
          onBlur={save}
          className="w-28 py-1.5 text-sm"
        />
      </td>
      <td className="py-2.5 pr-3">
        <Input
          type="number"
          min={0}
          value={actual}
          onChange={(e) => setActual(Number(e.target.value))}
          onBlur={save}
          className="w-28 py-1.5 text-sm"
        />
      </td>
      <td className="py-2.5 pr-3 text-right text-sm text-ink/50">{isPending ? "…" : ""}</td>
      <td className="py-2.5">
        <button
          onClick={() => startTransition(() => deleteBudgetItemAction(eventId, item.id))}
          className="text-ink/30 hover:text-red-500"
          aria-label="Löschen"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </td>
    </tr>
  );
}

export function BudgetView({
  eventId,
  items,
  totalBudget,
}: {
  eventId: string;
  items: BudgetItemRow[];
  totalBudget: number | null;
}) {
  const [total, setTotal] = useState(totalBudget ?? 0);
  const [isPending, startTransition] = useTransition();

  const actual = items.reduce((s, i) => s + Number(i.actual_amount), 0);
  const available = total ? total - actual : null;

  const hint = useMemo(() => computeBudgetHint(items), [items]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Gesamtbudget</CardTitle>
        </CardHeader>
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink/80">Budget (€)</label>
            <Input
              type="number"
              min={0}
              value={total}
              onChange={(e) => setTotal(Number(e.target.value))}
              onBlur={() => startTransition(() => updateTotalBudgetAction(eventId, total))}
              className="w-40"
            />
          </div>
          <div className="flex-1 min-w-[200px]">
            <Progress value={total ? (actual / total) * 100 : 0} />
            <p className="mt-1.5 text-xs text-ink/50">
              {formatCurrency(actual)} von {total ? formatCurrency(total) : "–"} ausgegeben
              {available != null && ` · ${formatCurrency(available)} verfügbar`}
            </p>
          </div>
        </div>
        {hint && (
          <p className="mt-4 flex items-start gap-2 rounded-xl2 bg-sunny-100 px-3 py-2.5 text-sm text-ink/70">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-ink/50" /> {hint}
          </p>
        )}
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Kategorien</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-black/10 text-left text-xs font-medium text-ink/40">
                <th className="pb-2 pr-3">Kategorie</th>
                <th className="pb-2 pr-3">Geplant (€)</th>
                <th className="pb-2 pr-3">Ausgegeben (€)</th>
                <th className="pb-2 pr-3" />
                <th className="pb-2" />
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <BudgetRow key={item.id} eventId={eventId} item={item} />
              ))}
            </tbody>
          </table>
        </div>

        <form
          className="mt-4 flex flex-wrap gap-2"
          action={(formData) => startTransition(() => upsertBudgetItemAction(eventId, formData))}
        >
          <Input name="category" placeholder="Neue Kategorie" className="w-40" required />
          <Input name="planned_amount" type="number" min={0} placeholder="Geplant (€)" className="w-32" />
          <Button type="submit" variant="outline" disabled={isPending}>
            <Plus className="h-4 w-4" /> Hinzufügen
          </Button>
        </form>
      </Card>
    </div>
  );
}
