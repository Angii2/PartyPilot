"use client";

import { useState } from "react";
import { Users, ListChecks, Wallet, UtensilsCrossed, Music2, Gift, Images, MapPin, Rss } from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { AddAreasCard } from "@/components/dashboard/menu-areas";
import { formatCurrency } from "@/lib/utils";
import { hiddenAreas, visibleAreas, type AreaKey } from "@/lib/events/occasions";
import type { EventStatusSnapshot } from "@/lib/ai/types";

/** Demo overview: starts with the core like a new event; areas are added with one tap. */
export function DemoTiles({ s }: { s: EventStatusSnapshot }) {
  const [enabled, setEnabled] = useState<string[]>([]);
  const visible = new Set(visibleAreas("kindergeburtstag", enabled));
  const show = (a: AreaKey) => visible.has(a);
  return (
    <>
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard title="Gäste" icon={Users} href="/demo/gast/kindergeburtstag" rows={[{ label: "eingeladen", value: s.guestCounts.eingeladen }, { label: "zugesagt", value: s.guestCounts.zugesagt }, { label: "abgesagt", value: s.guestCounts.abgesagt }, { label: "offen", value: s.guestCounts.offen }]} />
        <StatCard title="Aufgaben" icon={ListChecks} href="/demo" rows={[{ label: "offen", value: s.taskCounts.offen }, { label: "erledigt", value: s.taskCounts.erledigt }]} />
        {show("wunschliste") && <StatCard title="Wunschliste" icon={Gift} href="/demo/wunschliste" rows={[{ label: "vergeben", value: s.wishlist.taken }, { label: "offen", value: s.wishlist.total - s.wishlist.taken }]} />}
        {show("essen") && <StatCard title="Essen" icon={UtensilsCrossed} href="/demo" rows={[{ label: "Gäste", value: s.guestCounts.total }, { label: "Allergien", value: s.food.allergies.length }]} />}
        {show("budget") && <StatCard title="Budget" icon={Wallet} href="/demo" rows={[{ label: "geplant", value: formatCurrency(s.budget.planned) }, { label: "ausgegeben", value: formatCurrency(s.budget.actual) }, { label: "verfügbar", value: formatCurrency((s.budget.total ?? 0) - s.budget.actual) }]} />}
        {show("musik") && <StatCard title="Musik" icon={Music2} href="/demo" rows={[{ label: "Songwünsche", value: s.music.total }]} />}
        {show("dienstleister") && <StatCard title="Dienstleister" icon={MapPin} href="/demo/dienstleister?typ=kindergeburtstag" rows={[{ label: "gemerkt", value: 0 }]} />}
        {show("fotos") && <StatCard title="Fotos" icon={Images} href="/demo" rows={[{ label: "hochgeladen", value: 0 }]} />}
        {show("neuigkeiten") && <StatCard title="Neuigkeiten" icon={Rss} href="/demo" rows={[{ label: "Beiträge", value: 1 }]} />}
      </div>
      <div className="mb-8">
        <AddAreasCard areas={hiddenAreas("kindergeburtstag", enabled)} onAdd={async (a) => setEnabled((prev) => [...prev, a])} />
      </div>
    </>
  );
}
