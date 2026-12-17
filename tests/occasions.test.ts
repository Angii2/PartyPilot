import { describe, expect, it } from "vitest";
import { defaultGuestSettings, getOccasion, hiddenAreas, mainArea, offers, OCCASIONS, startAreas, VENDOR_LABELS, VENDOR_QUERIES, visibleAreas } from "@/lib/events/occasions";
import { bottomNavFor, navItemsFor } from "@/components/dashboard/nav-items";
import { MockAiProvider } from "@/lib/ai/providers/mockProvider";
import { getQuestionsForEventType } from "@/lib/events/eventTypes";

describe("occasion modules", () => {
  it("has no wishlist at a wedding, but a gift note, menu choice and schedule", () => {
    expect(offers("hochzeit", "wishlist")).toBe(false);
    expect(getOccasion("hochzeit").modules.giftNote).toBe("on");
    expect(getOccasion("hochzeit").modules.mealChoice).toBe("on");
    expect(getOccasion("hochzeit").modules.schedule).toBe("on");
  });

  it("has no music at a christening and suggests a Gasthaus instead of party vendors", () => {
    expect(offers("taufe", "songs")).toBe(false);
    expect(offers("taufe", "contributions")).toBe(false);
    const vendors = getOccasion("taufe").vendors;
    expect(vendors[0]).toBe("restaurant");
    expect(vendors).not.toContain("dj");
    expect(vendors).not.toContain("location");
  });

  it("asks for pick-up details only at kids' parties", () => {
    for (const type of Object.keys(OCCASIONS) as (keyof typeof OCCASIONS)[]) {
      expect(offers(type, "kidsPickup")).toBe(type === "kindergeburtstag");
    }
  });

  it("starts new events with matching guest switches", () => {
    expect(defaultGuestSettings("hochzeit").guest_can_see_wishlist).toBe(false);
    expect(defaultGuestSettings("taufe").guest_can_suggest_songs).toBe(false);
    expect(defaultGuestSettings("kindergeburtstag").guest_can_see_wishlist).toBe(true);
    expect(defaultGuestSettings("party").guest_can_see_task_list).toBe(true);
  });

  it("has a label and search phrase for every vendor category", () => {
    for (const o of Object.values(OCCASIONS)) {
      for (const v of o.vendors) {
        expect(VENDOR_LABELS[v]).toBeTruthy();
        expect(VENDOR_QUERIES[v]).toBeTruthy();
      }
    }
  });
});

describe("navigation per occasion", () => {
  const labels = (type: Parameters<typeof navItemsFor>[0]) => navItemsFor(type).map((i) => i.label);

  it("hides wishlist for weddings and music for christenings", () => {
    expect(labels("hochzeit")).not.toContain("Wunschliste");
    expect(labels("hochzeit")).toContain("Musik");
    expect(labels("taufe")).not.toContain("Musik");
    expect(labels("kindergeburtstag")).toContain("Wunschliste");
  });

  it("puts the most important area in the mobile bar", () => {
    expect(bottomNavFor("hochzeit").main.map((i) => i.label)).toContain("Ablauf & Infos");
    expect(bottomNavFor("party").main.map((i) => i.label)).toContain("Musik");
    const { main, more } = bottomNavFor("taufe");
    const all = [...main, ...more].map((i) => i.label);
    expect(new Set(all).size).toBe(all.length);
  });
});

describe("menu starts small", () => {
  const labels = (type: Parameters<typeof navItemsFor>[0], enabled: string[] | null) =>
    navItemsFor(type, enabled).map((i) => i.label);

  it("shows only the core plus the main area for a new event", () => {
    expect(labels("kindergeburtstag", [])).toEqual(["Dashboard", "Gäste", "Aufgaben", "Wunschliste", "Einstellungen"]);
    expect(labels("taufe", [])).toEqual(["Dashboard", "Gäste", "Aufgaben", "Ablauf & Infos", "Einstellungen"]);
    expect(labels("party", [])).toContain("Musik");
  });

  it("adds an area the host switched on, but never one the occasion lacks", () => {
    expect(labels("taufe", ["budget"])).toContain("Budget");
    expect(labels("taufe", ["musik"])).not.toContain("Musik");
    expect(labels("hochzeit", ["wunschliste"])).not.toContain("Wunschliste");
  });

  it("keeps everything for events from before the setting existed", () => {
    expect(visibleAreas("hochzeit", null)).toContain("dienstleister");
    expect(hiddenAreas("hochzeit", null)).toEqual([]);
  });

  it("starts weddings with budget and vendors", () => {
    expect(startAreas("hochzeit")).toEqual(["budget", "dienstleister"]);
    expect(mainArea("hochzeit")).toBe("ablauf");
    expect(bottomNavFor("kindergeburtstag", []).main.map((i) => i.label)).toEqual(["Übersicht", "Gäste", "Aufgaben", "Wunschliste"]);
  });
});

describe("plans per occasion", () => {
  const ai = new MockAiProvider();
  const ctx = (eventType: Parameters<typeof getOccasion>[0]) => ({ eventType, answers: {} }) as Parameters<MockAiProvider["generateTaskList"]>[0];

  it("does not plan music for a christening", async () => {
    const tasks = (await ai.generateTaskList(ctx("taufe"))).map((t) => t.title.toLowerCase());
    expect(tasks.some((t) => t.includes("musik") || t.includes("dj") || t.includes("playlist"))).toBe(false);
    expect(tasks.some((t) => t.includes("pfarramt"))).toBe(true);
  });

  it("does not suggest a wishlist for a wedding", async () => {
    const plan = await ai.generateEventPlan(ctx("hochzeit"));
    const text = JSON.stringify(plan).toLowerCase();
    expect(text).not.toContain("wunschliste anlegen");
    expect(text).toContain("menüwahl");
  });

  it("does not ask christening guests about music", () => {
    expect(getQuestionsForEventType("taufe").some((q) => q.key === "music")).toBe(false);
  });
});

describe("birthdays only", () => {
  it("offers only the two birthday occasions by default", async () => {
    const { ACTIVE_EVENT_TYPE_KEYS, isActiveEventType } = await import("@/lib/events/eventTypes");
    expect(ACTIVE_EVENT_TYPE_KEYS).toEqual(["kindergeburtstag", "erwachsenengeburtstag"]);
    expect(isActiveEventType("hochzeit")).toBe(false);
    const { DEMO_TYPES } = await import("@/lib/demo/data");
    expect(DEMO_TYPES).toEqual(["kindergeburtstag", "erwachsenengeburtstag"]);
  });
});
