# Snake on LG

Ein modular aufgebautes Snake-Projekt für den **LG OLED55G49LS (G4, Modelljahr 2024)**.
Ziel: vollständig per TV-Fernbedienung spielen, offline als `.ipk` installieren
und sich gestalterisch an Nokia Snake III orientieren.

**Stand: 19.12.2026 – Classic 0.1.0 ist spielbar und lokal geprüft.**
Früchte sammeln, wachsen, Wänden und dem eigenen Körper ausweichen und den Bestwert
verbessern. Drei Tempi, Countdown, Pause und Neustart sind vorhanden. Die Installation
und Abnahme auf dem echten TV stehen aus.

**Vibe Coding:** Dieses Projekt entsteht im Dialog mit dem Nutzer mit **OpenAI
Codex**. Planung, Code, Dokumentation und Tests wurden mit KI-Unterstützung
erstellt. Automatisierte Checks und dokumentierte Reviews begleiten die Arbeit;
die Geräteabnahme steht weiterhin aus. Eigenständiges Fanprojekt ohne Verbindung
zu LG oder Nokia, unter [MIT-Lizenz](LICENSE).

GitHub-Veröffentlichung und erstes Release sind beauftragt und vorbereitet;
aktuell blockiert der GitHub-Netzzugriff die Veröffentlichung.
[Release Notes 0.1.0](docs/releases/v0.1.0.md),
[Installationsanleitung](docs/INSTALL.md) und [Veröffentlichungsablauf](docs/RELEASING.md).

## Starten

Benötigt: Node.js ab 22.18, npm; für die Paketierung unter Linux GNU `tar` und `ar`.
Geprüfte Umgebung: Node 22.21.1 / npm 11.21.1.

```bash
npm ci
npm run dev
```

Browser-Vorschau: **http://127.0.0.1:5173**. Änderungen an `src/` und `public/`
werden neu gebaut; danach den Browser neu laden. Der Server lauscht standardmäßig
nur lokal und liefert ausschließlich die gebaute App aus.
In der verwalteten Agent-Umgebung wurde das direkte Binden von Port 5173 mit
`EPERM` blockiert. Die Browser-Testumgebung konnte denselben Server erfolgreich
starten. Alternativ lässt sich nach `npm run build` die Datei `dist/index.html`
direkt öffnen; auch dieser Startweg ist getestet.

`.npmrc` deaktiviert Dependency-Lifecycle-Skripte. Die fest versionierten
Entwicklungswerkzeuge benötigen sie hier nicht; der Build prüft esbuild praktisch.
Es werden keine globalen Werkzeuge oder TV-Zugänge eingerichtet.

## Prüfen und paketieren

```bash
npm run check
npm test
npm run test:browser
npm run package
npm run release:prepare
```

- `check`: TypeScript, Modulgrenzen, zyklische Imports, JS-Syntax und Manifest.
- `test`: Node-Verhaltenstests für Spielkern, Richtungspuffer, Countdown, Controller, Speicher und Paketformat.
- `test:browser`: echte Chromium-/Chrome-Prüfung inklusive lokaler Datei-URLs und Offline-Bedienung.
- `package`: baut `dist/` und erzeugt `release/de.local.snakeonlg_0.1.0_all.ipk`.
- `release:prepare`: baut das Paket samt Installationsanleitung, Release Notes und SHA-256-Prüfsummen.

Browser-Tests verwenden vorhandenes Chrome/Chromium oder einen installierten
Playwright-Browser. Alternativer Pfad: Umgebungsvariable `BROWSER_EXECUTABLE`.
Falls kein Browser vorhanden ist: `npx playwright install chromium`.
Die Tests erzeugen Bildschirmbilder unter `test-results/classic.png` und
`test-results/diagnostics.png`. Classic-Timer werden dabei gezielt mit Playwright
Clock gesteuert; die Browserläufe ersetzen keinen TV-Test.

Die Paketierung verwendet Linux-Werkzeuge und erzeugt die standardmäßigen
IPK-Archive samt webOS-Metadaten. LGs CLI ließ sich hier wegen fehlenden
npm-Netzzugriffs nicht installieren. Ein Vergleich mit `ares-package` und die
tatsächliche TV-Installation bleiben offen. Falls eine CLI bereits im PATH steht,
ist alternativ `npm run package:ares` vorbereitet.

## Auf dem TV prüfen

Das erzeugte `.ipk` im webOS Dev Manager installieren und **Snake on LG** starten.
Details: [TV-Testplan](docs/TV-TESTPLAN.md).

- Steuerkreuz: Menüauswahl; im Standardmodus absolute Spielrichtung.
- Optional „Zeigerbewegung“: Zeiger im Spielfeld kurz in die gewünschte Richtung bewegen.
- OK: Auswahl bestätigen; laufendes Spiel oder Countdown pausieren.
- Zurück: Unterseite verlassen; im Spiel Pause/Fortsetzen; am Hauptmenü Beenden-Dialog.
- Browser-Ersatz: Pfeile, Enter und Escape.
- Home/Fokusverlust hält Runde und Audio an. Rückkehr setzt nicht automatisch fort.

Jede Frucht gibt 10 Punkte und ein Segment. Wände oder der Körper beenden die
Runde. Direktes Umdrehen ist gesperrt; zwei schnelle gültige Kurven werden in
Reihenfolge ausgeführt. Start und Fortsetzen beginnen mit 3–2–1. Neustart oder
Hauptmenü aus einer laufenden Runde benötigen eine Bestätigung.

Unter „Einstellungen“ wechselt OK das Tempo: Leicht (250 ms), Normal (180 ms),
Schnell (130 ms). Bestwerte bleiben getrennt je Tempo erhalten.

„Steuerung“ wechselt zwischen Steuerkreuz und relativer Zeigerbewegung. Die
Zeiger-Empfindlichkeit ist in fünf Stufen einstellbar: 1 benötigt größere,
5 kleinere Bewegungen; Standard 3. Nach Zeiger-Eintritt oder Wiedererscheinen
setzt die erste Position nur die Ausgangsbasis. Der sichtbare Zeiger muss innerhalb
des Spielfelds bleiben. Beide Einstellungen werden gespeichert, Menüs bleiben
mit dem Steuerkreuz bedienbar. Klick auf das Spielfeld pausiert ebenfalls.

Die bisherigen Diagnosefunktionen sind über „TV-Diagnose“ erreichbar; „Zum Spiel“
oder Zurück im Diagnose-Hauptmenü kehrt zu Classic zurück. Dort stehen auch
Testton, Geräteinfo, Speicher-Testzähler und die Tasteneventanzeige bereit.
Bestwerte, Tempo und Stummschaltung werden gemeinsam gespeichert; vorhandene
P0-Daten werden übernommen. Bei nicht verfügbarem Speicher bleibt die Sitzung spielbar.
Tatsächliche Firmware, TV-Tastenevents und Persistenz müssen am G4 geprüft werden.

## Orientierung und Weiterarbeit

| Datei | Inhalt |
| --- | --- |
| [PROJECT.md](PROJECT.md) | Produktziel, Spielkonzept, Umfang und offene Fragen |
| [AGENTS.md](AGENTS.md) | Arbeitsregeln und verbindlicher Reviewprozess |
| [MEMORY.md](MEMORY.md) | Übergabe und konkrete nächste Schritte |
| [Roadmap](docs/ROADMAP.md) | Status, Abhängigkeiten und Abnahmekriterien |
| [Architektur](docs/ARCHITECTURE.md) | Module, Schnittstellen und Build |
| [Recherche](docs/RESEARCH.md) | Plattformquellen und Open-Source-Entscheidung |
| [Fremdbestandteile](THIRD_PARTY.md) | Abhängigkeiten und Übernahmestatus |
| [Veröffentlichung](docs/RELEASING.md) | GitHub-Zugang, CI und Release mit IPK |

Die Module unter `src/` bleiben getrennt: reiner Spielkern (`game`), Spielsitzung
mit Zeitsteuerung (`play`), Eingabe, App-Controller, Canvas, DOM-Menüs, Speicher,
Audio und Plattform. Die P0-Bewegungsprobe bleibt ein eigenständiges Diagnosemodell.
`npm run check` prüft erlaubte Importkanten und verbietet zyklische Abhängigkeiten.
Als Nächstes folgen die Geräteabnahme und P2-Gestaltung/Sound. Das lokale Ergebnis
ist im [Classic-Prüfprotokoll](docs/test-runs/2026-12-19-classic.md) dokumentiert.

Lokales Git-Repository auf `main`, derzeit ohne Remote. Eigener Code unter MIT;
Lizenztext und Fremdhinweise werden im IPK mitgeliefert. Keine Spielquelltexte
oder Assets aus anderen Snake-Projekten übernommen.
