import { CalendarDays, MapPin } from "lucide-react";
import { formatDateLong } from "@/lib/utils";
import type { EventRow } from "@/types/database";
import { getEventTypeDef } from "@/lib/events/eventTypes";

export function EventHeader({ event }: { event: EventRow }) {
  const typeDef = getEventTypeDef(event.event_type);
  return (
    <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
      <div>
        <span className="text-sm font-medium text-coral-600">
          {typeDef.emoji} {event.custom_type_label ?? typeDef.label}
        </span>
        <h1 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">{event.title}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink/50">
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
