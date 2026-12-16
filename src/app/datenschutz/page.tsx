import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";
import { LEGAL } from "@/lib/legal";
import { RETENTION } from "@/lib/retention";

export const metadata: Metadata = { title: "Datenschutz – Party Pilot" };

export default function DatenschutzPage() {
  const aiOn = process.env.AI_PROVIDER === "anthropic";
  const webSearchOn = aiOn && process.env.PILOT_WEB_SEARCH === "on";
  const mapsOn = process.env.PLACES_PROVIDER === "google";

  return (
    <LegalPage title="Datenschutzerklärung">
      <p>Stand: {LEGAL.lastUpdated}. Hier erfährst du, welche Daten Party Pilot verarbeitet, wozu und wie lange.</p>

      <h2>1. Verantwortlich</h2>
      <p>
        {LEGAL.name}, {LEGAL.address}, E-Mail: {LEGAL.email}
      </p>

      <h2>2. Welche Daten wir verarbeiten</h2>
      <ul>
        <li>
          <strong>Gastgeber-Konto:</strong> E-Mail-Adresse und Passwort (verschlüsselt gespeichert) für die Anmeldung.
        </li>
        <li>
          <strong>Angaben zur Feier:</strong> Anlass, Datum, Ort, Budget, Aufgaben, Einkaufs- und Wunschliste sowie deine Antworten im
          Planungs-Assistenten.
        </li>
        <li>
          <strong>Gästedaten, die der Gastgeber einträgt:</strong> Namen und – falls angegeben – E-Mail-Adresse und Telefonnummer.
        </li>
        <li>
          <strong>Angaben der Gäste über ihren persönlichen Link:</strong> Zu- oder Absage, Begleitperson, Essenswünsche bzw.
          Menüwahl, Nachricht an den Gastgeber, Songwünsche, Reservierungen auf der Wunschliste, angemeldete Programmpunkte (z. B. eine
          Rede), freiwillig übernommene Aufgaben und hochgeladene Fotos. Bei Kindergeburtstagen auf Wunsch des Gastgebers außerdem, wer
          das Kind abholt, und eine Notfallnummer.
        </li>
        <li>
          <strong>Allergien und Unverträglichkeiten:</strong> Das sind Gesundheitsdaten. Wir speichern sie nur, wenn der Gast
          ausdrücklich einwilligt, und nutzen sie ausschließlich für die Planung des Essens.
        </li>
      </ul>

      <h2>3. Zwecke und Rechtsgrundlagen</h2>
      <ul>
        <li>Bereitstellung der App für Gastgeber: Vertrag bzw. vorvertragliche Maßnahmen (Art. 6 Abs. 1 lit. b DSGVO).</li>
        <li>
          Gästebereich (Zusage, Wunschliste, Songwünsche, Fotos): berechtigtes Interesse des Gastgebers und der Gäste an einer
          einfachen Organisation der Feier (Art. 6 Abs. 1 lit. f DSGVO).
        </li>
        <li>Allergien: ausdrückliche Einwilligung (Art. 9 Abs. 2 lit. a DSGVO), jederzeit widerrufbar.</li>
        <li>Technisch notwendige Speicherungen im Browser (siehe Punkt 6): Art. 6 Abs. 1 lit. f DSGVO.</li>
      </ul>
      <p>Wer als Gastgeber Daten seiner Gäste einträgt, ist dafür verantwortlich, dies nur im Rahmen einer privaten Feier zu tun.</p>

      <h2>4. Wie lange wir Daten speichern</h2>
      <ul>
        <li>
          {RETENTION.sensitiveDays} Tage nach dem Datum der Feier löschen wir automatisch Allergien, Essenswünsche, Nachrichten,
          Abholinfos und Notfallnummern, E-Mail-Adressen und Telefonnummern der Gäste sowie alle Gäste-Links.
        </li>
        <li>{RETENTION.eventDays} Tage nach der Feier löschen wir die gesamte Feier inklusive Fotos.</li>
        <li>Gastgeber können eine Feier jederzeit früher in den Einstellungen löschen.</li>
        <li>Das Gastgeber-Konto bleibt bestehen, bis du die Löschung verlangst.</li>
      </ul>

      <h2>5. Empfänger und Auftragsverarbeiter</h2>
      <ul>
        <li>
          <strong>Supabase</strong> (Datenbank, Anmeldung, Fotospeicher). Serverstandort: {LEGAL.hostingRegion}.
        </li>
        <li>
          <strong>Vercel</strong> (Hosting der Web-App).
        </li>
        {aiOn && (
          <li>
            <strong>Anthropic</strong> (KI-Planung und Chatbot Okti): Angaben zur Feier und der aktuelle Stand (z. B. Anzahl und Namen
            der Gäste, Aufgaben, Budget) werden für die Antwort an Anthropic übermittelt.{!webSearchOn && " Okti antwortet nur aus den Daten in der App."}
            {webSearchOn &&
              " Fragt man Okti nach Informationen aus dem Internet, wird dazu eine Suchanfrage gestellt; Gästedaten sind darin nicht enthalten."}
          </li>
        )}
        {mapsOn && (
          <li>
            <strong>Google</strong> (Suche nach Anbietern in der Nähe): Suchbegriff und Ort werden an die Google Places API übermittelt.
          </li>
        )}
      </ul>
      <p>
        Mit allen Dienstleistern bestehen bzw. sind Verträge zur Auftragsverarbeitung abzuschließen. Liegt ein Dienstleister außerhalb
        der EU, erfolgt die Übermittlung auf Grundlage des EU-US Data Privacy Framework oder von Standardvertragsklauseln.
      </p>

      <h2>6. Cookies und Speicher im Browser</h2>
      <p>
        Wir setzen nur technisch notwendige Cookies, damit Gastgeber angemeldet bleiben. Im Browser merken wir uns außerdem, ob die
        Story-Einladung schon gezeigt wurde, und den Verlauf des Chats mit Okti für die aktuelle Sitzung. Es gibt kein Tracking und keine
        Werbung.
      </p>

      <h2>7. Deine Rechte</h2>
      <p>
        Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch
        sowie das Recht, eine Einwilligung jederzeit zu widerrufen. Schreib uns dazu an {LEGAL.email}. Gäste können sich auch direkt an
        den Gastgeber wenden.
      </p>
      <p>
        Du kannst dich außerdem bei der Österreichischen Datenschutzbehörde beschweren:{" "}
        <a href="https://www.dsb.gv.at" target="_blank" rel="noopener noreferrer">
          www.dsb.gv.at
        </a>
        .
      </p>
    </LegalPage>
  );
}
