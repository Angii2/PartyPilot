import type { WishlistItemRow, WishlistReservationRow } from "@/types/database";

/**
 * Turns wishlist rows plus reservations into what a page shows. Pure, so the
 * rules (who sees what, when a group gift is complete) are unit-tested.
 */

export type WishState = "open" | "reserved" | "mine" | "funded";

export interface WishView {
  id: string;
  title: string;
  description: string | null;
  url: string | null;
  priceCents: number | null;
  isGroupGift: boolean;
  targetCents: number | null;
  collectedCents: number;
  contributors: number;
  state: WishState;
  /** Amount the viewing guest pledged to a group gift. */
  myAmountCents: number | null;
  /** Names of guests who reserved - only filled for the host outside surprise mode. */
  reservedBy: string[];
}

export interface WishlistSummary {
  items: WishView[];
  total: number;
  taken: number;
  open: number;
}

export function summarizeWishlist(
  items: WishlistItemRow[],
  reservations: WishlistReservationRow[],
  options: { viewerGuestId?: string; guestNames?: Record<string, string>; revealNames?: boolean } = {}
): WishlistSummary {
  const byItem = new Map<string, WishlistReservationRow[]>();
  for (const r of reservations) {
    const list = byItem.get(r.item_id) ?? [];
    list.push(r);
    byItem.set(r.item_id, list);
  }

  const views: WishView[] = items.map((item) => {
    const res = byItem.get(item.id) ?? [];
    const mine = options.viewerGuestId ? res.find((r) => r.guest_id === options.viewerGuestId) : undefined;
    const collected = res.reduce((sum, r) => sum + (r.amount_cents ?? 0), 0);
    const target = item.target_cents ?? item.price_cents;

    let state: WishState;
    if (item.is_group_gift) {
      const funded = target != null && collected >= target;
      state = mine ? "mine" : funded ? "funded" : "open";
    } else {
      state = mine ? "mine" : res.length > 0 ? "reserved" : "open";
    }

    return {
      id: item.id,
      title: item.title,
      description: item.description,
      url: item.url,
      priceCents: item.price_cents,
      isGroupGift: item.is_group_gift,
      targetCents: target,
      collectedCents: collected,
      contributors: res.length,
      state,
      myAmountCents: mine?.amount_cents ?? null,
      reservedBy: options.revealNames ? res.map((r) => options.guestNames?.[r.guest_id] ?? "Gast") : [],
    };
  });

  const isTaken = (v: WishView) =>
    v.isGroupGift ? v.targetCents != null && v.collectedCents >= v.targetCents : v.contributors > 0;
  const order: Record<WishState, number> = { open: 0, mine: 1, funded: 2, reserved: 2 };
  const sorted = [...views].sort((a, b) => order[a.state] - order[b.state]);
  const taken = views.filter(isTaken).length;

  return { items: sorted, total: views.length, taken, open: views.length - taken };
}

/** "12,50" / "12.5" / "12" -> 1250 cents; null for empty or invalid input. */
export function parseEuroToCents(value: FormDataEntryValue | null): number | null {
  const raw = String(value ?? "").trim().replace(/\s|€/g, "").replace(",", ".");
  if (!raw) return null;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0 || n > 1_000_000) return null;
  return Math.round(n * 100);
}

export function formatCents(cents: number | null): string {
  if (cents == null) return "";
  return new Intl.NumberFormat("de-AT", { style: "currency", currency: "EUR", minimumFractionDigits: cents % 100 ? 2 : 0 }).format(cents / 100);
}

/** Only http(s) links are kept, so a wish link can never run script. */
export function safeWishUrl(value: FormDataEntryValue | null): string | null {
  const raw = String(value ?? "").trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString().slice(0, 2000) : null;
  } catch {
    return null;
  }
}
