# Geplante Architektur

Stand: 18.12.2026. **Entwurf; die hier genannten Quellverzeichnisse und npm-Skripte
existieren noch nicht.** Verbindliche Produktziele: [PROJECT.md](../PROJECT.md).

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

Vorgesehene Struktur ab P0/P1:

```text
src/
  main.ts             # Verdrahtung
  app/                # App-Controller und Zustandsübergänge
  loop/               # Zeitbasis, Takt und Unterbrechungserkennung
  game/               # Zustand, step, Richtungen, Kollision, Fruchtwahl
  input/              # Tastencodes, Aktionen, Richtungspuffer
  render/             # Canvas-Zeichnung und Koordinatenabbildung
  ui/                 # Menüs, Fokus, Dialoge, HUD
  platform/           # Back, Sichtbarkeit, optionale LG-Bibliothek
  storage/            # Versionierte Einstellungen und Bestwerte
  audio/              # Freigabe nach Nutzeraktion, Mute, Hintergrund-Stopp
  levels/             # Später geprüfte Adventure-Karten
public/
  index.html          # Lädt ./app.js und lokale Styles
  appinfo.json        # Manifest, App-ID, Version, Iconpfad
  assets/             # Eigene Grafik und Audio
scripts/              # Build, Paketierung und spätere Paketvalidierung
tests/                # Verhaltenstests; ggf. Browsertests
dist/                 # Erzeugte vollständige Web-App; nicht versionieren
release/              # Erzeugte .ipk; nicht versionieren
```

## App-Zustand und Pause

Zustände: `menu`, `settings`, `help`, `ready`, `playing`, `paused`, `gameOver`;
später `levelComplete`. Verwerfen-Dialoge gehören zur UI über dem pausierten Zustand.
`ready` umfasst den Countdown; erst dessen Ende startet die Simulation.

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
in laufender Runde pausieren. Am Hauptmenü den dokumentierten Systemweg
`webOS.platformBack()` nutzen; dazu die offizielle Bibliothek lokal mit geprüfter
Lizenz/Version bündeln. Browseradapter bildet dies ohne TV-API ab.
Eine Alternative ist ein eigener Beenden-Dialog mit `window.close()`; P0 prüft
den gewählten Weg und dokumentiert die endgültige Entscheidung.

`localStorage` hinter einem Adapter mit `try/catch`, Schema-Version und
Validierung. Defekte/unbekannte Werte auf Defaults zurücksetzen. Nur Einstellungen,
Bestwerte und später Adventure-Fortschritt speichern. Schreiben bei Änderungen
und Rundenende, nicht pro Frame; kein Speichern einer laufenden Runde im MVP.

Audio wird erst nach Nutzeraktion freigegeben. Mute speichern, Audio bei Pause
oder Hintergrundwechsel anhalten. Spiel muss auch bei Audiofehlern funktionieren.

## Build und Toolchain ab P0.1

Vorhandene lokale Umgebung bei Planung: Node 22.21.1, npm 11.21.1.
Vorschlag für Entwicklung: Node 22; tatsächliche Paketversionen und Engine-Anforderungen
vor dem Setup prüfen. Build-Werkzeuge sollen projektlokal installiert werden.
Die LG-CLI zusätzlich auf dieser Umgebung erproben und Version festhalten;
die ältere Node-Empfehlung der LG-Dokumentation ist kein Testnachweis für Node 22.

Geplanter Vertrag für spätere npm-Skripte, **heute nicht ausführbar**:

| Befehl | Geplantes Verhalten |
| --- | --- |
| `npm ci` | Reproduzierbare lokale Dev-Abhängigkeiten aus Lockfile installieren |
| `npm run dev` | Browser-Vorschau über lokalen HTTP-Server |
| `npm run check` | Typecheck, Lint und erforderliche Datei-/Manifestprüfungen |
| `npm test` | Verhaltenstests, Vorschlag Vitest ohne Watch-Modus |
| `npm run build` | `dist/` mit IIFE-Skript, relativen Pfaden und vollständigen Assets erzeugen |
| `npm run package` | Build erstellen/prüfen, `.ipk` in `release/` paketieren |

Build enthält `appinfo.json`, `index.html`, Styles, Script und alle Assets.
Vorgeschlagene App-ID: `de.local.snakeonlg`; Diagnoseversion `0.0.1`, erste
Classic-Version `0.1.0`. Vor erster Installation ID bestätigen und anschließend
stabil halten, da ein ID-Wechsel eine neue App bedeutet.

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

Weitere Entscheidungen hier mit Datum, Grund und Auswirkungen nachtragen.
