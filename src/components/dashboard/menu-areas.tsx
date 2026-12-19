"use client";

import { useState, useTransition } from "react";
import { Check, Loader2 } from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { AREA_INFO, mainArea, offeredAreas, visibleAreas, type AreaKey } from "@/lib/events/occasions";
import type { EventType } from "@/types/database";

/**
 * Settings card: switch the extra areas of the host's menu on and off. The
 * occasion's main area is always on. Saves on every tap.
 */
export function MenuAreasCard({
  eventType,
  enabled,
  onSave,
}: {
  eventType: EventType;
  enabled: string[] | null;
  onSave: (areas: AreaKey[]) => Promise<void>;
}) {
  const main = mainArea(eventType);
  const [active, setActive] = useState<Set<AreaKey>>(() => new Set(visibleAreas(eventType, enabled)));
  const [isPending, startTransition] = useTransition();

  function toggle(area: AreaKey) {
    if (area === main) return;
    const next = new Set(active);
    if (next.has(area)) next.delete(area);
    else next.add(area);
    setActive(next);
    startTransition(() => onSave([...next].filter((a) => a !== main)));
  }

  return (
    <Card id="bereiche" className="scroll-mt-10">
      <CardHeader className="flex-col items-start">
        <CardTitle className="flex items-center gap-2">
          Bereiche in deinem Menü {isPending && <Loader2 className="h-4 w-4 animate-spin text-ink/40" />}
        </CardTitle>
        <CardDescription>
          Zeig nur, was du für diese Feier brauchst. Gäste, Aufgaben und {AREA_INFO[main].label} sind immer dabei.
        </CardDescription>
      </CardHeader>
      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {offeredAreas(eventType).map((area) => {
          const on = active.has(area);
          const fixed = area === main;
          return (
            <li key={area}>
              <button
                type="button"
                onClick={() => toggle(area)}
                disabled={fixed}
                aria-pressed={on}
                className={cn(
                  "flex w-full items-start gap-3 rounded-xl2 border px-3.5 py-3 text-left transition",
                  on ? "border-octivo-300 bg-octivo-50" : "border-black/10 bg-white hover:bg-black/[0.03]",
                  fixed && "cursor-default"
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border",
                    on ? "border-octivo-500 bg-octivo-500 text-white" : "border-black/20 bg-white"
                  )}
                >
                  {on && <Check className="h-3.5 w-3.5" />}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-ink">
                    {AREA_INFO[area].label}
                    {fixed && <span className="ml-1.5 text-xs font-normal text-ink/45">immer dabei</span>}
                  </span>
                  <span className="block text-xs text-ink/55">{AREA_INFO[area].description}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

/** Dashboard card: areas not in the menu yet, each added with one tap. */
export function AddAreasCard({
  areas,
  onAdd,
}: {
  areas: AreaKey[];
  onAdd: (area: AreaKey) => Promise<void>;
}) {
  const [adding, setAdding] = useState<AreaKey | null>(null);
  const [, startTransition] = useTransition();
  if (areas.length === 0) return null;

  return (
    <Card>
      <CardHeader className="flex-col items-start">
        <CardTitle>Brauchst du mehr?</CardTitle>
        <CardDescription>Füg Bereiche hinzu, wenn du sie brauchst – du kannst sie in den Einstellungen wieder ausblenden.</CardDescription>
      </CardHeader>
      <div className="flex flex-wrap gap-2">
        {areas.map((area) => (
          <button
            key={area}
            title={AREA_INFO[area].description}
            disabled={adding !== null}
            onClick={() => {
              setAdding(area);
              startTransition(async () => {
                await onAdd(area);
                setAdding(null);
              });
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-octivo-300 px-3.5 py-1.5 text-sm font-medium text-octivo-600 transition hover:bg-octivo-50 disabled:opacity-60"
          >
            {adding === area ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "+"} {AREA_INFO[area].label}
          </button>
        ))}
      </div>
    </Card>
  );
}
