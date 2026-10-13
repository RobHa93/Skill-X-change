# Beta-Plan skillXchange – Nordwestschweiz

## Ziel

In einer kleinen Region beweisen, dass Anbieter Inserate erstellen und Suchende darüber **tatsächlich
Kontakt aufnehmen**. Erst danach ausweiten. Die Plattform bleibt technisch für alle Kantone offen.

## Region und Umfang

- **Fokus:** Aargau, Basel-Landschaft, Basel-Stadt
- **Dauer:** 8–12 Wochen
- **Start-Angebot:** mindestens **30–50 aktive Inserate** in der Region, bevor Suchende eingeladen werden.
  Eine leere Plattform verliert Besucher sofort.

## Phase 1 – Anbieter gewinnen (Woche 1–4)

- 10–20 Anbieter persönlich ansprechen: Bekanntenkreis, Vereine, Handwerker, Nachhilfe, Leute mit
  Werkzeug/Anhänger/Festmaterial
- Beim ersten Inserat helfen (gute Titel, Fotos, Preis «Nach Absprache» ist ok)
- Kategorien mit erwartbarer Nachfrage priorisieren: Werkzeug, Fest/Party, Garten, Umzugshilfe, Nachhilfe

## Phase 2 – Suchende einladen (Woche 4–12)

- Lokale Kanäle: Gemeinde-/Quartiergruppen, Vereine, Schulen, schwarze Bretter (QR-Code auf
  `www.skillxchange.ch/listings?canton=AG` usw.)
- Kein bezahltes Marketing in der Beta

## Was gemessen wird (ohne Tracking-Tools)

Aus den eigenen Daten, z. B. monatlich per Admin-Bereich oder Firestore-Export:

| Kennzahl | Ziel nach 8 Wochen |
|---|---|
| Aktive Inserate in AG/BL/BS | ≥ 50 |
| Registrierte Anbieter | ≥ 25 |
| Kontaktanfragen pro Monat | ≥ 30 |
| Anteil Inserate mit ≥ 1 Anfrage | ≥ 30 % |
| Gesperrte/gemeldete Inserate | im Blick behalten |

## Feedback

- Kurze Rückfrage per E-Mail an die ersten Anbieter nach 2 und 6 Wochen
  (Was war schwierig? Kamen Anfragen? Haben sie zum Geschäft geführt?)
- Kontaktadresse `kontakt@skillxchange.ch` im Footer/Impressum

## Betrieb während der Beta

- Monitoring (UptimeRobot) und Fehler-IDs im Log beobachten
- Wöchentlich `cleanup.js --apply`, monatlich Backup und `npm audit`
- Moderation: neue Inserate in den ersten Wochen täglich kurz im Admin-Bereich durchsehen

## Entscheid nach der Beta

- **Weiter ausbauen**, wenn Inserate regelmässig Anfragen bekommen → weitere Kantone aktiv bewerben
- **Anpassen**, wenn Inserate kaum Anfragen bekommen → Kategorien/Region schärfen, Suche verbessern
- Mögliche nächste Funktionen (erst nach Bedarf): Übersicht erhaltener Anfragen im Dashboard,
  Favoriten, Bewertungen
