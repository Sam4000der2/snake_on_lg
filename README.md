# Snake on LG

Ein modulares Snake-Spiel für den **LG OLED55G49LS (G4, Modelljahr 2024)**.
Offline als `.ipk` über den webOS Dev Manager installieren und mit der
Fernbedienung spielen. Farbiger Gartenstil, angelehnt an Nokia Snake III.

**Version 0.5.0:** Classic, Abenteuer mit fünf Level-Stufen × zehn eigenen Arenen
und Benutzerdefiniert; Snake-III-Regeln, sechs Specials, Verfolger-/Ego-Kamera,
drei Steuerungen, anpassbare Schlange, Musik, Positionshinweise und Vollbild.
Lokale Verifikation vorhanden; die echte LG-Geräteabnahme steht aus.

**Vibe Coding:** Das Projekt entsteht im Dialog mit dem Nutzer mit **OpenAI
Codex**. Planung, Code, Dokumentation und Tests wurden mit KI-Unterstützung
erstellt. Automatisierte Checks und dokumentierte Reviews begleiten die Arbeit.
Eigenständiges Fanprojekt ohne Verbindung zu LG oder Nokia, eigener Code und
eigene Grafik unter [MIT-Lizenz](LICENSE).

[Quellcode auf GitHub](https://github.com/Sam4000der2/snake_on_lg) ·
[Releases und TV-Pakete](https://github.com/Sam4000der2/snake_on_lg/releases)

Für die Installation benötigst du die Datei mit der Endung `.ipk`.
Version 0.5.0 ist für die Geräteabnahme als Beta vorgesehen.
[Release Notes](docs/releases/v0.5.0.md), [Installation](docs/INSTALL.md),
[Veröffentlichungsablauf](docs/RELEASING.md).

## Spielen

Die neue Spielweise **Klassisch** ist voreingestellt. Unter Einstellungen kannst du
zur schnelleren **TV-Arcade** wechseln. Dort stehen die drei Modi direkt im Hauptmenü.
Bei Klassisch öffnet **Neues Spiel** die Auswahl. Mit **Pause → Speichern und zurück**
bleibt je eine Runde pro Modus erhalten. Über **Fortsetzen** wählst du den Spielstand.

**Für die erste Runde** wähle Abenteuer → Entspannt. Die ersten
zwei Früchte liegen geradeaus. Gleich nach der zweiten mit Classic-Kamera oder Draufsicht nach
unten abbiegen, mit Verfolgerkamera nach rechts. Die dritte Frucht schließt die
Arena sofort ab. Es gibt kein Zeitlimit. Beide Varianten teilen sich Freischaltungen
und Bestwert. Bei Standard sind zuerst 20 Segmente in 120 Sekunden nötig.
Das Tor öffnet rechts. Fahre hindurch, um mit Bonus automatisch weiterzuspielen.
In späteren Arenen wechselt die Torseite. Unter **Level auswählen** kannst du
bereits freigeschaltete Level bei Arena 1 beginnen.

Unter **Benutzerdefiniert → Kollisionen** kannst du „Eigener Körper“ auf „Kürzen“
und „Wand & Hindernis“ auf „Betäubung“ stellen. Unter **Rundenziel** durchläuft
OK die Zielarten und die angebotenen Werte. Wähle Endlos, Früchte, Länge,
Punkte oder Länge und Tor. Unter **Arena & Futter** findest du die Karte mit
Vorschau, Wachstum, Power-ups und die Beschleunigung. Bei Klassisch speichert die Zufallsrunde Karte,
Futter, Wachstum, Hindernisse und Power-ups. Boost und eigene Ziel- und
Kollisionsregeln bleiben erhalten. TV-Arcade würfelt nur für die laufende Runde.


| Modus | Aufgabe |
| --- | --- |
| Classic | Eine Frucht sammeln, wachsen, Wände und Körper meiden; Bestwert je Tempo |
| Abenteuer | Standard auf zehn Karten in fünf Stufen. Ziellänge erreichen und das Tor vor Zeitablauf betreten; Fortschritt gespeichert |
| Benutzerdefiniert | Kartenwahl, Food Classic/Plenty/Eden, Classic-/Random-Wachstum, Hindernisse, Power-ups, Randdurchgang, Zeitlimit und Zufallskonfiguration |

Normale Frucht: +5 Punkte/+1 Segment, Startlänge 9. Pilz hält die Schlange
1500 ms an, kürzt und zieht Punkte ab; die Uhr läuft weiter. Schnecke/Blitz,
Serum, Wirbel, Pfeil und Diätgetränk ersetzen die früheren eigenen Items.
Abenteuer im Standardmodus bietet Wandrückstoß, Körperbiss und ein dauerhaft geöffnetes Tor nach
Ziellänge. Steine/Kisten durch acht Körpernachbarn zerstören. Referenzwerte,
eigene Karten und offene Randfälle stehen unter [Spielregeln](docs/GAMEPLAY.md).

Einstellungen → Steuerung: **Steuerkreuz**, **Zeigerbewegung** oder **Zeiger folgen**.
Der letzte Modus steuert bei jedem Zug zur Cursorposition und beachtet die
erlaubten Nachbarzellen. Die Schlange fährt nach Ankunft weiter; lokale Lenkung
garantiert keinen vollständigen sicheren Weg. Zeiger-Modi brauchen den sichtbaren
Cursor innerhalb des Spielfelds. Empfindlichkeit 1–5 gilt für relative Zeigerbewegung.
Menüs bleiben in allen Modi mit dem Steuerkreuz bedienbar. Classic und Draufsicht lenken
absolut; Verfolger/Ego dreht mit Links/Rechts und beschleunigt beim Halten von
Hoch. In der Draufsicht die aktuelle Richtung halten. Bei Klassisch hat Classic keinen Boost, Abenteuer immer und Custom nach Wahl.

**OK** bestätigt oder pausiert, **Zurück** navigiert beziehungsweise öffnet die
Pause. Start/Fortsetzen beginnen mit 3–2–1. Neustart und Verlassen einer laufenden
Runde benötigen eine Bestätigung. Nach Home oder Fokusverlust bleibt die Runde
pausiert. Im Browser: Pfeile, Enter und Escape.

Einstellungen → **Bild und Ton**: Classic mit fester Blickrichtung, Draufsicht, Verfolgerkamera, Übersichtskarte,
Ego-Kamera nach Abenteuerabschluss, drei Farben und drei Muster, Vollbild,
Musikschalter sowie getrennte Musik-/Effektlautstärken. „Ton“ ist der gemeinsame
Hauptschalter. Musik ist eine eigene synthetische Wiedergabe der gemeinfreien
Melodie **Greensleeves**; [Herkunft und Nachweis](docs/MUSIC.md). Alle Ressourcen
bleiben lokal. Im Vollbild verschwinden Titel/Seitenmenü während des Spiels;
Pause und Game-over bleiben per Remote erreichbar. Im Browser wird zusätzlich
die Fullscreen-API genutzt, wenn verfügbar.

## Entwickeln und prüfen

Benötigt: Node.js ab 22.18, npm; für die Linux-Paketierung GNU `tar` und `ar`.
Geprüfte Umgebung: Node 22.21.1 / npm 11.21.1.

```bash
npm ci
npm run dev
```

Vorschau unter **http://127.0.0.1:5173**; nach Änderungen neu laden. Der Server
lauscht nur lokal und liefert die gebaute App. In der verwalteten Agent-Umgebung
war direktes Binden von Port 5173 mit `EPERM` blockiert, innerhalb der Browsertests
erfolgreich. Nach `npm run build` funktioniert auch `dist/index.html` als Datei-URL.

```bash
npm run check
npm test
npm run test:browser
npm run release:prepare
```

`check` prüft TypeScript, Modulgrenzen, Importzyklen, JS-Syntax und Manifest.
Verhaltenstests decken alle Modi, legale Abschlusszeugen mit kontrollierten
Früchten für alle 50 Stufen, Pause/Timer, Steuerung,
Musik, Speicher und Paketformat ab. Browsertests prüfen auch echte Audioquellen,
Vollbild, Offline-Datei-URL und Screenshots unter dem ignorierten `test-results/`.
Browserpfad bei Bedarf über `BROWSER_EXECUTABLE` setzen; sonst vorhandenes
Chrome/Chromium oder einen installierten Playwright-Browser nutzen.

`release:prepare` erzeugt `release/de.local.snakeonlg_0.5.0_all.ipk`,
`INSTALL.md`, `RELEASE_NOTES.md` und `SHA256SUMS`. `npm run package` erzeugt nur
das IPK. `.npmrc` deaktiviert Dependency-Lifecycle-Skripte; der echte Build prüft
esbuild. Keine globale Installation oder Runtime-Abhängigkeit erforderlich.

Die Paketierung verwendet GNU tar/ar. Die offizielle LG-CLI ließ sich hier wegen
fehlenden npm-Netzzugriffs nicht installieren. CLI-Vergleich und TV-Installation
bleiben offen; bei separat vorhandener CLI ist `npm run package:ares` vorbereitet.
Buildziel Chromium 108, Browserprüfungen mit modernem Chrome. Ein Browsererfolg
belegt keine TV-Framerate oder echte Magic-Remote-Latenz.

## Orientierung und Weiterarbeit

| Datei | Inhalt |
| --- | --- |
| [PROJECT.md](PROJECT.md) | Produktziel, Umfang und Gerät |
| [AGENTS.md](AGENTS.md) | Arbeitsregeln und verbindliche unabhängige Reviews |
| [MEMORY.md](MEMORY.md) | Aktueller Stand und nächste Aufgaben |
| [Roadmap](docs/ROADMAP.md) | Arbeitsstand und Geräteabnahme |
| [Architektur](docs/ARCHITECTURE.md) | Module, Verträge und Build |
| [Spielregeln](docs/GAMEPLAY.md) | Modi, Level, Items und belegte Snake-III-Orientierung |
| [Ausgangsvergleich mit Snake III](docs/SNAKE-III-VS-0.4.0.md) | Unterschiede zu 0.4.0 bei Takt, Arenen, Regeln, Menüs und Spielständen |
| [Historischer Snake-III-Vergleich](docs/SNAKE-III-3.07.2.md) | JAR-/Dekompilatbefunde, Vergleich mit 0.2.0 und offene Detailregeln |
| [Musik](docs/MUSIC.md) | Gemeinfreies Werk, Bearbeitung und Audioverhalten |
| [TV-Testplan](docs/TV-TESTPLAN.md) | Offene Hardware-Pflichtfälle |
| [Fremdbestandteile](THIRD_PARTY.md) | Lizenz-/Herkunftshinweise, auch im IPK |

`game` besitzt Regeln und Kollisionen, `levels` Kartendaten, `play` Countdown und
Timer, `input` die austauschbaren Eingaben. Canvas, DOM-Menüs, Audio, Speicher
und Plattformzugriff liegen in eigenen Modulen. Ein geteilter Kern bedient alle
drei Modi; automatisch geprüfte Importkanten erhalten die Modularität.
Die bisherige „TV-Diagnose“ bleibt mit Testton, Geräteinfo, Speicher und
Tasteneventanzeige erreichbar. Speicherformat v2 ergänzt alte Profile um Defaults
und übernimmt ursprüngliche Diagnose-v1-Werte. Die Bestwerte aus 0.3 und 0.4 bleiben erhalten. Bestwerte aus 0.2 und früher werden einmalig archiviert.

Die Abnahme am Fernseher steht aus. Das lokale Ergebnis steht im
[Prüfprotokoll 0.5.0](docs/test-runs/2026-12-20-reference.md).
