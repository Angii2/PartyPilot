"use client";

import { useState } from "react";
import { VendorSearch } from "@/app/dashboard/[eventId]/local/local-search";
import { DEMO_REVIEWS, demoVendorResults } from "@/lib/demo/data";
import { getOccasion, VENDOR_LABELS, type VendorCategory } from "@/lib/events/occasions";
import type { EventType, VendorShortlistRow } from "@/types/database";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Vendor search with example results and a local shortlist - nothing is sent anywhere. */
export function DemoVendors({ type, inquiry }: { type: EventType; inquiry: { eventTitle: string; date: string | null; guests: number | null; location: string | null } }) {
  const categories = getOccasion(type).vendors;
  const [shortlist, setShortlist] = useState<VendorShortlistRow[]>([]);

  return (
    <VendorSearch
      eventId="demo"
      categories={categories}
      shortlist={shortlist}
      inquiry={inquiry}
      locationKnown
      providerConnected
      handlers={{
        search: async (category, options) => {
          await wait(500);
          let results = demoVendorResults(category);
          if (options.goodRatingsOnly) results = results.filter((r) => (r.rating ?? 0) >= 4.5);
          if (options.openNow) results = results.filter((r) => r.openNow);
          return { provider: "mock", configured: true, results };
        },
        reviews: async () => {
          await wait(300);
          return { reviews: DEMO_REVIEWS };
        },
        save: async (category, place) => {
          setShortlist((prev) =>
            prev.some((v) => v.place_id === place.id)
              ? prev
              : [
                  ...prev,
                  {
                    id: `v-${place.id}`,
                    event_id: "demo",
                    category,
                    place_id: place.id,
                    name: place.name,
                    address: place.address,
                    phone: null,
                    website: null,
                    maps_url: null,
                    rating: place.rating ?? null,
                    rating_count: place.userRatingsCount ?? null,
                    status: "gemerkt",
                    note: null,
                    created_at: "",
                    updated_at: "",
                  },
                ]
          );
        },
        addManual: async (fd) => {
          const name = String(fd.get("name") ?? "").trim();
          const category = String(fd.get("category") ?? categories[0]) as VendorCategory;
          if (!name || !(category in VENDOR_LABELS)) return;
          setShortlist((prev) => [
            ...prev,
            {
              id: `m-${Date.now()}`,
              event_id: "demo",
              category,
              place_id: null,
              name,
              address: null,
              phone: String(fd.get("phone") ?? "") || null,
              website: null,
              maps_url: null,
              rating: null,
              rating_count: null,
              status: "gemerkt",
              note: null,
              created_at: "",
              updated_at: "",
            },
          ]);
        },
        update: async (id, patch) => {
          setShortlist((prev) =>
            prev.map((v) =>
              v.id === id
                ? { ...v, ...(patch.status ? { status: patch.status as VendorShortlistRow["status"] } : {}), ...(patch.note !== undefined ? { note: patch.note } : {}) }
                : v
            )
          );
        },
        remove: async (id) => setShortlist((prev) => prev.filter((v) => v.id !== id)),
      }}
    />
  );
}
