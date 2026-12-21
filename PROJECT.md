# Projekt: Snake on LG

Stand: 21.12.2026, Version **0.5.0**. Lokal implementiert, echte Geräteabnahme offen.

## Auftrag und Zielgerät

Snake auf dem **LG OLED55G49LS (G4, Modelljahr 2024)** vollständig mit der TV-Remote
spielen und als offlinefähige `.ipk` über den webOS Dev Manager installieren.
Der Nutzer fordert ausdrücklich Modularität und gute Fortsetzbarkeit ohne den
ursprünglichen Chat. Projektplan, AGENTS und MEMORY sind deshalb Teil des Produkts.

| Punkt | Kenntnisstand |
| --- | --- |
| Gerät | Nutzer bestätigt OLED55G49LS; [LG-Modellseite](https://www.lg.com/de/tvs-und-soundbars/oled-evo/oled55g49ls/) nennt G4, webOS 24 und Magic Remote |
| Laufzeitziel | webOS 24 / Chromium 108, neuere Firmware zusätzlich prüfen |
| Tatsächliche Firmware | Noch nicht am Gerät ausgelesen |
| App-Fläche | 1920 × 1080, auf dem 4K-Panel skaliert; keine Verzerrung des Rasters |
| Installation | Lokales `.ipk`, stabile App-ID `de.local.snakeonlg`, Dev Manager |
| Veröffentlichung | [GitHub](https://github.com/Sam4000der2/snake_on_lg) als origin eingerichtet. Öffentliches Release mit Vibe-Coding-Hinweis beauftragt |

## Nutzeranforderungen im aktuellen Ausbau

- Farbiger, verspielter Charme von **Nokia Snake III**: plastische Schlange mit
  Gesicht, Garten, Äpfel/Birnen/Kirschen, Schatten und kleine Animationen.
- Drei Modi wie bei Snake III: **Classic**, **Abenteuer**, **Benutzerdefiniert**;
  Regeln, Items und Level an den verfügbaren Beschreibungen orientieren.
- Präzisierung: Das tatsächliche **Nokia Snake III** ist der Vergleichsmaßstab.
  Mehrspieler ist vom gewünschten Ausbau ausgenommen. Unbelegte Itemtabellen
  werden nicht automatisch zu neuen Spielvorgaben; zuerst Originalbefunde prüfen.
- Remote-Steuerung wählbar: Steuerkreuz, relative Zeigerbewegung mit gespeicherter
  Empfindlichkeit und ein weiterer Modus, der der Cursorposition direkt folgt.
- Anpassbares Schlangendesign: drei Farben und drei Muster mit unveränderten Kollisionsflächen.
- Ton, gemeinfreie Musik, getrennte Lautstärken und Haupt-Stummschaltung.
- Per Remote erreichbarer Vollbildmodus mit großem Spielfeld und zugänglicher Pause.
- Eigenständige Grafiken/Karten, keine übernommenen Originalassets; Quellen/Lizenzen dokumentieren.

## Spielkonzept und Regeln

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


Verbindliche Beschreibung: [Spielregeln](docs/GAMEPLAY.md). Der
[Vergleich mit der Snake-III-JAR](docs/SNAKE-III-3.07.2.md) trennt grobe
Übereinstimmungen, Abweichungen und noch ungeklärte Originaldetails.

| Modus | Umgesetzter Umfang |
| --- | --- |
| Classic | 20×11 freie Felder bei Klassisch, 30×18 bei TV-Arcade, Startlänge 9, eine Frucht, +5 Punkte/+1 Segment, tödliche Kollisionen, Längenlimit 149, Bestwert je Tempo |
| Abenteuer | Zehn eigene variable Arenen × fünf Level-Stufen, Eden-Food, Ziellänge/Tor/Timer, Rückstoß/Körperbiss, Specials und gespeicherter Fortschritt |
| Benutzerdefiniert | Zehn Karten, Food Classic/Plenty/Eden, Wachstum Classic/Random, Hindernisse/Specials, Randdurchgang, optional 60/120/180 s und Zufall |

Pilz stoppt die Bewegung 1500 ms und kürzt samt Punkteabzug, die Uhr läuft weiter.
Schnecke/Blitz, Serum, Wirbel, Pfeil und Diätgetränk folgen den statischen
Referenzbefunden. Körperbrücken und Zerstören von Steinen/Kisten durch acht
Nachbarzellen sind implementiert; offene Original-Randfälle mit eigenen
Festlegungen in GAMEPLAY.md. Keine vollständige Originalidentität behaupten.
Alle Arenen haben zusammenhängende freie Felder; kontrollierte Fruchtpositionen
belegen in TV-Arcade legale Abschlusswege für 50 Stufen, keinen zufälligen Komplettlauf.

Start und Fortsetzen mit 3–2–1; begrenzter Richtungspuffer, kein 180°-Wenden.
Pause/Hintergrund stoppt Timer, Bewegung und Audio; Rückkehr startet nicht automatisch.
Verwerfen oder Überschreiben erfordert eine Bestätigung.
Menüs, Hilfe, Pause, Game-over, Diagnose und Beenden sind mit Remote erreichbar.

## Eingaben und Vollbild

| Eingabe | Verhalten |
| --- | --- |
| Steuerkreuz | Menüs in allen Steuerungsarten; Classic und Draufsicht absolut, Verfolger/Ego relativ links/rechts; optional Halte-Boost |
| Relative Zeigerbewegung | Kurzer Impuls lenkt nach dominanter Achse, Schwelle abhängig von Empfindlichkeit 1–5 |
| Cursor direkt folgen | Zielposition pro Rasterzug erneut auswerten, erlaubten Nachbar wählen; kein vollständiger Wegfinde-Autopilot |
| OK / Canvas-Klick | Bestätigen oder pausieren; Doppelereignisse/Repeat unterdrücken |
| Zurück / Browser-Escape | Menüebene zurück, Pause/Fortsetzen; am Hauptmenü Beenden-Dialog |
| Home / langes Zurück | Betriebssystemfunktion; Hintergrundpause beachten |

Zeiger-Ziel/Basis bei Ein-/Austritt, Cursorwechsel, Resize, Pause und Hintergrund
zurücksetzen. Zielring und Hinweise erklären die aktive Steuerung. Nach Ankunft
fährt die Schlange weiter; Eingaberegeln und räumliche Grenzen bleiben gültig.

Vollbild blendet Titel/Seitenmenü während einer Runde aus. Pause und Game-over
zeigen ein Menü über dem Feld. Browser-Fullscreen zusätzlich versuchen, bei
Ablehnung bleibt das große Layout nutzbar. Verlassen der Browser-Vollansicht pausiert.

## Darstellung, Ton und Modularität

Draufsicht sowie Canvas-Softwareperspektive für Classic, Verfolger und Ego; reine
Kameraprojektion und inverse Cursorabbildung im Modul `camera`. Ego nach
Abschluss von Stufe 5/Arena 10, Übersicht zuschaltbar. Die Schlange ist in drei
Paletten (Koralle, Limette, Sonnengelb) und Ringel/Punkte/einfarbig anpassbar.
Gartenhintergrund wird gecacht; keine Regelberechnung im Renderer.
Rendering-Ziel 60 Bilder/s; echte Leistung und Lesbarkeit aus Sitzentfernung am TV prüfen.

Musik: gemeinfreie Traditionsmelodie **Greensleeves**, eigene synthetische
Wiedergabe und Begleitung. Herkunft: [MUSIC.md](docs/MUSIC.md), im IPK
`THIRD_PARTY.txt`. Spielereignisse haben eigene Effekte, getrennte Lautstärken
und Haupt-Mute. Kein Netzwerk oder Backend beim Spielen.

`game` ist unabhängig von DOM/Uhr/Audio/Storage. `levels` liefert Daten,
`play` steuert Countdown/Timer/Takt, `input` übersetzt Eingaben. Controller,
Canvas, DOM, Audio, Plattform und Speicher bleiben getrennte Module mit kleinen
Ports und automatischer Importprüfung. Drei Modi verwenden denselben Kern.

## Abnahme und offene Grenzen

Lokal: Check, Verhaltenstests, Browserabläufe, sichtbare Screenshots, deterministisches
IPK und Release-Prüfsummen; zwei unabhängige Reviews nach AGENTS vor Commit.
Aktuelle Ergebnisse im [Prüfprotokoll](docs/test-runs/2026-12-20-reference.md).

Offen: Installation/Update am G4, tatsächliche Firmware, echte Remote-Latenz,
Audio/Lesbarkeit und 20-Minuten-Leistungstest; offizieller CLI-Vergleich.
Browser- und Hardware-Ergebnisse strikt trennen. [TV-Testplan](docs/TV-TESTPLAN.md).

Die lokal bereitgestellte JAR und das Dekompilat sind nur Vergleichsmaterial.
Fundstellen, Dateiidentität und ungeklärte Original-Randfälle stehen in
SNAKE-III-3.07.2.md; dessen Matrix bleibt auf 0.2.0 fixiert. Der aktuelle
Umsetzungsvertrag steht in GAMEPLAY.md. Originalspiel nicht ausgeführt,
Originalkarten und Bluetooth-Mehrspieler nicht übernommen.

## Fortsetzung und Veröffentlichung

README enthält Einstieg/Befehle, AGENTS Arbeitsregeln, MEMORY aktuelle Übergabe.
Roadmap und Architektur nach jeder Etappe aktualisieren. Eigener Code unter MIT;
Vibe-Coding-Hinweis in README, Installationsanleitung und Release Notes erhalten.

Aktuelles Releaseziel `v0.5.0` mit IPK, Anleitung, Release Notes und Prüfsummen,
wegen offener Hardwareprüfung als Pre-release. Die Veröffentlichung ist autorisiert;
bei verfügbarem Zugang nach [RELEASING.md](docs/RELEASING.md) ausführen.
