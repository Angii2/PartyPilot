"use client";

import { useState, useTransition } from "react";
import { Plus, Trash2, Link2, Copy, Check, Send } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import type { GuestRow, RsvpStatus } from "@/types/database";
import {
  createGuestAction,
  deleteGuestAction,
  markInvitationSentAction,
  regenerateGuestLinkAction,
  updateGuestStatusAction,
} from "./actions";

const STATUS_LABELS: Record<RsvpStatus, string> = {
  eingeladen: "Eingeladen",
  zugesagt: "Zugesagt",
  abgesagt: "Abgesagt",
  offen: "Offen",
};

const STATUS_TONE: Record<RsvpStatus, "neutral" | "mint" | "danger" | "sunny"> = {
  eingeladen: "neutral",
  zugesagt: "mint",
  abgesagt: "danger",
  offen: "sunny",
};

function LinkModal({ link, onClose }: { link: string; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-lift" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center gap-2 text-coral-600">
          <Link2 className="h-5 w-5" />
          <h3 className="font-display text-lg font-semibold text-ink">Persönlicher Gäste-Link</h3>
        </div>
        <p className="mb-4 text-sm text-ink/60">
          Teile diesen Link mit deinem Gast – kein Account nötig. Der Link ist nur einmal einsehbar, danach kannst
          du bei Bedarf einen neuen erzeugen.
        </p>
        <div className="mb-4 break-all rounded-xl2 bg-cream px-3 py-2.5 text-sm text-ink/80">{link}</div>
        <div className="flex gap-2">
          <Button
            className="flex-1"
            onClick={async () => {
              await navigator.clipboard.writeText(link);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? "Kopiert" : "Link kopieren"}
          </Button>
          <Button variant="outline" onClick={onClose}>
            Schließen
          </Button>
        </div>
      </div>
    </div>
  );
}

export function GuestsView({ eventId, guests }: { eventId: string; guests: GuestRow[] }) {
  const [isPending, startTransition] = useTransition();
  const [activeLink, setActiveLink] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  return (
    <div className="space-y-6">
      {activeLink && <LinkModal link={activeLink} onClose={() => setActiveLink(null)} />}

      <Card>
        <CardHeader>
          <CardTitle>Gast hinzufügen</CardTitle>
        </CardHeader>
        <form
          className="grid grid-cols-1 gap-3 sm:grid-cols-5"
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const formData = new FormData(form);
            setIsCreating(true);
            startTransition(async () => {
              try {
                const { link } = await createGuestAction(eventId, formData);
                setActiveLink(link);
                form.reset();
              } finally {
                setIsCreating(false);
              }
            });
          }}
        >
          <Input name="name" placeholder="Name" required className="sm:col-span-2" />
          <Input name="email" type="email" placeholder="E-Mail (optional)" />
          <Input name="phone" placeholder="Telefon (optional)" />
          <Input name="category" placeholder="Kategorie (optional)" />
          <label className="flex items-center gap-2 text-sm text-ink/60 sm:col-span-2">
            <input type="checkbox" name="plus_one_allowed" className="h-4 w-4 rounded border-black/20" />
            Begleitperson erlaubt
          </label>
          <Button type="submit" disabled={isPending || isCreating} className="sm:col-span-1">
            <Plus className="h-4 w-4" /> Hinzufügen
          </Button>
        </form>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Gästeliste ({guests.length})</CardTitle>
        </CardHeader>
        {guests.length === 0 ? (
          <EmptyState
            title="Noch keine Gäste hinzugefügt"
            description="Füge oben deinen ersten Gast hinzu – Party Pilot erzeugt dafür direkt einen persönlichen Link."
          />
        ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-black/10 text-left text-xs font-medium text-ink/40">
                <th className="pb-2 pr-3">Name</th>
                <th className="pb-2 pr-3">Kontakt</th>
                <th className="pb-2 pr-3">Status</th>
                <th className="pb-2 pr-3">Einladung</th>
                <th className="pb-2 pr-3">Link</th>
                <th className="pb-2" />
              </tr>
            </thead>
            <tbody>
              {guests.map((guest) => (
                <tr key={guest.id} className="border-b border-black/5 text-sm last:border-0">
                  <td className="py-2.5 pr-3">
                    <span className="font-medium text-ink">{guest.name}</span>
                    {guest.plus_one_allowed && (
                      <Badge tone="plum" className="ml-1.5">
                        +1
                      </Badge>
                    )}
                  </td>
                  <td className="py-2.5 pr-3 text-ink/50">{guest.email || guest.phone || "–"}</td>
                  <td className="py-2.5 pr-3">
                    <select
                      value={guest.rsvp_status}
                      onChange={(e) =>
                        startTransition(() =>
                          updateGuestStatusAction(eventId, guest.id, e.target.value as RsvpStatus)
                        )
                      }
                      className="rounded-full border border-black/10 bg-white px-2.5 py-1 text-xs font-medium text-ink/70"
                    >
                      {(Object.keys(STATUS_LABELS) as RsvpStatus[]).map((s) => (
                        <option key={s} value={s}>
                          {STATUS_LABELS[s]}
                        </option>
                      ))}
                    </select>
                    <Badge tone={STATUS_TONE[guest.rsvp_status]} className="ml-1.5 hidden sm:inline-flex">
                      {STATUS_LABELS[guest.rsvp_status]}
                    </Badge>
                  </td>
                  <td className="py-2.5 pr-3">
                    <button
                      onClick={() =>
                        startTransition(() => markInvitationSentAction(eventId, guest.id, !guest.invitation_sent))
                      }
                      className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
                        guest.invitation_sent ? "bg-mint-100 text-mint-600" : "bg-black/5 text-ink/50"
                      }`}
                    >
                      <Send className="h-3 w-3" /> {guest.invitation_sent ? "Verschickt" : "Nicht verschickt"}
                    </button>
                  </td>
                  <td className="py-2.5 pr-3">
                    <button
                      onClick={() =>
                        startTransition(async () => {
                          const { link } = await regenerateGuestLinkAction(eventId, guest.id);
                          setActiveLink(link);
                        })
                      }
                      className="flex items-center gap-1 text-xs font-medium text-coral-600 hover:underline"
                    >
                      <Link2 className="h-3.5 w-3.5" /> Link anzeigen
                    </button>
                  </td>
                  <td className="py-2.5">
                    <button
                      onClick={() => startTransition(() => deleteGuestAction(eventId, guest.id))}
                      className="text-ink/30 hover:text-red-500"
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
      </Card>
    </div>
  );
}
