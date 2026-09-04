"use client";

import type { MusicStatus } from "@/types/database";
import { cn } from "@/lib/utils";

export const MUSIC_STATUS_LABELS: Record<MusicStatus, string> = {
  wunsch: "Wunsch",
  angenommen: "Angenommen",
  nicht_gewuenscht: "Nicht gewünscht",
  gespielt: "Gespielt",
};

const STATUS_TONE: Record<MusicStatus, string> = {
  wunsch: "border-black/10 text-ink/60",
  angenommen: "border-mint-500 text-mint-600 bg-mint-50",
  nicht_gewuenscht: "border-red-200 text-red-600 bg-red-50",
  gespielt: "border-plum-500 text-plum-600 bg-plum-50",
};

export function StatusSelect({
  value,
  onChange,
}: {
  value: MusicStatus;
  onChange: (status: MusicStatus) => void;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as MusicStatus)}
      className={cn("rounded-full border px-2.5 py-1 text-xs font-medium", STATUS_TONE[value])}
    >
      {(Object.keys(MUSIC_STATUS_LABELS) as MusicStatus[]).map((s) => (
        <option key={s} value={s}>
          {MUSIC_STATUS_LABELS[s]}
        </option>
      ))}
    </select>
  );
}
