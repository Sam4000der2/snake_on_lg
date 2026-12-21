# Lokale Abnahme der Spielweise Klassisch

20.12.2026 · Snake on LG 0.5.0 · Ausgangsstand `7ecfa50`

- `npm run check` prüft Typen, Importgrenzen, Zyklen, Syntax und Manifest.
- `npm test` mit 104 bestandenen Tests. Die Referenztests decken unter
  anderem Kurven, Takt, Boost, alle drei Speicherplätze, beschädigte Daten,
  Torbonus und den erneuten Einstieg in Level 5 ab.
- [Kampagnentest](../../tests/unit/campaign.test.mjs) mit 50 einzeln
  gestarteten Abschnitten bei Normal. Die Teststeuerung plant eine Kurve
  voraus und gibt nur Richtungen ein. Keine manipulierten Früchte, Punkte,
  Uhren oder Tore. Pro Abschnitt gewinnt mindestens eine von bis zu sechs
  reproduzierbaren Verteilungen. Das belegt einen möglichen Abschluss für
  jede Arena. Schwierigkeit für Spieler und ein kompletter Durchlauf in einer
  einzigen Partie bleiben separat zu beurteilen.
- Der Test der ersten Standardarena mit direktem Ziel erreicht bei festem
  Zufallswert 0,125 nach rund 62 s einschließlich Countdown das rechte Tor.
- `npm run test:browser` mit 17 bestandenen Tests. Frisches Profil,
  Navigation, Classic mit erster Frucht, Wiederaufnahme nach Neuladen,
  Spielername, datierte Bestwerte, gesperrte Level und Verfolgerkamera.
  Weitere Fälle mit TV-Arcade, Offline-Datei, Diagnose, Vollbild und Eingaben.
  Bildschirmaufnahmen unter `test-results/v5-*.png` sind lokal und unversioniert.
- Regressionstests decken das Einblenden des Cursors ohne Sprung, ungültige
  Itemtypen, den Nachfüllzähler nach einem Pilz und Zeitablauf beim Ende
  der Betäubung ab.
- `npm run release:prepare` baut das lokale IPK. Die drei SHA-256-Summen
  und alle sieben enthaltenen App-Dateien wurden gegen den Build geprüft.
## Nachprüfung am 21.12.2026

Der lokale Reflog von `origin/main` belegt den Push von `39cf156` zum
[Projekt auf GitHub](https://github.com/Sam4000der2/snake_on_lg). Die erneute
Abfrage von Git und der GitHub-API scheiterte in der Agentenumgebung an der
Namensauflösung. Sichtbarkeit, CI und ein Download vom Server bleiben ungeprüft.

`npm run check`, 104 Unit- und 17 Browsertests bestanden erneut. Ein vorheriger
Browserlauf war beim Warten auf das Startmenü abgebrochen. Der vollständige
neue Lauf war erfolgreich. Nach `npm run release:prepare` stimmten die drei
Prüfsummen und alle sieben Appdateien mit dem lokalen Build überein.

Keine Ausführung der Original-JAR, keine Nokia-Zeitmessungen und keine
Installation auf dem LG. [TV-Prüffälle](../TV-TESTPLAN.md) bleiben offen.
