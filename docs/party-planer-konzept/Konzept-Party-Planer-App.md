# Konzept: Party-Planer-App

Dec 9, 2026 · @Angi

## Idee und Ausgangslage

Die App bündelt die komplette Planung einer Feier an einem Ort: vom Anlass über Gäste, Wunschliste und Musik bis zu Caterer und To-dos. Arbeitstitel: **Feierwerk** (Platzhalter, noch offen).

Auslöser war der Kindergeburtstag im Juni 2026: Eine selbst gebaute Wunschliste-Seite, auf der Gäste Geschenke reservieren konnten, hat doppelte Geschenke verhindert und allen Abstimmung erspart. Genau dieses Prinzip – Gastgeber legt an, Gäste tragen sich ohne Aufwand ein – wird zum Kern der ganzen App.

Das Versprechen: Man beantwortet ein paar Fragen zur Feier und bekommt sofort einen fertigen Plan mit passenden Listen, Vorschlägen und einem Einladungslink für die Gäste.

## Zielgruppe und Nutzen

Primär richtet sich die App an Eltern, die Kindergeburtstage planen – ein häufiger, wiederkehrender Anlass mit vielen Details. Danach folgen private Feiern wie runde Geburtstage, Taufen, Hochzeiten, Firmenfeiern oder Gartenpartys.

| Rolle | Problem heute | Nutzen durch die App |
| --- | --- | --- |
| Gastgeber | Planung verstreut auf WhatsApp, Notizen, Zettel | Alles an einem Ort, geführt durch Checklisten und Vorschläge |
| Gäste | Unklar, was man schenken oder mitbringen soll | Wunschliste ansehen und mit einem Tipp reservieren |
| Gäste (Party) | Musikwünsche gehen unter | Liederwünsche und Nachrichten direkt an den DJ |
| DJ / Dienstleister | Infos kommen spät oder unvollständig | Eigener Zugang mit allen relevanten Eckdaten |

## Ablauf: Der Event-Assistent

Beim Anlegen einer Feier führt ein kurzer Assistent durch 6 Fragen. Aus den Antworten erzeugt die App automatisch die passenden Module und eine vorbefüllte To-do-Liste.

1. **Anlass** wählen: Kindergeburtstag, Geburtstag, Hochzeit, Taufe, Firmenfeier, Sonstiges.
2. **Eckdaten**: Datum, Uhrzeit, Dauer.
3. **Personenanzahl**: Erwachsene und Kinder getrennt (wichtig für Catering und Spiele).
4. **Ort**: zu Hause, gemieteter Raum oder noch offen – mit Adresse für die Umkreissuche.
5. **Extras**: DJ/Musik, Catering, Deko, Fotograf, Motto.
6. **Budget** (optional): Gesamtbetrag als Rahmen für Vorschläge.

Beispiel: „Kindergeburtstag, 12 Kinder, zu Hause, mit Catering“ aktiviert Wunschliste, Gästeliste mit Allergien-Abfrage, Caterer-Suche und eine To-do-Liste mit Punkten wie „Einladungen 3 Wochen vorher verschicken“. Ein DJ-Modul erscheint nur, wenn „DJ/Musik“ gewählt wurde. Alles lässt sich später zu- oder abschalten.

Der Assistent stellt Folgefragen passend zur Situation, statt alle Fragen auf einmal abzufragen:

- **Kindergeburtstag** → Alter des Kindes, Begleitung durch Eltern ja/nein, Abholzeit, Motto.
- **Feier im Freien** → Schlechtwetter-Alternative, Zelt oder Pavillon, Sonnenschutz.
- **Zu Hause** → Plätze, Geschirr, Parkmöglichkeiten, Nachbarn vorwarnen.
- **Mehr als 30 Gäste** → Location, Catering statt Selbstkochen, Garderobe, Toiletten.
- **Mit DJ oder Musik** → Strom, Lautstärke, Nachtruhe (in Österreich meist ab 22 Uhr).
- **Unbekanntes noch offen** → jede Frage kann mit „Weiß ich noch nicht“ übersprungen werden und landet als Aufgabe in der To-do-Liste.

### Anlass bestimmt Look, Extras und Rückfragen

Sobald der Anlass gewählt ist, wechselt die App ihren Look (Farben, Schrift, Formen). Gästeseite und Einladung übernehmen ihn. Zusätzlich zeigt sie nur Extras, die zum Anlass passen: Ein Fotograf wird bei der Hochzeit vorausgewählt, beim Kindergeburtstag gar nicht angeboten.

| Anlass | Look | Vorausgewählte Extras | Eigene Rückfragen |
| --- | --- | --- | --- |
| Kindergeburtstag | Bunt & verspielt | Kinderbuffet, Torte, Motto & Deko, Spiele, Mitgebsel, Wunschliste | Bleiben die Eltern? Motto? Abholzeit und Notfallnummer abfragen? Dürfen Fotos der Kinder geteilt werden? |
| Geburtstag (Erwachsene) | Nacht & Neon | DJ/Playlist, Buffet, Bar, Fotobox, Sammelgeschenk | Überraschungsparty? Dresscode oder Motto? Sammelgeschenk statt Einzelgeschenke? Bis wann darf es laut sein? |
| Hochzeit | Elegant & romantisch | Fotograf, DJ/Band, Menü, Hochzeitstorte, Blumen, Sitzplan | Dresscode? Sind Kinder eingeladen? Reden und Spiele über die App koordinieren? Unterkunft für auswärtige Gäste? |
| Taufe & Kommunion | Sanft & hell | Termin mit der Pfarre, Taufkerze, Mittagessen, Torte, Wunschliste | Kirchlich oder frei? Aufgaben für die Paten? Wo wird danach gegessen? |
| Firmenfeier | Klar & professionell | Location, Catering, Getränkepauschale, Programm, Rechnungsfreigabe | Begleitpersonen erlaubt? Ernährung abfragen (vegan, halal, Allergien)? Wer gibt das Budget frei? Programmpunkte? |
| Gartenparty & mehr | Sommerlich & locker | Grill & Buffet, Getränke, Mitbring-Liste, Musik, Zelt/Pavillon | Plan B bei Regen? Soll jeder etwas mitbringen? Nachbarn einladen oder informieren? |

Auch die übrigen Schritte passen sich an: Budget-Stufen (z. B. 150–600 € beim Kindergeburtstag, 10.000–45.000 € bei der Hochzeit, Preis pro Person bei Firmenfeiern), die Ortsauswahl (Indoor-Spielplatz, Bar, Location mit Trauung, Kirche + Restaurant) und die Personenfelder (Kinder/Erwachsene, Mitarbeitende/Begleitung).

## Kernfunktionen

Sechs Module bilden die erste Version. Jedes ist einzeln aktivierbar, damit die App bei einer kleinen Feier schlank bleibt.

### 1. Wunschliste mit Reservierung

- Gastgeber legt Wünsche an: Titel, Foto, Preis ca., optional Link zum Shop.
- Link aus Amazon, Thalia o. ä. einfügen → App übernimmt Bild und Titel automatisch.
- Gäste reservieren mit einem Tipp; der Wunsch ist für andere als „vergeben“ markiert.
- **Überraschungs-Modus**: Der Gastgeber sieht nur, *dass* etwas reserviert ist, nicht von wem (optional).
- Gruppengeschenke: Mehrere Gäste legen für einen größeren Wunsch zusammen.

### 2. Gästeliste und Zusagen

- Einladung per Link (WhatsApp, SMS, E-Mail), Zu-/Absage mit einem Klick.
- Abfrage pro Gast: Anzahl Personen, Allergien/Unverträglichkeiten, bei Kindern Abholzeit und Notfallnummer der Eltern.
- Übersicht: zugesagt, abgesagt, offen – mit Erinnerungsfunktion für Unentschlossene.

### 3. DJ- und Musikwünsche

- Gäste schlagen Lieder vor (Suche über Spotify/Apple Music), andere können sie hochvoten.
- Freitext-Nachrichten an den DJ, z. B. Widmungen oder „Bitte um 22 Uhr den Eröffnungstanz“.
- „No-Go“-Liste des Gastgebers: Lieder, die nicht laufen sollen.
- Eigener DJ-Zugang ohne Account; Export als Playlist.

### 4. To-do-Liste mit Zeitplan

- Vorlagen je Anlass, rückwärts vom Feiertermin geplant (z. B. 4 Wochen, 1 Woche, 1 Tag vorher).
- Aufgaben an Mitplaner verteilen (Partner, Großeltern) mit Fälligkeitsdatum und Push-Erinnerung.
- Einkaufsliste als eigene Liste, automatisch aus Personenanzahl vorbefüllt.

### 5. Dienstleister in der Nähe

- Umkreissuche nach Caterern, Konditoren, Partyräumen, DJs, Hupfburg-Verleih, Fotografen.
- Filter: Entfernung, Preisniveau, Bewertung, „für Kinder geeignet“.
- Favoriten merken, Anfrage direkt aus der App senden, Angebot dem Budget zuordnen.

### 6. Budget

- Gesamtbudget mit Kategorien (Essen, Deko, Location, Unterhaltung).
- Geplante vs. tatsächliche Ausgaben; Warnung bei Überschreitung.

## Planungshilfe: Die App denkt mit

Die App soll Fragen beantworten, bevor der Gastgeber sie stellt. Sie erkennt typische Situationen und schlägt von sich aus den nächsten Schritt vor – als Hinweis, Aufgabe oder Erinnerung.

### Vor der Feier

| Situation | Was die App tut |
| --- | --- |
| Datum fällt auf Feiertag, Ferien oder Muttertag | Weist darauf hin, dass viele Gäste verreist sein könnten |
| Termin noch unklar | Terminumfrage an Gäste mit 2–3 Vorschlägen |
| Große Feier in weniger als 4 Wochen | Warnt, dass Locations und Caterer knapp werden; hebt diese Aufgaben hervor |
| Raum zu klein für die Gästezahl | Fragt nach möglicher Personenzahl und schlägt Partyräume vor |
| Feier im Freien | Zeigt ab 7 Tagen vorher die Wetterprognose; erinnert an den Plan B |
| Budget wird knapp | Zeigt, wo am meisten ausgegeben wird, und günstigere Alternativen |
| Mehrere Mitplaner | Verteilt Aufgaben, zeigt, wer was erledigt hat |
| Überraschungsparty | Eigener Modus: Geburtstagskind sieht nichts, Gäste erhalten Hinweis „Bitte nichts verraten“ |

### Einladung und Gäste

| Situation | Was die App tut |
| --- | --- |
| Gäste antworten nicht | Automatische Erinnerung nach X Tagen, Liste der Offenen zum Nachfragen |
| Allergien oder Ernährung (vegetarisch, vegan, glutenfrei, Nussallergie) | Sammelt alles in einer Übersicht und gibt sie an den Caterer weiter |
| Kinder bringen Geschwister mit | Abfrage „Kommt jemand mit?“, Personenzahl wird automatisch angepasst |
| Kinder ohne Eltern | Abholzeit, Notfallnummer und Einverständnis für Fotos werden abgefragt |
| Absage nach Zusage | Gastgeber wird informiert, reservierte Geschenke werden wieder frei |
| Wunschliste fast leer reserviert | Hinweis an Gastgeber: „Nur noch 2 Wünsche offen – neue hinzufügen?“ |
| Gast will etwas Eigenes schenken | Option „Ich bringe eine Überraschung mit“, damit der Gastgeber Bescheid weiß |
| Wunsch nicht mehr lieferbar | Gast kann melden; Gastgeber ersetzt oder entfernt ihn |

### Kurz vor und am Tag der Feier

| Situation | Was die App tut |
| --- | --- |
| 1 Woche vorher | Checkliste: Einkauf, Deko, Torte bestellt, finale Gästezahl an Caterer |
| 1 Tag vorher | Erinnerung an Gäste mit Adresse und Uhrzeit; Ablaufplan für den Gastgeber |
| Kurzfristige Änderung (Zeit, Ort, Absage wegen Krankheit) | Eine Nachricht an alle Gäste mit einem Tipp, Gästeseite wird sofort aktualisiert |
| Schlechtwetter am Tag | Plan B aktivieren und alle Gäste informieren |
| Am Tag selbst | „Heute“-Ansicht: Ablauf, wer kommt, Telefonnummern, Abholzeiten |

### Nach der Feier

| Situation | Was die App tut |
| --- | --- |
| Wer hat was geschenkt? | Liste aus der Wunschliste, Vorlage für Danke-Nachrichten |
| Fotos sammeln | Gäste laden über ihren Link hoch, Gastgeber teilt das Album |
| Ausgaben abrechnen | Budget-Zusammenfassung, bei geteilten Kosten Aufteilung pro Person |
| Nächstes Jahr | „Feier als Vorlage speichern“ inklusive Gästeliste und To-dos; Erinnerung einige Wochen vor dem nächsten Geburtstag |

## Gästeansicht

Nur der Gastgeber nutzt die App; alle anderen öffnen einen Link im Browser. Das ist entscheidend für den Erfolg: Niemand lädt für eine einzige Party eine App herunter, so wie es schon bei der Wunschliste im Juni funktioniert hat.

*Diagram: Gäste brauchen nur einen Link – keine App, kein Konto (Rollen und Zugänge · 1 Gastgeber, 3 Gastrollen)*

Jede Rolle bekommt ihren eigenen Link und sieht nur das, was sie braucht. Gäste geben beim ersten Öffnen nur ihren Namen ein; optional können sie sich die App später holen, um eigene Feiern zu planen.

### Die Gäste-Oberfläche

Die Gästeseite soll Vorfreude wecken, nicht nur Infos liefern. Sie übernimmt Motto und Farben der Feier (z. B. Piraten, Einhorn, elegant) und ist in Reiter gegliedert:

| Reiter | Inhalt |
| --- | --- |
| Einladung | Einladungskarte im Motto-Design, großer **Countdown** (Tage, Stunden, Minuten), Datum, Uhrzeit, Ort mit Kartenlink, Zu-/Absage-Button, „Zum Kalender hinzufügen“ |
| Wunschliste | Überschrift „Trag dich ein – diese Geschenke sind noch offen“; offene Wünsche zuerst, Fortschritt „5 von 12 vergeben“, reservieren mit einem Tipp, eigene Reservierung wieder freigeben, Gruppengeschenk mitfinanzieren |
| Musik | Lieder wünschen, Wünsche anderer hochvoten, Nachricht oder Widmung an den DJ (nur wenn DJ aktiv) |
| Mitbringen | Wer bringt Salat, Kuchen, Getränke? Eintragen, damit nichts doppelt kommt (nur wenn aktiv) |
| Infos | Anfahrt, Parken, Motto/Dresscode, Abholzeit bei Kindern, Kontakt zum Gastgeber |
| Fotos | Nach der Feier: Fotos hochladen und ansehen |

Die Seite verändert sich mit der Zeit: Vor der Feier läuft der Countdown, am Tag selbst steht „Heute ist es so weit!“ mit Ablauf und Adresse ganz oben, danach erscheinen Dankeschön und Fotoalbum. Neuigkeiten des Gastgebers („Beginn verschiebt sich auf 15:30“) erscheinen als Hinweis oben und auf Wunsch als Nachricht.

## Erweiterungen für später

Diese Funktionen machen die App runder, sind aber für den Start nicht nötig:

- **Digitale Einladungen**: Karten-Vorlagen je Anlass und Motto, direkt aus der App versendet.
- **Ablaufplan für den Tag**: Zeitstrahl mit Programmpunkten (z. B. 15:00 Ankunft, 15:30 Schatzsuche, 16:30 Torte).
- **Spiele- und Mottoideen**: Vorschläge passend zu Alter und Gruppengröße, besonders für Kindergeburtstage.
- **Fotoalbum**: Gäste laden nach der Feier Fotos über denselben Link hoch.
- **Danke-Nachrichten**: Vorlage, die automatisch weiß, wer was geschenkt hat.
- **Mitbring-Liste**: Gäste tragen ein, wer Salat, Getränke oder Kuchen mitbringt (Potluck).
- **Wiederkehrende Feiern**: Vorjahresfeier als Vorlage kopieren, inklusive Gästeliste.
- **KI-Assistent**: „Plane mir einen Piratengeburtstag für 10 Kinder unter 200 €“ erzeugt einen kompletten Vorschlag.

## Monetarisierung

Empfohlen ist ein Freemium-Modell: Die Grundplanung ist kostenlos, damit Gäste die App kennenlernen und selbst Gastgeber werden.

| Modell | Beschreibung | Einschätzung |
| --- | --- | --- |
| Freemium | Gratis: 1 aktive Feier, Kernmodule. Premium: unbegrenzte Feiern, Fotoalbum, Vorlagen, kein Branding | Hauptquelle, planbar |
| Einmalkauf pro Feier | z. B. 4,99 € für eine Hochzeit mit allen Extras | Passt zu seltenen, großen Anlässen |
| Affiliate-Links | Provision, wenn Gäste über die Wunschliste bei Shops kaufen | Nebenbei, ohne Zusatzaufwand |
| Dienstleister-Listings | Caterer, DJs, Räume zahlen für Hervorhebung oder pro Anfrage | Erst sinnvoll ab vielen Nutzern in einer Region |

Werbung im Gastbereich sollte vermieden werden: Sie wirkt auf einer Einladung unpersönlich.

## Technik und Datenschutz

Eine plattformübergreifende App plus Web-Ansicht für Gäste hält den Aufwand klein: eine Codebasis für iOS und Android, dazu eine schlanke Webseite.

| Baustein | Vorschlag | Warum |
| --- | --- | --- |
| App (Gastgeber) | Flutter oder React Native | Eine Codebasis für iOS und Android |
| Gästeansicht | Web-App (z. B. Next.js) | Läuft in jedem Browser, kein Download |
| Backend & Datenbank | Firebase oder Supabase | Login, Echtzeit-Updates bei Reservierungen, Push |
| Dienstleister-Suche | Google Places API | Umkreissuche mit Bewertungen und Öffnungszeiten |
| Musiksuche | Spotify Web API | Liedersuche und Playlist-Export |
| Link-Vorschau | Open-Graph-Daten der Shopseite | Bild und Titel automatisch übernehmen |

**Datenschutz (DSGVO)** ist bei Kinderfesten besonders wichtig:

- Daten von Kindern (Namen, Allergien, Notfallnummern) nur so lange speichern wie nötig, z. B. automatisch 30 Tage nach der Feier löschen.
- Gäste-Links schwer erratbar und optional mit PIN schützen.
- Server in der EU, Datenschutzerklärung und Einwilligung beim ersten Öffnen des Links.

## Roadmap und nächste Schritte

Start mit dem Kindergeburtstag als einzigem Anlass: Dort ist das Problem bekannt und die Wunschliste bereits erprobt.

1. **Phase 1 – Prototyp**: Klickbare Entwürfe der wichtigsten Bildschirme (Assistent, Wunschliste, Gästeansicht). Test mit 5–10 Eltern aus dem Bekanntenkreis.
2. **Phase 2 – MVP**: Assistent, Wunschliste, Gästeliste, To-do-Liste für Kindergeburtstage. Nutzung bei echten Feiern.
3. **Phase 3 – Ausbau**: Weitere Anlässe, DJ-Modul, Dienstleister-Suche, Budget.
4. **Phase 4 – Wachstum**: Premium-Version, Dienstleister-Partnerschaften, Erweiterungen aus dem Abschnitt oben.

### Offene Fragen

- [ ] Name der App und Domain festlegen.
- [ ] Selbst entwickeln, mit Entwickler/Agentur, oder zuerst mit einem No-Code-Tool (z. B. FlutterFlow) bauen?
- [ ] Nur Österreich/DACH oder von Beginn an mehrsprachig?
- [ ] Budget und Zeitrahmen für Phase 1 und 2.
- [ ] Welche Erfahrungen aus der Wunschliste im Juni sollen direkt einfließen (was lief gut, was hat gefehlt)?
