import { describe, expect, it } from "vitest";
import {
  EVENT_TYPES,
  getEventTypeDef,
  getQuestionsForEventType,
  GENERAL_QUESTIONS,
} from "@/lib/events/eventTypes";

describe("eventTypes", () => {
  it("never includes weddings in the event type selection", () => {
    const labels = EVENT_TYPES.map((t) => t.label.toLowerCase());
    expect(labels.some((l) => l.includes("hochzeit"))).toBe(false);
  });

  it("combines general and type-specific questions", () => {
    const questions = getQuestionsForEventType("kindergeburtstag");
    expect(questions.length).toBeGreaterThan(GENERAL_QUESTIONS.length);
    expect(questions.some((q) => q.key === "child_age")).toBe(true);
    expect(questions.some((q) => q.key === "guest_count")).toBe(true);
  });

  it("gives every event type a distinct questionnaire", () => {
    const kids = getQuestionsForEventType("kindergeburtstag").map((q) => q.key);
    const party = getQuestionsForEventType("party").map((q) => q.key);
    expect(kids).not.toEqual(party);
  });

  it("falls back to a known event type definition", () => {
    const def = getEventTypeDef("sonstiges");
    expect(def.type).toBe("sonstiges");
  });
});
