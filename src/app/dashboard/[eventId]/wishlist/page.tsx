import { createClient } from "@/lib/supabase/server";
import { summarizeWishlist } from "@/lib/wishlist";
import { WishlistView } from "./wishlist-view";

export default async function WishlistPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  const supabase = await createClient();

  const [{ data: items }, { data: reservations }, { data: guests }, { data: settings }] = await Promise.all([
    supabase.from("wishlist_items").select("*").eq("event_id", eventId).order("sort_order").order("created_at"),
    supabase.from("wishlist_reservations").select("*").eq("event_id", eventId),
    supabase.from("guests").select("id, name").eq("event_id", eventId),
    supabase.from("event_settings").select("wishlist_surprise_mode, guest_can_see_wishlist").eq("event_id", eventId).maybeSingle(),
  ]);

  const surprise = settings?.wishlist_surprise_mode ?? false;
  const guestNames = Object.fromEntries((guests ?? []).map((g) => [g.id, g.name]));
  const summary = summarizeWishlist(items ?? [], reservations ?? [], { guestNames, revealNames: !surprise });

  return (
    <div>
      <h1 className="mb-1 font-display text-2xl font-semibold text-ink">Wunschliste</h1>
      <p className="mb-6 text-sm text-ink/60">
        Gäste sehen die Wünsche über ihren persönlichen Link und reservieren sie dort – so kommt nichts doppelt.
      </p>
      <WishlistView
        eventId={eventId}
        summary={summary}
        surprise={surprise}
        visibleToGuests={settings?.guest_can_see_wishlist ?? true}
      />
    </div>
  );
}
