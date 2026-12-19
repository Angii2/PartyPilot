# Party Pilot

_Plan smart with Party Pilot._

Party Pilot ist ein persönlicher KI-Planer für private Feiern: Kindergeburtstage,
Erwachsenengeburtstage, Taufen, Partys und sonstige private Anlässe. Der Gastgeber
beantwortet ein paar Fragen, die KI erstellt daraus einen individuellen Plan
(Empfehlungen, Aufgaben, Einkaufsliste), und Gäste nehmen über einen persönlichen
Link teil – ganz ohne eigenen Account.

Unterstützte Anlässe: Kindergeburtstag, Erwachsenengeburtstag, Hochzeit,
Taufe, Party und Sonstiges.

## Marke

Das Logo liegt unter `public/brand/partypilot-logo.png`; daraus sind auch die
App-Icons (`src/app/icon.png`, `src/app/apple-icon.png`) erzeugt.

- **Bildmarke** (`OctivoMark` in `src/components/brand/octivo-mark.tsx`): ein
  Papierflieger mit Konfetti-Spur, als schlankes Linien-Icon nachgezeichnet.
  `variant="mono"` zeichnet ihn einfarbig (z. B. weiß auf Teal).
- **Schriftzug** (`PartyPilotWordmark` / `OctivoLogo`): „partypilot“ in
  runder Schrift (Nunito) – „party“ in Teal, „pil“ und „t“ in Pink, das „o“
  in Gold, mit kleinem Funken über dem „l“.
- **Assistent** (`OctivoAssistantAvatar`): der Papierflieger weiß auf einem
  Teal-Chip, überall dort, wo die KI spricht.
- **Farben** (`brand` und `octivo` in `tailwind.config.ts`): Teal `#22807F`,
  Pink `#DC447D`, Gold `#E0A03A`, Himmelblau `#E1F7FD`. Koralle bleibt die
  Farbe für Aktions-Buttons.

Die Komponenten heißen intern noch `Octivo…`, damit bestehende Importe
funktionieren; sichtbar ist überall „Party Pilot“.

## Okti – der Chatbot

Okti ist ein Oktopus mit Pilotenbrille (`src/components/brand/okti.tsx`) und
der Chatbot der App. Er sitzt als Chat auf der Dashboard-Übersicht und als
schwebender Button „Frag Okti“ auf allen anderen Dashboard-Seiten (am Handy
öffnet er sich bildschirmfüllend).

- **Status-Fragen** („Wer hat zugesagt?“, „Welche Aufgaben sind offen?“,
  „Wie steht das Budget?“, „Gibt es Allergien?“): Vor jeder Antwort lädt
  `getEventStatusSnapshot` (`src/lib/data/eventStatus.ts`) Gäste, Aufgaben,
  Budget, Essen und Musik frisch mit der Session des Gastgebers (RLS).
- **Nur App-Daten:** Okti antwortet aus den Daten der Feier (inkl. Ablauf,
  Menüwahl, Geschenk-Hinweis und Dienstleister-Merkliste) und weiß, welcher
  Anlass es ist. Fragt man nach Öffnungszeiten o. Ä., verweist er ohne
  API-Aufruf auf „Dienstleister“ – es fallen keine Suchkosten an.
- **Websuche (optional):** Nur mit `PILOT_WEB_SEARCH=on` und
  `AI_PROVIDER=anthropic` bekommt Claude das Web-Search-Tool (max. 3 Suchen
  pro Frage, Standort Österreich). Jede Suche kostet extra.
- **Ohne API-Key** beantwortet der Mock-Provider Status-Fragen direkt aus
  den Daten.
- Die Regeln dafür liegen als reine Funktionen in `src/lib/ai/pilot.ts` und
  sind in `tests/pilot.test.ts` getestet.

## Anlässe – was wozu gehört

**Aktuell nur Geburtstage:** Beim Anlegen einer Feier, auf der Startseite und
in der Demo gibt es nur Kindergeburtstag und Geburtstag. Die anderen Anlässe
bleiben im Code und lassen sich über `NEXT_PUBLIC_EVENT_TYPES` wieder
einschalten (z. B. `kindergeburtstag,erwachsenengeburtstag,taufe`).

`src/lib/events/occasions.ts` legt pro Anlass fest, welche Bereiche es gibt
(„on“, „optional“, „off“). Daraus folgen Navigation, Kacheln, Gästeseite,
Einstellungen, Startwerte einer neuen Feier, Okti und die
Dienstleister-Kategorien. Kurz:

| Anlass | Typisch | Gibt es nicht |
| --- | --- | --- |
| Kindergeburtstag | Wunschliste, Abholzeit + Notfallnummer, Mitbring-Liste optional | Menüwahl, Dresscode |
| Geburtstag | Musik, Fotos, Geschenk-Hinweis, Wunschliste optional | Abholzeiten |
| Hochzeit | Ablauf (Trauung, Agape, Essen …), Menüwahl, Geschenk-Hinweis, Dresscode, Übernachtung, Programmbeiträge (Reden, Spiele), Musik | Wunschliste |
| Taufe | Ablauf Kirche → Gasthaus, Fotos, Menüwahl optional | Songwünsche, Programmbeiträge, Party-Dienstleister |
| Party | Musik, Mitbring-Liste, Fotos | Wunschliste |

### Menü startet klein

Eine neue Feier zeigt im Menü nur Übersicht, Gäste, Aufgaben, den
Hauptbereich des Anlasses (Kindergeburtstag: Wunschliste; Geburtstag und
Party: Musik; Hochzeit, Taufe, Sonstiges: Ablauf & Infos) und die
Einstellungen. Eine Hochzeit startet zusätzlich mit Budget und
Dienstleistern. Weitere Bereiche fügt man auf der Übersicht („Brauchst du
mehr?“), über „+ Bereich hinzufügen“ im Menü oder in den Einstellungen hinzu
(`event_settings.enabled_areas`, Migration 0008). Ältere Feiern ohne diese
Einstellung zeigen weiterhin alles. „Empfehlungen“ stehen nicht mehr im Menü
(erreichbar über die Übersicht), der „Feed“ heißt jetzt „Neuigkeiten“.

## Dienstleister

Unter „Dienstleister“ sucht der Gastgeber Anbieter je Anlass (Hochzeit:
Location, Fotograf, DJ/Band, Floristik …; Taufe: Gasthaus, Konditorei,
Fotograf; Kindergeburtstag: Konditorei, Indoor-Spielplatz, Zauberer …).
Ergebnisse kommen aus der Google Places API (New) mit Bewertung,
„jetzt geöffnet“, Öffnungszeiten, Telefon und Website; Bewertungstexte werden
erst auf Knopfdruck geladen. Gemerkte Anbieter landen in einer Merkliste mit
Status (gemerkt → angefragt → Angebot → gebucht) und Notiz, dazu eine
kopierbare Anfrage-Vorlage. Ohne Google-Key erscheinen keine erfundenen
Anbieter.

## Demo-Modus

Unter `/demo` läuft die App mit Beispieldaten – ohne Anmeldung und ohne
Datenbank: Übersicht mit Okti, Wunschliste für Gastgeber, Assistent und die
Gästeseite in allen sechs Looks (Story, Countdown, Zusage, Reservieren).
Nichts wird gespeichert. Standardmäßig überall an außer in der
Vercel-Production; mit `DEMO_MODE=on|off` erzwingbar. Okti nutzt in der Demo
den eingestellten KI-Provider. Neu: `/demo/ablauf` und `/demo/dienstleister`
mit Umschalter für jeden Anlass (Beispiel-Anbieter, klar gekennzeichnet).

## Datenschutz (DSGVO)

- **Impressum** (`/impressum`) und **Datenschutzerklärung** (`/datenschutz`)
  lesen Name, Anschrift, E-Mail usw. aus `NEXT_PUBLIC_LEGAL_*`. Solange diese
  fehlen, stehen dort klar markierte Platzhalter. Die Texte sind eine
  Vorlage – vor dem Start bitte rechtlich prüfen lassen.
- **Allergien** sind Gesundheitsdaten und werden nur mit ausdrücklicher
  Einwilligung des Gastes gespeichert (Checkbox im Zusage-Formular).
- **Automatische Löschung:** `/api/cron/retention` läuft täglich (Vercel
  Cron, `vercel.json`). Nach `RETENTION_SENSITIVE_DAYS` (30) Tagen werden
  Allergien, Essenswünsche, Nachrichten, Gäste-Kontaktdaten und Gäste-Links
  gelöscht, nach `RETENTION_EVENT_DAYS` (365) Tagen die ganze Feier inkl.
  Fotos. Dafür muss `CRON_SECRET` gesetzt sein.
- **Feier löschen:** Gastgeber können eine Feier in den Einstellungen sofort
  und endgültig löschen.
- Nur technisch notwendige Cookies (Anmeldung), kein Tracking.

## Tech-Stack

- **Next.js 15** mit React 19 (App Router, Server Actions, TypeScript); `npm audit --omit=dev` ohne Befunde
- **Tailwind CSS** für ein eigenständiges, mobile-first Design
- **Supabase** (Postgres, Auth, Storage) mit konsequentem Row Level Security
- **Austauschbare KI-Anbindung** über `AiPlannerService` (Mock-Provider ohne
  Account nötig, echter Provider optional über `AI_PROVIDER=anthropic`)
- **Austauschbare Google-Maps-Anbindung** über `PlacesService` (Mock ohne
  Account, echte Places-API optional über `PLACES_PROVIDER=google`)
- **Vitest** für Unit-Tests

## Architektur-Entscheidungen

- **Guests brauchen keinen Account.** Jeder Gast erhält einen kryptografisch
  zufälligen Token (`lib/guestToken.ts`); die Datenbank speichert nur dessen
  SHA-256-Hash (`guest_tokens.token_hash`), nie den Rohwert. Guest-Routen
  (`/guest/[token]`) validieren den Token serverseitig gegen diesen Hash und
  nutzen danach den Supabase **Service-Role-Key**, um gezielt nur auf das
  eigene Event/den eigenen Gast zuzugreifen – RLS gilt dort also nicht direkt,
  sondern wird durch die serverseitige Validierung ersetzt. Siehe die
  Kommentare in `supabase/migrations/0002_rls.sql` für die vollständige
  Begründung.
- **Hosts** authentifizieren sich über Supabase Auth (E-Mail/Passwort). Alle
  host-seitigen Queries laufen über den Nutzer-Session-Client und werden durch
  RLS-Policies auf `owner_id = auth.uid()` beschränkt.
- **Keine Fake-Integrationen.** Ohne `ANTHROPIC_API_KEY` bzw.
  `GOOGLE_MAPS_API_KEY` laufen `AiPlannerService` und `PlacesService` gegen
  klar gekennzeichnete Mock-Provider. Die KI erfindet nie lokale Anbieter,
  Adressen oder Preise; die lokale Suche zeigt bei fehlendem API-Key
  ausdrücklich "noch nicht verbunden" statt erfundener Ergebnisse.
- **`@supabase/supabase-js` ist auf `2.45.4` gepinnt** (nicht `^2.45.4`):
  neuere 2.x-Versionen ändern die generische Typ-Inferenz von
  `SupabaseClient` so, dass handgeschriebene `Database`-Typen wie unserer zu
  `never` kollabieren. Details dazu stehen als Kommentar in
  `src/types/database.ts`.

## Setup

```bash
npm install
cp .env.example .env.local
```

### 1. Supabase-Projekt

1. Lege ein Projekt unter [supabase.com](https://supabase.com) an.
2. Trage `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` und
   `SUPABASE_SERVICE_ROLE_KEY` in `.env.local` ein (Projekteinstellungen → API).
3. Spiele die Migrationen aus `supabase/migrations/` in der Reihenfolge
   0001–0004 ein (SQL-Editor im Supabase-Dashboard oder `supabase db push`
   mit der Supabase CLI).

Ohne konfiguriertes Supabase-Projekt rendert die Landing Page weiterhin (kein
harter Crash), Host-Dashboard, Wizard-Submit und Guest-Links funktionieren
aber erst mit echter Datenbank.

### 2. KI-Anbindung (optional)

Standardmäßig läuft `AI_PROVIDER=mock` – deterministische, klar als Vorschlag
gekennzeichnete Inhalte, kein Account nötig. Für echte KI-Antworten:

```
AI_PROVIDER=anthropic
ANTHROPIC_API_KEY=sk-ant-...
ANTHROPIC_MODEL=claude-sonnet-5-5
```

### 3. Google Maps Platform (optional)

Standardmäßig `PLACES_PROVIDER=mock` – die lokale Suche zeigt dann "noch
nicht verbunden" statt Ergebnissen. Für echte Anbietersuche:

```
PLACES_PROVIDER=google
GOOGLE_MAPS_API_KEY=...
```

Der Key wird ausschließlich serverseitig verwendet (Route Handler/Server
Actions) und landet nie im Client-Bundle.

### Entwicklung

```bash
npm run dev        # Dev-Server auf http://localhost:3000
npm run typecheck   # tsc --noEmit
npm run lint        # ESLint
npm test            # Vitest
npm run build        # Production-Build
```

### Demo-Daten

```bash
npm run seed
```

Legt (idempotent) das Demo-Event **„Lenas 10. Geburtstag“** an (15 Kinder, 8
Erwachsene, Garten, 300 € Budget, Motto Piraten) inkl. Gästen, RSVPs,
Aufgaben, Budget, Essen, Einkaufsliste, Songwünschen und live über
`AiPlannerService` generierten Empfehlungen. Gibt am Ende Host-Login und ein
paar Beispiel-Gast-Links aus. Benötigt `SUPABASE_SERVICE_ROLE_KEY`.

## Projektstruktur

```
src/
  app/
    (auth)/            Login/Registrierung
    plan/               Event-Wizard (Anlass wählen → Fragen → KI-Plan)
    dashboard/[eventId]/ Host-Dashboard (Übersicht, Gäste, Aufgaben, Budget,
                         Essen, Musik, DJ-Ansicht, lokale Suche, Feed, Fotos,
                         Empfehlungen, Einstellungen)
    guest/[token]/       Guest-Dashboard ohne Account
  components/            UI-Bausteine, Dashboard-/Wizard-/Musik-Komponenten
  lib/
    ai/                  AiPlannerService + Mock-/Anthropic-Provider
    maps/                PlacesService + Mock-/Google-Provider
    events/               Eventtyp- und Fragebogen-Definitionen
    supabase/             Browser-/Server-/Service-Role-Clients
    guestToken.ts          Sichere Token-Erzeugung/-Hashing
    guest/                 Guest-Token → Guest/Event Auflösung
supabase/migrations/       SQL-Schema, RLS, Storage-Policies, Auth-Trigger
scripts/seed-demo.ts       Demo-Datensatz
tests/                     Vitest-Unit-Tests
```

## Was fehlt bzw. bewusst nicht im MVP ist

Gemäß Spezifikation nicht implementiert: Social-Network-Features,
öffentliche Profile, komplexes Chat-System, Song-Ranking/-Voting,
Marketplace, eigenes Bezahlsystem, vollständige Spotify-/Apple-Music-
Integration. Die DJ-Ansicht ist aktuell Teil des (authentifizierten)
Host-Dashboards statt eines eigenen Gäste-ähnlichen Links – das lässt sich
bei Bedarf leicht analog zu den Guest-Tokens ergänzen.

Bekannte Punkte für produktiven Einsatz: Das Adress-Geocoding (Lat/Lng) für
Events ist als Datenbankfeld vorbereitet, aber noch nicht an ein Geocoding aus
dem Adressfeld angebunden.
