# Roadmap und Arbeitsstand

Stand: 18.12.2026. Aufgabenstatus: **offen**, **in Arbeit**, **erledigt**,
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
Aktuell **nicht begonnen**.

### P0.1 – Gerüst und Paketierung

Abhängigkeit: abgeschlossene Planung. Keine TV-Zugangsdaten erforderlich.

- `package.json`, projektlokales Tooling und Lockfile anlegen; Node-/Toolversionen prüfen.
- TypeScript, esbuild und geeignete Tests einrichten; Skriptvertrag aus der Architektur erfüllen.
- Modulgerüst mit öffentlichen Schnittstellen anlegen; App-Verdrahtung von Eingabe, Loop und Plattform trennen.
- OSS-Kurzentscheidung dokumentieren: patorjk-Dateien konkret prüfen; nur bei klarer Lizenz und geringerem Aufwand übernehmen. Sonst kleine eigene Engine vorbereiten.
- Einfaches Diagnosebild mit Titel, Versionsnummer, Tasteneventanzeige und bewegtem Objekt.
- Kleines Diagnosemenü mit Unterseite, Speicherprobe, Audio-Test und Hintergrundpause für die P0-Pflichtfälle ergänzen.
- FHD-Manifest, stabiles App-ID-Schema, gültiges Icon und relative Ressourcen bereitstellen.
- Aktuelle `@webos-tools/cli` projektlokal erproben und Version festhalten.
- Erzeugtes Paket und referenzierte Dateien prüfen; Build-/Paketierungsanleitung an realen Stand anpassen.

Abnahme: frischer Installationslauf aus Lockfile sowie Check, Tests, Build und
`.ipk`-Paketierung erfolgreich. Browser zeigt Diagnosebild ohne Remote-Ressourcen.
Die Existenz einer `.ipk` allein zählt noch nicht als TV-Kompatibilität.

### P0.2 – Diagnose auf dem OLED55G49LS

Abhängigkeit: P0.1 und TV-Zugriff beziehungsweise Installation durch Nutzer.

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

1. **P1.1 Spielkern:** Raster, Bewegung, Wachstum, Score, Fruchtwahl, Kollision,
   voller Spielplan und deterministische Tests.
2. **P1.2 Eingabe und Takt:** Richtungspuffer, Repeat-Regeln, feste Zeitschritte,
   Start-/Resume-Countdown, Frame-Unterbrechung und Pausentests.
3. **P1.3 TV-Oberfläche:** Hauptmenü, Einstellungen, Hilfe, Pause, Verwerfen-Dialog,
   Game-over und sichtbarer Fokus. Vollständig per Remote.
4. **P1.4 Lokale Daten:** Bestwert je Schwierigkeit, Einstellungen, Schema und Fehlerfälle.
5. **P1.5 Abnahme:** Browserablauf und Gerätetest, Offline-Nachweis, Installations-/Update-Probe,
   reproduzierbares Paket `0.1.0` und dokumentierte Bedienung.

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
