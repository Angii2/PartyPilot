import { CalendarDays, MapPin } from "lucide-react";
import { cn, formatDateLong } from "@/lib/utils";
import type { EventRow } from "@/types/database";
import { getEventTypeDef } from "@/lib/events/eventTypes";
import { getOccasionTheme } from "@/lib/events/themes";
import { OccasionArt } from "@/components/guest/occasion-art";

/** Header card on the host dashboard, in the same look as the guest invitation. */
export function EventHeader({ event }: { event: EventRow }) {
  const typeDef = getEventTypeDef(event.event_type);
  const theme = getOccasionTheme(event.event_type);
  return (
    <div
      className="relative mb-8 overflow-hidden rounded-3xl px-6 py-6 shadow-card sm:px-8"
      style={{ background: theme.hero, color: theme.heroInk }}
    >
      <OccasionArt art={theme.art} className="pointer-events-none absolute -right-4 -top-6 hidden h-36 w-44 opacity-90 sm:block" />
      <div className="relative max-w-[calc(100%-9rem)] max-sm:max-w-none">
        <span className="text-sm font-semibold" style={{ color: theme.heroMuted }}>
          {typeDef.emoji} {event.custom_type_label ?? typeDef.label} · Look „{theme.name}“
        </span>
        <h1 className={cn("mt-1 break-words text-3xl leading-tight sm:text-4xl", theme.fontClass, theme.titleClass)}>{event.title}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm" style={{ color: theme.heroMuted }}>
          <span className="flex items-center gap-1.5">
            <CalendarDays className="h-4 w-4" /> {formatDateLong(event.date)}
          </span>
          {event.location && (
            <span className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4" /> {event.location}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
