"use client";

import { useState, useTransition } from "react";
import { Loader2, MapPin, Star, ExternalLink, Info } from "lucide-react";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";
import { PLACE_CATEGORY_LABELS, type PlaceCategory, type PlacesSearchResult } from "@/lib/maps/types";
import { searchPlacesAction } from "./actions";

const CATEGORIES = Object.keys(PLACE_CATEGORY_LABELS) as PlaceCategory[];

export function LocalSearch({ eventId }: { eventId: string }) {
  const [active, setActive] = useState<PlaceCategory | null>(null);
  const [result, setResult] = useState<PlacesSearchResult | null>(null);
  const [isPending, startTransition] = useTransition();

  function runSearch(category: PlaceCategory) {
    setActive(category);
    startTransition(async () => {
      const res = await searchPlacesAction(eventId, category);
      setResult(res);
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => runSearch(cat)}
            className={cn(
              "rounded-full border px-4 py-2 text-sm font-medium transition",
              active === cat
                ? "border-coral-500 bg-coral-50 text-coral-700"
                : "border-black/10 bg-white text-ink/60 hover:bg-black/5"
            )}
          >
            {PLACE_CATEGORY_LABELS[cat]}
          </button>
        ))}
      </div>

      {isPending && (
        <p className="flex items-center gap-2 text-sm text-ink/50">
          <Loader2 className="h-4 w-4 animate-spin" /> Suche nach Anbietern …
        </p>
      )}

      {!isPending && result && !result.configured && (
        <Card className="flex items-start gap-3 bg-sunny-100/60">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-ink/50" />
          <div>
            <p className="text-sm font-medium text-ink">Lokale Suche noch nicht verbunden</p>
            <p className="mt-1 text-sm text-ink/60">{result.message}</p>
          </div>
        </Card>
      )}

      {!isPending && result?.configured && result.results.length === 0 && (
        <p className="text-sm text-ink/50">
          {result.message ?? "Keine Anbieter in dieser Kategorie gefunden."}
        </p>
      )}

      {!isPending && result && result.results.length > 0 && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {result.results.map((place) => (
            <Card key={place.id}>
              <p className="font-medium text-ink">{place.name}</p>
              {place.address && (
                <p className="mt-1 flex items-start gap-1.5 text-sm text-ink/60">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {place.address}
                </p>
              )}
              {place.rating != null && (
                <p className="mt-1 flex items-center gap-1 text-sm text-ink/60">
                  <Star className="h-3.5 w-3.5 fill-sunny-500 text-sunny-500" /> {place.rating.toFixed(1)}
                  {place.userRatingsCount != null && (
                    <span className="text-ink/40">({place.userRatingsCount})</span>
                  )}
                </p>
              )}
              {place.mapsUrl && (
                <a
                  href={place.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-coral-600 hover:underline"
                >
                  Auf Google Maps ansehen <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </Card>
          ))}
        </div>
      )}

      {!active && (
        <EmptyState
          title="Soll ich dir passende Anbieter in deiner Nähe suchen?"
          description="Wähle oben eine Kategorie – ich zeige dir dann echte Ergebnisse aus Google Maps."
        />
      )}
    </div>
  );
}
