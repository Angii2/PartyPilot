"use client";

import { useTransition } from "react";
import Link from "next/link";
import { Plus, Trash2, Disc3 } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusSelect } from "@/components/music/status-select";
import { EmptyState } from "@/components/ui/empty-state";
import type { MusicStatus, MusicSuggestionRow } from "@/types/database";
import { addSongAsHostAction, deleteSongAction, updateSongStatusAction } from "./actions";

export function MusicView({ eventId, songs }: { eventId: string; songs: MusicSuggestionRow[] }) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Link href={`/dashboard/${eventId}/music/dj`}>
          <Button variant="outline">
            <Disc3 className="h-4 w-4" /> DJ-Ansicht öffnen
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Songwünsche</CardTitle>
          <CardDescription>Eine einfache Liste – kein Ranking, kein Voting.</CardDescription>
        </CardHeader>

        {songs.length === 0 ? (
          <EmptyState
            title="Noch keine Songwünsche"
            description="Gäste können sie über ihren persönlichen Link hinzufügen, oder trag selbst schon mal einen ein."
          />
        ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-black/10 text-left text-xs font-medium text-ink/40">
                <th className="pb-2 pr-3">Song</th>
                <th className="pb-2 pr-3">Künstler</th>
                <th className="pb-2 pr-3">Gewünscht von</th>
                <th className="pb-2 pr-3">Nachricht</th>
                <th className="pb-2 pr-3">Status</th>
                <th className="pb-2" />
              </tr>
            </thead>
            <tbody>
              {songs.map((song) => (
                <tr key={song.id} className="border-b border-black/5 text-sm last:border-0">
                  <td className="py-2.5 pr-3 font-medium text-ink">{song.song_title}</td>
                  <td className="py-2.5 pr-3 text-ink/60">{song.artist ?? "–"}</td>
                  <td className="py-2.5 pr-3 text-ink/60">{song.requested_by_name ?? "–"}</td>
                  <td className="py-2.5 pr-3 max-w-[220px] truncate text-ink/50">{song.message ?? ""}</td>
                  <td className="py-2.5 pr-3">
                    <StatusSelect
                      value={song.status}
                      onChange={(status: MusicStatus) =>
                        startTransition(() => updateSongStatusAction(eventId, song.id, status))
                      }
                    />
                  </td>
                  <td className="py-2.5">
                    <button
                      onClick={() => startTransition(() => deleteSongAction(eventId, song.id))}
                      className="text-ink/25 hover:text-red-500"
                      aria-label="Löschen"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        )}

        <form
          className="mt-4 grid grid-cols-2 gap-2 border-t border-black/5 pt-4 sm:grid-cols-4"
          action={(formData) => startTransition(() => addSongAsHostAction(eventId, formData))}
        >
          <Input name="song_title" placeholder="Songtitel" required className="col-span-2 sm:col-span-1" />
          <Input name="artist" placeholder="Künstler" />
          <Input name="message" placeholder="Nachricht (optional)" className="col-span-2 sm:col-span-1" />
          <Button type="submit" variant="outline" disabled={isPending}>
            <Plus className="h-4 w-4" /> Hinzufügen
          </Button>
        </form>
      </Card>
    </div>
  );
}
