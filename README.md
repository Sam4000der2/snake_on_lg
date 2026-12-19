# Snake on LG

Ein modular aufgebautes Snake-Projekt für den **LG OLED55G49LS (G4, Modelljahr 2024)**.
Ziel: vollständig per TV-Fernbedienung spielen, offline als `.ipk` installieren
und sich gestalterisch an Nokia Snake III orientieren.

**Stand: 19.12.2026 – P0-Diagnose implementiert und lokal geprüft.**
Das Paket enthält eine steuerbare Bewegungsprobe, noch keinen Classic-Spielmodus
mit Früchten, Punkten oder Kollisionen. Die Installation auf dem echten TV steht aus.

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
```

- `check`: TypeScript, Modulgrenzen, zyklische Imports, JS-Syntax und Manifest.
- `test`: Node-Verhaltenstests, einschließlich Pause, Eingabe, Audio, Speicher und Paketformat.
- `test:browser`: echte Chromium-/Chrome-Prüfung inklusive lokaler Datei-URLs und Offline-Bedienung.
- `package`: baut `dist/` und erzeugt `release/de.local.snakeonlg_0.0.1_all.ipk`.

Browser-Tests verwenden vorhandenes Chrome/Chromium oder einen installierten
Playwright-Browser. Alternativer Pfad: Umgebungsvariable `BROWSER_EXECUTABLE`.
Falls kein Browser vorhanden ist: `npx playwright install chromium`.
Die Tests erzeugen ein Bildschirmbild unter `test-results/diagnostics.png`.

Die Paketierung verwendet Linux-Werkzeuge und erzeugt die standardmäßigen
IPK-Archive samt webOS-Metadaten. LGs CLI ließ sich hier wegen fehlenden
npm-Netzzugriffs nicht installieren. Ein Vergleich mit `ares-package` und die
tatsächliche TV-Installation bleiben offen. Falls eine CLI bereits im PATH steht,
ist alternativ `npm run package:ares` vorbereitet.

## Auf dem TV prüfen

Das erzeugte `.ipk` im webOS Dev Manager installieren und **Snake on LG** starten.
Details: [TV-Testplan](docs/TV-TESTPLAN.md).

- Steuerkreuz: Menüauswahl; während der Bewegungsprobe absolute Richtung.
- OK: Auswahl bestätigen; laufende Bewegung pausieren.
- Zurück: Unterseite verlassen; in der Bewegung Pause/Fortsetzen; am Hauptmenü Beenden-Dialog.
- Browser-Ersatz: Pfeile, Enter und Escape.
- Home/Fokusverlust hält die Probe und Audio an. Rückkehr setzt nicht automatisch fort.

Speicher-Testzähler und Stummschaltung sollen einen App-Neustart überstehen.
Die letzten Tastenevents werden sichtbar angezeigt. Tatsächliche Firmware,
TV-Tastenevents, Audiowiedergabe und Speicherpersistenz müssen am G4 geprüft werden.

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

Die Module unter `src/` bleiben getrennt: App-Controller, Eingabe, Zeitbasis,
Bewegungsmodell, Canvas, DOM-Menüs, Speicher, Audio und Plattform.
`npm run check` prüft erlaubte Importkanten und verbietet zyklische Abhängigkeiten.
Der eigentliche Spielkern folgt in **P1.1**; die P0-Bewegungsprobe ersetzt ihn nicht.

Lokales Git-Repository auf `main`, derzeit ohne Remote. Lizenz für eigenen Code
vor Veröffentlichung festlegen; Vorschlag MIT. Keine Spielquelltexte oder Assets
aus anderen Snake-Projekten übernommen.
