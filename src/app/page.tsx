import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { ACTIVE_EVENT_TYPES } from "@/lib/events/eventTypes";
import { OctivoLogo } from "@/components/brand/octivo-logo";
import { OctivoMark } from "@/components/brand/octivo-mark";
import { LegalLinks } from "@/components/legal/legal-links";
import { isDemoEnabled } from "@/lib/demo/data";

const PILLARS = [
  {
    emoji: "🤖",
    title: "Plane mit KI statt mit zehn verschiedenen Listen.",
    body: "Beantworte ein paar Fragen zu deiner Feier – Party Pilot erstellt daraus einen individuellen Plan mit Empfehlungen, Zeitplan und Einkaufsliste.",
  },
  {
    emoji: "🙋",
    title: "Deine Gäste können direkt mitmachen.",
    body: "Jeder Gast bekommt einen persönlichen Link – ganz ohne eigenen Account. RSVP, Essenswünsche und Songwünsche in Sekunden.",
  },
  {
    emoji: "🗂️",
    title: "Songwünsche, Essen, Aufgaben und Budget – alles an einem Ort.",
    body: "Kein Hin- und Herspringen zwischen Apps, Notizzetteln und Gruppenchats mehr.",
  },
];

const FLOW_STEPS = [
  "Anlass auswählen",
  "Kurze Fragen beantworten",
  "KI erstellt deinen Plan",
  "Gäste einladen & mitmachen lassen",
];

async function signedIn(): Promise<boolean> {
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    return Boolean(data.user);
  } catch {
    // Supabase not configured on this environment: treat as signed out.
    return false;
  }
}

export default async function LandingPage() {
  const isSignedIn = await signedIn();
  return (
    <div className="min-h-screen bg-cream">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <OctivoLogo href="/" size="md" />
        <nav className="flex items-center gap-3">
          {isSignedIn ? (
            <Link href="/dashboard">
              <Button size="sm">Meine Feiern</Button>
            </Link>
          ) : (
            <>
              <Link href="/login" className="text-sm font-medium text-ink/70 hover:text-ink">
                Anmelden
              </Link>
              <Link href="/register">
                <Button size="sm">Feier planen</Button>
              </Link>
            </>
          )}
        </nav>
      </header>

      <main>
        <section className="mx-auto flex max-w-4xl flex-col items-center px-6 pb-20 pt-12 text-center">
          <OctivoMark size={120} className="mb-6" />
          <span className="mb-6 inline-flex items-center gap-2 rounded-full bg-octivo-100 px-4 py-1.5 text-sm font-medium text-octivo-700">
            Plan smart with Party Pilot.
          </span>
          <h1 className="font-display text-4xl font-semibold leading-tight text-ink sm:text-5xl lg:text-6xl">
            Deine Feier. Dein Plan.
            <br />
            Alles an einem Ort.
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-ink/70">
            Party Pilot hilft dir, Geburtstage einfach zu planen – vom Kindergeburtstag bis zum runden Geburtstag – mit
            intelligenter Unterstützung und einem eigenen Bereich für deine Gäste.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/register">
              <Button size="lg">Feier planen</Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline">
                Ich habe schon ein Konto
              </Button>
            </Link>
            {isDemoEnabled() && (
              <Link href="/demo">
                <Button size="lg" variant="ghost">
                  Demo ansehen
                </Button>
              </Link>
            )}
          </div>
          <p className="mt-4 text-sm text-ink/50">
            Sag uns, was du feiern möchtest – Party Pilot hilft dir beim Rest.
          </p>
        </section>

        <section className="mx-auto max-w-5xl px-6 pb-20">
          <div className="rounded-3xl bg-white p-8 shadow-card">
            <h2 className="mb-6 text-center font-display text-lg font-semibold text-ink">
              So funktioniert&apos;s
            </h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {FLOW_STEPS.map((step, i) => (
                <div key={step} className="flex flex-col items-center gap-2 text-center">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-plum-100 font-display font-semibold text-plum-700">
                    {i + 1}
                  </div>
                  <p className="text-sm text-ink/70">{step}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 pb-20">
          <h2 className="mb-8 text-center font-display text-2xl font-semibold text-ink">
            Welche Feier möchtest du planen?
          </h2>
          <div className="mx-auto grid max-w-xl grid-cols-2 gap-4">
            {ACTIVE_EVENT_TYPES.map((t) => (
              <div
                key={t.type}
                className="flex flex-col items-center gap-2 rounded-3xl bg-white p-6 text-center shadow-soft transition hover:shadow-lift"
              >
                <span className="text-3xl">{t.emoji}</span>
                <span className="max-w-full hyphens-auto break-words font-medium text-ink">{t.label}</span>
                <span className="text-xs text-ink/50">{t.description}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-6 pb-24">
          <div className="grid gap-6 sm:grid-cols-3">
            {PILLARS.map((p) => (
              <div key={p.title} className="rounded-3xl bg-white p-6 shadow-soft">
                <span className="text-2xl">{p.emoji}</span>
                <h3 className="mt-3 font-display text-base font-semibold text-ink">{p.title}</h3>
                <p className="mt-2 text-sm text-ink/60">{p.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-4xl px-6 pb-24 text-center">
          <div className="rounded-3xl bg-plum-500 px-8 py-14 text-white shadow-lift">
            <h2 className="font-display text-2xl font-semibold sm:text-3xl">
              Bereit für deine nächste Feier?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-plum-50/90">
              In wenigen Minuten von der Idee zum fertigen Plan – kostenlos starten.
            </p>
            <Link href="/register" className="mt-6 inline-block">
              <Button size="lg" variant="secondary" className="bg-white text-plum-700 hover:bg-plum-50">
                Feier planen
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-black/5 py-8 text-center text-sm text-ink/40">
        © {new Date().getFullYear()} Party Pilot – dein KI-Planer für private Feiern.
        <LegalLinks className="mt-2" />
      </footer>
    </div>
  );
}
