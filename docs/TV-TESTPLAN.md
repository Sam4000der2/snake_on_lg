# Paketierung und TV-Abnahme

Zielgerät: **LG OLED55G49LS**. Stand: 20.12.2026.
**Regelausbau 0.5.0 mit drei Modi, Kameras und Diagnose; kein TV-Test ausgeführt.**
Lokale Befunde: [Regelausbau 0.5.0](test-runs/2026-12-20-reference.md), [Garten 0.2.0](test-runs/2026-12-19-garden.md), [Classic](test-runs/2026-12-19-classic.md), [frühere P0-Probe](test-runs/2026-12-19-local.md).

## Vorbereitung

1. Tatsächlich installierte webOS- und Firmware-Version am TV erfassen.
2. Developer Mode App auf dem TV einrichten beziehungsweise Status prüfen.
3. Rechner und TV für Einrichtung/Installation in dasselbe lokale Netz bringen.
4. TV im [webOS Dev Manager](https://github.com/webosbrew/dev-manager-desktop) koppeln;
   Key Server und angezeigte Passphrase bei Bedarf nach Anleitung verwenden.
5. Passphrase, Schlüssel und private Netzwerkdaten außerhalb des Repositorys halten.
6. Verbleibende Developer-Mode-Sitzung vor Tests prüfen; siehe [LG-Anleitung](https://webostv.developer.lge.com/develop/getting-started/developer-mode-app).

Einrichtung und Tests kann der Nutzer selbst durchführen, wenn kein direkter
Gerätezugriff verfügbar ist. Das Resultat bleibt bis zum Rückbericht unbestätigt.

## Paket erzeugen und installieren

Vorhandene Befehle; Node ab 22.18, npm sowie Linux GNU tar/ar vorausgesetzt:

```bash
npm ci
npm run check
npm test
npm run build
npm run package
```

Der letzte Befehl erzeugt `release/de.local.snakeonlg_0.5.0_all.ipk` aus dem
validierten Build-Verzeichnis mit GNU tar/ar. Das Format enthält `debian-binary`,
`control.tar.gz`, `data.tar.gz` und die webOS-App-/Paketmetadaten.
Die offizielle CLI ist hier mangels npm-Netzzugriff nicht installiert.
Mit separat bereits vorhandenem `ares-package` ist diese Alternative vorbereitet:

```bash
npm run package:ares
```

Versionsnummer im Manifest festlegen und mit dem tatsächlich erzeugten Dateinamen
arbeiten. Im Dev Manager das lokale `.ipk` installieren und die App starten.
Nach Änderungen ein neues Paket mit erhöhter Version und gleicher App-ID installieren.
Ein TV-Update-Test muss bestehende Einstellungen/Bestwerte berücksichtigen.
Wenn P0 bereits installiert ist, vor dem Update Probe-Zähler/Mute setzen und
die gleiche App-ID aktualisieren, ohne die alte App vorher zu deinstallieren.
Nach dem Update über „TV-Diagnose“ die übernommenen Werte kontrollieren.
Die native Persistenz beim Update wird dadurch erst auf dem Gerät nachgewiesen.
Eigene MIT-Lizenz und Fremdhinweise liegen im Paket. Release-Anleitung:
[INSTALL.md](INSTALL.md); GitHub-Ablauf: [RELEASING.md](RELEASING.md).

## Pflichtfälle

Statuswerte: offen / bestanden / fehlgeschlagen / nicht ausführbar.
Alle folgenden Fälle sind aktuell **offen**. Die Phase benennt die früheste Abnahme.
Die App startet im Hauptmenü. P0-Fälle über „TV-Diagnose“ aufrufen; „Zum Spiel“
oder Zurück am Diagnose-Hauptmenü führt wieder zum Hauptmenü.

| ID | Phase | Durchführung und erwartetes Ergebnis |
| --- | --- | --- |
| TV-01 | P0 | Paket installieren, Kaltstart: Diagnose/Spiel sichtbar, keine leere Fläche oder fehlenden Ressourcen |
| TV-02 | P0 | Vier Pfeile, OK und Zurück drücken: Zuordnung und tatsächliche Events protokollieren |
| TV-03 | P0 | Halten, loslassen, schnelle Tastenfolge: Repeat und keyup prüfen; kein doppeltes OK durch Klick |
| TV-04 | P0 | Hauptmenü → Unterseite → Zurück; Hauptmenü → Zurück: eigener Beenden-Dialog, Abbrechen und bestätigtes Schließen prüfen |
| TV-05 | P0 | Home, andere App, Rückkehr: Diagnosebewegung pausiert; keine Zeitlücke nachgeholt, keine zweite Loop |
| TV-06 | P0 | Testwert speichern, App schließen/öffnen: Persistenz prüfen; Fehler des Speichers dürfen App nicht blockieren |
| TV-07 | P0 | Audio erst nach Nutzeraktion: Wiedergabe/Mute prüfen; Hintergrund stoppt Audio |
| TV-08 | P1 | Alle Menüs und Dialoge ausschließlich per Remote; Fokus sichtbar, kein festhängender Dialog |
| TV-09 | P1 | Runde starten: Countdown, korrekte Richtungen, Fressen/Wachsen, Punkte und Kollisionen |
| TV-10 | P1 | Rechts → Links ignoriert; Klassisch puffert nur Oben, TV-Arcade puffert auch Links |
| TV-11 | P1 | OK/Zurück pausiert; Fortsetzen erst nach Countdown; Neustart/Verlassen mit Verwerfen-Dialog |
| TV-12 | P1 | Bei laufender Runde Home und zurück: Pause sichtbar, kein Tod im Hintergrund; Fokusverlust separat prüfen |
| TV-13 | P1 | Game-over → Neustart; zehn Wiederholungen: kein doppelter Takt, Score und Körper zurückgesetzt |
| TV-14 | P1 | Bestwert/Einstellungen nach Schließen und Neustart erhalten; Update gleicher App-ID separat prüfen |
| TV-15 | P1 | Nach erfolgreichem Start Netzwerk trennen: vollständige Runde und Menüs ohne Serverzugriff spielbar |
| TV-16 | P1 | FHD-Fläche auf dem 4K-TV: kein Beschnitt, keine Verzerrung, Texte aus Sitzentfernung lesbar |
| TV-17 | P2 | 20 Minuten spielen: stabile Geschwindigkeit, keine Abstürze, Rendering-Ziel 60 Bilder/s messen |
| TV-18 | P3 | Alle zehn Abenteuer-Arenen und fünf Tempo-Stufen: Ziellänge/Tor, Zeitlimit, nächster Garten mit Score, Fortschritt nach App-Neustart und Neustart desselben Gartens prüfen |
| TV-19 | P1 | Einstellungen → Zeigerbewegung wählen: vier Richtungen durch relative Bewegung im Spielfeld lenken; Steuerkreuz lenkt dort nicht, Menüs bleiben per Steuerkreuz bedienbar |
| TV-20 | P1 | Empfindlichkeit 1/3/5 vergleichen: größere/kleinere Bewegungen lösen Kurven aus; Zittern und Diagonalen kontrollieren; Einstellungen nach App-Neustart erhalten |
| TV-21 | P1 | Pointer aus Spielfeld bewegen, aus-/einblenden, OK/Zurück und Home nutzen: keine alte Bewegung nach Rückkehr; erste Position setzt nur Basis; Klick pausiert genau einmal |
| TV-22 | P2 | Direktes „Zeiger folgen“: stationären Cursor verfolgen, Gegenrichtung/Mauern/Körper/Tor beachten, Ziel bei Austritt/Pause/Cursor-Ausblenden löschen; Menüeingaben bleiben möglich |
| TV-23 | P2 | Drei Farben und Muster umschalten, Neustart: erhalten und gut lesbar, unveränderte Kollisionsflächen |
| TV-24 | P2 | Gemeinfreie Musik und Spieleffekte hörbar, unabhängige Pegel/0/100 %, Master-Mute, Pause/Resume/Home/Beenden ohne weiterlaufende oder doppelte Quellen |
| TV-25 | P2 | Vollbild per Remote aktivieren, große Spielfeldansicht ohne Seitenmenü, OK/Zurück-Pause und Umschalten erreichbar; Tor, Früchte und HUD nicht abgeschnitten |
| TV-26 | P3 | Custom-Karte, Food Classic/Plenty/Eden, Wachstum Classic/Random, Hindernisse/Items, Randdurchgang, Timer und Kollisionsregeln nach Neustart erhalten. Klassisch speichert die fünf Zufallswerte, TV-Arcade behält das Profil |
| TV-27 | P3 | Pilz stoppt Bewegung 1500 ms und kürzt/Punktabzug, Uhr läuft; Schnecke/Blitz 5000 ms ohne Stoppzeit; Serumverbrauch, Wirbel, Diät und Pfeil testen |

| TV-28 | P3 | Wandrückstoß/1000 ms Stopp, Körperbiss/Mindestlänge, Tor bleibt nach Kürzen offen, Sackgasse und Timeout prüfen |
| TV-29 | P3 | Pfeil kreuzt eigenen Körper, Ausfahrt gerade, keine Wanddurchfahrt; acht Körpernachbarn zerstören Stein/Kiste |
| TV-30 | P3 | Draufsicht/Verfolger/Ego (nach Abschluss) und Übersicht prüfen; Links/Rechts relativ, Hoch halten beschleunigt, Loslassen/Pause stoppt Boost |
| TV-31 | P3 | Zeigerbewegung und Cursor-Folgen in allen Kameras, Randflächen/Himmel zurückweisen, wechselnde Raster unverzerrt |
| TV-32 | P3 | Positionshinweise links/rechts passend zur Kamera, Entfernung hörbar; Mono-Fallback und 0%-Effekte ohne Ton |
| TV-33 | P3 | Update von 0.2.0: alte Bestwerte archiviert, neue Tabellen 0; Design/Steuerung/Fortschrittsindex erhalten, Ego-Abschluss dauerhaft gespeichert |
| TV-34 | 0.4 | Abenteuer Entspannt mit einer Kurve abschließen. Arena 2 ohne Uhr mit vier Früchten beginnen. Standard hat weiterhin Timer und Tor |
| TV-35 | 0.4 | Custom mit Körperkürzung und Betäubung spielen. Während des Stopps abbiegen. Zielarten und gespeicherte Werte prüfen |
| TV-36 | 0.4 | Kamerakurven, Beschleunigen und Loslassen auf dem G4 auf Ruckeln prüfen. Während der Drehung am Cursor orientieren |
| TV-37 | 0.5 | Neues Spiel → Classic, Normal. Vor dem ersten Feldwechsel nach oben lenken. Erste Frucht gibt 5 Punkte |
| TV-38 | 0.5 | Jeden Modus pausieren und speichern. App neu öffnen, alle drei Stände mit Restzeit und Effekten prüfen. Ersetzen abbrechen |
| TV-39 | 0.5 | Standard Arena 1 bis Länge 20 spielen, Tor rechts, Signal und Torbonus prüfen. Nach dem letzten Tor Level 5 Arena 1 und Ego prüfen |
| TV-40 | 0.5 | Klassisch und TV-Arcade wechseln. Bestehende Runde behält ihr Regelwerk. Datierte Bestwerte und Namen nach Neustart prüfen |

Zusätzlich im Browser automatisiert oder gezielt prüfen: volle Belegung ohne
Endlosschleife, freigegebene Schwanzzelle, Wachstum, Eingabepuffer-Überlauf,
beschädigte/gesperrte Speicherung und künstliche große Frame-Lücke.
Diese künstlichen Fälle müssen nicht als schwer reproduzierbarer Remote-Test erfolgen.

## Ergebnisprotokoll bei tatsächlicher Durchführung

Später unter `docs/test-runs/YYYY-MM-DD-g4.md` anlegen; lokale Rohdaten unter dem
ignorierten `docs/test-runs/local/`. Erst nach Testausführung eine Ergebnisdatei erstellen.

Festhalten: Datum, Commit-ID, App-/Paketversion, TV-Modell, webOS-/Firmware-Version,
Remote-Typ, CLI-/Dev-Manager-Version, geprüfte IDs, Ergebnis und Abweichungen.
Bei Fehlern Repro-Schritte und sichtbares Verhalten nennen. Nicht geprüfte Fälle
bleiben offen; ein Browserdurchlauf ist kein bestandener Gerätetest.
