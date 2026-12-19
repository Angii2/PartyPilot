import Link from "next/link";
import { DEMO_TYPES } from "@/lib/demo/data";
import { getEventTypeDef } from "@/lib/events/eventTypes";
import { cn } from "@/lib/utils";
import type { EventType } from "@/types/database";

/** Switch the demo screen between occasions (?typ=...). */
export function DemoTypePicker({ basePath, active }: { basePath: string; active: EventType }) {
  return (
    <div className="mb-6 flex flex-wrap gap-2" aria-label="Anlass wählen">
      {DEMO_TYPES.map((t) => {
        const def = getEventTypeDef(t);
        return (
          <Link
            key={t}
            href={`${basePath}?typ=${t}`}
            className={cn(
              "rounded-full border px-3 py-1.5 text-sm font-medium transition",
              t === active ? "border-coral-500 bg-coral-50 text-coral-700" : "border-black/10 bg-white text-ink/60 hover:bg-black/5"
            )}
          >
            {def.emoji} {def.label.replace("Erwachsenengeburtstag", "Geburtstag").replace("Party / Feier", "Party")}
          </Link>
        );
      })}
    </div>
  );
}

export function demoTypeFrom(value: string | string[] | undefined, fallback: EventType): EventType {
  const v = Array.isArray(value) ? value[0] : value;
  return v && (DEMO_TYPES as string[]).includes(v) ? (v as EventType) : fallback;
}
