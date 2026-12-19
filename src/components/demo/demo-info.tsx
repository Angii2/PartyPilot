"use client";

import { useState } from "react";
import { InfoView } from "@/app/dashboard/[eventId]/info/info-view";
import { getOccasion } from "@/lib/events/occasions";
import type { EventScheduleRow, EventSettingsRow, EventType } from "@/types/database";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** "Ablauf & Infos" with local state for the demo. */
export function DemoInfo({ type, settings }: { type: EventType; settings: EventSettingsRow }) {
  const [schedule, setSchedule] = useState<EventScheduleRow[]>(() =>
    getOccasion(type).scheduleTemplate.map((x, i) => ({
      id: `s${i}`,
      event_id: "demo",
      time_label: x.time,
      title: x.title,
      description: null,
      sort_order: i,
      created_at: "",
    }))
  );
  const meals: Record<string, number> =
    type === "hochzeit" ? { Fleisch: 31, Fisch: 12, Vegetarisch: 18, Vegan: 3, Kindermenü: 6 } : {};
  const contributions =
    type === "hochzeit"
      ? [
          { id: "c1", kind: "rede", description: "Rede der Trauzeugin", duration: 8, guestName: "Lisa" },
          { id: "c2", kind: "spiel", description: "Schuhspiel mit dem Brautpaar", duration: 15, guestName: "Freunde vom Volleyball" },
        ]
      : [];

  return (
    <InfoView
      eventId="demo"
      eventType={type}
      settings={settings}
      schedule={schedule}
      contributions={contributions}
      mealCounts={meals}
      handlers={{
        saveInfo: () => wait(400),
        addItem: async (time, title) => {
          setSchedule((prev) => [
            ...prev,
            { id: `n${Date.now()}`, event_id: "demo", time_label: time, title, description: null, sort_order: prev.length, created_at: "" },
          ]);
        },
        deleteItem: async (id) => setSchedule((prev) => prev.filter((s) => s.id !== id)),
        applyTemplate: async (items) =>
          setSchedule(
            items.map((x, i) => ({ id: `t${i}`, event_id: "demo", time_label: x.time, title: x.title, description: null, sort_order: i, created_at: "" }))
          ),
      }}
    />
  );
}
