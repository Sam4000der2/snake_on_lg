# Unabhängige Abnahme des Originalvergleichs · 20.12.2026

**0 Findings** im zweiten Prüflauf des Dokumentationsstands nach `f27a594`.

- Den [Vergleich](../docs/SNAKE-III-VS-0.4.0.md) und seine Verweise gegen den
  gewünschten Umfang geprüft. Die untersuchten Themen betreffen Spielverhalten,
  Orientierung, Hinweise, Menüs und Fortschritt. Die zusätzlichen Steuerungsarten,
  Grafik und Musik sind ausgeklammert.
- JAR-Prüfsumme, Manifest, CFR und ausgewählte Bytecode-Pfade mit den TV-Quellen
  abgeglichen. Die zehn Tabellenzeilen zu Raster, Mauern, Hindernissen, freien
  Feldern und Torseite stimmen mit der unabhängigen Auszählung überein. Auch
  Zeiten, Ziellängen und Schwellen im Standardabenteuer sind bestätigt.
- Beide Befunde aus dem ersten Lauf sind behoben. Die Arenen 4, 5 und 9 weisen
  23, 52 und 24 ausgesparte Innenfelder getrennt von den Mauern aus. Der
  erste reguläre Special-Versuch im frischen Einzelspiel berücksichtigt den
  anfangs leeren Zähler. Der Sprung von 210 auf 295 im Bytecode von `h`
  überspringt die Initialisierung für zwei Spieler.
- Angaben zum Wirbel und zur Wachstumsschwelle mit `al.java` 677–692 und
  907–1010 sowie den TV-Modulen `play` und `game` abgeglichen. Lokale Links
  und Whitespace geprüft.

Die Abnahme betrifft ausschließlich Dokumentation. Keine erneuten Spieltests
und keine Ausführung der Original-JAR. Zeitangaben bleiben Rechenwerte.

---

# Unabhängige Abnahme 0.4.0 · 20.12.2026

**0 Findings** im zweiten Prüflauf der lokalen Änderungen seit `60d1a27`.

## Nutzeranforderungen und Nachweise

- Verfolgerkamera, kurze Menüseiten und Zielanzeige gegen die Aufgabenstellung
  geprüft. Den Vergleich der Kamera und der Menühierarchie mit den bereitgestellten
  Dateien `z.java`, `ar.java` und `lang.en-US` nachvollzogen. Der [Regelvertrag](../docs/GAMEPLAY.md)
  benennt die eigenen TV-Erweiterungen.
- Hauptmenü, Kollisionsmenü, Abenteuerwahl mit Abbiegehinweis und Perspektive
  visuell geprüft. Der Browserdurchlauf bei 1152 × 648 erreicht im Verfolger
  mit einer Rechtskurve nach der zweiten Frucht die dritte und öffnet Arena 2.
  Die Controllerprüfung spielt auch den Standardweg mit Tor.
- Unabhängig 2880 Kombinationen aus Arena, Ziel, Zielwert, Randdurchgang,
  Hindernissen und Futter sowie alle 100 Abenteuerstarts beider Varianten
  initialisiert. Die Tests bestätigen getrennte Körper- und Wandreaktionen
  und das Sammeln von 30 Früchten in 60 Sekunden mit Plenty sowie Eden auf
  einer freien Karte unter kontrollierten Bedingungen.
- Der im ersten Durchlauf reproduzierte Regelverlust beim bestätigten Neustart
  einer Zufallsrunde ist behoben. Mit sechs festen Zufallswerten über alle fünf
  Zielarten blieben die Regeln, Beschleunigung und Zeitlimit erhalten. Das
  gespeicherte Profil blieb unverändert.
- `npm run check`, 89/89 Modultests, 16/16 Browserabläufe und
  `npm run release:prepare` erfolgreich. Alle drei SHA-256-Prüfsummen stimmen.
  Alle sieben Appdateien aus dem IPK stimmen byteweise mit `dist/` überein.

## Grenzen

Die Originaldateien wurden statisch geprüft. Das Nokia-Spiel wurde nicht
ausgeführt. Eine vollständig durchgespielte Kampagne, Magic Remote,
Bildrate und Installation auf dem LG-TV bleiben offen.
