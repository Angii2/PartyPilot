"use client";

import { useState, useTransition } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { StatusSelect } from "@/components/music/status-select";
import type { MusicStatus, MusicSuggestionRow } from "@/types/database";
import { updateSongStatusAction } from "../actions";

type Filter = "alle" | "offen" | "angenommen" | "gespielt";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "alle", label: "Alle" },
  { key: "offen", label: "Offen" },
  { key: "angenommen", label: "Angenommen" },
  { key: "gespielt", label: "Gespielt" },
];

function matchesFilter(status: MusicStatus, filter: Filter): boolean {
  if (filter === "alle") return true;
  if (filter === "offen") return status === "wunsch";
  if (filter === "angenommen") return status === "angenommen";
  return status === "gespielt";
}

export function DjView({ eventId, songs }: { eventId: string; songs: MusicSuggestionRow[] }) {
  const [filter, setFilter] = useState<Filter>("alle");
  const [, startTransition] = useTransition();

  const filtered = songs.filter((s) => matchesFilter(s.status, filter));

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm font-medium transition",
              filter === f.key
                ? "border-coral-500 bg-coral-50 text-coral-700"
                : "border-black/10 bg-white text-ink/60 hover:bg-black/5"
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-black/10 text-left text-xs font-medium text-ink/40">
                <th className="pb-2 pr-3">Song</th>
                <th className="pb-2 pr-3">Künstler</th>
                <th className="pb-2 pr-3">Gewünscht von</th>
                <th className="pb-2 pr-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((song) => (
                <tr key={song.id} className="border-b border-black/5 text-sm last:border-0">
                  <td className="py-3 pr-3 font-medium text-ink">{song.song_title}</td>
                  <td className="py-3 pr-3 text-ink/60">{song.artist ?? "–"}</td>
                  <td className="py-3 pr-3 text-ink/60">{song.requested_by_name ?? "–"}</td>
                  <td className="py-3 pr-3">
                    <StatusSelect
                      value={song.status}
                      onChange={(status) => startTransition(() => updateSongStatusAction(eventId, song.id, status))}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <p className="py-8 text-center text-sm text-ink/50">
              Keine Songs im Filter „{FILTERS.find((f) => f.key === filter)?.label}“.
            </p>
          )}
        </div>
      </Card>
    </div>
  );
}
