# Recherche und Quellen

## Lokale Originalreferenz Snake III 3.07.2

Nach der Webrecherche hat der Nutzer eine JAR bereitgestellt. Manifest,
lesbare englische Spielhilfe/Menüs, Symbole und ausgewählte statische Bytecode-Pfade
wurden geprüft. Der [neue Vergleich](SNAKE-III-3.07.2.md) hält Dateiidentität,
Fundstellen und Abweichungen fest. Besonders die ältere Deutung des Pilzes als
reiner Zeitstopp wird durch die Originalhilfe korrigiert. Sechs Specials, Growth,
Umschließen und Teile der Level-/Kamerastruktur sind nun direkt belegt.
Am 20.12. wurde zusätzlich das bereitgestellte CFR-Dekompilat mit einer frischen
Dekompilierung derselben JAR und kritischen Bytecode-Stellen verglichen. Damit
sind unter anderem Zeitbudgets, Itemverbrauch, Growth, Spawn und zentrale
Kollisionsreaktionen genauer beschrieben; Laufzeitbeobachtung bleibt getrennt.
Keine Originalspiel-Ausführung und keine Übernahme von Code, Assets oder Karten.
Die folgenden Rechercheabschnitte dokumentieren den vorherigen Webstand.

## Vertiefter Snake-III-Abgleich vom 19.12.2026

Auf Nutzerauftrag wurden weitere mehrsprachige Quellen und der tatsächliche
0.2.0-Quelltext (Commit `0d6f2ce`) verglichen. Vollständige Matrix, Quellenregister,
Gerätevarianten, Unsicherheiten und Fortsetzungsplan:
[SNAKE-III-COMPARISON.md](SNAKE-III-COMPARISON.md).

Neu berücksichtigt sind ein zeitgenössischer Gerätetest zur Kamera,
Katalogangaben zu Positionsaudio/Übersichtskarte, rückblickende Kollisionshinweise
und eine gerätebezogene Upload-Beschreibung zu weiteren Itemwirkungen. Letztere
ist ein Textbeleg; Videos/Originalspiel wurden nicht angesehen bzw. ausgeführt.
Eine Community-Angabe zum Kampagnenumfang bleibt unbestätigt. Vollständige
Originalhilfe, Itemliste, Zahlen und Karten sind weiterhin nicht verifiziert.
Die bisherige Orientierung ist deshalb kein Nachweis vollständiger Originaltreue.
Dieser Schritt ändert Dokumentation, keine Spielmechaniken oder Releaseversion.

## Ergänzung 0.2.0 vom 19.12.2026

Die Nutzeranforderung umfasst jetzt ausdrücklich drei Modi, Snake-III-Charme,
Items/Level, gemeinfreie Musik, Vollbild und direktes Cursor-Folgen.
[GAMEPLAY.md](GAMEPLAY.md) hält belegte Grundmechaniken und eigene Zahlen/Karten
getrennt fest. [MobyGames](https://www.mobygames.com/game/247722/snake-iii/)
beschreibt Classic/Custom/Adventure, Custom-Optionen und Abenteuer mit Ziel-Länge,
Tor, Zeit und Verlust bei Sackgasse/Zeitablauf.
[Giocattoleria, 01.12.2008](https://www.giocattoleria.it/articoli-bambino/giochi-cellulare-online/giochi-nokia/gioco-per-cellulare-nokia-snake-iii.html)
nennt den zeitstoppenden Pilz und bunte wählbare Schlangendesigns. Originaldetails
zu Selbstbiss/Schrumpfung, alle Itemtypen und exakte Karten sind nicht verifiziert.

Musik: [Mutopia 1265](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1265)
führt Greensleeves ausdrücklich als Public Domain. Die
[Lizenzseite](https://www.mutopiaproject.org/legal.html) erläutert die freie
Änderung/Aufführung/Aufnahme. Das Spiel erzeugt eine eigene vereinfachte Fassung
der gemeinfreien Traditionsmelodie; keine fremde Aufnahme übernommen.
Provenienz: [MUSIC.md](MUSIC.md) und THIRD_PARTY.md. Download per lokalem curl
scheiterte weiter an DNS; die Webseiten/Notensatzanzeige wurden über Recherchetool geprüft.

[MDN requestFullscreen](https://developer.mozilla.org/en-US/docs/Web/API/Element/requestFullscreen)
dokumentiert Nutzeraktivierung und mögliche Ablehnung. Das große Spielfeldlayout
funktioniert auch ohne freigegebene Browser-Fullscreen-API. Echte TV-Abnahme offen.

Die folgenden Abschnitte dokumentieren die ursprüngliche Planung und 0.1.0-Recherche.

Recherchetag: **18.12.2026**. Aussagen beziehen sich auf die verlinkten Seiten;
die installierte Firmware des Nutzergeräts wurde nicht ausgelesen.
Ergänzung **19.12.2026** zu Zeigersteuerung und öffentlicher Ausgabe:

- LG beschreibt Zeiger-/5-Wege-Modus der [Magic Remote](https://webostv.developer.lge.com/develop/guides/magic-remote)
  und die Cursorereignisse unter [System UI Visibility](https://webostv.developer.lge.com/develop/guides/system-ui-visibility)
  sowie [webOS Events](https://webostv.developer.lge.com/develop/references/webos-event).
  Der Adapter verwendet relative Mauskoordinaten und setzt seine Basis bei
  `cursorStateChange` beziehungsweise `webOSMouse` zurück. Die Schwellen sind
  eigene Startwerte; die Funktion auf dem konkreten Gerät bleibt ungeprüft.
- [GitHub CLI release create](https://cli.github.com/manual/gh_release_create)
  dokumentiert Asset-Uploads, `--verify-tag`, `--notes-file` und `--prerelease`.
  Unser erster Release bleibt bis zur Geräteabnahme ein Pre-release.
- Die offiziellen READMEs von [checkout](https://github.com/actions/checkout),
  [setup-node](https://github.com/actions/setup-node) und
  [upload-artifact](https://github.com/actions/upload-artifact) wurden für den
  vorbereiteten Workflow konsultiert. Noch kein Cloud-Lauf oder öffentlicher Release.

## Zielgerät und webOS

| Befund | Quelle | Folgerung für dieses Projekt |
| --- | --- | --- |
| OLED55G49LS ist ein LG OLED evo G4; LG nennt webOS 24 und Magic Remote | [LG-Modellseite](https://www.lg.com/de/tvs-und-soundbars/oled-evo/oled55g49ls/) | Konkretes Zielgerät dokumentiert; OS-Upgrades am Gerät separat feststellen |
| webOS 24 verwendet Chromium 108 | [Web API and Web Engine](https://webostv.developer.lge.com/develop/specifications/web-api-and-web-engine) | Build auf Chrome 108 begrenzen; keine neueren APIs voraussetzen |
| HTML, CSS und JavaScript sind die Basis für Web-Apps | [Web API and Web Engine](https://webostv.developer.lge.com/develop/specifications/web-api-and-web-engine) | Canvas 2D und DOM-Menüs sind eine passende Architektur |
| Packaged Apps enthalten ihre Ressourcen im Paket | [Web App Types](https://webostv.developer.lge.com/develop/getting-started/web-app-types) | Offline-Spiel ohne Hosting planen |
| FHD/HD sind unterstützte App-Auflösungen, FHD ist Standard | [appinfo.json](https://webostv.developer.lge.com/develop/references/appinfo-json) | Mit 1920 × 1080 arbeiten; 4K-Panel erfordert kein 4K-App-Canvas |
| `appinfo.json` beschreibt App-ID, Einstieg, Icon, Version und weitere Eigenschaften | [appinfo.json](https://webostv.developer.lge.com/develop/references/appinfo-json) | Manifest und referenzierte Dateien im Build prüfen |
| Links/Oben/Rechts/Unten: 37/38/39/40, OK: 13, Zurück: 461 | [Magic Remote](https://webostv.developer.lge.com/develop/guides/magic-remote) | Numerische Fallbacks zusätzlich zu `event.key` vorsehen |
| Eigene Back-Steuerung über `disableBackHistoryAPI`; System-Rückkehr über `webOS.platformBack()` | [Back Button](https://webostv.developer.lge.com/develop/guides/back-button) | Back zustandsabhängig behandeln und am Hauptmenü an die Plattform übergeben |
| Sichtbarkeit und Relaunch gehören zum App-Lebenszyklus | [App Lifecycle Management](https://webostv.developer.lge.com/develop/guides/app-lifecycle-management) | Hintergrundpause, Audio-Stopp und kontrollierte Rückkehr einplanen |

**Noch nicht auf Hardware belegt:** Eingabelatenz, Wiederholungsereignisse,
Speicherpersistenz, lokale Assetauflösung, tatsächliche Rendering-Leistung und
Back-/Fokus-Verhalten. Browser-Erfolg ersetzt dafür keinen TV-Test.

## Werkzeuge und Installation

- [webOS CLI Installation](https://webostv.developer.lge.com/develop/tools/cli-installation): aktueller CLI-Paketname `@webos-tools/cli`. Alte webOS-TV-/OSE-CLI nicht parallel voraussetzen. Die auf dieser LG-Seite genannten Node-Empfehlungen sind älter als das hier vorhandene Node 22; Kompatibilität in P0 prüfen und Toolversion anschließend fixieren.
- [CLI Developer Guide](https://webostv.developer.lge.com/develop/tools/cli-dev-guide): `ares-package` erstellt `.ipk`; Hauptdatei, Manifest und Icon müssen existieren. Nicht-minifizierte Diagnosepakete sind über `--no-minify` möglich.
- [webOS Dev Manager](https://github.com/webosbrew/dev-manager-desktop): Desktop-Werkzeug für Developer-Mode-fähige oder gerootete TVs; Projektplanung nutzt den normalen Developer Mode.
- [Developer Mode App](https://webostv.developer.lge.com/develop/getting-started/developer-mode-app): LG-Developer-Konto, Netzwerkverbindung und begrenzte Sitzung; verbleibende Zeit später im Blick behalten. Keine feste Sitzungsdauer in die Anleitung einbauen.

Nur das Spiel soll nach Installation offline funktionieren. Einrichtung, Kopplung
und Verlängerung des Developer Mode haben eigene Netzwerkvoraussetzungen.
In der Planungsphase wurden weder CLI installiert noch TV-Zugänge eingerichtet.
Stand der Umsetzung vom 19.12.2026 siehe Nachtrag unten.

## Snake III als Referenz

Die [MobyGames-Beschreibung](https://www.mobygames.com/game/247722/snake-iii/)
ordnet Nokia Snake III dem Jahr 2005 zu und beschreibt Classic, Custom und
Adventure sowie eine farbige Darstellung. Auch eine Variante mit vorgerenderten
Sprites wird erwähnt. Das ist eine brauchbare Orientierung für Spielgefühl und
Bildsprache; die konkrete vom Nutzer erinnerte Variante bleibt offen.

## Open-Source-Vergleich

Bewertet wurden kleine Browser-Snake-Projekte als mögliche Ausgangspunkte.
Das ist eine Quellensichtung, kein ausgeführter Kompatibilitäts- oder Wartungstest.

| Kandidat | Beobachtete Grundlage / Lizenzlage | Eignung und Entscheidung |
| --- | --- | --- |
| [patorjk/JavaScript-Snake](https://github.com/patorjk/JavaScript-Snake) | README: DOM-basiertes JavaScript-Spiel; [MIT-Lizenzdatei](https://github.com/patorjk/JavaScript-Snake/blob/main/LICENSE) vorhanden | Sinnvolle Referenz für klassisches Snake; DOM-Renderer passt weniger zur geplanten plastischen Canvas-Darstellung. Kein kompletter Fork eingeplant. Einzelne Übernahmen nach Dateiprüfung möglich. |
| [rembound/Snake-Game-HTML5](https://github.com/rembound/Snake-Game-HTML5) | Kompaktes Canvas-Tutorial mit Schlange, Raster und Früchten. [LICENSE](https://github.com/rembound/Snake-Game-HTML5/blob/master/LICENSE) nennt MIT; der Header von [snake.js](https://github.com/rembound/Snake-Game-HTML5/blob/master/snake.js) nennt hingegen GPL v3 oder später. | Technisch anschaulich, aber widersprüchliche Lizenzangaben. **Keine Übernahme eingeplant**, bevor die Lizenz der konkreten Datei geklärt ist. |
| [fidelisrafael/js-snake](https://github.com/fidelisrafael/js-snake) | README: Canvas/ES6, Tests und Browserify-Tooling; README nennt MIT, GitHub zeigt Unlicense als erkannte Repository-Lizenz. Die separate LICENSE-Datei ließ sich bei dieser Recherche nicht zuverlässig abrufen. | Modularer Kandidat; Lizenz und einzelne Dateien vor Übernahme prüfen. Keine verifizierte Lizenzbasis und kein getesteter webOS-Port. |

### Vorläufige Entscheidung

Eigenständiges TV-App-Gerüst mit kleinem, testbarem Snake-Kern planen. Keinen der
Kandidaten als Ganzes forken: TV-Navigation, App-Lebenszyklus, Paketierung und
Darstellung müssten jeweils ergänzt beziehungsweise umgebaut werden.

Open-Source-Wiederverwendung bleibt ausdrücklich möglich. In P0.1 wurde entschieden,
die reine Plattformprobe selbst zu erstellen: Sie benötigt noch keine Snake-Regeln,
während patorjk einen DOM-Spielrenderer und ein gekoppeltes Spielmodell mitbringt.
Die Lizenzdatei wurde erneut gesichtet; der konkrete Quelltext unter `src/js/`
ließ sich online nicht zuverlässig lesen. Daher keine behauptete Dateifreigabe
oder Übernahme. Bei späterer Kernentwicklung bleibt eine erneute Prüfung möglich.
Vor jedem Import exakte Commit-ID, Dateiheader und Assetlizenzen prüfen und
[THIRD_PARTY.md](../THIRD_PARTY.md) sowie erforderliche Lizenztexte aktualisieren.

Projektbeschreibungen, sichtbare Lizenzdateien und relevante Quellstellen wurden
online gesichtet. Kein Kandidat wurde geklont, installiert oder ausgeführt.

## Nachtrag zur Umsetzung – 19.12.2026

- TypeScript, esbuild und Playwright projektlokal aus vorhandenem npm-Cache installiert;
  genaue Versionen im Lockfile. Kein fremder Spielcode und kein LG-Laufzeit-SDK übernommen.
- Der npm-Netzzugriff scheiterte mit DNS-Fehler `EAI_AGAIN`. Eine tatsächliche Installation
  oder Versionsprüfung von `@webos-tools/cli` konnte deshalb nicht erfolgen.
- Alternative Paketierung: Linux GNU tar/ar mit standardmäßigen IPK-Mitgliedern,
  App-Dateien unter `usr/palm/applications/<id>` und Paketmetadaten unter
  `usr/palm/packages/<id>`. Formatfakten anhand des
  [webosbrew-Packagers](https://github.com/webosbrew/webos-packager-plugin/blob/master/src/ipk.ts)
  und des [offiziellen CLI-App-Pfads](https://github.com/webos-tools/cli/blob/main/lib/package.js)
  abgeglichen. Eigene Implementierung mit vorhandenen Archivwerkzeugen, kein Code daraus kopiert.
- Ein Pakettest liest Archivmitglieder, Metadaten und Dateiliste unabhängig zurück
  und vergleicht zwei Paketerzeugungen bytegenau. Das belegt Struktur/Reproduzierbarkeit,
  nicht die tatsächliche Installation oder Akzeptanz auf einem TV.
- Eigener Beenden-Dialog mit `window.close()` gemäß
  [LG Back Button](https://webostv.developer.lge.com/develop/guides/back-button) gewählt;
  der SDK-gestützte `webOS.platformBack()`-Weg wird aktuell nicht benötigt.

### Classic 0.1.0

Der Rasterkern wurde eigenständig implementiert und mit deterministisch
injiziertem Zufall getestet. Es wurden weiterhin keine fremden Spielquelltexte
oder Assets übernommen und keine neuen Bibliotheken ergänzt. `game` und `play`
sind ohne DOM ausführbar; die vorhandenen Plattformadapter werden weiter genutzt.
