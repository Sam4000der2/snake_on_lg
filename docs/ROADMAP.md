# Roadmap und Arbeitsstand

Stand: 21.12.2026, 0.5.0. Nur tatsächlich ausgeführte Arbeit abhaken.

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

## P3 – Referenztreuer Einzelspieler-Ausbau 0.3.0

Vom Nutzer nach JAR-/Dekompilatvergleich ausdrücklich mit „bitte einbauen“ beauftragt.
Die frühere Sechs-Gärten-/Stern-/Zeitstopp-Auslegung aus 0.2.0 ist ersetzt.

- [x] Statische Referenz und Dekompilat mit Fundstellen dokumentieren, Mehrspieler ausnehmen.
- [x] Zehn neue variable Arenen × fünf Level-Stufen; Raster/Ziele/Zeiten nach Referenz.
- [x] Startlänge 9, +5 Punkte je Wachstumsiteration, Classic-/Random-Wachstum.
- [x] Pilz: 1500 ms Bewegungssperre, Kürzung/Punkteabzug, weiterlaufende Uhr.
- [x] Schnecke/Blitz/Serum/Wirbel/Pfeil/Diät, Verbrauch und Effektzeitbudgets.
- [x] Abenteuer-Wandrückstoß, Körperbiss, Tor-Latch und Brückenfestlegungen.
- [x] Food Classic/Plenty/Eden, zeitgesteuerter Spawn und höchstens drei Specials.
- [x] Acht Körpernachbarn zerstören Steine/Kisten, Punkte oder Kistenspecial.
- [x] Kameras Draufsicht/Verfolger/Ego, Übersicht und invertierte Cursorprojektion.
- [x] Relative Remote-Kurven, optionaler Halte-Boost und sichere Rückkehr aus Pause.
- [x] Positionshinweise mit Distanzdämpfung und Stereopanorama, Mono-Fallback.
- [x] Ego nach Stufe 5/Arena 10 freischalten; Profile/alte Bestwerte sicher migrieren.
- [x] Eigene offene Randfallregeln und unabhängige Karten ausdrücklich dokumentieren.
- [x] Check, 80 Verhaltenstests, 15 Browserabläufe und zwei unabhängige Reviews mit 0 Findings.
- [ ] Alle zehn Karten, spätere Tempo-Stufen und Custom-Kombinationen auf dem TV spielen.
- [ ] Verbleibende Original-Brücken-/Grenzfälle durch tatsächliche Originalausführung prüfen.

Verträge: [GAMEPLAY.md](GAMEPLAY.md), [Architektur](ARCHITECTURE.md).
Die [Referenzmatrix](SNAKE-III-3.07.2.md) bleibt historischer Vergleich mit 0.2.0;
aktueller Umsetzungsstand steht im Regelvertrag. Originalkarten und Bluetooth
bleiben ausgenommen. Keine vollständige Originalidentität behaupten.

## P4 – Kamera und Bedienung 0.4.0

- [x] Kameraparameter und Menüaufbau mit den bereitgestellten Originaldateien vergleichen.
- [x] Kurven und Kopfbewegung im Verfolger glätten, Orientierung in der Übersicht zeigen.
- [x] Kürzen, Betäubung, Randdurchgang und fünf Rundenziele mit passenden Werten anbieten.
- [x] Kurze Auswahlseiten, Kartenvorschau und sichtbare Zielanzeige einbauen.
- [x] Entspanntes Abenteuer ohne Zeitdruck bis zur zweiten Arena im Browser prüfen.
- [x] Check, 89 Verhaltenstests und 16 Browserabläufe erfolgreich abschließen.
- [x] Beide unabhängigen Reviews in Runde zwei mit 0 Findings abschließen.
- [ ] Verfolger, Steuerkreuz und Zeiger auf dem G4 mit Normalansicht und Vollbild prüfen.

## Vergleich mit 3.07.2 nach dem Ausbau

- [x] [Unterschiede zu 0.4.0](SNAKE-III-VS-0.4.0.md) untersuchen und zehn Arenen auszählen.
- [ ] Grundtempo, Kurvenzeit, Torübergang und Wiederaufnahme am laufenden Original messen.
## P5 – Klassische Spielweise 0.5.0

- [x] Umschaltbare Spielweise mit Referenztempo, Kurvenpuffer und früheren Kollisionszeitpunkten.
- [x] Zehn eigene Karten mit Rand, variablen Start- und Torpositionen sowie zufälligen Hindernissen.
- [x] Stufenwahl, Übergänge, Punktebonus und Wiederholung der letzten Stufe.
- [x] Futterabstand, Sortenfolge, Nachfüllzeiten, Freigaben, Kisten und Brücken überarbeiten.
- [x] Getrennte Spielstände, lokale Namen, Bestwerte mit Datum, Neues Spiel und Hilfe.
- [x] Feste Blickrichtung, gedämpfte Verfolgung, Ego-Perspektive und Ereignistöne.
- [x] Alle 50 Abschnitte mit regulärer Futterplatzierung durch Richtungswechsel abschließen.
- [ ] Bildrate, Kurven, Ton und Wiederaufnahme am G4 erproben.

## Öffentliche Ausgabe 0.5.0

- [x] MIT, sichtbarer Vibe-Coding-Hinweis, gemeinfreie Musik und Paket-Lizenzhinweise.
- [x] Release Notes/Installationsanleitung und GitHub-CI für aktuelle Version pflegen.
- [x] Frisches Releasepaket, drei Prüfsummen und sieben Appdateien gegen dist geprüft.
- [x] [GitHub-Repository](https://github.com/Sam4000der2/snake_on_lg) als origin verbunden. Push von `39cf156` lokal belegt.
- [ ] Öffentliche Sichtbarkeit, CI und Pre-release mit vier herunterladbaren Dateien auf GitHub bestätigen.

Aktuelles [Prüfprotokoll](test-runs/2026-12-20-reference.md),
[TV-Testplan](TV-TESTPLAN.md), [Veröffentlichungsablauf](RELEASING.md).
Historischer Gartenstand: [0.2.0](test-runs/2026-12-19-garden.md).

## Fortsetzung

Geräteabnahme und Veröffentlichung bei verfügbarem Zugang abschließen. Neue
Originalbeobachtungen mit Gerätefassung/Fundstelle festhalten; eigene Randfälle
nur aufgrund klarer Nachweise ändern. MEMORY und Verträge aktuell halten.
