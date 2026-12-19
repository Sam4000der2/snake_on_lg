# Roadmap und Arbeitsstand

Stand: 19.12.2026, 0.2.0. Nur tatsächlich ausgeführte Arbeit abhaken.

## Projektbasis und P0

- [x] Eigenständiges Git-Repository auf `main`, Projektplan, AGENTS und MEMORY.
- [x] Plattform-/OSS-Recherche und Lizenzbeobachtungen dokumentiert.
- [x] Modulares TypeScript-/Canvas-Gerüst, Importprüfung und lokale Build-/IPK-Werkzeuge.
- [x] P0-Diagnose mit Tasten, Bewegung, Speicher, Audio und Hintergrundpause.
- [x] P0-Verifikation und Commit; [historisches Protokoll](test-runs/2026-12-19-local.md).
- [ ] P0.2 am echten OLED55G49LS installieren und Remote-/Lifecycle-Verhalten prüfen.
- [ ] Offiziellen LG-CLI-Vergleich nachholen; DNS-Zugang fehlt bisher.

## P1 – Classic

- [x] Reiner Spielkern: Raster, Frucht, Wachstum, Score, Kollisionsregeln, volles Feld.
- [x] Countdown, fester Takt, FIFO-Puffer, Gegenrichtung/Repeat und Pause.
- [x] Remote-Menüs, Dialoge, Bestwerte, Datenvalidierung und Migration.
- [x] Steuerkreuz/relative Zeigerbewegung mit gespeicherter Empfindlichkeit.
- [x] Version 0.1.0 lokal geprüft und committed; [historisches Protokoll](test-runs/2026-12-19-classic.md).
- [ ] Classic auf echtem G4 installieren, aktualisieren und vollständig abnehmen.

## P2 – Garten, Ton und Anzeige

Vom Nutzer ausdrücklich im aktuellen Ausbau beauftragt.

- [x] Heller Garten, plastische Schlange mit Gesicht/Schwanz, Schatten, Blinzeln und Fruchtsammel-Animation.
- [x] Apfel, Birne und Kirschen eigenständig zeichnen; drei Farben und drei Muster speichern.
- [x] Gemeinfreie Greensleeves-Melodie als eigene Synthese; Herkunft dokumentieren.
- [x] Spieleffekte, Musikschalter, Haupt-Mute und getrennte Lautstärken.
- [x] Audio nach Nutzeraktion starten, bei Pause/Hintergrund stoppen, späte Anfragen korrekt behandeln.
- [x] Vollbild-Layout und fallbackfähige Browser-Fullscreen-API, Remote-Pause zugänglich.
- [x] Dritter Steuerungsmodus: Cursor direkt folgen, legale Schritte pro Zug, sichtbares Ziel, Reset bei Pause/Cursorwechsel.
- [x] Browserprüfungen für Design/Persistenz, Vollbild und echte Audioquellen.
- [ ] Lesbarkeit/Lautstärke und Eingabegefühl auf dem G4 abstimmen.
- [ ] 20 Minuten am TV und tatsächliche Framerate (Ziel 60 Bilder/s) messen.

## P3 – Abenteuer und Benutzerdefiniert

Vom Nutzer vorgezogen: alle drei Spielmodi schon in 0.2.0 lokal umgesetzt.

- [x] Sechs eigene Abenteuerkarten mit verbundenem Boden, Ziel-Länge, Tor und Timer.
- [x] Tolerante Kollisionen: blockierter Zug, Verlust bei Sackgasse oder Zeitablauf.
- [x] Pilz/Zeitstopp, Schnecke und Stern samt Ablauf und sichtbaren Symbolen.
- [x] Levelwechsel, Punkteübernahme, gespeicherter Fortschritt und Modus-Bestwerte.
- [x] Custom: Karte, Fruchtzahl, Hindernisse/Items, Randdurchgang, Timer und Zufallskonfiguration.
- [x] Reine Tests weisen alle sechs Levelabschlüsse im Zeitbudget nach.
- [x] Browser prüft beide neuen Modi, Regelmenüs, Timer/HUD und gespeicherte Custom-Werte.
- [ ] Alle sechs Abenteuerkarten und ausgewählte Custom-Kombinationen auf dem TV spielen.
- [ ] Original-Abenteuer-Selbstbissdetails und vollständige Itemliste bei zusätzlichem Referenzmaterial abgleichen.

Regeln: [GAMEPLAY.md](GAMEPLAY.md). Der neue
[Snake-III-Vergleich](SNAKE-III-COMPARISON.md) dokumentiert Abweichungen und
Originaldetails mit unterschiedlicher Belegstärke. Originalkarten,
3D-Verfolgerkamera, Positionsaudio und Bluetooth-Mehrspieler fehlen weiterhin.

## Vertiefter Originalvergleich – Recherche abgeschlossen, Detailnachweise offen

- [x] Mehrsprachige Recherche und tatsächlichen Quelltext von 0.2.0 (`0d6f2ce`) vergleichen.
- [x] Grundprinzipien, fehlende Merkmale, eigene Parameter und ungesicherte Originaldetails getrennt dokumentieren.
- [x] Quellenqualität und Unterschiede zwischen 3D-/Sprite-Fassungen sowie fremden Snake-Titeln festhalten.
- [ ] Original-Spielhilfe/Gerätefassung für Schrumpfen, Stun und Selbstbiss eindeutig nachweisen.
- [ ] Itemwirkungen Umkehr/Boost/Verlangsamen visuell prüfen; vollständige Typen, Werte, Spawn und Wechselwirkungen belegen.
- [ ] Beschleunigen durch Halten und automatische Tempokurve gegen Originalhilfe prüfen.
- [ ] Kampagnenstruktur, Freischaltung und Fortschrittsregeln belegen; einzelne Community-Angabe nicht als gesichert übernehmen.
- [ ] Danach Regeländerungen und optionalen Kamera-/Audio-/Mehrspielerausbau konkret priorisieren.

Der Rechercheauftrag selbst verändert keine Spiellogik und erhöht die Version nicht.

## Öffentliche Ausgabe 0.2.0

- [x] MIT, sichtbarer Vibe-Coding-Hinweis und Musiknachweis im Paket.
- [x] Release Notes, Installationsanleitung und `release:prepare` mit Prüfsummen.
- [x] GitHub-CI mit geprüftem IPK als Release-Asset vorbereiten.
- [x] Beide aktuellen unabhängigen Reviews auf Basis `4b8c060` nach Race-Korrekturen mit 0 Findings abschließen; Berichte unter `reviews/`, lokaler Abschlussstand in `git log`.
- [ ] GitHub-Repository und Pre-release tatsächlich veröffentlichen; API-Zugang bislang blockiert.

Aktuelle Ergebnisse: [Prüfprotokoll 0.2.0](test-runs/2026-12-19-garden.md).
Geräteprüfung: [TV-Testplan](TV-TESTPLAN.md). Veröffentlichung: [RELEASING.md](RELEASING.md).

## Fortsetzung

Zuerst offene Abnahme und Veröffentlichung abschließen, danach aus echten
Rückmeldungen priorisieren. Neue Originalreferenzen für Regelabgleich mit Quelle
und Version festhalten. MEMORY und betroffene Verträge aktualisieren; keine
Gerätetests oder Cloud-Läufe aus Browsererfolgen ableiten.
