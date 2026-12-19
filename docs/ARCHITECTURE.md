# Architektur und Ausbauplan

Stand: 19.12.2026. **P0-Diagnose implementiert; Spielkern und Adventure weiterhin
geplant.** Verbindliche Produktziele: [PROJECT.md](../PROJECT.md).

Vorhandene Module: `app`, `input`, `loop`, `probe`, `render`, `ui`, `platform`,
`storage`, `audio`. `probe` ist ein reines, browserunabhängiges Bewegungsmodell
für den Plattformtest. Es implementiert bewusst noch keine Snake-Spielregeln.
Der Controller erhält View-, Zeichen-, Speicher-, Audio- und Plattform-Ports von
`main.ts`. Die erlaubten Importkanten und Zyklen prüft `scripts/check.mjs`.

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
  App --> Engine[Reiner Snake-Kern]
  Loop[Simulationstakt] --> Engine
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
| `input` | Remote-/Tastaturereignisse in Aktionen übersetzen, Richtungspuffer anbieten | Zeichnung, Score-Persistenz, konkrete Menüelemente |
| `render` | Unveränderlichen Spielzustand mit Layout/Theme zeichnen | Regeln verändern, Remote-Tasten auswerten, Daten speichern |
| `ui` | Sichtbaren Fokus und Navigation verwalten, Benutzeraktionen melden | Direkte Mutation von Schlange, Loop oder Speicher |
| `platform` | Sichtbarkeit, System-Back und Browser-Ersatz über denselben Vertrag liefern | Spiel- oder Levelregeln |
| `storage` | Versionierte Einstellungen/Bestwerte laden und speichern | DOM, Canvas, laufende Simulation |
| `audio` | Fachliche Soundereignisse abspielen, Mute/Pause verwalten | Eigene Spielregeln oder direkte Kontrolle der Runde |
| `levels` | Typisierte Daten und validierbare Karten liefern | Renderer, Plattform-APIs |
| `app` / `loop` | Module verdrahten, App-Zustand und Zeitbasis koordinieren | Selbst nochmals Kollisions-, Frucht- oder Zeichenlogik implementieren |

Vorgeschlagener Kernvertrag: `createGame(config, rng)` erstellt den Zustand;
`step(state, turn, rng)` liefert einen neuen Zustand plus Ereignisse wie
`foodEaten`, `gameOver` oder `boardCompleted`. Exakte TypeScript-Typen werden in
P1.1 festgelegt. Nur `game` besitzt die Spielregeln; andere Module bekommen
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

Struktur nach P0; mit „geplant“ markierte Verzeichnisse folgen später:

```text
src/
  main.ts             # Verdrahtung
  app/                # App-Controller und Zustandsübergänge
  loop/               # Zeitbasis, Takt und Unterbrechungserkennung
  probe/              # Reines P0-Bewegungsmodell und Richtungstyp
  game/               # Geplant P1: Zustand, step, Kollision, Fruchtwahl
  input/              # Tastencodes, Aktionen, Richtungspuffer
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

Zustände: `menu`, `settings`, `help`, `ready`, `playing`, `paused`, `gameOver`;
später `levelComplete`. Verwerfen-Dialoge gehören zur UI über dem pausierten Zustand.
`ready` umfasst den Countdown; erst dessen Ende startet die Simulation.

Diese Spielzustände gelten ab P1. Die aktuelle Diagnose verwendet stattdessen
`home`, `motion`, `storage`, `audio`, `info`, `exit` plus ein Bewegungsflag.
Pause setzt die P0-Zeitbasis zurück; Fortsetzen erfolgt direkt ohne Countdown.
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

Back-Steuerung über `disableBackHistoryAPI: true`. In Menüs zurücknavigieren,
in laufender Bewegung pausieren. P0 verwendet am Hauptmenü einen eigenen
Bestätigungsdialog und anschließend auf dem TV `window.close()`, wie in der
[LG-Anleitung](https://webostv.developer.lge.com/develop/guides/back-button) beschrieben.
Die Browser-Vorschau zeigt einen Hinweis zum Schließen des Tabs. Dadurch ist
keine zusätzliche LG-SDK-Bibliothek nötig. Echte TV-Funktion bleibt zu prüfen.

`localStorage` hinter einem Adapter mit `try/catch`, Schema-Version und
Validierung. Defekte/unbekannte Werte auf Defaults zurücksetzen. Nur Einstellungen,
Bestwerte und später Adventure-Fortschritt speichern. Schreiben bei Änderungen
und Rundenende, nicht pro Frame; kein Speichern einer laufenden Runde im MVP.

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
| `npm run package:ares` | Optionale Paketierung mit separat vorhandener LG-CLI; noch nicht ausgeführt |

Build enthält `appinfo.json`, `index.html`, Styles, Script und alle Assets.
Festgelegte App-ID: `de.local.snakeonlg`; Diagnoseversion `0.0.1`, erste
Classic-Version geplant als `0.1.0`. App-ID für Updates stabil halten.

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

Weitere Entscheidungen hier mit Datum, Grund und Auswirkungen nachtragen.
