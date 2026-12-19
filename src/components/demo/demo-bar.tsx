import Link from "next/link";
import { FlaskConical } from "lucide-react";
import { DEMO_TYPES } from "@/lib/demo/data";
import { getEventTypeDef } from "@/lib/events/eventTypes";

/** Sticky bar on every demo page: says it is a demo and links all demo screens. */
export function DemoBar() {
  return (
    <div className="sticky top-0 z-40 border-b border-sunny-300 bg-sunny-100/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5 text-sm">
        <span className="flex items-center gap-1.5 font-semibold text-ink">
          <FlaskConical className="h-4 w-4" /> Demo-Modus
        </span>
        <span className="text-ink/60">Beispieldaten · nichts wird gespeichert · keine Anmeldung nötig</span>
        <nav aria-label="Demo-Bereiche" className="flex w-full gap-1.5 overflow-x-auto pb-0.5 sm:ml-auto sm:w-auto">
          <DemoLink href="/demo">Übersicht</DemoLink>
          <DemoLink href="/demo/wunschliste">Wunschliste</DemoLink>
          <DemoLink href="/demo/ablauf">Ablauf</DemoLink>
          <DemoLink href="/demo/dienstleister">Dienstleister</DemoLink>
          <DemoLink href="/demo/plan">Neue Feier</DemoLink>
          <span className="shrink-0 self-center px-1 text-ink/40">Gästeseite:</span>
          {DEMO_TYPES.map((t) => (
            <DemoLink key={t} href={`/demo/gast/${t}`}>
              {getEventTypeDef(t).emoji} {getEventTypeDef(t).label.replace("Erwachsenengeburtstag", "Geburtstag").replace("Party / Feier", "Party")}
            </DemoLink>
          ))}
        </nav>
      </div>
    </div>
  );
}

function DemoLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="shrink-0 rounded-full bg-white px-3 py-1.5 font-medium text-ink/80 shadow-soft hover:bg-white/70">
      {children}
    </Link>
  );
}
