import { BedDouble, CalendarClock, CameraOff, Car, Gift, Shirt } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import type { EventScheduleRow, EventSettingsRow } from "@/types/database";

type Info = Pick<EventSettingsRow, "gift_note" | "dresscode" | "accommodation_note" | "arrival_note" | "unplugged_ceremony">;

/**
 * What guests need to know before the day: the programme (ceremony, Agape,
 * dinner ...), gifts, dress code, travel and accommodation. Only filled-in
 * parts are shown.
 */
export function GuestInfo({
  schedule,
  info,
}: {
  schedule: Pick<EventScheduleRow, "id" | "time_label" | "title" | "description">[];
  info: Info | null;
}) {
  const rows = [
    info?.unplugged_ceremony && {
      icon: CameraOff,
      title: "Handyfreie Trauung",
      text: "Bitte lasst das Handy während der Zeremonie in der Tasche – unser Fotograf hält alles fest.",
    },
    info?.dresscode && { icon: Shirt, title: "Dresscode", text: info.dresscode },
    info?.gift_note && { icon: Gift, title: "Geschenke", text: info.gift_note },
    info?.arrival_note && { icon: Car, title: "Anfahrt", text: info.arrival_note },
    info?.accommodation_note && { icon: BedDouble, title: "Übernachtung", text: info.accommodation_note },
  ].filter(Boolean) as { icon: typeof Gift; title: string; text: string }[];

  if (schedule.length === 0 && rows.length === 0) return null;

  return (
    <Card id="ablauf">
      {schedule.length > 0 && (
        <>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarClock className="h-4.5 w-4.5 text-ink/40" /> Ablauf
            </CardTitle>
          </CardHeader>
          <ol className="relative ml-2 space-y-4 border-l-2 border-black/10 pl-5">
            {schedule.map((item) => (
              <li key={item.id} className="relative">
                <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-white bg-coral-500" />
                <p className="text-xs font-semibold uppercase tracking-wide text-ink/45">{item.time_label}</p>
                <p className="font-medium text-ink">{item.title}</p>
                {item.description && <p className="text-sm text-ink/60">{item.description}</p>}
              </li>
            ))}
          </ol>
        </>
      )}
      {rows.length > 0 && (
        <ul className={schedule.length > 0 ? "mt-6 space-y-4 border-t border-black/5 pt-5" : "space-y-4"}>
          {rows.map((row) => {
            const Icon = row.icon;
            return (
              <li key={row.title} className="flex gap-3">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-ink/40" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink">{row.title}</p>
                  <p className="whitespace-pre-line text-sm text-ink/65">{row.text}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
