"use client";

import { useMemo, useState } from "react";
import { WishlistView } from "@/app/dashboard/[eventId]/wishlist/wishlist-view";
import { parseEuroToCents, safeWishUrl, summarizeWishlist } from "@/lib/wishlist";
import { DEMO_GUEST_NAMES, demoReservations, demoWishItems } from "@/lib/demo/data";
import type { WishlistItemRow } from "@/types/database";

export function DemoHostWishlist() {
  const [items, setItems] = useState(demoWishItems);
  const [reservations, setReservations] = useState(demoReservations);
  const [surprise, setSurprise] = useState(false);
  const summary = useMemo(
    () => summarizeWishlist(items, reservations, { guestNames: DEMO_GUEST_NAMES, revealNames: !surprise }),
    [items, reservations, surprise]
  );

  return (
    <WishlistView
      eventId="demo"
      summary={summary}
      surprise={surprise}
      visibleToGuests
      handlers={{
        add: async (fd) => {
          const title = String(fd.get("title") ?? "").trim();
          if (!title) return;
          const group = fd.get("is_group_gift") === "on";
          const price = parseEuroToCents(fd.get("price"));
          const item: WishlistItemRow = {
            id: `new-${Date.now()}`,
            event_id: "demo",
            title,
            description: String(fd.get("description") ?? "").trim() || null,
            url: safeWishUrl(fd.get("url")),
            price_cents: price,
            is_group_gift: group,
            target_cents: group ? price : null,
            sort_order: items.length,
            created_at: "",
            updated_at: "",
          };
          setItems((prev) => [...prev, item]);
        },
        remove: async (id) => setItems((prev) => prev.filter((i) => i.id !== id)),
        clear: async (id) => setReservations((prev) => prev.filter((r) => r.item_id !== id)),
        setSurprise: async (on) => setSurprise(on),
      }}
    />
  );
}
