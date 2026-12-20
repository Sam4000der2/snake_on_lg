# Projekt: Snake on LG

Stand: 19.12.2026, Version **0.2.0**. Lokal implementiert, echte Geräteabnahme offen.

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
| Veröffentlichung | Öffentliches GitHub-Repository samt fertigem Release und Vibe-Coding-Hinweis ausdrücklich beauftragt; API-Zugang derzeit blockiert |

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

Verbindliche Beschreibung: [Spielregeln](docs/GAMEPLAY.md). Der
[Vergleich mit der Snake-III-JAR](docs/SNAKE-III-3.07.2.md) trennt grobe
Übereinstimmungen, Abweichungen und noch ungeklärte Originaldetails.

| Modus | Umgesetzter Umfang |
| --- | --- |
| Classic | 30 × 18, Startlänge 4, eine Frucht, +10 Punkte/+1 Segment, Wände/Körper tödlich, voller Spielplan gewinnt, drei Tempi und getrennte Bestwerte |
| Abenteuer | Sechs eigene Karten, je drei Früchte, Ziel-Länge und anschließend geöffnetes Tor, Timer, tolerante Kollisionen, Verlust bei Sackgasse/Zeitablauf, Items, Fortschritt und eigener Bestwert |
| Benutzerdefiniert | Sechs Karten, 1/3/5 Früchte, Hindernisse/Items an/aus, Randdurchgang, optional 60/120/180 s, Zufallskonfiguration, eigener Bestwert |

Pilz friert den Timer 5 Sekunden ein, Schnecke verlangsamt 30 Züge, Stern verdoppelt
Fruchtpunkte für 30 Züge. Dauer, Punkte, Karten und die beiden letzten Itemtypen
sind dokumentierte eigene Startwerte; vollständige Originalwerte sind nicht belegt.
Alle sechs Gärten werden auf zusammenhängende freie Felder und legal erreichbare
Levelabschlüsse geprüft. Die Schlange kann durch ihren Körper Wege selbst versperren.

Start und Fortsetzen mit 3–2–1; begrenzter Richtungspuffer, kein 180°-Wenden.
Pause/Hintergrund stoppt Timer, Bewegung und Audio; Rückkehr startet nicht automatisch.
Neu starten oder zum Hauptmenü wechseln benötigt bei laufender Runde eine Bestätigung.
Menüs, Hilfe, Pause, Game-over, Diagnose und Beenden sind mit Remote erreichbar.

## Eingaben und Vollbild

| Eingabe | Verhalten |
| --- | --- |
| Steuerkreuz | Menüs in allen Steuerungsarten; im D-pad-Modus absolute Spielrichtung |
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

Feste Draufsicht mit räumlich gezeichneter 2D-Grafik. Die Schlange ist in drei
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
Aktuelle Ergebnisse im [Prüfprotokoll](docs/test-runs/2026-12-19-garden.md).

Offen: Installation/Update am G4, tatsächliche Firmware, echte Remote-Latenz,
Audio/Lesbarkeit und 20-Minuten-Leistungstest; offizieller CLI-Vergleich.
Browser- und Hardware-Ergebnisse strikt trennen. [TV-Testplan](docs/TV-TESTPLAN.md).

Die lokal bereitgestellte JAR 3.07.2 enthält lesbare Original-Spielhilfe.
Sie belegt sechs Special-Effektklassen, Growth und zerstörbare Hindernisse durch
Umschließen. Der Pilz hält dort die Schlange an; unser reiner Timerstopp weicht ab.
Statische Befunde zeigen fünf Level-Stufen mit zehn wiederverwendeten Arenen.
Das ergänzte Dekompilat klärt Zeitbudgets, Verbrauch, Wachstum und zentrale
Kollisionsreaktionen; Randfälle und Laufzeitbestätigung bleiben offen.
Belege und Grenzen stehen im Vergleich; keine Originalausführung behauptet.
Unsere Auslegung steht in GAMEPLAY.md. Originalkarten, 3D-Verfolgerkamera,
Positionsaudio und Bluetooth-Mehrspieler werden nicht als vorhanden ausgegeben.

## Fortsetzung und Veröffentlichung

README enthält Einstieg/Befehle, AGENTS Arbeitsregeln, MEMORY aktuelle Übergabe.
Roadmap und Architektur nach jeder Etappe aktualisieren. Eigener Code unter MIT;
Vibe-Coding-Hinweis in README, Installationsanleitung und Release Notes erhalten.

Aktuelles Releaseziel `v0.2.0` mit IPK, Anleitung, Release Notes und Prüfsummen,
wegen offener Hardwareprüfung als Pre-release. Die Veröffentlichung ist autorisiert;
bei verfügbarem Zugang nach [RELEASING.md](docs/RELEASING.md) ausführen.
