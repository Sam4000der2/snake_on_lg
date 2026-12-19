# Projekt: Snake on LG

Stand: 19.12.2026. Phase: Classic 0.1.0 lokal umgesetzt, Geräteabnahme offen.
Arbeitstitel: **Snake on LG**.

## 1. Auftrag und Zielgerät

Ein Snake-Spiel für den privaten LG Smart TV entwickeln, das sich vom Sofa aus
ausschließlich mit der TV-Fernbedienung bedienen lässt. Später liefert das Projekt
eine lokal installierbare `.ipk` für den webOS Dev Manager.
Die Planung soll ohne den ursprünglichen Chat fortsetzbar sein.
Der Nutzer fordert ausdrücklich **Modularität**: Spiellogik, Darstellung,
Eingaben, Menüs und Plattformanbindung müssen getrennt weiterentwickelbar sein.

| Punkt | Kenntnisstand |
| --- | --- |
| Konkretes Gerät | Nutzer bestätigt: **LG OLED55G49LS** |
| Baureihe | OLED evo G4, 55 Zoll, Modelljahr 2024; siehe [LG-Produktseite](https://www.lg.com/de/tvs-und-soundbars/oled-evo/oled55g49ls/) |
| Plattformbasis | LG nennt webOS 24 und Magic Remote; tatsächliche installierte Version noch unbekannt |
| Kompatibilitätsziel | webOS 24 / Chromium 108 als Untergrenze; neuere Firmware am Gerät mitprüfen |
| Bedienung | Wählbar Steuerkreuz oder Magic-Remote-Zeigerbewegung, Empfindlichkeit einstellbar; OK und Zurück |
| Verteilung | Vollständig paketierte, offline spielbare Web-App, Installation per Dev Manager |
| Projektstand | Classic 0.1.0 und Diagnose mit lokalem `.ipk` vorhanden; TV-Abnahme offen |

Technische Nachweise und Grenzen: [Recherche](docs/RESEARCH.md).

## 2. Bezug zu Snake III

Arbeitsannahme: Gemeint ist **Nokia Snake III**, das farbige Spiel mit Classic-,
Custom- und Adventure-Modus. Diese Zuordnung ist noch nicht ausdrücklich bestätigt.
Die [Spielbeschreibung](https://www.mobygames.com/game/247722/snake-iii/) nennt
Früchte, Hindernisse, verschiedene Schlangenfarben und einen Adventure-Fortschritt
über Levelziele. Es existieren unterschiedliche Darstellungen.

Unsere gestalterische Richtung: eine freundliche, plastisch gezeichnete Schlange
mit erkennbarem Kopf, farbige Früchte, klar lesbare Spielfeldbegrenzungen und
weiche Schatten. Anfangs feste Draufsicht mit räumlicher Anmutung durch 2D-Grafik.
Das Steuerkreuz entspricht dabei immer den sichtbaren Bildschirmrichtungen.

Eine bewegliche 3D-Verfolgerkamera ist eine spätere Option. Sie braucht einen
gesonderten Steuerungsentwurf und ist kein Ziel der ersten Version.
Grafik, Sounds, Titel und Level werden eigenständig erstellt. Originalmaterial
von Nokia wird durch die Referenz auf das Spiel nicht zum Projektbestandteil.

## 3. Geplantes Spielerlebnis

### Erste spielbare Version: Classic

- Startmenü mit „Spielen“, „Einstellungen“, „Hilfe“ und sichtbarer Auswahl.
- Rechteckiges Raster, Vorschlag **30 × 18 Zellen**; erst am TV verbindlich abstimmen.
- Die Schlange bewegt sich automatisch. Richtungseingaben ändern ihren Kurs.
- Eine Frucht gleichzeitig, Fressen verlängert die Schlange um ein Segment und gibt 10 Punkte.
- Äußere Begrenzung und eigener Körper beenden die Runde; kein Randdurchgang im Standardmodus.
- Drei feste Geschwindigkeiten als Startwerte: 250 / 180 / 130 ms pro Rasterzug.
- Zu Beginn 3–2–1-Countdown; nach Pause ebenfalls Countdown, keine Bewegung im Menü.
- Anzeige von Punkten, Bestwert und Schwierigkeit; Bestwerte getrennt je Schwierigkeit.
- Game-over-Ansicht mit „Erneut spielen“ und „Hauptmenü“; erneuter Start setzt den Rundenzustand zurück.
- Lokale Speicherung von Einstellungen und Bestwerten, bei Speicherfehlern weiter spielbar.
- Deutsche Oberfläche, dezente stummschaltbare Sounds nach der spielbaren Basis.

Diese Werte sind in 0.1.0 umgesetzt und bleiben vorläufig bis zur Abstimmung am TV.
Sie sind eigene Designentscheidungen, keine behaupteten Originalregeln.
Schlangenfarbe zunächst Grün; weitere Farben kommen mit der visuellen Ausarbeitung.

### Erweiterung: Adventure

Nach der Classic-Abnahme folgt ein eigener, von Snake III angeregter Adventure-Modus:
zunächst drei eigenständige Karten, Hindernisse, Sammelziel und Ausgang.
Ein Timer und ausgewählte Power-ups werden erst ergänzt, wenn Levelwechsel und
Erreichbarkeit zuverlässig funktionieren. Die endgültigen Kollisionsregeln werden
vor Beginn dieser Etappe festgelegt; der Modus ist kein zugesagter Original-Nachbau.

### Später möglich

Konfigurierbarer Custom-Modus, weitere Karten und Schlangenfarben, alternative
Darstellung und ein Übungsmodus. Mehrspieler, Bluetooth, Cloud-Highscores,
Konten, Werbung und Store-Veröffentlichung liegen außerhalb der ersten Version.

## 4. Fernbedienung und Navigation

| Eingabe | Im Menü | In der Runde | In der Pause |
| --- | --- | --- | --- |
| Steuerkreuz | Auswahl bewegen | Im Steuerkreuz-Modus absolute Bildschirmrichtung wählen | Auswahl bewegen |
| Zeigerbewegung | Sichtbaren Eintrag anfahren/anklicken | Im Zeiger-Modus Richtung aus relativer Bewegung wählen | Sichtbaren Eintrag anfahren/anklicken |
| OK, Code 13 | Ausgewählten Eintrag bestätigen | Pausenmenü öffnen | Gewählten Eintrag bestätigen |
| Zurück, Code 461 | Untermenü verlassen; am Hauptmenü System-Beenden anbieten | Pausenmenü öffnen | Zum laufenden Spiel mit Countdown zurückkehren |
| Home / langes Zurück | Betriebssystemfunktion | Betriebssystemfunktion | Betriebssystemfunktion |

Das Pausenmenü enthält „Fortsetzen“, „Neu starten“ und „Hauptmenü“.
Neu starten und Hauptmenü fragen bei einer laufenden Runde nach, ob sie verworfen
werden soll. Zurück bricht diesen Dialog ab. Game-over: Zurück führt zum Hauptmenü.
In der Bereitschaftsphase/Countdown führt Zurück zur Pause.

Die Steuerungsart ist ausdrücklich wählbar: Steuerkreuz (Standard) oder relative
Magic-Remote-Zeigerbewegung. Im Zeiger-Modus lenkt eine Bewegung innerhalb des
Spielfelds in ihre dominante Bildschirmrichtung; Gegenrichtungen bleiben gesperrt.
Empfindlichkeit 1–5, Standard 3: höhere Stufen benötigen weniger Bewegung.
Beide Werte werden gespeichert. Die erste Position nach Ein-/Austritt,
Cursorwechsel oder Pause setzt nur die Ausgangsbasis; keine alte Bewegung nachholen.
Menüs sind in beiden Modi mit dem Steuerkreuz und sichtbarem Pointer bedienbar.
Ein OK-Druck darf nicht über ein zusätzliches Klickereignis doppelt auslösen.
Farbtasten, Zahlentasten, Scrollrad und Medientasten sind keine Pflichtbedienung.
Im Desktop-Browser: Pfeile und Enter, Escape als Ersatz für Zurück.

Wichtige Eingaberegeln: Gegenrichtung sperren, schnelle zulässige Kurven puffern,
Tastenwiederholungen beherrschen und nach Pause/App-Wechsel den Puffer leeren.
Details: [Architektur](docs/ARCHITECTURE.md).

## 5. TV-Darstellung und Verhalten

- App-Fläche **1920 × 1080**, auch auf dem 4K-Panel. LG führt FHD als unterstützte App-Auflösung auf; siehe [appinfo-Referenz](https://webostv.developer.lge.com/develop/references/appinfo-json).
- Seitenverhältnis erhalten; zunächst rund 5 % Innenabstand als Designwert.
- Menüs aus typischer Sitzentfernung lesbar, Startwert 32 px für Fließtext bei FHD.
- Kopf, Körper, Früchte und Hindernisse auch durch Form unterscheiden.
- Rendering-Ziel 60 Bilder/s; Spielgeschwindigkeit unabhängig von Bildwiederholrate.
- Bei Hintergrundwechsel oder Fokusverlust pausieren, Audio anhalten und keine Züge nachholen.
- Rückkehr zeigt die Pause; Fortsetzen erfolgt ausdrücklich durch den Spieler.
- Alle für das Spielen benötigten Ressourcen lokal, ohne CDN, Netzwerkzugriff oder Backend.
- Austauschbare Module mit expliziten Schnittstellen; der Spielkern läuft und wird getestet ohne Browser oder TV.

## 6. Etappen und Abnahme

| Etappe | Ergebnis | Abnahme |
| --- | --- | --- |
| P0 – Plattformprobe | Kleines TV-Diagnosepaket mit bewegter Grafik | `.ipk` startet am G4, alle Pflichttasten und Hintergrundpause geprüft |
| P1 – Classic | Vollständige erste Spielrunde mit Menüs und Speicherung | Nur mit Remote startbar, spielbar, pausierbar und neu startbar; Kernregeln getestet |
| P2 – Gestaltung | Eigenständige Snake-III-inspirierte Grafik, Farben und Ton | Gut lesbar am TV, stummschaltbar, stabil bei längerer Runde |
| P3 – Adventure | Drei Karten und Fortschritt über Ausgang | Alle Level abschließbar, Fortschritt gespeichert, keine unerreichbaren Pflichtfrüchte |

Arbeitspakete und konkrete nächste Schritte: [Roadmap](docs/ROADMAP.md).
P0-Geräteprüfung kann Mitarbeit des Nutzers benötigen; währenddessen sind lokale
Engine- und Browser-Arbeiten möglich. Ein fehlender TV-Test bleibt als offen markiert.

## 7. Offene Informationen und Risiken

| Thema | Umgang / Zeitpunkt |
| --- | --- |
| Tatsächliche webOS- und Firmware-Version | Im ersten TV-Test erfassen; Produktmodell allein reicht dafür nicht |
| Genaue Snake-III-Variante | Vor visueller Ausarbeitung abgleichen; bis dahin dokumentierte Nokia-Annahme |
| Developer Mode und Zugang zum TV | Aktuell unbekannt; später Installation durch den Nutzer über Dev Manager möglich |
| Remote-Latenz und Tastenevents | P0-Diagnose vor Feintuning; Geschwindigkeiten veränderbar lassen |
| Paketierte Dateiressourcen | IIFE-Bundle und relative Pfade; das installierte Paket zusätzlich zum lokalen HTTP-Test prüfen |
| Browser-Speicherung | Fehler abfangen; Installation, Update und erneuten Start getrennt testen |
| Open-Source-Übernahme | Kandidaten geprüft, bisher nichts importiert; Lizenzkonflikte siehe Recherche |
| Lizenz / externer Repository-Host | MIT festgelegt; öffentliche GitHub-Veröffentlichung samt Release und Vibe-Coding-Hinweis beauftragt, Netzzugriff derzeit blockiert |

## 8. Fortsetzung und Pflege

`PROJECT.md` hält den Produktumfang, `docs/ROADMAP.md` den Arbeitsstand und
`MEMORY.md` die kurze Übergabe. Architekturänderungen mit Datum und Begründung in
`docs/ARCHITECTURE.md` nachtragen. Nach jeder Etappe Ergebnis, ausgeführte Checks,
offene Geräteprüfungen und den nächsten konkreten Arbeitsschritt festhalten.

Planung und P0 wurden abgeschlossen; nach erneuter Fortsetzung ist Classic 0.1.0
mit den beschriebenen Regeln, Menüs, Countdown, Eingabepuffer und Bestwerten lokal
spielbar. Die vorhandene Diagnose bleibt getrennt erreichbar. Ihre Bewegungsprobe
erlaubt weiterhin Randdurchgang und direkte Richtungswechsel zum Prüfen der Eingabe.
TV-Installation, CLI-Vergleich und Geräteabnahme bleiben offen. P2 umfasst die
weitere grafische Ausarbeitung und Spiel-Soundeffekte; Adventure bleibt P3.

Die öffentliche Ausgabe enthält einen sichtbaren Hinweis auf Vibe Coding mit
OpenAI Codex. Erstes Release `v0.1.0` mit IPK, Anleitung, Release Notes und Prüfsummen;
wegen der offenen Geräteabnahme als Pre-release. Ablauf und Zugangssperre:
[GitHub-Veröffentlichung](docs/RELEASING.md).
