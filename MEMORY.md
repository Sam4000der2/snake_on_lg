# Übergabe

Stand: **20.12.2026, Ausbau 0.3.0**. Ausgangscommit `da02fa8`; lokalen Abschlusscommit über `git log` ermitteln. Letzter Nutzerauftrag **„bitte einbauen“** autorisiert den zuvor
recherchierten Einzelspieler-Ausbau. Mehrspieler ausdrücklich ausgenommen.

## Aktuell umgesetzt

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
  Protokoll; letzter Referenzvergleich `da02fa8` nur Dokumentation. Die aktuellen Reviews betreffen den Ausbau 0.3.0.

## Nachweise und nächste Schritte

- **80/80 Verhaltenstests, 15/15 Browserabläufe, Check und release:prepare erfolgreich**,
  unabhängig in zweiter Reviewrunde wiederholt. Beide Reports unter reviews/ ausdrücklich
  **0 Findings**; Reviewer `rules_code_review` und `rules_verification`.
- Erste Runde fand relative FIFO-Kurven, Wrap-Brückenausfahrt, veraltetes
  Perspektivcursorziel, Release-Link und Herkunftstext. Alle fünf Punkte behoben;
  drei neue Unit-Regressionsprüfungen, Browsercursor über mehrere Züge geprüft.
- Cursorposition bleibt roh gespeichert; reine injizierte Projektion löst Weltziel
  vor jedem Rasterzug und für Snapshots neu auf. Keine Kameraabhängigkeit in play/game.
- Release: de.local.snakeonlg_0.3.0_all.ipk, INSTALL.md, RELEASE_NOTES.md, SHA256SUMS.
  Drei Prüfsummen korrekt, sieben Appdateien bytegleich zu dist, Release-Dokumentlinks gültig.
  Vier Screenshots angesehen. Details: docs/test-runs/2026-12-20-snakeiii.md.
- Generierte Artefakte bleiben ignoriert. npm-Prüfbefehle einzeln, dist-mutierende
  Läufe nacheinander. Keine globalen Installationen, keine Tests nur für Statusdokumente.
- **GitHub weiter blockiert:** letzter gh-api-user-Versuch am Abschluss erneut
  `error connecting to api.github.com`, kein Remote/öffentliches Repository/Release.
  Veröffentlichung ausdrücklich autorisiert, kein erneuter Freigabedialog. Bei verfügbarem
  Zugang docs/RELEASING.md ausführen; GitHub-Plugin zuvor ohne passende Schreibwerkzeuge.
- **Nächster Schritt:** IPK am G4 installieren/aktualisieren und TV-Testplan durchführen:
  Magic-Remote-Latenz/Zeigergefühl, Stereo/Lesbarkeit, Perspektivleistung/20 Minuten.
  Firmware erfassen, offizieller ares-CLI-Vergleich und Original-Brückenrandfälle offen.
