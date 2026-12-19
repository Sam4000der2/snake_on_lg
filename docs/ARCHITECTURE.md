# Architektur

Stand: Version 0.2.0, 19.12.2026. Classic, Abenteuer, Custom und Diagnose verwenden
eine gemeinsame App-Verdrahtung. [Produktziel](../PROJECT.md), [Regeln](GAMEPLAY.md).

## Module und Verträge

| Modul | Besitz und Vertrag |
| --- | --- |
| `game` | Reiner Rasterzustand, `createGame`/`step`, Fruchtwahl, Kollision, `legalDirections` und Ereignisse; kein DOM/Uhr/Audio/Storage |
| `levels` | Sechs eigene Kartendaten, Ziele/Zeiten, Custom-Defaults/Validierung/Zufall; liefert Optionen an denselben Kern |
| `play` | Spielsitzung, Countdown, feste Zeitschritte, Timer/Zeitstopp, Input-Puffer und Cursorziel |
| `settings` | Tempo, Steuerungsarten, Farben/Muster und Lautstärkestufen als Daten |
| `input` | Tastencodes/Gate, FIFO-Puffer, relative Gesten und absolute Zielposition; `followTarget` nutzt legale Züge des Kerns |
| `app` | Routen und Commands, Persistenz, Score/Fortschritt und fachliche Audioereignisse über Ports |
| `render` | Canvas-Szenen, gecachter Garten, Schlange/Früchte/Mauern/Items/Tor; keine Regelmutation |
| `ui` | DOM-Menüs/HUD, sichtbarer Fokus, Bild-/Tonwerte und Vollbild-Layout |
| `platform` | Sichtbarkeit/Back, Cursorwechsel und Fullscreen-API mit Fallback |
| `storage` | Versionierte Profile, Defaults/Migration, Datenvalidierung und Sitzungspuffer bei Schreibfehlern |
| `audio` | Gemeinfreie Melodie als PCM erzeugen, Loop und Effekte, Abbruch/Generationen, unabhängige Lautstärken |
| `loop` / `probe` | RAF-Zeitbasis / eigenständiges P0-Bewegungsmodell |
| `main.ts` | Abhängigkeiten übergeben, aktiven Controller wählen, eine einzige RAF-Loop und Listener-Lebensdauer |

Öffentliche Modulzugänge `index.ts` verwenden. `scripts/check.mjs` prüft erlaubte
Importkanten, verbietet Zyklen und Runtime-Abhängigkeiten. `game/types.ts` enthält
Domänentypen; kein Import aus einer Diagnose- oder UI-Datei im Kern.

```mermaid
flowchart LR
  Input[Eingaben] --> App[Controller]
  App --> Play[Sitzung und Zeit]
  Play --> Game[Reiner Rasterkern]
  Levels[Leveldaten] --> Play
  App --> UI[DOM-Menü]
  App --> Render[Canvas]
  App --> Audio[Audio-Port]
  App --> Storage[Profil-Port]
  App --> Platform[Plattform-Port]
```

## Regeln, Karten und Zeit

`createGame(config, rng, options)` kopiert Konfiguration und Kartendaten.
`step(state, turn, rng)` gibt einen neuen Zustand plus Ereignisse zurück;
Eingangssnapshots bleiben unverändert. Fruchtwahl nutzt endliche freie Listen,
bei Mauern auf die verbundene Region begrenzt. Keine Zufallsschleife.
Classic hat eine Frucht; `extraFood` ergänzt weitere Früchte ohne zweiten Kern.
Kollisionsprüfung berücksichtigt Wachstum und die frei werdende Schwanzzelle.

Optionen besitzen Modus, Mauern, Randregel, Früchte, Items und optionales Tor/Ziel.
Classic/Custom verlieren bei Kollision; Abenteuer blockiert einen unmöglichen Zug
und verliert erst, wenn kein zulässiger Zug existiert. Tor ist bis zur Ziellänge
blockiert. Die genaue Auslegung und eigenen Werte stehen in GAMEPLAY.md.

`play` besitzt die Phasen `idle`, `ready`, `playing`, `paused`, `over`. Countdown
3 Sekunden, erster Zug danach erst nach vollem Intervall. Pro Rasterzug höchstens
eine gepufferte Kurve. Keine Repeats im Spiel, höchstens zwei gültige Kurven FIFO.
Bei langen Lücken über 250 ms pausieren und keine Nachholzüge ausführen.

Nur `playing` verbraucht Timerzeit. Zeitstopp reduziert seinen eigenen Rest und
zieht nur den nicht eingefrorenen Frameanteil vom Timer ab. Pause erhält aktive
Item-Restzeiten. Schnecke verdoppelt das Rasterintervall; Stern ändert Fruchtpunkte;
diese beiden Effekte laufen über erfolgreiche Rasterzüge aus. Timerverlust bleibt
ein Kernereignis, dessen Ablauf von der Sitzung ausgelöst wird.

## Cursor und Vollbild

Relative `mousemove`-Deltas werden auf logische Canvas-Pixel normalisiert.
Schwellen 48/36/24/16/10 und Dominanzfaktor 1,2 reduzieren Zittern. Nach Lücken,
Ein-/Austritt und Cursorwechsel wird eine neue Basis gesetzt.

Im Follow-Modus wird eine normalisierte Cursorposition in Rasterkoordinaten
übersetzt und pro Zug neu bewertet. `followTarget` verwendet `legalDirections`
und `destination` des Kerns, besitzt keine eigenen Kollisionsregeln. Es bevorzugt
den kleinsten Manhattan-Abstand und bei Gleichstand die aktuelle Richtung.
Kein vollständiger Wegfinde-Autopilot. Pause/Resize/Cursorwechsel leeren das Ziel.
Die Quellenwahl filtert D-pad und relative Gesten im Controller; Menüs bleiben unabhängig.

`saved.fullscreen` steuert das große Layout, `platform/fullscreen.ts` versucht
zusätzlich Browser-Vollbild innerhalb einer Nutzeraktion. API-Ablehnung verhindert
das große Layout nicht. Native Fullscreen-Änderungen setzen die Zeit-/Zeigerbasis
zurück; Ausstieg pausiert. Überlappende Browserwünsche werden versioniert seriell
abgearbeitet; der letzte Wunsch bestimmt das Ergebnis, auch nach einem No-op.
Veraltete asynchrone UI-Rückmeldungen werden verworfen. In großer Ansicht bleiben HUD und ein Remote-Pausenmenü
verfügbar. Canvas-Auflösung bleibt 990 × 594, Seitenverhältnis bei CSS-Skalierung erhalten.

## Profil und Audio

Schlüssel `snake-on-lg.settings.v2`: ursprüngliche Diagnosewerte, Tempo/Bestwerte,
Steuerungsart/Empfindlichkeit, Farben/Muster, Vollbild, Musik/Lautstärken,
Custom-Konfiguration, Abenteuerfortschritt und getrennte Modus-Bestwerte.
Fehlende neue Felder älterer gültiger v2-Profile erhalten Defaults. Diagnose-v1
wird weiterhin übernommen. Explizit ungültige Werte werden abgewiesen. Bei
Schreibfehlern hält der geteilte Adapter Werte für die laufende Sitzung vor.
Neue Rekorde/Einstellungen speichern, nicht pro Frame; keine laufende Runde speichern.

`GameAudioPort` erweitert den Diagnose-Audioport um `begin(options)` und `cue`.
Eine einmalig erzeugte Mono-PCM-Fassung von Greensleeves wird geloopt. Klänge
werden per AudioContext geplant; keine zusätzlichen Scheduler-Timer oder Downloads.
Nach Pause/Hintergrund alle Quellen stoppen und Context suspendieren. Generationen
verhindern spätes Wiederanlaufen und Abbruch einer neueren Anfrage durch einen
veralteten Fehler. Terminal-Cues entwerten auch noch ausstehende Musik-Starts;
späte Countdown-Callbacks dürfen nur in `ready` spielen. Master-Mute liegt im Controller, getrennte Pegel im Audioadapter.
Herkunft/Lizenz: [MUSIC.md](MUSIC.md), im IPK `THIRD_PARTY.txt`.

## Build und Verifikation

Node ab 22.18, getestet 22.21.1 / npm 11.21.1. TypeScript 5.8.3, esbuild 0.28.2,
Playwright 1.63.0; keine Runtime-Bibliothek. Node-Test-Runner, Browser-Clock für
gezielte Simulation; kein Testschalter im ausgelieferten Spiel.

`npm run check`, `npm test`, `npm run test:browser`, `npm run release:prepare`
nacheinander ausführen, soweit `dist` verändert wird. Build: Chrome 108, IIFE,
relative lokale Assets, FHD-Manifest, stabiles `de.local.snakeonlg`. MIT und
Herkunftshinweise gehören zur geprüften Paket-Whitelist.

Linux GNU tar/ar erzeugt deterministisches IPK mit webOS-Metadaten. Tests lesen
es unabhängig zurück und vergleichen zwei Pakete bytegleich. `release:prepare`
ergänzt Anleitung, versionsbezogene Release Notes und SHA256SUMS.
Offizielle CLI und TV-Installation bleiben separat zu prüfen.

GitHub-CI prüft PR/main und passende Versionstags. Erst nach grünen Checks erhält
ein getrennter Release-Job Schreibrechte und publiziert die geprüften Assets als
Pre-release. Noch kein Cloud-Lauf wegen API-Zugangssperre. [RELEASING.md](RELEASING.md).

## Entscheidungen vom 19.12.2026

- Ein gemeinsamer Kern für die drei Snake-III-inspirierten Modi, eigene Leveldaten.
- Direkte Cursorverfolgung über legalen lokalen Schritt; keine zweite Regelengine.
- Gemeinfreie Melodie neu synthetisieren, ohne fremde Aufnahme und Offline-Abhängigkeit.
- Farben/Muster und großes Layout ergänzen den Renderer; feste Draufsicht bleibt erhalten.
- Hardware-Nachweise und öffentliche Veröffentlichung bleiben von lokalen Checks getrennt.
