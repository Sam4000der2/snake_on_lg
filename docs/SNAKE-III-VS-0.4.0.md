# Snake on LG 0.4.0 im Vergleich mit Snake III 3.07.2

Verglichen am 20.12.2026 mit dem Spielstand im Git-Commit `f27a594`.
Der Vergleich betrifft Spielverhalten, Orientierung, Menüfunktionen und
Fortschritt. Zusätzliche Steuerungsarten, Grafik und Musik bleiben ausgeklammert.
Bei der Kamera zählt nur, welche Informationen beim Spielen sichtbar bleiben
und wie sie dem Kopf folgt. Bei den Tönen zählen die ausgelösten Spielhinweise.

**Der größte Unterschied beim Einstieg ist das Tempo.** Die Referenz benötigt
rechnerisch rund 500 ms pro Feld. Auf dem TV sind es bei „Normal“ 180 ms,
bei „Leicht“ 250 ms. Die erste Arena hat im Original keine festen Innenmauern.
Auf dem TV sind es 13 Mauerfelder. Wer im Standardmodus die Ziellänge erreicht,
muss zusätzlich oben rechts ins Tor fahren. Im Original liegt es in Arena 1
mittig am rechten Rand.

**Umfang und Belege.** Maßgeblich sind die bereitgestellte JAR, ihr Manifest,
die englische Spielhilfe und der Bytecode. Identität und SHA-256 stehen im
[Quellennachweis](SNAKE-III-3.07.2.md). Die Java-Zeilen unten beziehen sich
auf die CFR-0.152-Fassung mit `--renamedupmembers true`. Zeilen in anderen
Dekompilaten können abweichen. Die Tabellen wurden erneut ausgezählt und mit
den von [levels](../src/levels/index.ts) erzeugten TV-Karten verglichen.
Die [TV-Regeln](GAMEPLAY-0.4.0.md) und die [lokalen Tests](test-runs/2026-12-20-camera.md)
beschreiben den geprüften Build. Ein [Bericht zum J2ME-Loader](https://github.com/nikita36078/J2ME-Loader/issues/466)
erwähnt 3.07.2, liefert aber keine Messungen zu diesen Regeln. Die folgenden
Spielbefunde stammen aus den Dateien. Weder ein Nokia noch ein Emulator lief
bei dieser Prüfung. Der Vergleich erfasst die statisch feststellbaren Unterschiede.
Offene Laufzeitfragen stehen am Ende.

## 1. Spielfeld, Start und Tor

Die Originalraster **enthalten** ihren festen Außenrand. Auf dem TV befindet
sich die Begrenzung außerhalb des Rasters. Gleich große Tabellen ergeben
deshalb unterschiedlich große Spielflächen. „Frei“ zählt bei geschlossenem
Tor alle für Bewegung verfügbaren Bodenfelder vor Abzug der Schlange und des
Futters. Für das Original wurden alle Randfelder, festen Innenmauern, Aussparungen
und tatsächlich ausgewählten Hindernisse abgezogen. Auf dem TV wurde das innen
liegende Tor ebenfalls abgezogen. Die Zahlenpaare bedeuten jeweils **Nokia / LG**.

| Arena | Raster beider Fassungen | Feste Innenmauerfelder | Steine und Kisten | Frei | Tor im Original |
| --- | --- | --- | --- | --- | --- |
| 1 | 22 × 13 | 0 / 13 | 2 / 2 | 218 / 270 | rechts |
| 2 | 20 × 22 | 36 / 41 | 4 / 2 | 320 / 396 | unten |
| 3 | 20 × 22 | 36 / 46 | 5 / 3 | 319 / 390 | rechts |
| 4 | 20 × 20 | 30 / 28 | 6 / 4 | 265 / 367 | links |
| 5 | 20 × 20 | 44 / 31 | 6 / 1 | 222 / 367 | rechts |
| 6 | 23 × 21 | 40 / 41 | 6 / 2 | 353 / 439 | oben |
| 7 | 23 × 21 | 49 / 38 | 6 / 4 | 344 / 440 | unten |
| 8 | 25 × 20 | 52 / 45 | 6 / 2 | 356 / 452 | links |
| 9 | 24 × 20 | 39 / 43 | 6 / 1 | 327 / 435 | rechts |
| 10 | 26 × 20 | 67 / 46 | 6 / 3 | 359 / 470 | unten |

Die Originalarenen 4, 5 und 9 enthalten zusätzlich 23, 52 und 24 ausgesparte
Innenfelder mit dem Wert −100. Sie sind vom Spielboden getrennt und zählen
weder als Mauer (−15 bis −1) noch als befahrbare Fläche. Keine der drei
TV-Karten enthält solche Aussparungen.

- **Classic** hat ein eigenes Originalraster mit 22 × 13 Feldern und 20 × 11
  befahrbaren Feldern. Die TV-Version nutzt 30 × 18 befahrbare Felder.
  Das sind 540 statt 220. Kopf und erste Frucht haben im Original feste
  Startpositionen. Die erste Frucht auf dem TV erscheint zufällig.
- **Startposition** und dadurch der erste sichere Weg hängen im Original von
  der Karte ab. Auf dem TV beginnt die Schlange in allen zehn Arenen links
  in der mittleren Zeile und fährt nach rechts. Die Startlänge beträgt jeweils neun.
- **Hindernisse** werden im Original aus möglichen Plätzen gezogen. Auch der Typ
  wird ausgelost. Auf dem TV sind Position und Typ pro Karte fest. In Arena 5
  gibt es auf dem TV 13 feste Mauerfelder weniger und 52 Aussparungen entfallen.
- **Custom ohne Hindernisse** entfernt im Original die möglichen Plätze
  für Steine und Kisten. Die festen Labyrinthmauern und der Rand bleiben.
  Die TV-Option entfernt zusätzlich alle festen Innenmauern. Der Randdurchgang
  ist unabhängig wählbar.
- **Tor** liegt im Original in der Außenwand und ist in Custom kein reguläres
  Ziel. Auf dem TV ist es in Standard und beim Custom-Torziel immer ein Feld
  innerhalb der oberen rechten Ecke. Bei Kontakt vor Freigabe greift im
  Original die Kollisionsroutine. Auf dem TV bleibt die Schlange ohne
  Rückstoß, Betäubung oder Punktverlust vor dem geschlossenen Tor stehen.

Belege in `h.java` 144–215, 217–273, 306–343, 402–432 und 1052–1057 sowie `al.java`
356–404 und 1143–1233. Die TV-Gegenstücke stehen in [levels](../src/levels/index.ts),
[Spielkern](../src/game/index.ts) und [Geometrie](../src/game/geometry.ts).

## 2. Abenteuer, Abschluss und Punkte

| Thema | Snake III | Snake on LG |
| --- | --- | --- |
| Einstieg | Fünf Level-Stufen mit Freischaltstatus zur Auswahl. | Höchste freigeschaltete Arena fortsetzen oder von vorne beginnen. Keine freie Wahl einer früheren Stufe. |
| Ziel | Ziellänge erreichen, danach vor Ablauf der Zeit durch das Tor. | Standard übernimmt die zehn Ziellängen und Zeitbudgets. Entspannt verwendet ein Fruchtziel ohne Tor und Uhr. |
| Entspannt | Keine entsprechende Variante im geprüften Ablauf. | Leichtes Grundtempo, Wandbetäubung, 3 bis 20 Früchte je nach Arena und Stufe. Erste Arena mit drei festen Früchten und nur einer nötigen Kurve. |
| Belohnung am Tor | Zwei Punkte je Segment über Soll und ein Punkt je voller Restminute. Bei Soll 20, Länge 23 und 75 s Rest sind das 7 Punkte. | Kein Torbonus. Der bisherige Punktestand geht beim Weitergehen in die nächste Arena mit. |
| Übergang | Der Torzweig initialisiert direkt die nächste Arena. | Ergebnis und Auswahl zwischen Weitergehen, Wiederholen und Hauptmenü. Neustart setzt die laufenden Punkte zurück. |
| Nach dem letzten Tor | Der Code startet wieder Arena 1 auf Stufe 5 und setzt die Ego-Freigabe. | Die Kampagne endet mit einem Erfolgsbildschirm und Ego-Freigabe. Der gespeicherte Index bleibt bei Arena 10 der fünften Stufe. |
| Wiederholung | Gesicherter Spielzustand und freigeschaltete Level sind getrennte Funktionen. | Jede geschaffte Arena zählt als Fortschritt. Standard und Entspannt teilen Bestwert, Fortschritt und Ego-Freigabe. Nach einer Standardniederlage gibt es einen direkten Wechsel. |
| Maximallänge | Der Wachstumszweig vergibt die fünf Punkte und zählt den Tempofortschritt vor der Prüfung auf die Grenze 150. | Die TV-Version begrenzt auf 149 Segmente und vergütet ausschließlich tatsächlich hinzugefügte Segmente. Bei Länge 149 kann eine Frucht daher 0 Punkte bringen. |
| Kein Futterplatz | Die Platzsuche darf scheitern und später erneut stattfinden. Kein entsprechender automatischer Sieg im untersuchten Classic-Pfad. | Bei nur einem Futterplatz als Soll und ohne Tor wertet das Spiel fehlendes Ersatzfutter als gefülltes Brett und Sieg. |

Belege in `ar.java` 1270–1289, `h.java` 217–235, 643–673 und 695–708,
`al.java` 277–308, 670–690, 749–777 und 870–878. Siehe auch
[Controller](../src/app/classic.ts), [Rundenablauf](../src/play/index.ts)
und [Zielanzeige](../src/ui/rules.ts).

## 3. Takt, Beschleunigung und Kollisionen

- **Grundtempo.** Beim Einzelspieler entsprechen 50 ms einem Simulationsschritt.
  Das Manifest setzt 65 536, das Normaltempo ist der doppelte Wert. Pro Schritt
  wächst die Position um 6 554 von 65 536 Einheiten. Das ergibt etwa zehn
  Schritte pro Feld. Die TV-Wahl 250/180/130 ms entspricht 4, 5,56 und
  7,69 Feldern je Sekunde gegenüber nominell 2 im Original. „Normal“ ist
  damit rechnerisch rund 2,8-mal so schnell. Das ist keine Messung der
  Bildrate oder realen Handylaufzeit.
- **Zuwachs.** Das Original rechnet ganzzahlig mit Division durch 20 und
  Multiplikation mit 23. Classic prüft das Normaltempo, die anderen Modi
  prüfen das schnelle Tempo gegen 525 000. Nach der Schwelle startet der
  20er-Zähler neu. Der Code setzt das aktuelle Tempo auf den Normalwert
  zurück, auch wenn noch ein Tempoeffekt läuft. Auf dem TV bleibt der Effekt
  erhalten. Dort gilt durchgängig der Faktor 1,15 je 20
  hinzugewonnene Segmente und je Abenteuerstufe, maximal Faktor 4 vor
  Tempoeffekten. Überschüssige Schritte aus Zufallswachstum bleiben erhalten.
- **Zwischen Arenen.** Das Original berechnet die Abenteuerbasis bei Arena 1
  neu und verwendet in den weiteren Arenen die vorhandenen Geschwindigkeitswerte.
  Auf dem TV beginnt die Wachstumsbeschleunigung in jeder Arena bei null.
- **Beschleunigen.** Der geprüfte Originalzweig greift im Abenteuer oder mit
  Custom-Schalter, außerhalb von Classic und ohne laufenden Tempoeffekt.
  In der Classic-Kamera gibt es eine Halteschwelle über 300 ms. Auf dem TV
  wirkt die globale Option auch in Classic und sofort. Custom kann sie
  übernehmen oder überschreiben. Schnecke hat Vorrang, Blitz und Haltebonus
  verdoppeln sich nicht gegenseitig.
- **Beginn und Unterbrechung.** Das Original setzt den Startzähler auf
  3 200 und prüft auf über 1 000. Custom und Abenteuer zeigen zuvor eine
  zusätzliche Anlaufphase mit einem Budget von 1 000 ms. Auf dem TV gelten
  immer drei Sekunden zum Start und nach Pause. Eine Bildlücke über 250 ms
  pausiert die Runde.
- **Kurven.** Die Referenz hält einen vorgemerkten Richtungswechsel. Der
  normale Bewegungszweig berechnet das nächste Feld noch mit der bisherigen
  Richtung und aktualisiert darauf die Richtung. Auf dem TV können zwei
  Kurven warten. Die erste entscheidet bereits über das nächste Zielfeld.
- **Trefferzeitpunkt.** Das Original prüft Kisten, Steine, feste Mauern,
  Türen und Körper an unterschiedlichen Stellen innerhalb eines Feldschritts.
  Auf dem TV wird die Kollision zusammen mit dem Rasterzug entschieden.
  Eine sichtbare weiche Kamerafahrt ändert diesen Zeitpunkt nicht.
- **Schwanz und Körperbiss.** Das Original prüft die Belegung vor Entfernen
  des letzten Segments. Auf dem TV darf der Kopf auf ein im gleichen Zug
  frei werdendes Schwanzfeld fahren. Für einen Biss ohne Brücke kürzt der
  TV-Kern direkt am Trefferindex. Die Referenz ruft dafür die Kürzroutine
  auf und verarbeitet Kopf und Schwanz anschließend separat.
- **Wandrückstoß.** Im Standardabenteuer prüft die Referenz Seitenfelder
  und fügt beim Rückschritt die gemerkte Schwanzposition wieder an. Der
  TV-Kern prüft zusätzlich, ob eine alte freie Schwanzposition vorhanden ist.
  Ist das unmöglich, bleibt der Körper für die Betäubung stehen.
- **Betäubung und Uhr.** In der Referenz kann die Bewegungssperre vor
  der Prüfung auf Zeitablauf aus dem Tick zurückkehren. Die Uhr läuft
  weiter. Der TV beendet die Runde schon beim Erreichen von null, auch
  während einer Betäubung. Das zeitgesteuerte Nachfüllen läuft dort weiter.

Belege im Manifest, `d.java` 160–162, `ad.java` 60–105, `m.java` 5–11,
`h.java` 253–263, 344–359 und 480–521 sowie `al.java` 238–307, 315–511,
531–598, 639–690, 898–905 und 1143–1233. Auf dem TV sind
[Tempo](../src/settings/index.ts), [Kurvenpuffer](../src/input/turn-buffer.ts),
[Rundenablauf](../src/play/index.ts) und [Kollisionen](../src/game/geometry.ts) getrennt.

## 4. Futter, Specials und Hindernisse

| Thema | Snake III | Snake on LG |
| --- | --- | --- |
| Platzsuche | Bei freier Zufallsplatzierung bis zu 20 Versuche. Beide Koordinaten müssen jeweils mindestens drei Felder vom Kopf abweichen. Alle acht Nachbarn müssen leer sein. | Auswahl aus freien, statisch erreichbaren Feldern. Auch direkt neben Kopf, Mauer oder anderer Frucht möglich. |
| Fruchtfolge | Der Generator verwirft die zuletzt ausgeloste normale Fruchtsorte beim nächsten Ziehen. | Der Regelkern unterscheidet reguläre Früchte nur nach Position. Keine gespeicherte Sortenfolge. |
| Nachschub | Bei Plenty/Eden setzt eine Custom-Aufnahme den Zähler je nach Bestand auf 2,5 oder 5 Sekunden. Die Prüfung wartet beim Maximalbestand und während des Bewegungsstopps. | Der Nachfüllzähler läuft unabhängig von der Aufnahme. Bei festem Custom-Ziel mit Uhr gibt es unter der Startmenge zusätzlich sofort eine normale Frucht. |
| Erste Specials | Ohne vorherigen Kistenversuch startet der Zähler im frischen Einzelspiel bei null. Bei Freigabe wird er negativ. Im folgenden Tick kann der erste Versuch stattfinden. Spätere Versuche setzen ihn auf 5 000–9 999 ms. | Erster regulärer Versuch beim nächsten Aufruf nach Erreichen der Schwelle. Danach ebenfalls 5 000–9 999 ms. Ein Special aus einer Kiste setzt diesen Zähler auf dem TV nicht zurück. |
| Freigabe nach Kürzung | Die erreichte Freigabe bleibt im untersuchten Spielobjekt gesetzt. | Die Länge wird bei jedem Versuch erneut geprüft. Bei zu kurzer Schlange läuft die Wartezeit ab, der Versuch wartet auf erneutes Wachstum. |
| Custom-Schwellen | Der aktive Arenaindex bestimmt die Schranke. Die zehn Werte sind 11, 13, 14, 15, 16, 16, 18, 20, 22 und 24. | In Custom durchgängig 11. Im Abenteuer stimmen die zehn Schwellen überein. |
| Serum und Pfeil | Gemeinsame Sperrprüfungen verhindern in Custom das freie gleichzeitige Auslosen beider Arten, solange die jeweiligen Merker gesetzt sind. | Eigene Sperre pro Typ. Serum und Pfeil können gleichzeitig liegen oder gehalten werden. |
| Brücke | Die Prüfung hinter dem Körper unterscheidet bestimmte Mauertypen, Steine und Kisten. Eine eigene Brückenposition wird verfolgt. | Das nächste Feld hinter der Brücke muss statisch frei und körperfrei sein. Nur eine aktive Brücke. Das erhöhte Segment zählt beim Umschließen nicht als Bodenbelegung. |
| Wirbel | Berücksichtigt die zuvor gemerkte Schwanzposition bei der neuen Bewegungsrichtung und spiegelt den angebrochenen Feldschritt. | Fasst doppelte Schwanzzellen vorübergehend zusammen und bestimmt die Richtung aus neuem Kopf und Hals. Die Teilstrecke wird beim Stopp zurückgesetzt. |
| Kürzen bei Brücke | Die Kürzschleife darf einen Versuch zum Abbau der Brücke verbrauchen, ohne ein normales Körpersegment zu löschen. | Die Kürzung schneidet die Segmentliste auf die neue Länge. Es gibt keinen gesonderten Kürzversuch für eine Brücke. |
| Kistenbelohnung | Der Kistenzweig kann mit Wahrscheinlichkeit 1/3 einen Special-Versuch aufrufen. Bei deaktivierten Specials oder vollem Kontingent kehrt die Routine früh zurück. Der Zweig vergibt dann keine Ersatzpunkte. | Bei ausgeschalteten Specials oder drei belegten Plätzen gibt es immer eine Punktebelohnung. |
| Mehrere Zerstörungen | Das Original entfernt während der laufenden Aufzählung aus der Hindernisliste. Die Prüfung verwendet die codierten Körperfelder. | Der TV-Kern prüft alle ursprünglich vorhandenen Hindernisse im Zug und wertet die acht belegten Bodenfelder aus. |

Belege in `h.java` 50, 81–125, 509–518, 620–672, 675–813 und 1057 sowie `al.java`
136–177, 238–307, 405–447, 609–648, 694–713, 831–869 und 907–1010. Auf dem TV siehe
[Platzsuche](../src/game/spawn.ts), [Specials](../src/game/specials.ts),
[Rundenablauf](../src/play/index.ts) und [Spielkern](../src/game/index.ts).

## 5. Menüs, Speicher und auswählbare Regeln

| Funktion | Snake III | Snake on LG |
| --- | --- | --- |
| Hauptmenü | Bei vorhandenem Spielstand Fortsetzen, dazu Neues Spiel, Bestwerte, Einstellungen und Hilfe. | Die drei Modi stehen direkt im Hauptmenü. Eigene Einträge für TV-Diagnose und Verlassen. |
| Einzelspieler und Bluetooth | Classic und Custom unterstützen Einzelspiel und Bluetooth mit Erstellen, Beitreten und Spielersuche. Abenteuer ist Einzelspieler. | Nur Einzelspieler wie beauftragt. Keine Netzwerkpartien, Gegnerschlange oder damit verbundenen Gegnerregeln. |
| Profil | Änderbarer Spielername, unter anderem für die Bluetooth-Partie. | Lokales Profil ohne Namenseingabe. |
| Fortsetzen | Getrennte Speicher- und Ladepfade für Classic, Custom und Abenteuer. Unter anderem Raster, Körper, Punktestand und Abenteuerrestzeit sind serialisierbar. | Pause im laufenden Prozess. Nach Neustart lassen sich Einstellungen und erreichter Abschnitt nutzen. Die genaue laufende Runde wird nicht wiederhergestellt. |
| Bestwerte | Ein datierter Eintrag pro Modus mit eigener Übersicht. Auch Gleichstand darf das Datum erneuern. | Drei Classic-Bestwerte nach Tempo, je ein Wert für Abenteuer und Custom. Ohne Datum, im Spiel sichtbar, keine gesonderte aktuelle Rekordliste. |
| Custom-Aufbau | Start, Zufall und Setup. Setup mit Arena, Futter, Wachstum, Hindernissen, Specials und Beschleunigung. Separate Auswahllisten. | Zusätzlich Kartenvorschau und drei direkte Unterseiten. OK durchläuft die Werte. |
| Custom-Vorgaben | Die sechs numerischen Felder starten auf einem frischen Profil im untersuchten Pfad bei Index 0. Das entspricht Arena 1, Classic-Futter und -Wachstum sowie ausgeschalteten Zusatzschaltern. | Arena 2, Plenty, Classic-Wachstum, Hindernisse und Specials an, Beschleunigung aus globaler Einstellung. |
| Zufallsstart | Fünf Einstellungen werden neu gewählt und über den Speicherpfad geschrieben. Die Beschleunigung gehört nicht zu dieser Ziehung. | Auch Beschleunigung, Trefferfolgen, Randdurchgang, Ziel und Zeitlimit werden gezogen. Die gespeicherten Regeln bleiben unverändert. Neustart behält die Zufallsrunde. |
| Neue Kollisionswahl | Keine entsprechenden unabhängigen Setup-Schalter gefunden. Ohne Schutz ist Körperkontakt in Custom gefährlich. | Eigener Körper wahlweise Kürzen oder Spielende, Wände und Hindernisse wahlweise eine Sekunde Betäubung oder Spielende. In einer statischen Sackgasse kann die betäubte Schlange umkehren. |
| Ziel und Frist | Im geprüften Custom-Setup gibt es weder eine freie Siegbedingung noch eine Zeitwahl oder einen Randdurchgang. | Endlos, Fruchtzahl, Länge, Punkte oder Länge und Tor. Optional 60, 120 oder 180 Sekunden. Randdurchgang separat einstellbar. |
| Hilfe und Sprache | Mehrere Hilfekapitel und Sprachressourcen. Die vorliegende JAR enthält unter anderem Englisch, Französisch und Spanisch. | Eine kompakte deutsche Hilfeseite mit weiteren Erklärungen auf den jeweiligen Menüseiten. |
| Versteckte Funktionen | Im Namensmenü prüft der Code drei Zeichenfolgen. `#12345` setzt die fünf Level-Freigaben, `#fpCam` das Ego-Flag und `#120178` einen Sondermodus. Dort sieht der Code für 0 im Abenteuer einen Arenawechsel und für 1 Wachstum mit fünf Punkten vor. | Keine Namenscodes und kein entsprechender Sondermodus. Der früher vermutete Unsterblichkeitscode 787898 ist in diesen Pfaden nicht belegt. |

Belege in `ar.java` 111–116, 271–286, 341–400, 509–534, 799–801, 875–955,
1351–1369, 1413–1445, 1570–1573, 1763–1806 und 1981–1983, `av.java` 91–116,
437–499, `au.java`, `d.java` 684–823, `h.java` 815–888 und `al.java` 1054–1125.
Die Zeichenfolgen wurden auch in der Konstantentabelle des Bytecodes geprüft.
Die tatsächliche Eingabe auf einem Telefon steht aus. TV-Code in
[Menü](../src/ui/classic.ts), [Custom](../src/ui/rules.ts),
[Controller](../src/app/classic.ts) und [Speicher](../src/storage/index.ts).

## 6. Orientierung und Spielhinweise

- **Classic-Kamera.** Die Referenz verschiebt eine geneigte Kamera mit fester
  Ausrichtung in Richtung des Kopfes. Auf dem TV zeigt die Draufsicht das
  ganze Feld ohne Kamerafahrt. Das verändert die sichtbare Wegstrecke.
- **Verfolger.** Die Grundwerte 60° Sichtfeld, 55° Neigung, Abstand 5,5 und
  Vorblick 1,25 sind angeglichen. Die Referenz führt Kameraposition und
  Blickziel getrennt nach und verwendet dabei einen variablen Faktor.
  Die TV-Fassung interpoliert die Segmente zwischen zwei Zügen und dreht
  über den kürzesten Winkel mit sanftem Anlauf und Auslauf. Damit hängt
  die Kurvendauer direkt vom Rastertempo ab.
- **Ego.** Die Referenz verwendet eine Drehung um 2°, einen Versatz von
  0,2 und hebt den Bezugspunkt um 0,8 an. Der TV verwendet 0,26 Radiant
  (rund 15°), 0,2 Versatz und 0,92 Höhe. Die Koordinatensysteme sind nicht
  identisch. Der Blick auf das unmittelbar nächste Feld kann abweichen.
- **Übersicht und Status.** Die Referenz kann die Übersicht auch bei
  Classic-Kamera zeigen. Auf dem TV ist sie auf Verfolger und Ego begrenzt.
  Das Original meldet die Custom-Auswahl von Futter, Wachstum, Specials,
  Hindernissen und Beschleunigung während der Runde. Die TV-Anzeige
  priorisiert Ziel, verbleibende Zeit, Trefferregeln und aktive Effekte.
- **Akustische Rückmeldung.** Im Original sind eigene Ereignisse für
  neu platziertes Futter, Kisten und Toröffnung vorgesehen. Richtungsrasseln
  wird im geprüften Zweig für den zweiten Spieler berechnet. Die TV-Version
  meldet im Einzelspiel alle 1,5 Sekunden das nächstgelegene Futter oder
  Special mit Richtung und Distanz. Sie hat kein eigenes Signal für die
  Toröffnung oder zerstörte Kiste.

Belege in `z.java` 34 und 145–233, `av.java` 245–347, `ar.java` 192–207,
`al.java` 846–875 und `h.java` 605–618, 725–733 und 798–812. TV-Code in
[Kamera](../src/camera/index.ts), [Anzeige](../src/render/index.ts) und
[Spielereignissen](../src/app/classic.ts).

## 7. Was bereits übereinstimmt

Vorhanden sind die drei Einzelspielmodi, zehn wiederkehrende Arenen in fünf
Stufen, die zehn Standardzeiten und Ziellängen, neun Startsegmente, fünf Punkte
pro normaler Wachstumsiteration unter der Grenze, zufälliges Custom-Wachstum
von eins bis fünf, die drei Futterstufen, Pilz, alle sechs Specials, höchstens
drei gleichzeitig ausliegende Specials, die Acht-Nachbarn-Regel, das dauerhaft
geöffnete Tor nach erreichter Länge und die reguläre Ego-Freischaltung. Die
Unterschiede in den Tabellen betreffen die jeweiligen Details. Ein eigener
Ablaufzähler zum Verschwinden jedes liegenden Specials ist in den untersuchten
Pfaden beider Fassungen nicht erkennbar.

## 8. Offene Nachweise und sinnvolle Reihenfolge

1. **Takt und Kurven** mit einer Aufnahme derselben Originalfassung nachmessen.
   Besonders wichtig sind die erste Gerade, die Zeit vom Tastendruck zur Kurve
   und die Bewegung unter Beschleunigung. Der errechnete Grundtakt ist der
   stärkste Hinweis zur empfundenen Schwierigkeit.
2. **Abenteuer** an einem Standarddurchlauf prüfen. Interessant sind der
   Rückstoß am geschlossenen Tor, der Minutenbonus, das nächste Level und
   das Verhalten nach dem fünfzigsten Tor.
3. **Regelrandfälle** mit einer gezielten Szene je Fall prüfen. Dazu zählen
   Schwanzkontakt am letzten Segment, Biss an der Mindestlänge, Körperbrücke
   beim Kürzen oder Umkehren, mehrere gleichzeitig umschlossene Objekte und
   eine Kiste bei drei bereits liegenden Specials.
4. **Speicher** durch Beenden und Wiederöffnen jeder Partie prüfen. Die
   Speicherfunktionen sind im Original vorhanden. In welchen Situationen
   das Gerät tatsächlich schreibt und welche Effekte lückenlos zurückkehren,
   bleibt durch statische Prüfung allein offen.

Die Unterschiede sind eine Bestandsaufnahme. Die TV-Zusatzoptionen und das
Spielverhalten von 0.4.0 blieben beim Vergleich unverändert.
