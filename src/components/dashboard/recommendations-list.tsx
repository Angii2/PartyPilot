import { Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import type { AiRecommendationRow } from "@/types/database";

const CATEGORY_LABELS: Record<string, string> = {
  ablauf: "Ablauf",
  spiele: "Spiele",
  deko: "Deko",
  essen: "Essen",
  einkauf: "Einkauf",
  budget: "Budget",
  sonstiges: "Sonstiges",
};

export function RecommendationsList({ items }: { items: AiRecommendationRow[] }) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="Noch keine Empfehlungen vorhanden"
        description="Sie erscheinen automatisch, sobald Party Pilot deinen Plan erstellt hat."
      />
    );
  }

  return (
    <ul className="space-y-3">
      {items.map((rec) => (
        <li key={rec.id} className="rounded-2xl bg-mint-50 p-4">
          <div className="mb-1 flex items-center gap-2">
            <Badge tone="mint">{CATEGORY_LABELS[rec.category] ?? rec.category}</Badge>
            <span className="text-xs font-medium text-ink/40">Vorschlag</span>
          </div>
          <p className="text-sm font-medium text-ink">{rec.title}</p>
          <p className="mt-0.5 text-sm text-ink/60">{rec.body}</p>
        </li>
      ))}
      <p className="flex items-center gap-1 pt-1 text-xs text-ink/35">
        <Sparkles className="h-3 w-3" /> Alle Angaben sind unverbindliche Richtwerte der KI.
      </p>
    </ul>
  );
}
