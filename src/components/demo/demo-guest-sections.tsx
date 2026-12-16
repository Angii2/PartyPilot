"use client";

import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { RsvpForm } from "@/app/guest/[token]/rsvp-form";
import { SongForm } from "@/app/guest/[token]/song-form";
import { GuestWishlist } from "@/app/guest/[token]/wishlist";
import { GuestPosts } from "@/components/guest/guest-page-view";
import { summarizeWishlist } from "@/lib/wishlist";
import { demoReservations, demoWishItems } from "@/lib/demo/data";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Guest-side sections with local state, so reserving and RSVPs can be tried without a database. */
export function DemoGuestSections() {
  const items = useMemo(demoWishItems, []);
  const [reservations, setReservations] = useState(demoReservations);
  const summary = useMemo(() => summarizeWishlist(items, reservations, { viewerGuestId: "demo" }), [items, reservations]);

  return (
    <>
      <RsvpForm token="demo" plusOneAllowed existing={null} onSubmit={() => wait(500)} />
      <GuestWishlist
        token="demo"
        summary={summary}
        onReserve={async (itemId, amount) => {
          await wait(300);
          const item = items.find((i) => i.id === itemId);
          if (!item) return { ok: false, message: "Diesen Wunsch gibt es nicht mehr." };
          let cents: number | null = null;
          if (item.is_group_gift) {
            const n = Number(String(amount ?? "").replace(",", "."));
            if (!Number.isFinite(n) || n <= 0) return { ok: false, message: "Bitte einen Betrag angeben." };
            cents = Math.round(n * 100);
          }
          setReservations((prev) => [
            ...prev.filter((r) => !(r.item_id === itemId && r.guest_id === "demo")),
            { id: `d-${itemId}`, item_id: itemId, event_id: "demo", guest_id: "demo", amount_cents: cents, created_at: "" },
          ]);
          return { ok: true };
        }}
        onRelease={async (itemId) => {
          await wait(200);
          setReservations((prev) => prev.filter((r) => !(r.item_id === itemId && r.guest_id === "demo")));
        }}
      />
      <SongForm token="demo" onSubmit={() => wait(400)} />
      <GuestPosts posts={[{ id: "1", emoji: "🎈", message: "Wir freuen uns riesig auf euch! Bitte Hausschuhe mitnehmen." }]} />
    </>
  );
}

export function DemoStoryReplay({ storyKey }: { storyKey: string }) {
  return (
    <div className="mx-auto mb-4 flex max-w-6xl justify-end">
      <button
        onClick={() => {
          try {
            localStorage.removeItem(storyKey);
          } catch {
            // ignore
          }
          window.location.reload();
        }}
        className="flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 text-xs font-medium text-ink/70 shadow-soft hover:bg-white"
      >
        <RotateCcw className="h-3.5 w-3.5" /> Story-Einladung nochmal abspielen
      </button>
    </div>
  );
}
