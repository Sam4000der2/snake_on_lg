# AGENTS.md

## Zweck und Einstieg

Dieses Repository plant und entwickelt **Snake on LG** für den
**LG OLED55G49LS (G4, Modelljahr 2024)**. Vollständige Bedienung mit der
Fernbedienung und spätere Installation einer `.ipk` über den webOS Dev Manager
sind zentrale Anforderungen.

Zu Beginn jeder Aufgabe lesen:

1. [PROJECT.md](PROJECT.md): Nutzerziel, Umfang und offene Annahmen.
2. [MEMORY.md](MEMORY.md): aktueller Stand und nächster Schritt.
3. [Roadmap](docs/ROADMAP.md) und die zur Aufgabe passenden technischen Dokumente.
4. Bei Fremdcode zusätzlich [Recherche](docs/RESEARCH.md) und [THIRD_PARTY.md](THIRD_PARTY.md).
5. Bei Originaltreue/Regeländerungen den [Snake-III-Vergleich](docs/SNAKE-III-3.07.2.md)
   lesen: Quellenstärke, Gerätevarianten und unbestätigte Zahlen nicht vermischen.

**Aktueller Stand (20.12.2026):** 0.5.0 baut die statisch geprüften Einzelspieler-
Mechaniken von Snake III 3.07.2 unabhängig nach. Zehn eigene Arenen × fünf Stufen,
sechs Specials/Pilz, Körperbiss/Brücken/Umschließen, Kameras und Positionshinweise.
Klassisch ist die Vorgabe. TV-Arcade bleibt umschaltbar. Spielstände pro Modus
über play/checkpoint.ts prüfen. Lokale Prüfungen und offene Geräteabnahme in MEMORY.md lesen.

## Arbeitsweise

- In diesem Repository arbeiten; die übergeordnete Arbeitsbereichs-README ist nur ein Wegweiser.
- Keine unaufgeforderten Änderungen an anderen Projekten oder globalen Werkzeuginstallationen.
- Kurze, verständliche deutsche Dokumentation; Codebezeichner und Commit-Betreff auf Englisch.
- UTF-8, LF, abschließender Zeilenumbruch, zwei Leerzeichen für JSON/TS/JS.
- Kleine, in sich verständliche Änderungen. Vorherigen Nutzerstand erhalten.
- Bei offenen Produktdetails mit den dokumentierten Annahmen weiterarbeiten, soweit unabhängig möglich.
- Exaktes TV-Modell ist bekannt; nicht erneut danach fragen. Farbige Nokia-Snake-III-Variante ist die Arbeitsreferenz; genaue Firmware und verbleibende Original-Randfälle bleiben offen.
- Nutzerpräzisierung: tatsächliches Nokia Snake III als Vergleich, Einzelspieler
  als Ziel; Mehrspieler aus dem Ausbau ausgenommen. Unbestätigte Nutzerlisten
  nicht als Auftrag für frei erfundene Originalregeln behandeln. JAR-Referenz,
  gelesene Spielhilfe und offene Detailprüfungen stehen in docs/SNAKE-III-3.07.2.md.
  Die alte Webrecherche ist historisch; ihre Pilzdeutung wird durch die JAR korrigiert.

## Technische Leitplanken

- Modularität ist eine ausdrückliche Nutzeranforderung, kein optionales Refactoring für später.
- Öffentliche Modulzugänge verwenden; keine zyklischen Imports oder Zugriffe in fremde Modul-Interna.
- Abhängigkeiten über kleine Schnittstellen übergeben; keine globalen Singletons oder zentrale Klasse für alle Aufgaben.
- Plattformziel webOS 24 / Chromium 108, neuere Versionen zusätzlich prüfen.
- Vorhanden: TypeScript, Canvas 2D, DOM-Menüs und esbuild; kein Frontend-Framework.
- `npm run check` prüft Importkanten in `scripts/check.mjs`; beim Ergänzen neuer Module die Regeln bewusst pflegen.
- Spielkern unabhängig von DOM, Uhr, Canvas, Speicher und webOS halten.
- `game` besitzt Rasterregeln/Ereignisse; `play` besitzt Countdown und Simulationstakt.
- Alle drei Modi verwenden denselben `game`-Kern. `levels` besitzt zehn eigene variable Arenen, 50 Stufen und Custom-Konfiguration; Regeln in docs/GAMEPLAY.md verbindlich pflegen.
- `play` besitzt Uhr, Bewegungsstopp und Effektzeit. Pilz hält Bewegung an, Uhr läuft; Pause hält alles. Abenteuer Standard mit Rückstoß und Tor, Entspannt mit Fruchtziel und Betäubung. Custom hat unabhängige Kollisionsregeln und Rundenziele. Nur Abenteuer darf die Kampagne freischalten. Körperbiss kürzt im Abenteuer, Mindestlängen-/Brückenrandfälle sind eigene TV-Regeln, siehe GAMEPLAY.md.
- `settings` enthält Tempo- und Steuerungskonstanten. Domänentypen kommen aus `game`, nicht aus der Diagnoseprobe.
- Fester Simulationstakt, begrenzter Richtungspuffer, deterministisch testbarer Zufall.
- Drei Steuerungen: Steuerkreuz, relative Zeigerbewegung mit Empfindlichkeit 1–5 und direktes Cursor-Folgen. Menüs in allen Modi per Steuerkreuz; OK/Zurück gemäß Spielregeln.
- Cursor-Folgen wählt pro Rasterzug eine legale Nachbarzelle zum Ziel. Kollisionsprüfung aus `game` wiederverwenden, keine doppelte Regelimplementierung im Adapter; keine Wegfindegarantie behaupten.
- Pointer-Adapter von Spielregeln trennen; skalierte Koordinaten normalisieren. Cursorwechsel, Pause und Lücken setzen die Bewegungsbasis zurück.
- Beim App-Wechsel pausieren; nach Rückkehr keine automatisch fortlaufende Runde.
- Richtungswiederholungen lösen keine weiteren Kurven aus; Halten/Loslassen steuert den optionalen Boost, Pause löscht ihn; Menüwiederholungen begrenzen. Alte OK-/Klick-Regressionen auch nach Controller-Wechsel erhalten.
- Build vollständig lokal paketierbar: relative Assetpfade, kein CDN oder Backend.
- Plattformzugriff auf `src/platform/` begrenzen; Browser-Vorschau ohne LG-Globals lauffähig halten.
- Draufsicht sowie Canvas-Softwareperspektive für Verfolger/Ego; reine Projektion und inverse Cursorabbildung in `camera`. Keine zusätzliche 3D-Engine. Ego regulär nach Stufe 5/Arena 10, alternativ per Profilcode.
- Keine Originalgrafiken, Audiodateien oder Level aus Snake III übernehmen.
- Farben/Muster, Vollbild und getrennte Musik-/Effektlautstärke speichern. Vollbild benötigt immer eine Rückkehrmöglichkeit per Remote und fallbackfähige Browser-API.
- Musik: gemeinfreie Greensleeves-Melodie, eigene Synthese/Begleitung; Nachweis in docs/MUSIC.md und THIRD_PARTY.md. Audio erst nach Nutzeraktion, veraltete Anfragen und Hintergrund vollständig stoppen.
- Gemeinsames Speicherformat v2 migriert Diagnose-v1. Migrations-/Fehlerfälle und Bestwerte pro Tempo bei Änderungen mitprüfen. `rulesVersion: 3` archiviert Bestwerte älterer Regeln einmalig; Archive nicht überschreiben.

## Befehle und Verifikation

Setup mit Node ab 22.18, npm und Linux GNU tar/ar; getestete Versionen siehe README.
Heute vorhanden und ausführbar:

```bash
npm ci
npm run dev
npm run check
npm test
npm run test:browser
npm run package
npm run release:prepare
```

`check` umfasst Typecheck, Modulgrenzen/Importzyklen, JS-Syntax und Manifest.
Tests laufen mit Node statt zusätzlichem Vitest; Browserprüfungen mit Playwright
und vorhandenem Chrome/Chromium. Abweichenden Browserpfad über `BROWSER_EXECUTABLE` setzen.
`npm run package:ares` ist eine optionale Alternative mit separat vorhandenem CLI;
der CLI-Vergleich wurde bisher nicht durchgeführt. Standardpaketierung nutzt GNU tar/ar.
`.npmrc` deaktiviert Lifecycle-Skripte, esbuild wird durch den echten Build geprüft.
Keine globalen Werkzeuge oder Browser ungefragt installieren.

Builds/Tests, die `dist/` neu erzeugen, nacheinander ausführen. In dieser verwalteten
Umgebung die npm-Prüfbefehle einzeln aufrufen: zusammengesetzte Shell-Kommandos
können andere Prozess-/Browserbeschränkungen erhalten. Fehler nicht als Erfolg werten.
`npm run dev` durfte hier Port 5173 nicht binden (`EPERM`); HTTP- und Datei-URL-
Browserprüfungen liefen im freigegebenen Testkontext erfolgreich. Dies ist kein
Nachweis eines gestarteten dauerhaften Vorschau-Servers.
Bei reiner Dokumentation lokale Links, Fakten, Status und Whitespace prüfen;
keine Implementierungstests nur für Dokumentationsänderungen anlegen.
Keine erfolgreichen Tests oder TV-Prüfungen behaupten, die nicht ausgeführt wurden.

Nach Implementierungsänderungen passende vorhandene Tests und Build ausführen.
Tests auf Verhalten konzentrieren: Kollisionsregeln, Eingabepuffer, Pause,
Frame-Unterbrechungen, voller Spielplan, defekter Speicher. Browser- und
Gerätetests gemäß [TV-Testplan](docs/TV-TESTPLAN.md) getrennt ausweisen.

## Reviews und Abschluss

Die übergeordnete `/home/sascha/Dokumente/AGENTS.md` verlangt zwei unabhängige
Codex-Subagent-Reviews vor Abschluss und Commit. Diese Vorgabe gilt auch hier:

1. Review der uncommitted changes auf Korrektheit, Wartbarkeit und passende Checks;
   Bericht `reviews/codex_code_review.md`.
2. Unabhängige Prüfung gegen Nutzerauftrag und Abnahmekriterien;
   Bericht `reviews/codex_verification.md`.

Beide Berichte müssen ausdrücklich **`0 Findings`** ausweisen. Bei Findings alle
beheben und beide Reviews erneut durchführen. Reviewer nicht durch Timeout
abbrechen; fehlgeschlagene Läufe wiederholen. Reviewer schreiben die Dateien
selbst; ihre stdout-Ausgabe nicht in Dateien umleiten. Reviewberichte mit Datum,
Prüfumfang und Grenzen im Repository halten.

Vor Abschluss `MEMORY.md` und betroffene Roadmap-Einträge aktualisieren.
Relevante Prüfungen und nicht ausgeführte Geräteprüfungen dokumentieren.
Erst nach diesen Schritten darf ein sinnvoller lokaler Commit erstellt werden.
Push oder Veröffentlichung nur bei entsprechendem Nutzerauftrag.

## Git, Fremdcode und Daten

- Eigenständiges Repository auf `main` mit `origin` unter `Sam4000der2/snake_on_lg`. GitHub-Veröffentlichung samt Release ausdrücklich beauftragt. Ablauf in docs/RELEASING.md.
- Vibe-Coding-Hinweis in README und Release Notes erhalten; erstes Release bis TV-Abnahme als Pre-release ausweisen.
- Keine destruktiven Git-Befehle, fremden Änderungen verwerfen oder History umschreiben.
- Keine Passphrasen, SSH-Schlüssel, TV-Zugänge oder private Netzwerkkonfiguration committen.
- `dist/`, `release/`, `.ipk`, Abhängigkeiten und lokale Testergebnisse nicht committen.
- Bei jeder Code-/Assetübernahme Quelle, Commit-ID, Originalpfad, Lizenztext und Änderungen erfassen.
- Den konkreten Dateiheader zusätzlich zur Repository-Lizenz prüfen; bekannte Widersprüche stehen in der Recherche.
- Vor öffentlicher Verteilung eigene Projektlizenz festlegen und Fremdhinweise im Paket mitliefern.
