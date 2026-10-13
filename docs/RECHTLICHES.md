# Rechtliche Punkte vor dem Beta-Start – Checkliste für die Prüfung

> **Wichtig:** Dieses Dokument ist **keine Rechtsberatung**. Es sammelt die Fragen, die eine
> Fachperson (z. B. Anwältin/Anwalt mit Schwerpunkt Datenschutz/IT, Rechtsberatung eines Verbands,
> Beratungsstelle für Vereine) vor dem öffentlichen Start klären sollte. Die Texte in der App
> (Impressum, Datenschutz, AGB) sind **Entwürfe**.

## Was technisch bereits umgesetzt ist

- Datenminimierung: öffentlich nur «Vorname N.», Kanton und optional Telefon; kein Wohnort, keine E-Mail.
- Löschfristen automatisiert (Kontaktanfragen 90 Tage, gelöschte Inserate 30 Tage, unbestätigte Konten
  30 Tage, Tokens nach Ablauf) – `server/src/maintenance/cleanup.js`.
- Konto-Löschung durch die betroffene Person selbst (inkl. Inserate, Bilder, erhaltene Anfragen).
- Keine Tracking- oder Werbe-Cookies, keine Analyse-Dienste, Schriften selbst gehostet.
- Bilder: Standort-/Kameradaten (EXIF) werden vor dem Upload entfernt, Bilder mit EXIF abgelehnt.
- Passwörter nur als bcrypt-Hash, Zugriffs-Log ohne IP-Adressen.
- Moderation: Admin kann Inserate sperren und Konten sperren (Inserate werden dann ausgeblendet).

## Offene Fragen zur Prüfung

### Betreiber und Impressum
1. Wer betreibt die Plattform rechtlich: Privatperson, einfache Gesellschaft oder Verein?
   (Haftung, Vertragspartner gegenüber Hostpoint/Google, Angaben im Impressum)
2. Welche Angaben sind im Impressum nötig (UWG Art. 3 Abs. 1 lit. s gilt für Online-Angebote;
   gilt das für eine nicht gewinnorientierte Plattform ohne eigene Verkäufe)?
   → Platzhalter in `client/src/config/site.js` ausfüllen.

### Datenschutz (DSG / revDSG)
3. Ist die Datenschutzerklärung (`client/src/pages/PrivacyPage.jsx`) vollständig und korrekt
   (Art. 19 ff. DSG: Identität, Zwecke, Empfänger, Bekanntgabe ins Ausland)?
4. **Bekanntgabe ins Ausland:** Google (Firebase) und ggf. der Server-Anbieter. Welche Garantien sind
   nötig bzw. genügen (z. B. Swiss-U.S. Data Privacy Framework, Standardvertragsklauseln)? Hängt vom
   tatsächlichen **Speicherort** der Firestore-Datenbank ab (siehe `docs/DEPLOYMENT.md`, Abschnitt 2).
5. Auftragsbearbeitungsverträge (AVV/DPA): Google Cloud/Firebase, Hostpoint, Server-Anbieter –
   welche müssen aktiv abgeschlossen bzw. akzeptiert werden?
6. Sind die Löschfristen angemessen? Braucht es ein Verzeichnis der Bearbeitungstätigkeiten
   (bei kleinen Organisationen oft nicht, aber zu bestätigen)?
7. Meldepflicht bei Datenschutzverletzungen (Art. 24 DSG): Ablauf festlegen (wer prüft, wer meldet an den EDÖB).
8. Ab welchem Alter dürfen Personen ein Konto eröffnen? Braucht es eine Altersangabe?

### AGB und Plattform-Haftung
9. AGB (`client/src/pages/TermsPage.jsx`, derzeit Platzhalter) überarbeiten, u. a. zu:
   - Rolle der Plattform als reine Vermittlerin, keine Vertragspartei
   - Pflichten der Anbieter (wahre Angaben, Bewilligungen, Versicherungen, Steuern)
   - Verbotene Inhalte und Angebote, Moderation, Sperrung von Konten und Inseraten
   - Rechte an hochgeladenen Bildern (Anbieter garantiert, die Rechte zu besitzen)
   - Haftungsausschluss/-begrenzung im zulässigen Rahmen
   - Änderungen der AGB und Kündigung/Löschung
10. Wie mit Meldungen über rechtswidrige Inserate umgehen (Meldeweg, Reaktionszeit)?
11. Gewerbliche Anbieter: Gibt es Informationspflichten (z. B. Preisangaben inkl. MWST,
    Preisbekanntgabeverordnung)? Sollen gewerbliche Anbieter darauf hingewiesen werden?
12. Vermietung von Fahrzeugen/Anhängern und handwerkliche Dienstleistungen (z. B. Elektroarbeiten):
    Sollen Anbieter auf Bewilligungspflichten hingewiesen werden?

### Bilder
13. Hinweis nötig, dass auf Bildern keine erkennbaren Dritten ohne Einwilligung abgebildet sein dürfen?
14. Das Bild der Startseite (`client/src/assets/img/hero-person.png`) stammt aus einem kommerziellen
    Theme und ist ein **Platzhalter** – vor der Veröffentlichung durch ein Bild mit klarer Lizenz ersetzen.

## Nach der Prüfung

- Platzhalter in `client/src/config/site.js` ausfüllen
- Region und Anbieter in der Datenschutzerklärung eintragen
- AGB-Text ersetzen, Hinweis «Platzhalter» entfernen
- `LEGAL_UPDATED` in `client/src/config/site.js` aktualisieren
