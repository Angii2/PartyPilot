# Party-Planer: Konzept und Design-Prototyp

Dieser Ordner enthält das Produktkonzept und den klickbaren Design-Prototyp,
die im Dezember 2026 mit Claude entstanden sind. Er ergänzt die bestehende
Party-Pilot-App in diesem Repository und ändert keinen App-Code.

## Inhalt

| Datei | Was ist das? |
| --- | --- |
| `Konzept-Party-Planer-App.md` | Produktkonzept: Zielgruppe, Assistent, Kernfunktionen, Planungsszenarien, anlassbezogene Fragen und Looks, Gästeansicht, Monetarisierung, Technik, Roadmap |
| `prototyp/Main.dc.html` | Gastgeber-App (responsiv): Meine Feiern, Feier-Übersicht mit Hinweis-Slides, Gäste & Wunschliste, Aufgaben, Anbieter in der Nähe |
| `prototyp/Wizard.dc.html` | Assistent „Neue Feier“ in 6 Slides; neutrale Anlass-Auswahl, danach Look, Illustration, Extras und Rückfragen je Anlass |
| `prototyp/Guest.dc.html` | Gästeseite: Story-Einladung, Live-Countdown, Zusage, Wunschliste zum Reservieren, Liederwünsche, Infos |
| `prototyp/canvas.json` | Anordnung der Bildschirme auf der Design-Leinwand |

## Hinweise zum Prototyp

- Die `.dc.html`-Dateien sind im Format des Claude-Design-Canvas geschrieben
  (Template-Syntax mit `{{ … }}`, `<sc-if>`, `<sc-for>` und einem
  `DCLogic`-Skript). Sie laufen dort, nicht direkt im Browser.
- Live-Ansicht: der Design-Canvas „Party Pilot – App-Prototyp“ in Claude.
- Alle Namen, Adressen und Anbieter im Prototyp sind erfundene Beispieldaten.

## Anlass-Looks (aus dem Assistenten)

| Anlass | Look | Illustration |
| --- | --- | --- |
| Kindergeburtstag | Bunt & verspielt | Luftballons, Partyhut |
| Geburtstag (Erwachsene) | Nacht & Neon | Luftballons mit Glitzer |
| Hochzeit | Elegant & romantisch | Eheringe mit Zweig |
| Taufe & Kommunion | Sanft & hell | Kerze mit Taube |
| Firmenfeier | Klar & professionell | Anstoßende Gläser |
| Gartenparty & mehr | Sommerlich & locker | Lichterkette und Sonne |
