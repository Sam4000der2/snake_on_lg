# Codex Review – Snake-III-Originalvergleich

Datum: **20.12.2026**. Unabhängiger Reviewer: `source_code_review`.
Basis: HEAD `5e71b5c`; Implementierungsstand 0.2.0, `0d6f2ce`.

**Ergebnis: 0 Findings.**

## Prüfumfang

Alle aktuellen Dokumentationsänderungen einschließlich der neuen Datei
`docs/SNAKE-III-3.07.2.md` geprüft. Der Auftrag bleibt ein Vergleich mit dem
tatsächlichen Snake III; Mehrspieler ist vom gewünschten Ausbau ausgenommen.
Keine Spielcode-, Versions- oder Paketänderungen festgestellt.

Unabhängig anhand der bereitgestellten JAR geprüft:

- Dateigröße, SHA-256, Manifest, 123 indizierte englische Texte sowie
  Abenteuer-, Steuerungs- und Custom-Hilfe. Sechs Special-Effektklassen,
  Growth und Umschließen sind aus diesen Texten nachvollziehbar.
- Für `h`, `al`, `ar`, `av` und `g` eigenes frisches `javap` erzeugt.
  Arenavorlagen und numerische Tabellen unabhängig aus der statischen
  Initialisierung gelesen: zehn Vorlagen; alle zehn Rastergrößen,
  Ziellängen und Startzeiten stimmen mit der Dokumentation überein.
- Zentrale Regelpfade mit Bytecode und der mit eindeutigen Feldnamen
  erzeugten CFR-Lesefassung abgeglichen: Pilz-Bewegungssperre/Kürzung,
  getrennte weiterlaufende Uhr, 5000-ms-Tempoeffektbudgets, Serum-/Pfeilverbrauch,
  Kürzparameter gegenüber Entfernungsversuchen und Mindestlänge,
  Wand-/Körperreaktion, Punktebegrenzung, Growth, Food und Special-Spawn.
- Acht-Nachbarn-Kriterium einschließlich Diagonalen, Belohnungszweige,
  Torfreigabeflag, fünf Level-Stufen und bedingte Ego-Kamera-Auswahl geprüft.
- Hilfe-Platzhalter und Bildlader getrennt betrachtet: `spec_2`/`spec_5`
  werden getauscht, anschließend wird `_24` ergänzt. Die korrigierte
  Dokumentation behauptet keine direkte Dateinamen-/Zell-ID-Gleichheit.
- Die finale Food-Formulierung unterscheidet Food-Optionen von Spielmodi:
  Custom mit Food=Classic ersetzt direkt, Plenty/Eden und Abenteuer
  verwenden die dokumentierte zeitgesteuerte Nachlieferung.

Ist-Angaben gegen unseren Kern, Leveldaten und Spielablauf gegengeprüft.
Der historische Webvergleich ist sichtbar als überholter Recherchestand
markiert; Einstiegsdokumente führen zur neueren Originalreferenz.

## Dokumentationschecks

Neun geänderte/neue Inhaltsdokumente: UTF-8, LF und abschließender
Zeilenumbruch geprüft. **75 lokale Links**, keine fehlenden Ziele.
`git diff --check` ohne Befund. Keine Originaldateien oder fremden Spielcode
in den versionierten Änderungen festgestellt.

Keine Implementierungs-, Browser-, Build- oder TV-Tests für diese reine
Dokumentationsänderung ausgeführt. Der andere aktuelle Reviewbericht wurde
für diese Beurteilung nicht gelesen.

## Grenzen

Die Ergebnisse sind statische Befunde dieser JAR. Keine Ausführung des
Originalspiels oder eines Longplays, keine gemessenen Effektzeiten und kein
vollständiger Lauf durch alle Arenen. Die Dokumentation kennzeichnet diese
Grenzen sowie offene Brücken-, Längenlimit-, Speicher- und Kistenrandfälle.
Dieser Review bestätigt den nachvollziehbaren Vergleich, keine fertige
Originaladaption und keine Geräteabnahme.
