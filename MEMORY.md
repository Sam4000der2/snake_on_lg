# Übergabe

Stand 21.12.2026 · 0.5.0 · Implementierung in `39cf156`

- Der [Ausgangsvergleich](docs/SNAKE-III-VS-0.4.0.md) beschreibt den alten
  Stand. Die aktuellen [Regeln](docs/GAMEPLAY.md) dokumentieren Klassisch,
  TV-Arcade, Unterschiede zur statischen Referenz und zusätzliche TV-Optionen.
- Neue Profile starten mit fester Classic-Kamera. Auch beim Update ist
  Klassisch aktiv, alte Kamera und vorhandene Einstellungen bleiben erhalten.
  `levels/classic.ts` erzeugt eigene Wege. `game/contact.ts` und `play/tempo.ts`
  trennen Trefferzeitpunkte und Tempo. Normal hat nominell 500 ms pro Feld.
- Neues Spiel → Abenteuer → Standard erfordert zunächst Länge 20 und das Tor
  rechts. Wechsel mit Bonus und automatischer Sicherung. Entspannt bleibt
  ohne Zeitdruck. Die freigegebenen Stufen sind bei Arena 1 auswählbar.
- `play/checkpoint.ts` prüft jeweils einen Stand pro Modus in `slots` im
  bisherigen v2-Profil. Pause speichert automatisch. Laden stellt ganze
  Feldpositionen und Restzeiten wieder her. Steuerung, Kamera und Ton folgen
  den globalen Einstellungen. Bestwerte und Fortschritt sind gemeinsam.
- [Prüfprotokoll](docs/test-runs/2026-12-20-reference.md) mit Durchläufen
  aller 50 Standardabschnitte. Beide unabhängigen Reviews am 21.12.
  mit 0 Findings. Check, 104 Unit- und 17 Browsertests bestanden.
  Aktuelles Paket unter
  `release/de.local.snakeonlg_0.5.0_all.ipk`.
- Nächste Schritte sind [G4-Abnahme](docs/TV-TESTPLAN.md) und die beauftragte
  [GitHub-Veröffentlichung](docs/RELEASING.md). `origin` zeigt auf
  `Sam4000der2/snake_on_lg`. Der Push von `39cf156` ist im Reflog von
  `origin/main` verzeichnet. Der Agent konnte am 21.12. den Live-Stand wegen
  fehlender DNS-Auflösung nicht lesen. Vor weiteren Schritten Remote-Stand,
  Tag und Release prüfen. Das Repository ist bereits angelegt.
  Die bereitgestellten Originaldateien bleiben außerhalb des Repositorys.

## Historischer Stand 0.4.0

- Nach dem Implementierungscommit `f27a594` folgte der [Vergleich 0.4.0](docs/SNAKE-III-VS-0.4.0.md).
  Die ältere Matrix betrifft 0.2.0. Wichtig sind nominell 500 ms pro Feld im Original
  gegenüber 180 ms bei Normal, Außenrand im Raster, variierende Torseite, Torbonus,
  Speicherstände pro Modus und abweichende Spawnregeln. Original weiterhin nicht ausgeführt.
- Der Nutzer wünscht eine ruhigere Kamera, kurze Menüs, wählbare Kollisionsfolgen und klare Ziele.
  Die Kamera übernimmt Blickwinkel und Abstand aus dem statischen Vergleich mit 3.07.2.
  Nur die Darstellung interpoliert zwischen Rasterzügen. Die Originaldaten bleiben außerhalb des Repos.
- Benutzerdefiniert verzweigt in Arena & Futter, Kollisionen und Rundenziel.
  `src/ui/rules.ts` enthält Texte und Zielanzeige, `levels` gültige Werte und Regeln,
  `game` die Auswertung. Zufallsrunden lassen gespeicherte Einstellungen unverändert.
- Abenteuer bietet Entspannt und Standard mit gemeinsamem Fortschritt und Bestwert.
  Entspannt nutzt leichtes Tempo, Betäubung und ein Fruchtziel ohne Zeitlimit.
  In Arena 1 nach Frucht zwei in Draufsicht nach unten, im Verfolger nach rechts drehen.
  Standard erfordert weiterhin die Ziellänge und die Einfahrt ins Tor.
- [Lokale Prüfung](docs/test-runs/2026-12-20-camera.md) mit 89 Unit- und 16 Browsertests,
  Check und geprüftem Paket `release/de.local.snakeonlg_0.4.0_all.ipk`.
- Beide unabhängigen Reviews in Runde zwei mit **0 Findings**. Neustart der
  Zufallsrunde und Nachschub bei zeitbegrenzten Zielen sind durch Tests abgesichert.
- Nächste Schritte sind Installation und [Gerätetest](docs/TV-TESTPLAN.md), besonders
  Kurvengefühl, Leistung und Menübedienung. Der GitHub-Zugriff über gh scheiterte erneut.
  Die Veröffentlichung ist autorisiert. [Ablauf](docs/RELEASING.md) bei verfügbarem Zugang ausführen.

## Historischer Stand 0.3.0

- Ziel LG OLED55G49LS/G4 2024, offline IPK/Dev Manager. Firmware/echte Geräteabnahme offen.
- Reiner gemeinsamer `game`-Kern modular aufgeteilt: Geometrie, Spawn, Specials;
  `levels` zehn eigene variable Arenen × fünf Stufen, `play` Uhr/Takt/Effektbudget.
- Startlänge 9, normale Frucht +5/+1, Custom Random 1–5, Limit 149; alter Stern entfällt.
- Pilz 1500 ms Bewegungsstopp/Kürzung/Punktabzug, Rundenuhr läuft. Sechs Specials,
  Serum-/Pfeilverbrauch, Körperbiss/Wandrückstoß, Brücken, Tor-Latch, Acht-Nachbarn-Zerstörung.
- Food Classic/Plenty/Eden, zeitgesteuerter Spawn/max. 3 Specials. Keine Originalkarten importiert.
- Neues reines Modul `camera` für Projektion/Inverse. Draufsicht, Software-Verfolger,
  Ego nach Stufe 5/Arena 10, optionale Übersicht. Keine neue Runtime-Abhängigkeit.
- Drei Steuerungen erhalten; Verfolger/Ego-D-pad relativ, Halte-Boost abschaltbar,
  Pause löscht ihn. Relative Zeigergesten wählen Weltrichtung, Follow nutzt inverse Kamera.
- Drei Farben/Muster, Vollbild, eigene gemeinfreie Greensleeves-Synthese erhalten.
  Zusätzliche distanzgedämpfte Positionshinweise mit Stereopanner/Mono-Fallback.
- Speicher bleibt v2, `rulesVersion:3` archiviert Bestwerte älterer Regeln einmalig.
  Neue Rekorde beginnen bei 0, Einstellungen/Fortschrittsindex bleiben erhalten. Keine Runde speichern.
- Details/eigene offene Randfallfestlegungen: docs/GAMEPLAY.md. Keine volle Originalidentität.

## Referenz und historische Nachweise

- Nutzer-JAR außerhalb dieses Git-Repos: ../SnakeIII-3.07.2.jar, 266934 Bytes,
  SHA256 e5ce4ff582af8b5d7e1725c627bcb4fbacea89e4f3badb39164c84bf1d13c930.
- ../src-decompiled enthält 49 CFR 0.152-Dekompilate; kritische Befunde zuvor mit
  javap aus gleicher JAR geprüft. Temporär /tmp/snakeiii-readable und /tmp/snakeiii-reference.
- docs/SNAKE-III-3.07.2.md hält Fundstellen und Vergleich mit 0.2.0 fest. Matrix
  historisch lassen. Keine Originalausführung/Longplay behaupten; keine Assets/Raster/Code übernehmen.
- Code 787898 gehört zu Bounce, keine Snake-III-Cheatimplementierung. Keine frei erfundene
  Herz/Uhr/Geist/Goldfrucht/Scherenliste. Keine Skin-/Custom-Arenafreischaltung behaupten.
- Historische 0.2.0-Implementierung `0d6f2ce`: 65 Unit/13 Browser, siehe früheres
  Protokoll; letzter Referenzvergleich `da02fa8` nur Dokumentation. Das [damalige Prüfprotokoll](docs/test-runs/2026-12-20-snakeiii.md) dokumentiert 0.3.0.
