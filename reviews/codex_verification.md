# Unabhängige Auftrags- und Abnahmeprüfung

Datum: 20.12.2026. Reviewer: `rules_verification`, zweite vollständige Reviewrunde.
Prüfumfang: sämtliche uncommitted Änderungen gegenüber `da02fa8`, Version 0.3.0,
gegen den Nutzerauftrag „bitte einbauen“ nach dem Snake-III-JAR-/Dekompilatvergleich.
Keine Implementierungsänderungen vorgenommen; dieser Bericht wurde selbst geschrieben.

## Ergebnis: 0 Findings

Die drei Findings der ersten Abnahmeprüfung und die zusätzlichen Eingabe-/
Brückenkorrekturen sind behoben. Die vollständige erneute Prüfung hat keine
weiteren offenen Findings ergeben.

- Stationärer Bildschirmcursor wird mit dem aktuellen Spielzustand vor jedem
  Rasterzug und für Snapshots neu projiziert. Der frühere Browser-Repro zeigt
  den Zielring nun vor und nach einer Kamerakurve unverändert bei (673; 279)
  auf dem 990×594-Canvas. Die zusätzliche Mehrzug-Regression besteht.
- Schnelle relative Fernbedienungskurven beziehen sich auf die letzte gepufferte
  Richtung. Brückenausfahrt berücksichtigt den konfigurierten Randdurchgang;
  passende Unit-Regressionen bestehen.
- Separat ausgelieferte Installationsanleitung enthält keinen Verweis auf eine
  fehlende relative Datei. Release-Dokumente nach frischem Paketlauf geprüft.
- Herkunftstext unterscheidet eigene Karten/Grafik/Implementierung von unabhängig
  nachgebildeten Referenzregeln und Parametern; aktualisierte Fassung liegt im IPK.

## Unabhängig ausgeführte Nachweise

- `npm run check`: Typen, Modulgrenzen, Importzyklen, Syntax und Manifest erfolgreich.
- `npm test`: **80/80** bestanden.
- `npm run test:browser`: **15/15** bestanden, einschließlich stationärem
  Perspektivcursor über zwei Züge, Remote-Menüs, drei Steuerungen, Vollbild,
  Offline-Datei-URL, Audio und Persistenz.
- Zusätzliche Browserprüfung des früheren Cursorfehlers sowie des längeren
  Hilfemenüs: FHD-Inhalte vollständig innerhalb 1920×1080; Detail endet bei y=791,66.
- `npm run release:prepare`: erfolgreich; alle drei SHA256SUMS stimmen.
  Sieben App-Dateien unabhängig aus dem IPK gelesen und bytegleich zu `dist` verglichen.
- Manifest, npm-Paket und beide Lockfile-Versionsstellen einheitlich 0.3.0.
  Release-Dokumentlinks gültig; 96 lokale Repositorylinks ohne Fehler.
  `git diff --check` erfolgreich.

## Auftragsabgleich

Classic, Abenteuer und Benutzerdefiniert verwenden einen modularen Rasterkern.
Zehn eigene variable Arenen werden in fünf Level-Stufen wiederverwendet; Raster,
Ziele und Zeiten folgen den dokumentierten statischen Befunden. Pilzkorrektur,
sechs Specials, Growth/Food-Optionen, Körperbiss, Rückstoß, Brücken, Torfreigabe
und Acht-Nachbarn-Zerstörung sind implementiert und verhaltensbezogen geprüft.
Kamera/Übersicht, Haltebeschleunigung, anpassbare Schlange, gemeinfreie Synthesemusik,
Positionshinweise und Vollbild ergänzen die drei gewünschten Remote-Steuerungen.
Profilwechsel archiviert frühere Bestwerte und erhält gültige Einstellungen.

Projektplan, AGENTS, Übergabe, Regeln, Architektur, Referenzfundstellen,
Release-Anleitung und TV-Testplan ermöglichen die Fortsetzung ohne ursprünglichen
Chat. Originalquelltext/-assets/-karten wurden in der geprüften Dateiliste nicht
übernommen. Vibe-Coding-Hinweis und MIT-/Musikherkunft sind vorhanden.
Mehrspieler bleibt gemäß Nutzerpräzisierung ausgenommen.

## Nachweisgrenzen

Keine vollständige Originalidentität behauptet: eigene Karten und offene
Mindestlängen-/Brücken-/Kistenrandfälle sind als TV-Festlegungen dokumentiert.
Historische Recherchematrizen vergleichen ausdrücklich weiter mit 0.2.0.
Die fünfzig kontrollierten Abschlusszeugen sind kein zufälliger Komplettlauf;
der Ego-Browsertest verwendet einen abgeschlossenen Profilstand als Fixture.

Echte G4-Installation/Update, Magic-Remote-Latenz, Ton/Lesbarkeit und Dauerleistung,
offizieller LG-CLI-Vergleich, Originalausführung und eigener Chromium108-Lauf
bleiben offen. GitHub-Veröffentlichung ist autorisiert, API-Zugang weiter blockiert;
Repository/Release werden deshalb nicht als veröffentlicht bezeichnet. Diese
externen Abnahmen sind im Projektstand und der weiteren Roadmap getrennt erfasst.
