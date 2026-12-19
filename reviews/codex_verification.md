# Unabhängige Auftragsverifikation – Garten 0.2.0

Datum: 19.12.2026. Reviewer: `garden_verification`.
Basis: `4b8c060`; zweiter vollständiger Durchgang auf dem korrigierten
staged/unstaged Stand einschließlich der zusätzlichen Fullscreen-No-op-Härtung.
**Ergebnis: 0 Findings im lokal verifizierbaren Umfang.**

Der andere aktuelle Reviewbericht wurde nicht gelesen. Frühere abgebrochene
Versuche zählen nicht; die unten aufgeführten finalen Prüfungen wurden in
diesem erfolgreichen Durchgang tatsächlich erneut ausgeführt.

## Vorherige Findings geschlossen

1. **Verspäteter Musikstart nach Game-over/Sieg:** Terminal-Cues erhöhen jetzt
   die Generation vor dem frühen Rücksprung und entwerten ausstehende Starts.
   Nach einer späten Audiofreigabe entstehen weder Musikloop noch Countdown.
   Der Controller lässt den späten Countdown nur während `ready` zu.
   Eigene direkte Assertion mit verzögertem Resume: nach Terminal-Cue **0**
   Musikstarts und suspendierter Context. Die Regressionstests decken Verlust
   und Sieg sowie verspätete Fehler gegenüber einer neueren Anfrage ab.
2. **Überholte Vollbildwahl:** `desired`, Revision und abgearbeitete Revision
   bestimmen das letzte Ziel; native Übergänge werden seriell abgeschlossen.
   Die zusätzliche Schleife erfasst auch eine noch ausstehende Folgeanfrage
   nach einem bereits synchron erledigten No-op. Eigene direkte Assertion:
   verzögerter Einstieg gefolgt von Ausschalten endet ohne native Vollansicht;
   die erste native Anfrage erfolgt weiterhin synchron zur Nutzeraktion.
   Tests prüfen beide No-op-Richtungen und einen dritten Wechsel während
   laufendem Ein-/Ausstieg. Veraltete Controller-Meldungen sind über `displayRun` gesperrt.

## Abgleich mit dem Nutzerauftrag

| Anforderung | Verifizierter Stand |
| --- | --- |
| LG OLED55G49LS, Offline-IPK, Remote | Konkretes Gerät/FHD/Chrome-108-Buildziel dokumentiert; lokales Paket vorhanden, Remote-/Lebenszyklusregressionen bestanden; echte TV-Installation offen |
| Drei Spielmodi | Gemeinsamer Kern für Classic, Abenteuer und Custom; Menüauswahl, eigene Bestwerte und persistente Custom-Regeln geprüft |
| Abenteuer, Items und Level | Sechs verbundene eigene Gärten, legale Abschlüsse im Zeitbudget, Ziellänge/Tor/Timer, Zeitstopp/Slow/Bonus, Fortschritt, Scoreübernahme und Neustart derselben Karte geprüft |
| Steuerungswahl | D-pad, relative Bewegung mit gespeicherter Empfindlichkeit und direktes Cursor-Folgen über legale Nachbarzellen; Quellenfilter, Skalierung und Zielreset geprüft |
| Schlangendesign/Charme | Heller Garten, plastische Schlange, drei Farben/drei Muster, Früchte, Schatten und Animationen; Designwahl/Persistenz und Screenshots geprüft |
| Musik und Effekte | Gemeinfreie Greensleeves-Melodie neu synthetisiert, getrennte Pegel/Master-Mute, echte Browserquellen und Suspendierung; Terminal-Race geschlossen |
| Vollbild | Großes Spielfeld ohne Seitenmenü während der Runde, erreichbare Pause, API-Fallback und zuletzt gewählte Einstellung einschließlich Race-/No-op-Fällen geprüft |
| Modularität/Fortsetzung | DOM-freier Kern, getrennte Level-/Sitzungs-/Input-/Renderer-/Audio-/Plattformmodule, explizite Ports und automatisch geprüfte Importkanten; PROJECT/AGENTS/MEMORY und Spielregeln vorhanden |
| Veröffentlichung/Herkunft | Vibe-Coding-Hinweis, MIT und Musikherkunft in Dokumenten/Paket; fertige lokale Release-Dateien und CI vorbereitet. Tatsächlicher GitHub-Release bleibt wegen externer Zugriffssperre offen |

Die Beschreibung von Snake III belegt die Grundmodi/Mechaniken. Eigene Karten,
Zahlen und die Auslegung toleranter Abenteuer-Kollisionen sind ausdrücklich
ausgewiesen. Ein vollständiger Original-Nachbau, 3D-Kamera oder Bluetooth-Modi
werden nicht als implementiert ausgegeben.

## Unabhängig ausgeführte finale Prüfungen

Alle `dist/` und `release/` verändernden Prüfungen wurden einzeln und
nacheinander auf dem korrigierten finalen Stand ausgeführt.

| Prüfung | Ergebnis |
| --- | --- |
| `npm run check` | Typecheck, Modulgrenzen, Importzyklen, JS-Syntax und Manifest erfolgreich |
| `npm test` | **65 von 65** Verhaltenstests bestanden, einschließlich aller sechs Levelabschlüsse, Timer/Items/Fortschritt und vier neuer Race-/No-op-Regressionen |
| `npm run test:browser` | **13 von 13** Abläufen bestanden: komplette Classic-Runde, bestehende P0-/Remote-/Blur-Fälle, Design/Persistenz, Follow, Modi, Vollbildlayout, echte Audioquellen und Offline-Datei-URL |
| `npm run release:prepare` | IPK 0.2.0, Anleitung, Release Notes und SHA256SUMS frisch erzeugt |
| `sha256sum --check SHA256SUMS` | Alle drei Nutzdateien erfolgreich geprüft |
| Eigene Python-IPK-Auswertung | 3 ar-Mitglieder, 7 App-Dateien plus packageinfo; alle App-Dateien bytegleich zu finalem `dist`, Metadaten/App-ID/FHD/Version 0.2.0 und Epoch-Zeitstempel korrekt |
| Paketierte Hinweise | Vollständige MIT-Lizenz und Musikherkunft/PD-Hinweis bytegleich zu Repository-Quellen; Anleitung und Release Notes ebenfalls bytegleich zu Quelldokumenten |
| Eigene direkte Race-Prüfung | Kein verspäteter Terminal-Musikstart; letzter Fullscreen-Wunsch wird eingehalten, erste native Anfrage synchron zur Nutzeraktion |
| Dokumentation | 18 Markdown-Dateien außerhalb der Reviews, 52 lokale Links, UTF-8/LF/abschließender Zeilenumbruch ohne Fehler |
| Workflow | YAML geparst, Prüfjob mit Leserechten und abhängiger Release-Job mit Schreibrechten; Pre-release-Flag bestätigt, kein Cloud-Lauf |
| Whitespace | `git diff --cached --check` und `git diff --check` erfolgreich |
| GitHub-Stand | `git remote -v` leer; keine öffentliche Veröffentlichung durch diesen Lauf verifiziert |

Classic-, Vollbild- und Abenteuer-Screenshots wurden im Rahmen des vollständigen
eigenen Browserprüfumfangs visuell geprüft. Der finale Browserlauf erzeugte diese
erneut. Die tatsächliche TV-Hörbarkeit oder Framerate wird daraus nicht abgeleitet.

Musikquellen wurden unabhängig aufgerufen: [Mutopia 1265](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1265)
bezeichnet den datierten Notensatz als Public Domain; die
[Mutopia-Lizenzseite](https://www.mutopiaproject.org/legal.html) erläutert freie
Änderung, Aufführung und Aufnahme. Die App importiert keine fremde Audioaufnahme.

## Grenzen und Abschluss

Keine echte LG-Installation/Update, keine Messung der Remote-Latenz/TV-Framerate,
keine abgehörte TV-Musik, kein Chromium-108-Laufzeitnachweis und kein offizieller
CLI-Vergleich. Moderne Chrome-Tests und simulierte Cursor-/Lifecycle-Ereignisse
ersetzen die Geräteabnahme nicht. Exakte Original-Selbstbiss-/Schrumpfdetails,
vollständige Itemliste und Originalkarten sind unbestätigt; eigene Auslegungen
sind ausdrücklich dokumentiert.

GitHub-Netz-/Authentifizierungssperre wurde hier nicht erneut abgefragt.
Repository, Cloud-CI und öffentliche Release-Assets bleiben unerledigt. Dieser
Reviewer hat nur diesen Bericht als Projektdatei geschrieben, keine
Implementierung geändert und nichts committed oder veröffentlicht.

Nach beiden erfolgreichen unabhängigen Reports dürfen die Abschlussnotizen in
MEMORY/Roadmap/Prüfprotokoll den tatsächlich erreichten Status bestätigen.
Geräteabnahme und öffentliche Veröffentlichung dürfen dabei weiterhin nicht
als erledigt dargestellt werden.
