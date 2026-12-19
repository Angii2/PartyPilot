import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = { title: "Impressum – Party Pilot" };

export default function ImpressumPage() {
  return (
    <LegalPage title="Impressum">
      <p>Informationen gemäß § 5 E-Commerce-Gesetz und Offenlegung gemäß § 25 Mediengesetz.</p>

      <h2>Medieninhaber und Betreiber</h2>
      <p>
        {LEGAL.name}
        <br />
        {LEGAL.address}
      </p>

      <h2>Kontakt</h2>
      <p>
        E-Mail: {LEGAL.email}
        {LEGAL.phone && (
          <>
            <br />
            Telefon: {LEGAL.phone}
          </>
        )}
      </p>

      <h2>Unternehmensgegenstand</h2>
      <p>{LEGAL.businessPurpose}</p>

      {(LEGAL.uid || LEGAL.register || LEGAL.authority) && (
        <>
          <h2>Weitere Angaben</h2>
          <ul>
            {LEGAL.uid && <li>UID-Nummer: {LEGAL.uid}</li>}
            {LEGAL.register && <li>Firmenbuch: {LEGAL.register}</li>}
            {LEGAL.authority && <li>Aufsichtsbehörde: {LEGAL.authority}</li>}
          </ul>
        </>
      )}

      <h2>Grundlegende Richtung</h2>
      <p>Information über die Web-App Party Pilot und ihre Funktionen zur Planung privater Feiern.</p>

    </LegalPage>
  );
}
