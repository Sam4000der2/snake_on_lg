# Unabhängige Auftragsverifikation – P0.1

Datum: 19.12.2026. Ergebnis: **0 Findings**.
Prüfstand: staged Änderungen auf Basis von `0d4261a`, einschließlich der
Korrekturen für langes OK-Halten und spätes Loslassen nach Fokusverlust.
Der andere aktuelle Reviewbericht wurde nicht gelesen.

## Abgleich mit dem Auftrag

Die beauftragte Fortsetzung umfasst P0.1: modulare Plattformdiagnose,
Browserstart und ein lokal erzeugtes IPK für die spätere Geräteprüfung.
Classic-Spielregeln, TV-Installation und P0.2-Abnahme gehören noch nicht dazu.

| Anforderung | Evidenz / Ergebnis |
| --- | --- |
| Zielgerät und Fernbedienung | OLED55G49LS durchgehend dokumentiert; Richtungscodes, OK, Zurück, sichtbarer Fokus und Browser-Ersatz implementiert |
| Modulare Grundlage | Getrennte Module `app`, `input`, `loop`, `probe`, `render`, `ui`, `storage`, `audio`, `platform`; Verdrahtung in `main.ts`, explizite Ports und öffentliche Modulzugänge; Importgrenzen und Zyklen geprüft |
| Browserunabhängige Logik | Bewegungsmodell und Uhr ohne Browser lauffähig; Controller mit Test-Ports prüfbar; noch kein vorgetäuschter Classic-Kern |
| Plattformprobe | Bewegungssteuerung, Pause/Fortsetzen, Hintergrundpause, Ereignisanzeige, Speicherprobe, Testton, Geräteinfo und bestätigtes Beenden vorhanden |
| Browserstart und lokale Ressourcen | HTTP- und Datei-URL-Abläufe erfolgreich; Chrome-108-Buildziel, IIFE und relative Assets; keine externe Laufzeitbibliothek oder Netzwerkabhängigkeit |
| Paketierung | `release/de.local.snakeonlg_0.0.1_all.ipk` reproduzierbar erzeugt; Archivstruktur, Metadaten und vollständige App-Dateien geprüft |
| Fortsetzbare Übergabe | README, AGENTS, MEMORY, Architektur, Roadmap und Prüfprotokoll stimmen mit dem Implementierungsstand überein; P1.1 als nächster lokaler Schritt und getrennte P0.2-Geräteabnahme dokumentiert |
| Git-Hygiene | Eigenes Repository auf `main`, kein Remote; Build, Release, Abhängigkeiten und lokale Browserartefakte ignoriert; kein Commit oder Push durch den Reviewer |

## Frühere Befunde geschlossen

`src/input/index.ts` unterdrückt Klicks während gehaltenem OK und bis 400 ms
nach dem Loslassen. Ein normalisierter OK-Keyup setzt den Zeitpunkt auch dann,
wenn ein Hintergrundwechsel den gehaltenen Tastenzustand bereits geleert hat.

Die vorherigen Reproduktionen wurden zusätzlich zu den vorhandenen Tests direkt
am neuen Gate-Vertrag nachvollzogen:

- Langes Halten: Klick während des Haltens und unmittelbar nach Release gesperrt;
  nach Ablauf des Zeitfensters wieder freigegeben.
- `keyDown(ok, 0)` → `clear(100)` → `keyUp(ok, 650)`:
  `shouldIgnoreClick(651)` ist jetzt **true**, bei 1051 ms wieder **false**.
- Der neue Browserfall bestätigt bei gehaltenem OK, Fokusverlust, spätem Release
  und zusätzlichem Resume-Klick eine weiterhin pausierte Bewegungsprobe.
  Erst ein neuer ausdrücklicher Enter-Druck setzt sie fort.
- Unbekannte Tastennamen wie `constructor`, `toString` und `__proto__` werden
  korrekt ignoriert.

## Unabhängig ausgeführte Prüfungen

Alle npm-Prüfbefehle wurden einzeln und nacheinander ausgeführt.

| Prüfung | Ergebnis |
| --- | --- |
| `npm run check` | Erfolgreich: TypeScript, Modulgrenzen, Importzyklen, JS-Syntax und Manifest |
| `npm test` | **17 von 17** Verhaltenstests bestanden, einschließlich Paketdeterminismus und OK-Regressionen |
| `npm run test:browser` | **3 von 3** Chrome-Abläufen bestanden, einschließlich HTTP, Datei-URL, Offline-Bedienung und neuer Blur-/Release-Regression |
| `npm run package` | Build validiert, aktuelles IPK erzeugt |
| Separate Python-Auswertung des aktuellen IPK | ar-Signatur, drei Archivmitglieder, tar-Struktur, Besitzer/Zeitstempel sowie alle sechs App-Dateien bytegleich zu `dist/` bestätigt |
| Dokumentation und Git | 28 lokale Markdown-Links außerhalb der Reviewberichte und UTF-8/LF-Prüfung fehlerfrei; beide Whitespace-Prüfungen erfolgreich; Artefakt-Ignore-Regeln bestätigt |

Die FHD-Startansicht wurde im Rahmen der Gesamtprüfung als Screenshot visuell
geprüft. Paketpfade und Metadaten wurden außerdem anhand des
[webosbrew-Packagers](https://github.com/webosbrew/webos-packager-plugin/blob/master/src/ipk.ts)
und des [offiziellen CLI-Quelltexts](https://github.com/webos-tools/cli/blob/main/lib/package.js)
nachvollzogen. Der eigene Beenden-Dialog mit `window.close()` folgt dem beschriebenen
Weg der [LG-Back-Dokumentation](https://webostv.developer.lge.com/develop/guides/back-button).

## Grenzen und Abschlussstand

Kein TV-Test, keine Installation über Dev Manager und kein Laufzeitnachweis auf
Chromium 108. Die Browserläufe verwenden das vorhandene moderne Chrome.
`pagehide` mit `persisted: true` wird nur simuliert; das Protokoll stellt dies
zutreffend dar. Eine tatsächliche Seitencache-Wiederherstellung ist nicht belegt.
Hörbarkeit, echte Remote-Ereignisse, webOS-Firmware, TV-Speicherpersistenz und
Beenden am Gerät bleiben offen.

Den dokumentierten DNS-Fehler der CLI-Installation, den direkten Port-5173-Fehler
und das bereits protokollierte frische `npm ci` habe ich nicht erneut reproduziert.
Der HTTP-Server war innerhalb des eigenen Browserlaufs erfolgreich; ein dauerhafter
Vorschau-Server wurde nicht gestartet. Format- und Determinismusprüfungen ersetzen
weder offiziellen CLI-Vergleich noch TV-Akzeptanz. Diese Grenzen sind offen ausgewiesen.

Die Abschlussnotizen in MEMORY/Prüfprotokoll und der Implementierungscommit sind
nach beiden erfolgreichen Reviews noch zu erledigen. Dieser Reviewer änderte nur
diesen Bericht als Projektdatei; Checks erzeugten ausschließlich ignorierte Artefakte.
