# Roadmap und Arbeitsstand

Stand: 19.12.2026. Aufgabenstatus: **offen**, **in Arbeit**, **erledigt**,
oder **wartet auf Gerätetest**. Nur tatsächlich ausgeführte Arbeit abhaken.

## P – Projektvorbereitung

- [x] Nutzerauftrag und konkretes Zielgerät festgehalten.
- [x] webOS-Grundlagen, Fernbedienung und Paketierungsweg recherchiert.
- [x] Open-Source-Kandidaten mit Lizenzbeobachtungen verglichen.
- [x] Projektplan, Agent-Regeln, Architekturentwurf und Übergabe erstellt.
- [x] Eigenständiges lokales Git-Repository mit Branch `main` angelegt.
- [x] Dokumentationsprüfungen und zwei unabhängige Reviews abgeschlossen, jeweils 0 Findings.
- [x] Initialen Planungscommit erstellt.

## P0 – Minimale Plattformprobe

Ziel: technische Unsicherheiten vor größerer Spielimplementierung prüfen.
**P0.1 lokal umgesetzt; P0.2 wartet auf Gerätetest.** Ein offizieller CLI-Vergleich
bleibt wegen fehlenden npm-Netzzugriffs offen. Das erzeugte Diagnosepaket nutzt
den dokumentierten, lokal geprüften GNU-tar/ar-Weg.

### P0.1 – Gerüst und Paketierung

Abhängigkeit: abgeschlossene Planung. Keine TV-Zugangsdaten erforderlich.

- [x] Manifest, Tooling und Lockfile; Node-/Toolversionen prüfen, frisches `npm ci` erproben.
- [x] TypeScript, esbuild und Node-/Browsertests samt dokumentierten npm-Skripten einrichten.
- [x] Öffentliche Modulzugänge; Verdrahtung von Eingabe, Loop und Plattform trennen und automatisch prüfen.
- [x] OSS-Kurzentscheidung: eigenständige Plattformprobe; patorjk bietet dafür keine passende Abkürzung. Keine ungeprüfte Übernahme; Details in der Recherche.
- [x] Diagnosebild mit Titel, Version, Tastenevents und steuerbarer Bewegung erstellen.
- [x] Unterseiten, Speicherprobe, Audio-Test, Hintergrundpause und Beenden-Dialog ergänzen.
- [x] FHD-Manifest, stabile App-ID, eigenes gültiges PNG-Icon und relative Assets bereitstellen.
- [x] Standard-IPK mit GNU tar/ar erzeugen, Struktur und bytegleiche Wiederholbarkeit testen.
- [x] Build-/Paketierungsanleitung und Fortsetzungsdokumentation aktualisieren.
- [x] 17 Verhaltenstests, 3 Browserabläufe und beide unabhängigen aktuellen Reviews mit 0 Findings abschließen.
- [ ] Offiziellen `@webos-tools/cli`-Vergleich nachholen, sobald Netzwerk/CLI verfügbar; kein installierter CLI-Stand behauptet.

Abnahme: frischer Installationslauf aus Lockfile sowie Check, Tests, Build und
`.ipk`-Paketierung erfolgreich. Browser zeigt Diagnosebild ohne Remote-Ressourcen.
Lokal sind diese Kriterien erfüllt. Die Existenz einer `.ipk` allein zählt noch
nicht als TV-Kompatibilität. Konkrete Prüfergebnisse stehen unter
[lokale Prüfung 19.12.2026](test-runs/2026-12-19-local.md).

### P0.2 – Diagnose auf dem OLED55G49LS

Abhängigkeit: P0.1 und TV-Zugriff beziehungsweise Installation durch Nutzer.
Status: **offen**. Bereitgestelltes Paket: `release/de.local.snakeonlg_0.0.1_all.ipk`.

- Paket mit webOS Dev Manager installieren und starten.
- webOS-/Firmware-Version, App-Version, CLI-Version und Remote-Typ protokollieren.
- Pfeile, OK, Zurück sowie Halten und schnelle Tastenwechsel erfassen.
- OK/Klick-Doppelereignisse und Pointer-Wechsel prüfen.
- Grafik, Audio-Freigabe, lokalen Speicher und Back-Verhalten prüfen.
- Hintergrundpause und Rückkehr ohne nachgeholte Schritte nachweisen.

Abnahme: [TV-Testplan](TV-TESTPLAN.md), P0-Fälle, auf dem echten Gerät bestanden;
Abweichungen mit Repro-Schritten dokumentiert und behoben. Ohne Gerät bleiben
P0.2 und der Hardware-Nachweis offen; lokale Arbeiten an P1 dürfen weitergehen.

## P1 – Erste vollständige Classic-Version

Abhängigkeit: P0.1; finale TV-Abnahme zusätzlich P0.2.
Status: **P1.1–P1.4 und lokale P1.5-Prüfung umgesetzt; TV-Abnahme offen.**
Paket: `release/de.local.snakeonlg_0.1.0_all.ipk`.

- [x] **P1.1 Spielkern:** Raster, Bewegung, Wachstum, Score, Fruchtwahl, Kollision,
   voller Spielplan und deterministische Tests.
- [x] **P1.2 Eingabe und Takt:** Richtungspuffer, Repeat-Regeln, feste Zeitschritte,
   Start-/Resume-Countdown, Frame-Unterbrechung und Pausentests.
- [x] **P1.3 TV-Oberfläche:** Hauptmenü, Einstellungen, Hilfe, Pause, Verwerfen-Dialog,
   Game-over und sichtbarer Fokus. Vollständig per Remote.
- [x] **P1.4 Lokale Daten:** Bestwert je Schwierigkeit, Einstellungen, Schema/Migration und Fehlerfälle.
- [x] **P1.5 lokal:** Browserablauf, Offline-Nachweis, Paket `0.1.0` und Bedienung dokumentiert.
- [x] Steuerung wählbar: Steuerkreuz oder relative Magic-Remote-Zeigerbewegung, Empfindlichkeit 1–5 gespeichert; lokal geprüft.
- [ ] **P1.5 Gerät:** echte Installation/Update und Classic-Abnahme am G4.

Ergebnisse: [Classic-Prüfprotokoll](test-runs/2026-12-19-classic.md).

### Öffentliche Ausgabe 0.1.0

- [x] MIT-Lizenz und sichtbaren Vibe-Coding-Hinweis ergänzen.
- [x] Installationsanleitung, Release Notes und Release-Vorbereitungsskript erstellen.
- [x] CI mit Prüfungen und Veröffentlichung der IPK-Assets bei Versionstag vorbereiten.
- [x] Beide aktuellen unabhängigen Reviews mit 0 Findings nach Korrektur des Countdown-Hinweises abschließen; Berichte in `reviews/`, lokaler Abschlussstand in `git log`.
- [ ] GitHub-Repository und Pre-release tatsächlich veröffentlichen; API-Netzzugriff aktuell blockiert.

Details: [Veröffentlichungsablauf](RELEASING.md). Fehlender TV-Test bleibt im Release sichtbar.

Abnahme: Starten → Spielen → Fressen → Pausieren → Fortsetzen → Game-over →
Neustart ohne Maus möglich. Kein 180°-Wenden, keine übersprungenen gültigen
Pufferkurven, kein Einfrieren auf vollem Feld. Bestwerte nach App-Neustart erhalten.
Keine Nachholzüge nach Home/Rückkehr. Alle relevanten Checks und TV-Pflichtfälle grün.
Modulabnahme: Kern-Verhaltenstests ohne DOM/TV ausführbar, keine zyklischen Imports
oder fremden internen Modulzugriffe; Browser- und TV-Adapter nutzen denselben Controller.

## P2 – Snake-III-inspirierte Gestaltung

Abhängigkeit: stabile P1-Version; Referenzvariante vorher abgleichen.

- Eigene plastische Schlangengrafik mit Kopf, Kurven und Schwanz.
- Fruchtdarstellungen, Schatten und gut lesbare Spielfeldgrenzen.
- Weitere Schlangenfarben ohne Änderung der Kollisionsflächen.
- Eigene, stummschaltbare Soundeffekte und gespeicherte Lautstärke-/Mute-Wahl.
- Lesbarkeit, Bediengefühl und Rendering-Leistung am TV abstimmen.

Abnahme: vollständiger Classic-Ablauf bleibt korrekt, aus Sitzentfernung klar
erkennbar, mindestens 20 Minuten am Gerät ohne Absturz oder erkennbare Taktfehler.
Rendering-Ziel 60 Bilder/s messen; bei Abweichungen Grafikaufwand anpassen.

## P3 – Adventure

Abhängigkeit: P2. Regeln vor Implementierung in PROJECT.md ergänzen.

- Drei eigene Karten, Leveldaten validieren, Start und Ausgang erreichbar halten.
- Sammelziel und freigeschalteter Ausgang, anschließend Levelwechsel.
- Fortschritt speichern und nach Neustart fortsetzen können.
- Später optional Timer und einzelne Power-ups mit klar definiertem Ablauf.

Abnahme: drei Karten auf dem Gerät abschließbar; keine unendliche Fruchtwahl,
unerreichbare Pflichtfrucht oder blockierter Pflichtausgang. Levelwechsel setzt
Zeitbasis und Puffer korrekt zurück. Fortschritt über App-Neustart erhalten.

## Rückgabe nach jeder Arbeitseinheit

Kurz in MEMORY.md dokumentieren: geänderte Aufgaben, genaue ausgeführte Checks,
bekannte Fehler/Gerätelücken und nächste konkrete Aufgabe. Aktuelle Befehle und
Quellstruktur in README.md/AGENTS.md aktualisieren. Neue Entscheidungen in der
Architektur festhalten. Keine Planung als bereits fertige Funktion darstellen.
