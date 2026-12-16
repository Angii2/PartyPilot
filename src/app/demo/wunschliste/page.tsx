import { EventHeader } from "@/components/dashboard/event-header";
import { DemoHostWishlist } from "@/components/demo/demo-host-wishlist";
import { demoEvent } from "@/lib/demo/data";
import type { EventRow } from "@/types/database";

export default function DemoWishlistPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-8 lg:py-10 xl:max-w-6xl">
      <EventHeader event={demoEvent("kindergeburtstag") as unknown as EventRow} />
      <h1 className="mb-1 font-display text-2xl font-semibold text-ink">Wunschliste</h1>
      <p className="mb-6 text-sm text-ink/60">So sieht die Wunschliste für Gastgeber aus. Änderungen bleiben nur bis zum Neuladen.</p>
      <DemoHostWishlist />
    </main>
  );
}
