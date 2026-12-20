# Codex Code Review – 20.12.2026

Zweiter vollständiger unabhängiger Reviewlauf der uncommitted changes für
**0.3.0** gegen `da02fa8`, nach den Korrekturen aus der ersten Reviewrunde.
Ergebnis: **0 Findings**.

## Prüfumfang

Erneut geprüft wurden der reine gemeinsame Spielkern samt Geometrie, Spawn und
Specials, zehn eigene variable Arenen/fünf Level-Stufen, Sitzungstakt/Countdown,
Rundenuhr und Bewegungssperren, Eingaben/FIFO/Follow, Controller und Fortschritt,
Speichervalidierung/Migration, Kamera/Inverse, Renderer/UI, Audio und Modulgrenzen.
Versionsdateien, Herkunftshinweise, Regeln und Release-Dokumentation wurden mit
dem tatsächlichen Funktionsumfang und den ausgewiesenen Nachweisgrenzen verglichen.
Keine Originalquelltexte/-karten/-assets im unabhängigen Projekt vorgefunden.

## Frühere Punkte behoben

- Relative Verfolger-/Ego-Kurven werden über `session.turnRelative` auf die letzte
  gepufferte Richtung bezogen. Neue Regression prüft Links/Rechts und zwei neue
  Links-Tastendrücke vor den nächsten Rasterzügen; Repeat bleibt unterdrückt.
- Brückenausfahrt und normale Ziele nutzen dieselbe Randnormalisierung. Neue
  Regressionen prüfen rechte/untere Ränder und die tödliche Nicht-Wrap-Variante.
  Zusätzlich unabhängig linke/obere Brückenausfahrten über Node geprüft.
- Follow speichert die rohe Cursorposition und eine reine Projektion. Das Weltziel
  wird vor jedem Rasterzug und für Snapshots mit dem aktuellen Spiel-/Kamerazustand
  neu bestimmt. Pause/Verlassen löschen beides. Neue Unit-/Browserregressionen
  prüfen stationären Cursor über mehrere Züge; keine einmalig veraltete Umrechnung.
- Installationsanleitung enthält keinen relativen Link auf ein fehlendes separates
  Release-Dokument. Fremdhinweise unterscheiden eigene Umsetzung/Karten und
  übernommene statische Regelparameter ausdrücklich.

## Unabhängig ausgeführte Nachweise

- `npm test`: **80/80 Verhaltenstests bestanden**.
- `npm run check`: TypeScript, Modulgrenzen/Zyklen, JS-Syntax und Manifest erfolgreich.
- `git diff --check`: erfolgreich.
- Zusätzliche deterministische Kernsimulation ohne Source-/dist-Mutation:
  **21.023 Übergänge in 60 Seeds**, Custom/Abenteuer, Random-Wachstum, Wrap,
  Früchte und Specials. Erlaubte Züge verlieren nicht unerwartet; Körper bleibt
  verbunden, Längenlimit und Food-/Körpertrennung bleiben gültig. Dies ersetzt
  keinen zufälligen Komplettlauf der Kampagne.
- Zusätzliche Verfolger-/Ego-Projektionsprobe mit mehreren Rasterzügen innerhalb
  eines 250-ms-Frames: jeweils mindestens drei verschiedene Zwischenzustände
  vor dem Zug projiziert; Zielring bleibt am normierten Bildschirmcursor, Pause
  entfernt das Ziel. Linke/obere Wrap-Brückenausfahrt ebenfalls erfolgreich.

## Grenzen und Abschluss

Keine Originalausführung, kein Test am LG G4, kein offizieller LG-CLI-Vergleich.
Browser-/Release-Läufe wurden zur Vermeidung paralleler dist-Mutationen dem
unabhängigen Verifier überlassen; sein Ergebnis ersetzt hier keine eigene
behauptete Browserausführung. Keine GitHub-Veröffentlichung behauptet.
Die dokumentierten eigenen Regeln für offene Original-Brücken-/Mindestlängen-
und Limitfälle bleiben ausdrücklich eigene TV-Festlegungen. Hardwareleistung,
Stereo/Lesbarkeit und Magic-Remote-Verhalten stehen weiter zur Geräteabnahme an.

Keine Implementierungsänderung, kein Commit und keine weiteren Agents durch
diesen Reviewer. Im geprüften aktuellen Stand bestehen **0 Findings**.
