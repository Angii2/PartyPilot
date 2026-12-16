"use client";

import { useState, useTransition } from "react";
import { Check, ExternalLink, Gift, Users } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { formatCents, type WishlistSummary, type WishView } from "@/lib/wishlist";
import { releaseWishAction, reserveWishAction } from "./actions";

export function GuestWishlist({
  token,
  summary,
  onReserve,
  onRelease,
}: {
  token: string;
  summary: WishlistSummary;
  /** Demo mode: keep reservations in local state instead of the database. */
  onReserve?: (itemId: string, amount?: string) => Promise<{ ok: boolean; message?: string }>;
  onRelease?: (itemId: string) => Promise<void>;
}) {
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [celebrate, setCelebrate] = useState(0);

  if (summary.total === 0) return null;
  const percent = Math.round((summary.taken / summary.total) * 100);

  function reserve(item: WishView, amount?: string) {
    setMessage(null);
    startTransition(async () => {
      const res = await (onReserve ? onReserve(item.id, amount) : reserveWishAction(token, item.id, amount));
      if (res.ok) setCelebrate((n) => n + 1);
      else setMessage(res.message ?? "Das hat leider nicht geklappt.");
    });
  }

  return (
    <Card id="wunschliste" className="relative overflow-hidden">
      {celebrate > 0 && <Confetti key={celebrate} />}
      <CardHeader className="flex-col items-start">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Gift className="h-5 w-5 text-brand-pink" /> Trag dich ein – diese Geschenke sind noch offen
        </CardTitle>
        <CardDescription>Reserviere ein Geschenk, damit nichts doppelt kommt. Niemand sieht, wer was schenkt.</CardDescription>
      </CardHeader>
      <div className="mb-4 flex items-center gap-3">
        <Progress value={percent} barClassName="bg-brand-pink" />
        <span className="shrink-0 text-sm font-medium text-ink/70">
          {summary.taken} / {summary.total} vergeben
        </span>
      </div>
      {message && <p className="mb-3 rounded-xl2 bg-coral-50 px-3 py-2 text-sm text-coral-700" role="alert">{message}</p>}

      <ul className="space-y-3">
        {summary.items.map((w) => (
          <WishRow key={w.id} wish={w} disabled={isPending} onReserve={reserve} onRelease={() => startTransition(() => (onRelease ? onRelease(w.id) : releaseWishAction(token, w.id)))} />
        ))}
      </ul>
    </Card>
  );
}

function WishRow({
  wish: w,
  disabled,
  onReserve,
  onRelease,
}: {
  wish: WishView;
  disabled: boolean;
  onReserve: (w: WishView, amount?: string) => void;
  onRelease: () => void;
}) {
  const [amount, setAmount] = useState("");
  const gone = w.state === "reserved" || w.state === "funded";
  const groupPercent = w.targetCents ? Math.min(100, Math.round((w.collectedCents / w.targetCents) * 100)) : 0;

  return (
    <li
      className={cn(
        "flex flex-wrap items-center gap-3 rounded-2xl border p-3 transition sm:flex-nowrap",
        w.state === "mine" ? "border-brand-teal bg-brand-sky/60" : gone ? "border-transparent bg-black/[0.03] opacity-60" : "border-black/5 bg-white"
      )}
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl2 bg-brand-sky text-brand-teal">
        {w.isGroupGift ? <Users className="h-5 w-5" /> : <Gift className="h-5 w-5" />}
      </span>
      <div className="min-w-0 flex-1">
        <p className={cn("break-words font-medium text-ink", gone && "line-through")}>{w.title}</p>
        <p className="text-xs text-ink/50">
          {w.isGroupGift
            ? `Gruppengeschenk · ${formatCents(w.collectedCents)}${w.targetCents ? ` von ${formatCents(w.targetCents)}` : ""} gesammelt`
            : w.priceCents != null
              ? `ca. ${formatCents(w.priceCents)}`
              : ""}
          {w.description ? `${w.isGroupGift || w.priceCents != null ? " · " : ""}${w.description}` : ""}
        </p>
        {w.isGroupGift && w.targetCents ? <Progress value={groupPercent} className="mt-1.5 h-1.5" barClassName="bg-brand-gold" /> : null}
        {w.url && !gone && (
          <a href={w.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 text-xs text-octivo-600 hover:underline">
            <ExternalLink className="h-3 w-3" /> Zum Produkt
          </a>
        )}
      </div>

      <div className="flex w-full shrink-0 items-center justify-end gap-2 sm:w-auto">
        {w.state === "mine" ? (
          <>
            <span className="flex items-center gap-1 text-sm font-medium text-brand-teal">
              <Check className="h-4 w-4" />
              {w.isGroupGift && w.myAmountCents ? `Du gibst ${formatCents(w.myAmountCents)}` : "Von dir"}
            </span>
            <button disabled={disabled} onClick={onRelease} className="rounded-full px-3 py-2 text-xs font-medium text-ink/50 underline hover:text-ink">
              Freigeben
            </button>
          </>
        ) : gone ? (
          <span className="text-xs font-medium text-ink/50">{w.state === "funded" ? "Komplett" : "Schon vergeben"}</span>
        ) : w.isGroupGift ? (
          <form
            className="flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              onReserve(w, amount);
            }}
          >
            <label className="sr-only" htmlFor={`amount-${w.id}`}>Betrag in Euro</label>
            <input
              id={`amount-${w.id}`}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              inputMode="decimal"
              placeholder="€"
              className="h-10 w-20 rounded-xl2 border border-black/10 bg-white px-3 text-sm"
            />
            <button disabled={disabled} className="h-10 rounded-full bg-brand-pink px-4 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50">
              Mitmachen
            </button>
          </form>
        ) : (
          <button
            disabled={disabled}
            onClick={() => onReserve(w)}
            className="h-10 rounded-full bg-brand-pink px-4 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
          >
            Ich schenke das
          </button>
        )}
      </div>
    </li>
  );
}

const CONFETTI_COLORS = ["#22807F", "#DC447D", "#E0A03A", "#7CC3C2"];

function Confetti() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: 24 }, (_, i) => (
        <span
          key={i}
          className="absolute top-0 block h-3 w-2 animate-confetti rounded-sm"
          style={{
            left: `${(i * 37) % 100}%`,
            background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
            animationDelay: `${(i % 8) * 0.06}s`,
          }}
        />
      ))}
    </div>
  );
}
