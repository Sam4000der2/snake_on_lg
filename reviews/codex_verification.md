# Unabhängige Auftragsverifikation – Snake-III-Originalvergleich

Datum: **20.12.2026**. Reviewer: `source_verification`.
Basis: HEAD `5e71b5c`; uncommitted Dokumentationsänderungen einschließlich
`docs/SNAKE-III-3.07.2.md`. Verglichener Spielstand: **0.2.0**.

**Ergebnis: 0 Findings.**

## Auftrag und Abnahme

Der Nutzer verlangt den Vergleich mit tatsächlichem Nokia Snake III und hat
anschließend JAR und CFR-Dekompilate bereitgestellt. Mehrspieler ist vom
gewünschten Ausbau ausgenommen. Der vorliegende Dokumentationsschritt erfüllt
diese Präzisierung: Er ersetzt die unsichere Itemtabelle durch Befunde aus der
konkreten Referenz, korrigiert frühere Webaussagen und hält die verbleibenden
Randfälle getrennt von überprüften Regeln fest.

Die acht angepassten Einstiegs-/Regeldokumente verweisen konsistent auf den
neuen Vergleich. Die frühere Webrecherche ist ausdrücklich als historisch
gekennzeichnet. Kein neuer Spielumfang, Versionssprung, Originalspiel-Durchlauf
oder bereits implementierter Originalnachbau wird behauptet.

## Unabhängig geprüft

- JAR direkt mit `zipfile` gelesen: Größe **266934 Bytes**, dokumentierter
  SHA-256-Wert, Manifest mit Nokia/Snake III/3.07.2 sowie **123** Sprachtexte
  stimmen. Die Hilfe bestätigt Längenbedingung, kamerabhängige Steuerung,
  Growth, Umschließen, sechs benannte Custom-Specials und den Pilz als
  Bewegungsstopp.
- Die zehn Rasterabmessungen, Ziellängen und Startzeiten unabhängig aus den
  statischen Tabellen der lesbaren Dekompilierung abgeleitet und mit der
  Dokumenttabelle verglichen: alle Werte stimmen. Verwendung von Länge und
  Zeituhr, fünf Menü-Stufen, Arenawiederholung und bedingte Ego-Kamera anhand
  der einschlägigen Pfade nachvollzogen.
- Quantitative Regelstichprobe gegen Dekompilat und direkt neu gelesenen
  `javap`-Bytecode: Pilz **1500 ms**, weiterlaufender Rundentimer, zufälliger
  Kürzparameter und Punkteabzug; Schnecke/Blitz **5000-ms-Budgets**; Startkörper
  neun Zellen; Mindestlängenprüfung; verbrauchte Serum-/Pfeilflags;
  Diätparameter 3 gegenüber bis zu vier Entfernungsversuchen; Wirbel mit
  Richtungswechsel, **1000 ms** Sperre und Punktevergabe.
- Wand-/Hindernisreaktion und Körperbiss sind zutreffend getrennt. Auch
  Growth-/Wertungsschritte, Food-Stufen, bedingter Special-Spawn,
  Acht-Nachbarn-Kriterium einschließlich Diagonalen und Zerstörungsbelohnungen
  entsprechen den geprüften Pfaden. Die abschließende Food-Präzisierung ist
  korrekt: Classic/Plenty/Eden sind Food-Optionen; Custom mit Food=Classic
  liefert direkt nach Aufnahme nach, Plenty/Eden und Abenteuer zeitgesteuert.
  Die Dokumentation macht daraus weder
  einen pauschalen Geistmodus noch allgemeine Flächenumschließung oder eine
  behauptete feste Liege-TTL.
- Die angegebenen Bytecode-Adressen zu Pilz, Schnecke und Blitz unabhängig
  durch direkten Aufruf von `javap` gegen die JAR bestätigt. Die Warnung vor
  mehrdeutigen CFR-Feldnamen und unvollständig strukturierten Methoden ist
  sachgerecht; Herstellerquelltext oder bytegleiche Dekompilate werden nicht
  behauptet. Die abschließende Präzisierung zum Hilfe-Bildlader geprüft:
  `ar.a(String)` vertauscht `spec_2`/`spec_5` und ergänzt `_24`; Hilfetext-
  Platzhalter werden nun zutreffend von direkten Bild-/Zell-IDs unterschieden.
- Ist-Vergleich mit dem eigenen `game`-/`play`-Code nachvollzogen: 30×18,
  Startlänge 4, +10 Punkte, blockierende Abenteuer-Kollision, aktuelle
  Längenprüfung am Tor, Timerstopp-Pilz und 30-Züge-Effekte. Der Diff enthält
  keine Änderungen an Spielcode, Manifest, Paketversion oder Tests.
- **9** neue/geänderte Inhaltsdokumente auf UTF-8, LF und abschließenden
  Zeilenumbruch geprüft; **75 lokale Links** auf vorhandene Ziele geprüft.
  `git diff --check` ohne Befund. Version in Paket und TV-Manifest bleibt 0.2.0.

Der andere aktuelle Reviewbericht wurde nicht gelesen. Dieser Reviewer änderte
ausschließlich diesen Bericht.

## Grenzen

Reine Dokumentations- und statische Referenzprüfung. Keine Implementierungs-,
Browser-, Paket- oder TV-Tests ausgeführt. Die Java-Klassen des Spiels wurden
nicht ausgeführt; keine vollständige Laufzeit- oder Kampagnenprüfung.
Brücken-/Mindestlängen-/Obergrenzenfälle und Speichern/Fortsetzen bleiben wie
im Vergleich dokumentiert offen. Manifest und Dateihash identifizieren das
bereitgestellte Material, bestätigen aber keinen unveränderten Herstellerdownload.
Dieser Bericht bestätigt den nachvollziehbaren Vergleich, keine fertige
Originaladaption und keine Geräteabnahme.
