import Link from "next/link";
import { Users, ListChecks, Wallet, UtensilsCrossed, Music2, Gift, Circle } from "lucide-react";
import { EventHeader } from "@/components/dashboard/event-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { PilotChat } from "@/components/dashboard/pilot-chat";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import { DEMO_OPEN_TASKS, demoEvent, demoSnapshot } from "@/lib/demo/data";
import { demoAskAction } from "./actions";
import type { EventRow } from "@/types/database";

export default function DemoOverviewPage() {
  const event = demoEvent("kindergeburtstag");
  const s = demoSnapshot();
  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-8 lg:py-10 xl:max-w-6xl">
      <EventHeader event={event as unknown as EventRow} />
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard title="Gäste" icon={Users} href="/demo/gast/kindergeburtstag" rows={[{ label: "eingeladen", value: s.guestCounts.eingeladen }, { label: "zugesagt", value: s.guestCounts.zugesagt }, { label: "abgesagt", value: s.guestCounts.abgesagt }, { label: "offen", value: s.guestCounts.offen }]} />
        <StatCard title="Aufgaben" icon={ListChecks} href="/demo" rows={[{ label: "offen", value: s.taskCounts.offen }, { label: "erledigt", value: s.taskCounts.erledigt }]} />
        <StatCard title="Budget" icon={Wallet} href="/demo" rows={[{ label: "geplant", value: formatCurrency(s.budget.planned) }, { label: "ausgegeben", value: formatCurrency(s.budget.actual) }, { label: "verfügbar", value: formatCurrency((s.budget.total ?? 0) - s.budget.actual) }]} />
        <StatCard title="Wunschliste" icon={Gift} href="/demo/wunschliste" rows={[{ label: "vergeben", value: s.wishlist.taken }, { label: "offen", value: s.wishlist.total - s.wishlist.taken }]} />
        <StatCard title="Essen" icon={UtensilsCrossed} href="/demo" rows={[{ label: "Gäste", value: s.guestCounts.total }, { label: "Allergien", value: s.food.allergies.length }]} />
        <StatCard title="Musik" icon={Music2} href="/demo" rows={[{ label: "Songwünsche", value: s.music.total }]} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="min-w-0 space-y-6 lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle>Noch zu erledigen</CardTitle>
            </CardHeader>
            <ul className="space-y-2">
              {DEMO_OPEN_TASKS.map((t) => (
                <li key={t.title} className="flex items-center gap-2.5 text-sm">
                  <Circle className={t.status === "in_bearbeitung" ? "h-4 w-4 shrink-0 text-sunny-500" : "h-4 w-4 shrink-0 text-ink/25"} />
                  <span className="text-ink/80">{t.title}</span>
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>So testest du die Demo</CardTitle>
            </CardHeader>
            <ol className="list-decimal space-y-1.5 pl-5 text-sm text-ink/70">
              <li>Rechts Okti fragen, z. B. „Wer hat schon zugesagt?“ oder „Welche Geschenke sind noch offen?“.</li>
              <li>
                In der <Link href="/demo/wunschliste" className="text-coral-600 underline">Wunschliste</Link> Wünsche anlegen, löschen und den Überraschungs-Modus testen.
              </li>
              <li>
                Die <Link href="/demo/gast/kindergeburtstag" className="text-coral-600 underline">Gästeseite</Link> in allen Looks öffnen: Story, Countdown, Zusage, Geschenk reservieren.
              </li>
              <li>
                Die <Link href="/demo/gast/hochzeit" className="text-coral-600 underline">Hochzeit</Link> mit der{" "}
                <Link href="/demo/gast/taufe" className="text-coral-600 underline">Taufe</Link> vergleichen: Jeder Anlass zeigt nur, was dazu passt
                (Ablauf, Menüwahl, Geschenk-Hinweis statt Wunschliste, keine Songwünsche bei der Taufe).
              </li>
              <li>
                <Link href="/demo/dienstleister" className="text-coral-600 underline">Dienstleister</Link> je Anlass suchen, merken und als
                „angefragt“ oder „gebucht“ markieren.
              </li>
              <li>
                Den <Link href="/demo/plan" className="text-coral-600 underline">Assistenten</Link> für eine neue Feier durchklicken.
              </li>
            </ol>
          </Card>
        </div>
        <div className="min-w-0 lg:sticky lg:top-20 lg:col-span-2 lg:self-start">
          <PilotChat eventId="demo" variant="inline" ask={demoAskAction} />
        </div>
      </div>
    </main>
  );
}
