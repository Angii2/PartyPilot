import { LocalSearch } from "./local-search";

export default async function LocalSearchPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  return (
    <div>
      <h1 className="mb-1 font-display text-2xl font-semibold text-ink">🍽️ Essen & Catering – lokale Suche</h1>
      <p className="mb-6 text-sm text-ink/60">
        Finde passende Anbieter in deiner Nähe. Ergebnisse stammen direkt aus der Google-Maps-Suche – Party Pilot
        erfindet keine Anbieter.
      </p>
      <LocalSearch eventId={eventId} />
    </div>
  );
}
