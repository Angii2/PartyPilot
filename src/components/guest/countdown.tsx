"use client";

import { useEffect, useState } from "react";
import { msUntilEvent, splitCountdown, type OccasionTheme } from "@/lib/events/themes";

/**
 * Live countdown to the party. Renders nothing until mounted so server and
 * browser never disagree about the current second.
 */
export function Countdown({ date, startTime, theme }: { date: string | null; startTime: string | null; theme: OccasionTheme }) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const ms = now ? msUntilEvent(date, startTime, now) : null;
  if (ms == null) return <div className="h-[76px]" aria-hidden="true" />;

  if (ms <= 0) {
    const sameDay = date === now!.toISOString().slice(0, 10) || ms > -12 * 3_600_000;
    return (
      <p className="rounded-2xl px-4 py-3 text-center text-lg font-semibold" style={{ background: theme.tile, color: theme.heroInk }}>
        {sameDay ? "Heute ist es so weit!" : "Danke, dass du dabei warst!"}
      </p>
    );
  }

  const { days, hours, minutes, seconds } = splitCountdown(ms);
  const parts: [number, string][] = [
    [days, days === 1 ? "Tag" : "Tage"],
    [hours, "Std."],
    [minutes, "Min."],
    [seconds, "Sek."],
  ];

  return (
    <div className="grid grid-cols-4 gap-2" role="timer" aria-label={`Noch ${days} Tage, ${hours} Stunden und ${minutes} Minuten`}>
      {parts.map(([value, label]) => (
        <div key={label} className="rounded-2xl px-1 py-2.5 text-center" style={{ background: theme.tile, color: theme.heroInk }}>
          <div className="font-display text-2xl font-semibold tabular-nums sm:text-3xl">{label.startsWith("Tag") ? value : String(value).padStart(2, "0")}</div>
          <div className="text-[11px] font-medium uppercase tracking-wide" style={{ color: theme.heroMuted }}>
            {label}
          </div>
        </div>
      ))}
    </div>
  );
}
