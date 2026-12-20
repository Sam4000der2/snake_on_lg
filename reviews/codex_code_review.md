# Dokumentationsreview zu Snake III und 0.4.0 · 20.12.2026

**0 Findings** in der zweiten Prüfung des Vergleichs auf Basis von `f27a594`.

Geprüft wurden der aktuelle Vergleich, die Einordnung der älteren Matrix,
README, Roadmap und Übergabe. Das Manifest, die CFR-Fassung, ausgewählte
Bytecode-Stellen und der TV-Code dienten als Grundlage für Takt, Spielregeln,
Menüfunktionen, Speicherverhalten und Orientierung.

- Die zehn Originalraster wurden erneut ausgezählt und mit den TV-Arenen
  verglichen. Die korrigierten Mauerzahlen trennen die Aussparungen der
  Arenen 4, 5 und 9 von den eigentlichen Innenmauern. Die Freifeldzahlen stimmen.
- Das erste reguläre Special im frischen Einzelspiel ist jetzt korrekt vom
  Starttimer für zwei Spieler abgegrenzt. Der Sprung in `h.b()` bei Offset
  210 überspringt im Einzelspiel das Setzen des Zufallstimers bei Offset 292.
- Der nominelle Grundtakt, das Zurücksetzen des Tempos an der Wachstumsschwelle
  und die Richtungswahl beim Wirbel sind durch die genannten Stellen gedeckt.
- Die lokalen Verweise in den fünf Dokumenten sowie `git diff --check` sind
  fehlerfrei.

Reine Dokumentationsprüfung. Der statische Vergleich lässt Messungen am
laufenden Original und die Abnahme auf dem LG offen.

---

# Code-Review 0.4.0 · 20.12.2026

**0 Findings** in der zweiten Prüfung der lokalen Änderungen gegenüber `60d1a27`.

## Umfang

Geprüft wurden Spielregeln, Kampagne, Steuerung, Projektions- und Zeichencode,
Speicherübernahme, Fernbedienungsmenüs und CSS, neue Dateien, Tests,
Dokumentation und Versionsdaten. Schwerpunkte waren Kollisionsfolgen,
Zielauswertung, Erhalt gespeicherter Regeln, korrekte Freischaltungen,
Kamerabewegung, Modulgrenzen und mögliche Regressionen.

## Nachprüfung der beiden Korrekturen

- Der bestätigte Neustart einer Zufallsrunde über den Verwerfen-Dialog
  behält nun die Konfiguration der laufenden Sitzung. Der neue Test prüft
  auch die Wiederholung nach Rundenende und den anschließenden Start mit
  den gespeicherten Einstellungen.
- Bei zeitlich begrenzten Custom-Zielen füllen Plenty und Eden fehlendes
  Futter bis zur Mindestmenge sofort nach. Damit entfällt die bisherige
  Obergrenze durch den periodischen Nachschub. Ein Regressionstest gewinnt
  mit beiden Optionen eine Runde mit 30 Früchten in 60 Sekunden.

## Eigene Prüfungen

- `npm run check`, `npm test` mit 89 von 89 Tests und `git diff --check` erfolgreich.
- Zusätzliche deterministische Stichprobe mit 100 Custom-Konfigurationen und
  allen 50 Abschnitten in beiden Abenteuer-Varianten. In 16.181 laufenden
  Simulationsschritten blieben die Kopfdarstellung in der Verfolgerkamera,
  die Interpolation, die Schlangenlänge und der Nachschub bei zeitbegrenzten
  Custom-Zielen innerhalb der geprüften Grenzen.

Keine Aussage über die Schwierigkeit jeder zufälligen Runde. Browserlauf,
Paketierung, Originalausführung und Geräteabnahme waren außerhalb dieses
Code-Reviews.
