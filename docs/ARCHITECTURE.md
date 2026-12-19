# Architektur und Ausbauplan

Stand: 19.12.2026. **Classic 0.1.0 und P0-Diagnose implementiert; Adventure bleibt
geplant.** Verbindliche Produktziele: [PROJECT.md](../PROJECT.md).

Vorhandene Module: `game`, `play`, `settings`, `app`, `input`, `loop`, `probe`,
`render`, `ui`, `platform`, `storage`, `audio`. `game` besitzt Rasterregeln,
`play` Countdown/Takt und den Richtungspuffer, `settings` Tempo und Steuerungsoptionen.
`probe` bleibt ein getrenntes Bewegungsmodell für die Diagnose.
Die Controller erhalten View-, Zeichen-, Speicher-, Audio- und Plattform-Ports
von `main.ts`. Die erlaubten Importkanten und Zyklen prüft `scripts/check.mjs`.

## Grundentscheidungen

| Entscheidung | Begründung / Grenze |
| --- | --- |
| Paketierte HTML/CSS/JavaScript-App | Direkter Weg zu lokalem `.ipk`, offline nutzbar |
| TypeScript für die Implementierung | Explizite Typen für Zustand, Richtung, Level und Plattformadapter |
| Canvas 2D für das Spielfeld, DOM für Menüs/HUD | Einfache Grafikpipeline und nachvollziehbare Fokusnavigation |
| Kleine eigene Engine, optionale geprüfte OSS-Bestandteile | Remote-Regeln und Tests sauber abbildbar; kein ungeklärter Komplettfork |
| esbuild-Bundle als klassisches IIFE-Skript, Target `chrome108` | Keine ESM-Ladevoraussetzung oder dynamische Imports bei lokaler Paketinstallation |
| Keine Produktionsabhängigkeit als Ausgangspunkt | Wenig Laufzeitaufwand; lokale Plattformbibliothek nur bei Bedarf |
| FHD-Canvas und feste Draufsicht | Lesbare Richtungssteuerung; 3D-Verfolgerkamera bleibt separate Erweiterung |

## Module und Abhängigkeiten

```mermaid
flowchart LR
  Remote[Remote oder Tastatur] --> Input[Eingabeadapter]
  Input --> App[App-Zustand und Menüs]
  App --> Play[Spielsitzung und Takt]
  Play --> Engine[Reiner Snake-Kern]
  Engine --> Renderer[Canvas-Renderer]
  App --> Platform[webOS- und Browseradapter]
  App --> Storage[Lokaler Speicher]
  App --> Audio[Audioadapter]
```

Der Kern importiert keinen anderen gezeigten Adapter. Renderer und Menüs lesen
Zustand; Eingaben werden als Aktionen angewendet. Abhängigkeiten wie Zufall
werden dem Kern von außen übergeben. So bleiben Regeln ohne TV oder Browser testbar.

## Modulverträge und Erweiterbarkeit

**Modularität ist ausdrücklich vom Nutzer gefordert.** Eine reine Aufteilung in
Dateien genügt nicht: Zuständigkeiten und erlaubte Abhängigkeiten gehören zum Entwurf.
Es bleibt ein einzelnes Projekt; separate Pakete oder ein Monorepo sind dafür nicht nötig.

| Modul | Öffentliche Aufgabe / Schnittstelle | Darf nicht voraussetzen |
| --- | --- | --- |
| `game` | Spiel anlegen, einen Rasterzug ausführen, Zustand und Domänenereignisse liefern | DOM, Canvas, Uhr, Audio, Storage, webOS |
| `play` | Countdown, feste Zeitschritte, Pause/Fortsetzen und Turn-Puffer koordinieren | DOM, Storage, Canvas, Plattform |
| `settings` | Tempo-Namen, Intervalle, Steuerungsarten und Empfindlichkeit bereitstellen | Laufzeitdienste oder Spielzustand |
| `input` | Remote-/Tastaturereignisse in Aktionen übersetzen, Richtungspuffer anbieten | Zeichnung, Score-Persistenz, konkrete Menüelemente |
| `render` | Unveränderlichen Spielzustand mit Layout/Theme zeichnen | Regeln verändern, Remote-Tasten auswerten, Daten speichern |
| `ui` | Sichtbaren Fokus und Navigation verwalten, Benutzeraktionen melden | Direkte Mutation von Schlange, Loop oder Speicher |
| `platform` | Sichtbarkeit, System-Back und Browser-Ersatz über denselben Vertrag liefern | Spiel- oder Levelregeln |
| `storage` | Versionierte Einstellungen/Bestwerte laden und speichern | DOM, Canvas, laufende Simulation |
| `audio` | Fachliche Soundereignisse abspielen, Mute/Pause verwalten | Eigene Spielregeln oder direkte Kontrolle der Runde |
| `levels` | Typisierte Daten und validierbare Karten liefern | Renderer, Plattform-APIs |
| `app` / `loop` | Module verdrahten, App-Zustand und Zeitbasis koordinieren | Selbst nochmals Kollisions-, Frucht- oder Zeichenlogik implementieren |

Implementierter Kernvertrag: `createGame(config, rng)` erstellt den Zustand;
`step(state, turn, rng)` liefert einen neuen Zustand plus Ereignisse wie
`foodEaten`, `gameOver` oder `boardCompleted`. TypeScript-Typen liegen unter
`game/index.ts`. Nur `game` besitzt die Spielregeln; andere Module bekommen
unveränderliche Sichten. Der Renderer kann deshalb später ersetzt werden,
ohne Eingaberegeln oder webOS-Anbindung zu ändern.

Jedes Modul bündelt seine öffentliche API in `index.ts`, sobald es mehrere
Implementierungsdateien besitzt. Andere Module importieren über diese API,
nicht aus privaten Unterdateien. Keine zyklischen Imports. Gemeinsame fachliche
Typen gehören zum Spielkern; TV-Tastencodes bleiben beim Eingabeadapter.
Kleine Verträge wie `RandomSource`, `StoragePort` und `PlatformPort` ermöglichen
gezielte Test-Doubles. Abhängigkeiten in `main.ts` übergeben; keine versteckten
globalen Service-Zugriffe und keine Sammeldatei für beliebige Hilfsfunktionen.

Modulgrenzen mit Kern-Verhaltenstests und wenigen Adapter-Vertragstests prüfen.
Ein Browseradapter muss denselben App-Controller wie der TV verwenden können.
Adventure ergänzt Regeln/Kartendaten im Kern und eigene UI-Zustände; dafür darf
kein Fork der kompletten Anwendung entstehen. Zusätzliche Abstraktionen erst
einführen, wenn die konkrete Erweiterung sie benötigt.

Struktur nach 0.1.0; mit „geplant“ markierte Verzeichnisse folgen später:

```text
src/
  main.ts             # Verdrahtung
  app/                # App-Controller und Zustandsübergänge
  loop/               # Zeitbasis, Takt und Unterbrechungserkennung
  probe/              # Reines P0-Bewegungsmodell
  game/               # Zustand, step, Kollision, Fruchtwahl, gemeinsame Rastertypen
  play/               # Countdown, Rastertakt, Pause und Spielsitzung
  settings/           # Tempo-Typen, Namen und Intervalle
  input/              # Tastencodes, Aktionen, Richtungspuffer, Pointer-Adapter
  render/             # Canvas-Zeichnung und Koordinatenabbildung
  ui/                 # Menüs, Fokus, Dialoge, HUD
  platform/           # Back, Sichtbarkeit, optionale LG-Bibliothek
  storage/            # Versionierte Einstellungen und Bestwerte
  audio/              # Freigabe nach Nutzeraktion, Mute, Hintergrund-Stopp
  levels/             # Geplant P3: geprüfte Adventure-Karten
public/
  index.html          # Lädt ./app.js und lokale Styles
  appinfo.json        # Manifest, App-ID, Version, Iconpfad
  styles.css          # TV-Oberfläche; Icon erzeugt scripts/icon.mjs
scripts/              # Build, Paketierung und spätere Paketvalidierung
tests/                # Verhaltenstests; ggf. Browsertests
dist/                 # Erzeugte vollständige Web-App; nicht versionieren
release/              # Erzeugte .ipk; nicht versionieren
```

## App-Zustand und Pause

Classic trennt UI-Route und Spielphase: UI-Routen `home`, `game`, `settings`,
`help`, `discard`, `exit`; Spielphasen `idle`, `ready`, `playing`, `paused`, `over`.
`ready` umfasst den Countdown; erst nach dessen Ende und einem vollen Zugintervall
bewegt sich die Schlange. Verwerfen-Dialoge liegen über der pausierten Sitzung.

Die Diagnose verwendet `home`, `motion`, `storage`, `audio`, `info`, `exit`
plus ein Bewegungsflag. Pause setzt dort die Zeitbasis zurück; Fortsetzen erfolgt
direkt ohne Countdown. Der Moduswechsel verwirft keine laufende Classic-Runde:
Diagnose lässt sich nur vom Hauptmenü aus öffnen. Rückkehr lädt gemeinsame Daten
neu und invalidiert das jeweilige DOM-Menü. Nur der aktive Controller erhält RAF-Ticks.
Ein gehaltenes OK/Back bleibt bis zum Loslassen gesperrt, auch über einen
Menüwechsel hinweg. Hintergrundwechsel leert den Tastenzustand.

Ein zentraler Controller entscheidet über Aktionen. Öffnen der Pause friert
Simulation und Countdown ein, leert Eingabepuffer und hält Audio an. Rückkehr aus
dem Hintergrund führt zu `paused`; ein bestätigtes Fortsetzen startet einen neuen
Countdown. Kein automatischer Neustart, keine Nachholbewegungen.

`visibilitychange` und Fokusverlust beobachten; Relaunch darf keine zweite
Game-Loop oder weitere Eventhandler anlegen. Ein zum Hintergrundwechsel gehörender
Fokusverlust wird idempotent behandelt. Anzeigen von Systemoberflächen und Rückkehr
vom Home-Menü auf echter Hardware prüfen.

## Regeln für Simulation und Eingaben

- Integer-Rasterkoordinaten, genau ein Rasterzug pro Simulationstakt.
- `requestAnimationFrame` zeichnet; ein Akkumulator steuert Rasterzüge unabhängig von 60/120 Hz.
- Nach Frame-Lücken über 250 ms automatisch pausieren und Zeitbasis zurücksetzen; keine große Aufholschleife. Diesen Startwert am TV prüfen.
- Höchstens zwei noch nicht ausgeführte Kurven puffern. Pro Rasterzug höchstens eine konsumieren.
- Neue Richtung gegen das letzte gepufferte Ziel prüfen, sonst gegen die aktuelle Bewegungsrichtung. Duplikate und 180°-Wenden verwerfen.
- Beispiel: Bewegung rechts, schnell oben und links drücken → oben im nächsten Zug, links im übernächsten. Rechts → links wird ignoriert.
- Bei vollem Puffer weitere Richtungen ignorieren. Pause/Reset leert ihn.
- Im Spiel Richtungs-Repeats ignorieren; geradeaus laufen benötigt keine wiederholten Events. OK/Back gegen Wiederholung und doppeltes Klickereignis absichern.
- Menüs dürfen gehaltene Pfeile kontrolliert wiederholen; getrennt von Spielkurven behandeln.
- Nur tatsächlich behandelte Tasten am Standardverhalten hindern; Betriebssystemtasten nicht abfangen.
- Freigewordene Schwanzzelle ist beim Zug ohne Wachstum betretbar. Bei Wachstum bleibt die Zelle belegt.
- Frucht aus endlicher Liste freier Zellen wählen; keine unbeschränkte Zufallsschleife. Volles Feld beendet die Runde mit Erfolg.
- Adventure später zusätzlich auf erreichbare freie Zellen und erreichbaren Ausgang prüfen.

## Plattform und lokale Daten

Die Eingabequelle ist pro Profil wählbar: `dpad` (Default) oder `pointer`.
`input/pointer.ts` trennt reine Gestenerkennung von DOM-Ereignissen. Relative
`mousemove`-Deltas innerhalb des Canvas werden auf dessen logische Pixel
normalisiert; fünf Schwellen 48/36/24/16/10 und Dominanzfaktor 1,2 reduzieren
Zittern und diagonale Mehrdeutigkeit. Diese Startwerte müssen am TV abgestimmt werden.
Ein Event gibt höchstens eine Richtung an denselben Turn-Puffer weiter.
Keine Richtung zum absoluten Zielpunkt und keine Rohdaten des Bewegungssensors.

Pointer ist nur während `playing` aktiv. Bei Ein-/Austritt, Resize, Pause,
Empfindlichkeitswechsel, Zeitlücke über 250 ms oder Cursor-Wechsel wird die Basis
verworfen. Plattformereignisse `cursorStateChange` und `webOSMouse` setzen nur
die Geste zurück; ein Cursorwechsel allein pausiert das Spiel nicht.
Die erste neue Position lenkt nicht. Steuerkreuz-Navigation in Menüs bleibt
unabhängig vom gewählten Spielmodus erhalten. OK/Klick-Deduplizierung gilt auch
für den neuen Canvas-Klick zum Pausieren.

Back-Steuerung über `disableBackHistoryAPI: true`. In Menüs zurücknavigieren,
in laufender Bewegung pausieren. P0 verwendet am Hauptmenü einen eigenen
Bestätigungsdialog und anschließend auf dem TV `window.close()`, wie in der
[LG-Anleitung](https://webostv.developer.lge.com/develop/guides/back-button) beschrieben.
Die Browser-Vorschau zeigt einen Hinweis zum Schließen des Tabs. Dadurch ist
keine zusätzliche LG-SDK-Bibliothek nötig. Echte TV-Funktion bleibt zu prüfen.

`localStorage` hinter einem Adapter mit `try/catch`, Schema-Version und
Validierung. Aktuell Schema 2 unter `snake-on-lg.settings.v2`: Diagnosezähler,
Mute, Tempo, Steuerungsart, Zeiger-Empfindlichkeit und drei Bestwerte. Bei älteren
gültigen v2-Daten ergänzen fehlende Steuerungsfelder `dpad`/3; explizit ungültige
Werte werden abgewiesen. Bei fehlendem neuen Schlüssel werden gültige
P0-Daten aus `snake-on-lg.diagnostics.v1` übernommen; der alte Schlüssel bleibt
unverändert. Neue Bestwerte werden bei Verbesserung gespeichert, Einstellungen
bei Änderung; nicht pro Frame. Keine laufenden Runden speichern.
Defekte/unbekannte Werte auf Defaults zurücksetzen. Bei Schreibfehlern hält der
geteilte Adapter Werte in dieser Sitzung vor, auch bei Diagnose-/Classic-Wechseln.

Audio wird erst nach Nutzeraktion freigegeben. Mute speichern, Audio bei Pause
oder Hintergrundwechsel anhalten. Spiel muss auch bei Audiofehlern funktionieren.

## Build und Toolchain

Geprüft: Node 22.21.1, npm 11.21.1; Mindestversion Node 22.18 für native
TypeScript-Ausführung in Tests. Projektlokal fixiert: TypeScript 5.8.3,
esbuild 0.28.2, Playwright 1.63.0. Tests nutzen Nodes Runner statt zusätzlichem Vitest.
Lockfile und frische Installation mit `npm ci` wurden offline aus lokalem Cache geprüft.
`.npmrc` deaktiviert Dependency-Lifecycle-Skripte; der Build prüft esbuild praktisch.

Vorhandene Befehle:

| Befehl | Verhalten |
| --- | --- |
| `npm ci` | Reproduzierbare lokale Dev-Abhängigkeiten aus Lockfile installieren |
| `npm run dev` | Browser-Vorschau über lokalen HTTP-Server |
| `npm run check` | Typecheck, Modulgrenzen, Importzyklen, JS-Syntax und Manifestprüfungen |
| `npm test` | Node-Verhaltenstests ohne Watch-Modus, inklusive deterministischem Paketformat-Test |
| `npm run test:browser` | Browser-Abläufe über HTTP und lokale Datei-URLs, Offline-Probe und Screenshot |
| `npm run build` | `dist/` mit IIFE-Skript, relativen Pfaden und vollständigen Assets erzeugen |
| `npm run package` | Build prüfen, `.ipk` mit Linux GNU tar/ar in `release/` erzeugen |
| `npm run release:prepare` | Paket neu bauen, Anleitung/Release Notes kopieren und SHA256SUMS erzeugen |
| `npm run package:ares` | Optionale Paketierung mit separat vorhandener LG-CLI; noch nicht ausgeführt |

Build enthält `appinfo.json`, `index.html`, Styles, Script und alle Assets.
Festgelegte App-ID: `de.local.snakeonlg`; frühere Diagnoseversion `0.0.1`, aktuelle
Classic-Version `0.1.0`. App-ID für Updates stabil halten.

Die LG-CLI ist mangels npm-Netzzugriff hier nicht installierbar. Der Standardweg
verwendet GNU tar/ar, standardmäßige IPK-Mitglieder und webOS-Metadaten. Der
Pakettest liest das Ergebnis mit diesen Werkzeugen unabhängig zurück und vergleicht
zwei Erzeugungen bytegenau. Keine Dienste, Installationsskripte oder Privilegien
werden angefordert. CLI-Vergleich und tatsächliche Geräteinstallation bleiben offen.
Quellen zum Format stehen im Recherche-Nachtrag.

Kein Runtime-`fetch` für lokale Leveldaten voraussetzen: Daten zunächst bündeln.
Keine absoluten `/assets/...`-Pfade, Remote-Fonts oder Service Worker voraussetzen.
Im Build klassisches `<script defer src="./app.js">`; FHD-Manifest und kleines
80 × 80-PNG-Icon mitliefern. Paketierung nur aus `dist/`, keine Repo-Dokumente,
Tests, Abhängigkeiten oder Zugangsdaten versehentlich einpacken.
Die eigene MIT-Lizenz (`LICENSE.txt`) und `THIRD_PARTY.txt` sind ausdrücklich
freigegebene Paketdateien. Ein IPK-Regressionstest prüft den vollständigen Lizenztext.

GitHub-CI prüft PRs und `main`; Versionstags müssen zur npm-/App-Version passen.
Nach denselben Checks wird das lokal reproduzierbare Release erstellt. Ein
getrennter Job erhält erst dann Schreibrechte und publiziert die geprüften
Assets als Pre-release. Die Cloud-Ausführung ist noch nicht erprobt, solange
kein GitHub-Zugang verfügbar ist. Details in [RELEASING.md](RELEASING.md).

## Entscheidungsänderungen

| Datum | Entscheidung | Status |
| --- | --- | --- |
| 18.12.2026 | Web-App, Canvas 2D, TypeScript und IIFE-Bundle als Basis | Plan; P0 validiert Paketierung und Plattformzugriff |
| 18.12.2026 | Eigenes App-Gerüst, kein ungeprüfter Komplettfork | Plan; konkrete OSS-Übernahme in P0.1 kurz bewerten |
| 18.12.2026 | Classic vor Adventure, feste Draufsicht zuerst | Projektumfang festgelegt, Referenzvariante noch offen |
| 18.12.2026 | Explizite Modulverträge, austauschbare Adapter, reiner Spielkern | Nutzeranforderung; in P0/P1 umsetzen und prüfen |
| 19.12.2026 | Eigenständige Diagnose ohne fremden Spielcode; reines `probe` vor `game` | Implementiert; Classic folgt P1 |
| 19.12.2026 | Node-Test-Runner statt Vitest, eigenes Icon/Testton | Weniger Dev-Abhängigkeiten; keine Runtime-Bibliothek |
| 19.12.2026 | Eigener Beenden-Dialog und `window.close()` | Ohne zusätzliches SDK implementiert, TV-Test offen |
| 19.12.2026 | Deterministische GNU-tar/ar-Paketierung als nutzbarer Offline-Weg | Lokal geprüft; CLI-Vergleich und G4-Installation offen |
| 19.12.2026 | Reiner `game`-Kern und getrennte `play`-Sitzung; Zufall injiziert | Classic-Regeln und Zeitverhalten ohne Browser testbar |
| 19.12.2026 | Gemeinsames Speicherformat v2 mit Diagnose-v1-Migration | Vorhandene Werte erhalten, drei Bestwerte pro Tempo |
| 19.12.2026 | Classic als Startansicht, Diagnose separat; eine RAF-Loop | Lokale Browserläufe erfolgreich, TV-Abnahme offen |
| 19.12.2026 | Wählbare relative Zeigersteuerung mit fünf Empfindlichkeiten | Nutzerauftrag; 44 Verhaltenstests / 9 Browserabläufe lokal bestanden |
| 19.12.2026 | MIT, Vibe-Coding-Hinweis und GitHub-Release mit IPK/Prüfsummen | Veröffentlichung beauftragt; Netzzugriff blockiert |

Weitere Entscheidungen hier mit Datum, Grund und Auswirkungen nachtragen.
