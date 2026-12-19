"use client";

import { useRef, useTransition } from "react";
import { ExternalLink, Gift, Plus, Trash2, Undo2, Users } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { EmptyState } from "@/components/ui/empty-state";
import { formatCents, type WishlistSummary } from "@/lib/wishlist";
import { addWishAction, clearReservationsAction, deleteWishAction, setSurpriseModeAction } from "./actions";

export function WishlistView({
  eventId,
  summary,
  surprise,
  visibleToGuests,
  handlers,
}: {
  eventId: string;
  summary: WishlistSummary;
  surprise: boolean;
  visibleToGuests: boolean;
  /** Demo mode: replaces the server actions with local state updates. */
  handlers?: {
    add: (formData: FormData) => Promise<void>;
    remove: (itemId: string) => Promise<void>;
    clear: (itemId: string) => Promise<void>;
    setSurprise: (enabled: boolean) => Promise<void>;
  };
}) {
  const add = handlers?.add ?? ((fd: FormData) => addWishAction(eventId, fd));
  const remove = handlers?.remove ?? ((id: string) => deleteWishAction(eventId, id));
  const clear = handlers?.clear ?? ((id: string) => clearReservationsAction(eventId, id));
  const setSurprise = handlers?.setSurprise ?? ((on: boolean) => setSurpriseModeAction(eventId, on));
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const percent = summary.total ? Math.round((summary.taken / summary.total) * 100) : 0;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
      <div className="min-w-0 space-y-6 lg:col-span-3">
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-display text-2xl font-semibold text-ink">
                {summary.taken} von {summary.total} vergeben
              </p>
              <p className="text-sm text-ink/50">{summary.open} Wünsche sind noch offen</p>
            </div>
            <label className="flex cursor-pointer items-center gap-2 text-sm text-ink/70">
              <input
                type="checkbox"
                checked={surprise}
                disabled={isPending}
                onChange={(e) => startTransition(() => setSurprise(e.target.checked))}
                className="h-4 w-4 rounded border-black/20"
              />
              Überraschungs-Modus
            </label>
          </div>
          <Progress value={percent} className="mt-4" barClassName="bg-brand-pink" />
          <p className="mt-3 text-xs text-ink/50">
            {surprise
              ? "Du siehst nur, dass etwas reserviert ist – nicht von wem."
              : "Du siehst, wer was reserviert hat. Gäste sehen das nie."}
            {!visibleToGuests && " Die Wunschliste ist für Gäste gerade ausgeblendet (Einstellungen)."}
          </p>
        </Card>

        {summary.total === 0 ? (
          <EmptyState title="Noch keine Wünsche" description="Füge rechts den ersten Wunsch hinzu – Gäste können ihn danach reservieren." />
        ) : (
          <ul className="space-y-3">
            {summary.items.map((w) => {
              const taken = w.state !== "open";
              return (
                <li key={w.id}>
                  <Card className="flex flex-wrap items-start gap-4 sm:flex-nowrap">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-sky text-brand-teal">
                      {w.isGroupGift ? <Users className="h-5 w-5" /> : <Gift className="h-5 w-5" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="break-words font-medium text-ink">{w.title}</p>
                        {w.isGroupGift && <Badge tone="plum">Gruppengeschenk</Badge>}
                        {w.isGroupGift ? (
                          <Badge tone={taken ? "mint" : "sunny"}>
                            {formatCents(w.collectedCents)}
                            {w.targetCents ? ` von ${formatCents(w.targetCents)}` : ""}
                          </Badge>
                        ) : (
                          <Badge tone={taken ? "mint" : "sunny"}>{taken ? "Reserviert" : "Offen"}</Badge>
                        )}
                      </div>
                      {w.description && <p className="mt-1 break-words text-sm text-ink/60">{w.description}</p>}
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink/50">
                        {w.priceCents != null && !w.isGroupGift && <span>ca. {formatCents(w.priceCents)}</span>}
                        {w.url && (
                          <a href={w.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-octivo-600 hover:underline">
                            <ExternalLink className="h-3 w-3" /> Link
                          </a>
                        )}
                        {w.reservedBy.length > 0 && <span>von {w.reservedBy.join(", ")}</span>}
                        {w.isGroupGift && w.contributors > 0 && surprise && <span>{w.contributors} Gäste beteiligt</span>}
                      </div>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      {w.contributors > 0 && (
                        <button
                          title="Reservierung aufheben"
                          aria-label={`Reservierung für ${w.title} aufheben`}
                          disabled={isPending}
                          onClick={() => {
                            if (confirm("Reservierung wirklich aufheben? Der Wunsch ist danach wieder frei.")) {
                              startTransition(() => clear(w.id));
                            }
                          }}
                          className="flex h-9 w-9 items-center justify-center rounded-xl2 text-ink/40 hover:bg-black/5 hover:text-ink"
                        >
                          <Undo2 className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        title="Wunsch löschen"
                        aria-label={`${w.title} löschen`}
                        disabled={isPending}
                        onClick={() => {
                          if (confirm("Wunsch löschen?")) startTransition(() => remove(w.id));
                        }}
                        className="flex h-9 w-9 items-center justify-center rounded-xl2 text-ink/40 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </Card>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="min-w-0 lg:col-span-2">
        <Card className="lg:sticky lg:top-10">
          <CardHeader className="flex-col items-start">
            <CardTitle>Wunsch hinzufügen</CardTitle>
            <CardDescription>Link zum Shop einfügen, damit Gäste das richtige Produkt finden.</CardDescription>
          </CardHeader>
          <form
            ref={formRef}
            className="space-y-3"
            action={(formData) =>
              startTransition(async () => {
                await add(formData);
                formRef.current?.reset();
              })
            }
          >
            <div>
              <Label htmlFor="wish-title">Was wünscht ihr euch?</Label>
              <Input id="wish-title" name="title" required maxLength={200} placeholder="z. B. Fahrradhelm, Größe S" />
            </div>
            <div>
              <Label htmlFor="wish-url">Link (optional)</Label>
              <Input id="wish-url" name="url" type="url" inputMode="url" placeholder="https://…" />
            </div>
            <div>
              <Label htmlFor="wish-price">Preis ca. in € (optional)</Label>
              <Input id="wish-price" name="price" inputMode="decimal" placeholder="z. B. 35" />
            </div>
            <div>
              <Label htmlFor="wish-desc">Hinweis (optional)</Label>
              <Textarea id="wish-desc" name="description" rows={2} maxLength={1000} placeholder="z. B. am liebsten in Blau" />
            </div>
            <label className="flex items-start gap-2 text-sm text-ink/70">
              <input type="checkbox" name="is_group_gift" className="mt-0.5 h-4 w-4 rounded border-black/20" />
              <span>
                Gruppengeschenk – mehrere Gäste legen zusammen
                <span className="block text-xs text-ink/50">Der Preis ist dann das Sammelziel.</span>
              </span>
            </label>
            <Button type="submit" className="w-full" disabled={isPending}>
              <Plus className="h-4 w-4" /> Hinzufügen
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
