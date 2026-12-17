import Link from "next/link";
import { Circle } from "lucide-react";
import { DemoTiles } from "@/components/demo/demo-tiles";
import { EventHeader } from "@/components/dashboard/event-header";
import { PilotChat } from "@/components/dashboard/pilot-chat";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { DEMO_OPEN_TASKS, demoEvent, demoSnapshot } from "@/lib/demo/data";
import { demoAskAction } from "./actions";
import type { EventRow } from "@/types/database";

export default function DemoOverviewPage() {
  const event = demoEvent("kindergeburtstag");
  const s = demoSnapshot();
  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-8 lg:py-10 xl:max-w-6xl">
      <EventHeader event={event as unknown as EventRow} />
      <DemoTiles s={s} />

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
                Den <Link href="/demo/gast/kindergeburtstag" className="text-coral-600 underline">Kindergeburtstag</Link> mit dem{" "}
                <Link href="/demo/gast/erwachsenengeburtstag" className="text-coral-600 underline">Erwachsenengeburtstag</Link> vergleichen:
                Jeder zeigt nur, was dazu passt (z. B. Abholzeit und Wunschliste beim Kindergeburtstag, Songwünsche beim Geburtstag).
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
