# Code-Review 0.5.0 · 21.12.2026

**0 Findings** in der erneuten unabhängigen Prüfung der Änderungen von
`7ecfa50` bis `39cf156`. Zu Beginn der Prüfung war der Arbeitsbaum sauber.

Geprüft wurden Spielkern, Zeitablauf, Karten, Eingaben, Kameraführung,
Menüs, Speicherung und Migration, Modulgrenzen, Tests und Versionsangaben.
Die vier unterschiedlichen Befunde der ersten beiden Prüfungen sind behoben.

- Die Perspektive richtet die Interpolation nach der gewählten Steuerung aus.
  Beim Ein- oder Ausblenden des Cursors bleibt die Körperposition erhalten.
  Die Rückprojektion nutzt die aktive Perspektivkamera.
- Der Speicherprüfer verlangt einen String für die Art des Gegenstands.
  Ein beschädigter Speicherplatz wird einzeln verworfen.
- Bei abgelaufener Frist endet die Runde spätestens im Frame des
  Betäubungsendes, bevor die Schlange eine weitere Frucht erreichen kann.
- In Plenty und Eden setzt auch ein Pilz den Nachfüllzähler zurück.
  Während der Bewegungssperre läuft dieser Zähler nicht weiter.

`npm run check`, `npm test` mit 104 bestandenen Tests und
`git diff --check 7ecfa50` waren erfolgreich. Der Kampagnentest umfasst
alle 50 Abschnitte mit regulärer Futterplatzierung. Eine weitere lokale
Node-Probe prüfte 13 151 serialisierte Zwischenstände aus 300 Runden über
die drei Modi und beide Spielweisen. Alle Zwischenstände wurden als gültig
erkannt.

Dieser Code-Review umfasst keine eigene Browser-, Paket-, Nokia- oder
LG-Geräteprüfung und keine GitHub-Veröffentlichung.

## Ergänzung zur GitHub-Dokumentation vom 21.12.2026

**0 Findings** bei den lokalen Änderungen nach `39cf156` in README, AGENTS,
PROJECT, MEMORY, Roadmap, Release-Anleitung und Prüfprotokoll. Die Adresse
von `origin` und der Reflog-Eintrag zum Push von `39cf156` stimmen mit den
Angaben überein. Sichtbarkeit, CI und Release bleiben als online ungeprüft
ausgewiesen. Tag, Pre-release, vier Dateien und Prüfsummen passen zum
Workflow. Der Vibe-Coding-Hinweis ist vorhanden. Alle 56 lokalen Verweise
in den sieben Dokumenten und `git diff --check` wurden erfolgreich geprüft.
