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
