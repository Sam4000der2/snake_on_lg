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

**Aktueller Stand:** ausschließlich Planung. Kein Spielcode, keine npm-Skripte,
kein `.ipk`. Das Vorhandensein einer geplanten Funktion ist kein Implementierungsnachweis.
Nutzerauftrag dieser ersten Etappe ist Planung und Repository-Einrichtung.

## Arbeitsweise

- In diesem Repository arbeiten; die übergeordnete Arbeitsbereichs-README ist nur ein Wegweiser.
- Keine unaufgeforderten Änderungen an anderen Projekten oder globalen Werkzeuginstallationen.
- Kurze, verständliche deutsche Dokumentation; Codebezeichner und Commit-Betreff auf Englisch.
- UTF-8, LF, abschließender Zeilenumbruch, zwei Leerzeichen für JSON/TS/JS.
- Kleine, in sich verständliche Änderungen. Vorherigen Nutzerstand erhalten.
- Bei offenen Produktdetails mit den dokumentierten Annahmen weiterarbeiten, soweit unabhängig möglich.
- Exaktes TV-Modell ist bekannt; nicht erneut danach fragen. Firmware und genaue Snake-III-Variante sind offen.

## Technische Leitplanken

- Modularität ist eine ausdrückliche Nutzeranforderung, kein optionales Refactoring für später.
- Öffentliche Modulzugänge verwenden; keine zyklischen Imports oder Zugriffe in fremde Modul-Interna.
- Abhängigkeiten über kleine Schnittstellen übergeben; keine globalen Singletons oder zentrale Klasse für alle Aufgaben.
- Plattformziel webOS 24 / Chromium 108, neuere Versionen zusätzlich prüfen.
- Geplant: TypeScript, Canvas 2D, DOM-Menüs, esbuild; kein Frontend-Framework nötig.
- Spielkern unabhängig von DOM, Uhr, Canvas, Speicher und webOS halten.
- Fester Simulationstakt, begrenzter Richtungspuffer, deterministisch testbarer Zufall.
- Absolute Steuerung per Steuerkreuz; OK und Zurück kontextabhängig gemäß Projektplan.
- Beim App-Wechsel pausieren; nach Rückkehr keine automatisch fortlaufende Runde.
- Build vollständig lokal paketierbar: relative Assetpfade, kein CDN oder Backend.
- Plattformzugriff auf `src/platform/` begrenzen; Browser-Vorschau ohne LG-Globals lauffähig halten.
- Erst Draufsicht mit räumlicher 2D-Gestaltung. Neue 3D-Engine nicht beiläufig einführen.
- Keine Originalgrafiken, Audiodateien oder Level aus Snake III übernehmen.

## Befehle und Verifikation

Heute vorhanden und ausführbar:

```bash
git status --short --branch
git diff --check
git log -1 --oneline
```

Es gibt aktuell **keine** Lint-, Typecheck-, Build- oder Spieltests. Bei Änderungen
an Dokumenten lokale Links, Fakten, Statuskonsistenz und Whitespace kontrollieren.
Keine Implementierungstests nur für Dokumentationsänderungen anlegen.

Geplante npm-Befehle erst nach P0.1 verwenden und hier als tatsächlich verfügbar
eintragen. Versionen dann bewusst wählen, Lockfile einchecken und `npm ci` prüfen.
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

- Eigenständiges Repository auf `main`; aktuell kein Remote und kein externer Host festgelegt.
- Keine destruktiven Git-Befehle, fremden Änderungen verwerfen oder History umschreiben.
- Keine Passphrasen, SSH-Schlüssel, TV-Zugänge oder private Netzwerkkonfiguration committen.
- `dist/`, `release/`, `.ipk`, Abhängigkeiten und lokale Testergebnisse nicht committen.
- Bei jeder Code-/Assetübernahme Quelle, Commit-ID, Originalpfad, Lizenztext und Änderungen erfassen.
- Den konkreten Dateiheader zusätzlich zur Repository-Lizenz prüfen; bekannte Widersprüche stehen in der Recherche.
- Vor öffentlicher Verteilung eigene Projektlizenz festlegen und Fremdhinweise im Paket mitliefern.
