import { describe, expect, it } from "vitest";
import { formatCents, parseEuroToCents, safeWishUrl, summarizeWishlist } from "@/lib/wishlist";
import type { WishlistItemRow, WishlistReservationRow } from "@/types/database";

function item(id: string, extra: Partial<WishlistItemRow> = {}): WishlistItemRow {
  return {
    id,
    event_id: "e1",
    title: `Wunsch ${id}`,
    description: null,
    url: null,
    price_cents: 2000,
    is_group_gift: false,
    target_cents: null,
    sort_order: 0,
    created_at: "2027-01-01",
    updated_at: "2027-01-01",
    ...extra,
  };
}

function res(itemId: string, guestId: string, amount: number | null = null): WishlistReservationRow {
  return { id: `${itemId}-${guestId}`, item_id: itemId, event_id: "e1", guest_id: guestId, amount_cents: amount, created_at: "2027-01-02" };
}

describe("summarizeWishlist", () => {
  const items = [item("a"), item("b"), item("g", { is_group_gift: true, target_cents: 6000 })];

  it("counts taken and open wishes and lists open ones first", () => {
    const s = summarizeWishlist(items, [res("b", "mia")]);
    expect(s.total).toBe(3);
    expect(s.taken).toBe(1);
    expect(s.open).toBe(2);
    expect(s.items.map((i) => i.id)).toEqual(["a", "g", "b"]);
  });

  it("shows the viewer their own reservation and hides names from guests", () => {
    const s = summarizeWishlist(items, [res("a", "mia"), res("b", "jonas")], { viewerGuestId: "mia" });
    expect(s.items.find((i) => i.id === "a")?.state).toBe("mine");
    expect(s.items.find((i) => i.id === "b")?.state).toBe("reserved");
    expect(s.items.every((i) => i.reservedBy.length === 0)).toBe(true);
  });

  it("reveals names to the host only when asked", () => {
    const s = summarizeWishlist(items, [res("a", "g1")], { guestNames: { g1: "Mia" }, revealNames: true });
    expect(s.items.find((i) => i.id === "a")?.reservedBy).toEqual(["Mia"]);
  });

  it("keeps a group gift open until the target is reached", () => {
    const partly = summarizeWishlist(items, [res("g", "mia", 2500)]);
    const g1 = partly.items.find((i) => i.id === "g")!;
    expect(g1.state).toBe("open");
    expect(g1.collectedCents).toBe(2500);
    expect(partly.taken).toBe(0);

    const full = summarizeWishlist(items, [res("g", "mia", 2500), res("g", "jonas", 3500)]);
    expect(full.items.find((i) => i.id === "g")?.state).toBe("funded");
    expect(full.taken).toBe(1);
  });
});

describe("wishlist helpers", () => {
  it("parses euro amounts", () => {
    expect(parseEuroToCents("12,50")).toBe(1250);
    expect(parseEuroToCents("35 €")).toBe(3500);
    expect(parseEuroToCents("")).toBeNull();
    expect(parseEuroToCents("abc")).toBeNull();
    expect(parseEuroToCents("-5")).toBeNull();
  });

  it("only keeps http(s) links", () => {
    expect(safeWishUrl("https://shop.example.com/helm")).toBe("https://shop.example.com/helm");
    expect(safeWishUrl("javascript:alert(1)")).toBeNull();
    expect(safeWishUrl("kein link")).toBeNull();
  });

  it("formats cents", () => {
    expect(formatCents(3500)).toMatch(/^€\s?35$/);
    expect(formatCents(1250)).toMatch(/^€\s?12,50$/);
  });
});
