import { Check } from "lucide-react";
import { OctivoLogo } from "@/components/brand/octivo-logo";
import { OctivoAssistantAvatar } from "@/components/brand/octivo-assistant-avatar";
import { LegalLinks } from "@/components/legal/legal-links";
import { isDemoEnabled } from "@/lib/demo/data";

const HIGHLIGHTS = [
  "Ein paar Fragen beantworten – die KI erstellt deinen Plan",
  "Gäste machen per Link mit, ganz ohne eigenes Konto",
  "Aufgaben, Essen, Musik und Budget an einem Ort",
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-cream lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      {/* Desktop only: brand panel on the left, so the form is not a small card
          floating in an empty wide screen. Phones see the original layout. */}
      <aside className="hidden flex-col justify-between bg-octivo-50 p-12 lg:flex xl:p-16">
        <OctivoLogo href="/" size="lg" />
        <div className="max-w-md">
          <OctivoAssistantAvatar size="xl" className="mb-8" />
          <h2 className="font-display text-4xl font-semibold leading-tight text-ink xl:text-5xl">
            Deine Feier. Dein Plan. Alles an einem Ort.
          </h2>
          <ul className="mt-8 space-y-3">
            {HIGHLIGHTS.map((h) => (
              <li key={h} className="flex items-start gap-3 text-ink/70">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-octivo-500 text-white">
                  <Check className="h-3.5 w-3.5" />
                </span>
                {h}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-ink/40">Party Pilot – dein KI-Planer für private Feiern.</p>
      </aside>

      <div className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
        <OctivoLogo href="/" size="lg" className="mb-8 lg:hidden" />
        <div className="w-full max-w-sm rounded-3xl bg-white p-8 shadow-card lg:max-w-md lg:p-10">{children}</div>
        <p className="mt-4 max-w-sm text-center text-xs text-ink/50">
          Mit der Registrierung gelten unsere Hinweise zum{" "}
          <a href="/datenschutz" className="underline">
            Datenschutz
          </a>
          .
        </p>
        {isDemoEnabled() && (
          <a
            href="/demo"
            className="mt-4 rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-medium text-ink/70 shadow-soft hover:bg-white/70"
          >
            Ohne Anmeldung ausprobieren: Demo öffnen →
          </a>
        )}
        <LegalLinks className="mt-3 text-ink/40" />
      </div>
    </div>
  );
}
