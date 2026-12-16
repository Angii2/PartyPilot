import { createClient } from "@/lib/supabase/server";
import { getEventForHost } from "@/lib/data/events";
import { getOccasion } from "@/lib/events/occasions";
import { PlacesService } from "@/lib/maps/placesService";
import { formatDateLong } from "@/lib/utils";
import { VendorSearch } from "./local-search";

const INTRO: Record<string, string> = {
  hochzeit: "Von der Location bis zum Fotografen: Such Anbieter, vergleich Öffnungszeiten und Bewertungen und behalte im Blick, wen du schon angefragt oder gebucht hast.",
  taufe: "Für die Taufe brauchst du meist nur wenig: ein Gasthaus für das Essen danach, eine Tauftorte und vielleicht einen Fotografen.",
  kindergeburtstag: "Torte, Indoor-Spielplatz oder ein Zauberer – hier findest du Anbieter für den Kindergeburtstag.",
  erwachsenengeburtstag: "Location, Catering, DJ oder Getränke – finde Anbieter für deinen Geburtstag.",
  party: "Getränke, Grill-Catering, Zelt oder DJ – alles für deine Party.",
  sonstiges: "Finde passende Anbieter für deine Feier.",
};

export default async function VendorsPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  const event = await getEventForHost(eventId);
  const supabase = await createClient();
  const { data: shortlist } = await supabase
    .from("vendor_shortlist")
    .select("*")
    .eq("event_id", eventId)
    .order("created_at");

  const occasion = getOccasion(event.event_type);
  return (
    <div>
      <h1 className="mb-1 font-display text-2xl font-semibold text-ink">Dienstleister</h1>
      <p className="mb-6 max-w-3xl text-sm text-ink/60">{INTRO[event.event_type] ?? INTRO.sonstiges}</p>
      <VendorSearch
        eventId={eventId}
        categories={occasion.vendors}
        shortlist={shortlist ?? []}
        locationKnown={Boolean(event.address || event.location || event.latitude)}
        inquiry={{
          eventTitle: event.title,
          date: event.date ? formatDateLong(event.date) : null,
          guests: event.guest_count_estimate,
          location: event.location ?? event.address ?? null,
        }}
        providerConnected={PlacesService.providerName() === "google"}
      />
    </div>
  );
}
