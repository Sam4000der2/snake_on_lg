# Unabhängige Auftragsprüfung für 0.5.0

21.12.2026 · Zweite Runde · Änderungen von `7ecfa50` bis `39cf156`

**0 Findings**

## Geprüfter Umfang

- Die [Unterschiede zu Snake III](../docs/SNAKE-III-VS-0.4.0.md) mit
  [Spielregeln](../docs/GAMEPLAY.md), Quelltext und Tests abgeglichen.
  Geprüft wurden Spieltempo, Kurven und Kontaktzeitpunkte, Torpositionen,
  Bonus und Übergang, Stufenwahl, Futter und Specials, Kameras, Menüs,
  Profile und die bisherigen TV-Optionen.
- `npm run check`, `npm test` mit 104 bestandenen Tests und
  `git diff --check 7ecfa50` erfolgreich. Der Kampagnentest führt jeden der
  50 Abschnitte mit regulärer Futterplatzierung und Richtungseingaben bis
  zum Tor. Die Abschnitte starten jeweils einzeln.
- In der ersten Runde gemeldete Fehler sind behoben. Der Nachschub bei
  Plenty und Eden berücksichtigt Pilze. Die abgelaufene Uhr verhindert
  einen Sieg im selben Schritt wie das Betäubungsende. Den zweiten Fall
  mit je 50 ms Restzeit und Stopp sowie aktivem Blitz separat nachgestellt.
  Die Regressionstests zur Cursor-Interpolation und zur Ablehnung ungültiger
  Itemtypen bestehen ebenfalls.
- 1200 zusätzliche Starts in beiden Spielweisen, drei Modi und allen
  Stufen simuliert. Alle 1113 noch laufenden Runden ließen sich als JSON
  speichern, validieren und mit identischem Spielzustand wiederherstellen.
  Separat geprüft wurden die drei Namenscodes, Wachstum und Arenawechsel
  im Übungsmodus sowie Laden nach Wechsel der globalen Spielweise.

## Grenzen

Die eigene Kartenführung, zusätzliche TV-Regeln, der Fallback bei knapper
Futterfläche und der Verzicht auf Mehrspieler sind dokumentiert. Die Prüfung
belegt keine exakte zeitliche Übereinstimmung mit einem Nokia-Gerät. Browser,
Paket und Veröffentlichung prüft der Hauptagent separat. Keine Ausführung der
JAR oder Abnahme am LG in diesem Durchlauf.

## Ergänzung zum GitHub-Stand am 21.12.2026

**0 Findings** bei der Prüfung der offenen Dokumentationsänderungen nach
`39cf156` in README, AGENTS, PROJECT, MEMORY, Roadmap, Release-Anleitung und
Prüfprotokoll. Die Adresse `Sam4000der2/snake_on_lg` entspricht dem lokalen
`origin`. Der Reflog von `origin/main` bestätigt den Push von `39cf156`.
Die Anleitung berücksichtigt das bestehende Repository und den automatischen
Release-Workflow mit vier Dateien. Bei der unabhängigen Abfrage über
`git ls-remote` scheiterte die Namensauflösung von `github.com`.
Öffentliche Sichtbarkeit, CI-Status und Release-Downloads bleiben offen.
`git diff --check` bestanden.
