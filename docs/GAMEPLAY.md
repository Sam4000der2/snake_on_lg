# Spielregeln und Snake-III-Bezug

Stand **0.5.0**, 20.12.2026. Einzelspieler, unabhängig implementiert nach der
bereitgestellten Snake-III-3.07.2-JAR und dem Dekompilat. [Originalbefunde und
Fundstellen](SNAKE-III-3.07.2.md) vergleichen historisch mit 0.2.0. Hier steht der
aktuelle Vertrag. Keine Originalkarten, Grafiken, Musik oder Quelltexte übernommen.
Mehrspieler ist vom Nutzer ausgenommen. Originalspiel nicht ausgeführt.

## Spielweise wählen

**Klassisch** ist die Vorgabe. Die folgenden Abschnitte präzisieren den
[Vergleich mit 0.4.0](SNAKE-III-VS-0.4.0.md). **TV-Arcade** behält den
[früheren Spielablauf](GAMEPLAY-0.4.0.md) mit 250/180/130 ms, zwei Kurven,
direktem Modusmenü und Ergebnisbildschirm. Speicherplätze, Datumsanzeige,
Levelwahl und die überarbeitete Kameraführung gelten für beide Spielweisen.
Die Wahl unter Einstellungen wirkt auf neue Runden.

## Zusätzliche TV-Optionen

- **Abenteuer → Entspannt** verwendet das leichte Basistempo, keinen Timer und
  kein Tor. Jede normale Frucht zählt dauerhaft, unabhängig von späterer Kürzung.
  Ziel ist 3 plus der nullbasierte Arenaindex plus zweimal die nullbasierte Stufe.
  Arena 1 startet mit zwei Früchten auf der Geraden und einer drei Felder unter
  der zweiten. Danach gelten die normalen Nachfüllregeln. Wandkontakt betäubt.
  Entspannt und Standard teilen Bestwert, Fortschritt und Ego-Freischaltung.
- **Standard** behält die Referenzziele in der Tabelle. Bei einer Niederlage
  kannst du dieselbe Arena direkt entspannt versuchen.
- **Custom → Kollisionen** bietet zusätzlich zum Randdurchgang getrennte Schalter
  für Körperkürzung ohne Serum und Wandbetäubung. Bei einem Wandtreffer bleibt die
  Schlange 1000 ms stehen. Eine Kurve kann währenddessen eingegeben werden.
  In einer statischen Sackgasse ohne Ausweg dreht sich die Körperfolge um.
  Ein geschlossenes Tor folgt der gewählten Wandregel in Klassisch. Ein Pfeil hat Vorrang vor dem Biss.
- **Custom → Rundenziel** lässt Endlos, 3/5/10/15/20/30 normale Früchte,
  10/12/15/20/30/40 Segmente, 25/50/100/200/500 Punkte oder dieselben Längen
  mit anschließender Torfahrt zu. Ein Pilz zählt nie als Frucht. Zufallswachstum
  zählt als eine Frucht. Ziele ohne Tor gewinnen direkt. Optionales Zeitlimit
  ist eine Frist, bei Ablauf endet die Runde. Custom schaltet keine Arenen frei.
- **Arena & Futter** bündelt Karte, Futter, Wachstum, Hindernisse, Specials und
  Haltebeschleunigung. Letztere kann die globale Einstellung übernehmen oder
  überschreiben. Das frische Profil beginnt in Arena 1 mit Classic-Futter und
  -Wachstum, ohne Specials, zufällige Hindernisse oder Boost. Die Zufallsrunde
  speichert Karte, Futter, Wachstum, Hindernisse und Specials. Boost bleibt erhalten. Vor 0.4 gespeicherte Profile
  starten mit Endlos, tödlichen Kollisionen und globaler Haltebeschleunigung.

## Gemeinsamer Kern

Startlänge 9, Mindestlänge beim Kürzen 3, Obergrenze 149 Segmente. Eine normale
Frucht bringt ein Segment und 5 Punkte. Äpfel, Birnen und Kirschen sind gleichwertig.
Custom „Random“ wählt 1–5 Wachstumsiterationen, jeweils 5 Punkte; der erste Versuch über dem Längenlimit zählt noch für Punkte und Tempo. Zusätzliche Segmente starten als
übereinanderliegende Schwanzsegmente und entfalten sich beim Weiterfahren.

Normal entspricht nominell 500 ms pro Feld, Leicht 625 und Schnell 350 ms.
Die beiden zusätzlichen Tempi sind TV-Werte. Je 20 Wachstumsschritte dividiert
die Sitzung das ganzzahlige Tempo durch 20, rundet ab und multipliziert mit 23.
Grenze 525000 für Normaltempo in Classic und für doppeltes Tempo in den übrigen
Modi. Der Zähler beginnt erneut und ein laufender Tempoeffekt endet. Eine
neue Stufe setzt das Basistempo entsprechend der Stufennummer, innerhalb
der Stufe bleiben Tempoerhöhungen bei automatischem Übergang erhalten.
Schnecke verdoppelt, Blitz oder Halten halbiert das Intervall.
Classic hat keinen Haltebonus, Abenteuer hat ihn und Custom bietet die Wahl.
Ein Tempoeffekt sperrt den Haltebonus. Classic-Kamera und Draufsicht brauchen
mehr als 300 ms Halten in Fahrtrichtung. In Verfolger und Ego wirkt Hoch sofort.

Start und Fortsetzen dauern in Classic 2250 ms, sonst 3250 ms, Entspannt 3000 ms.
Eine Kurve wartet bis zum Ende des laufenden Feldschritts. Die Gegenrichtung ist
gesperrt. Kiste, Stein, Mauer, geschlossenes Tor und tödlicher Körperkontakt
wirken nach 31,25 / 40,625 / 50 / 62,5 / 37,5 Prozent des Weges. Das letzte
Schwanzsegment zählt beim Test noch zum Körper. Direktes Cursor-Folgen
entscheidet am Feldwechsel. Entspannt behält die frühere Rasterlenkung.
Pause, Hintergrund und Bildlücken über 250 ms halten Uhr und Effekte an.
Während eines Stopps läuft die Rundenuhr weiter, die Niederlage wegen Zeitablauf
wird nach dem Stopp geprüft.

## Modi und Abenteuerstruktur

| Modus | Umfang |
| --- | --- |
| Classic | 22×13 mit 20×11 freien Feldern, Kopf (10,9), erste Frucht (11,6), eine sofort nachgefüllte Frucht, keine Pilze/Specials/Innenmauern; Wand und Körper tödlich. Fehlt Platz für Futter, versucht die Sitzung es später erneut. Bestwert je Basistempo. |
| Abenteuer Standard | Fünf Level-Stufen mit je zehn Arenen. Dieselben zehn eigenen Karten werden mit steigendem Tempo wiederverwendet. Eden-Früchte, Pilze, fünf Specials ohne Serum, Tor und Timer. |
| Benutzerdefiniert | Zehn Karten, Classic-/Random-Wachstum, Food Classic/Plenty/Eden, Hindernisse/Specials, Randdurchgang, optional 60/120/180 s und Zufallskonfiguration. Körper- und Wandreaktion getrennt einstellbar. Im Ausgangszustand tödlich, außer verfügbarer Serum-/Pfeilfähigkeit. |

| Arena | Raster | Ziellänge | Startzeit | Special ab Länge |
| --- | --- | --- | --- | --- |
| 1 | 22×13 | 20 | 120 s | 11 |
| 2 | 20×22 | 22 | 150 s | 13 |
| 3 | 20×22 | 24 | 180 s | 14 |
| 4 | 20×20 | 26 | 210 s | 15 |
| 5 | 20×20 | 28 | 210 s | 16 |
| 6 | 23×21 | 30 | 240 s | 16 |
| 7 | 23×21 | 34 | 270 s | 18 |
| 8 | 25×20 | 38 | 270 s | 20 |
| 9 | 24×20 | 40 | 300 s | 22 |
| 10 | 26×20 | 40 | 300 s | 24 |

Raster, Ziele, Startzeiten und Special-Längenschwellen stammen aus den statischen
Referenztabellen. Die eigenen Wege berücksichtigen die Anzahl blockierter
Felder. Aussparungen zählen als Mauern. Start und Ausgang folgen den
Referenzkoordinaten. Torseiten von Arena 1 bis 10 sind rechts, unten, rechts,
links, rechts, oben, unten, links, rechts und unten. In den Arenen kommen
zwei, vier, fünf und ab Arena 4 sechs zufällig verteilte Steine oder Kisten
hinzu. Custom ohne Hindernisse lässt die festen Wände stehen. Die Vorschau
zeigt die Grundkarte vor dem Auslosen. Entspannt nutzt die TV-Arcade-Karten.
Alle freien Kartenfelder sind verbunden. Der Torstatus bleibt nach erreichter
Ziellänge offen, auch wenn die Schlange anschließend schrumpft. Erst Einfahren
ins offene Tor beendet die Arena. Ein geschlossenes Tor verhält sich wie eine Wand.

Im Standard-Abenteuer prüft ein Wandkontakt seitliche Auswege. Ohne statisch freien seitlichen
Ausweg verliert man; andernfalls Rückschritt und 1000 ms Stopp. Eigener Körper
wird beim erlaubten Biss am Treffer abgeschnitten; Punktabzug 3 je entferntem
Segment abzüglich eines Segments, begrenzt auf 0. Serum wird dabei verbraucht.

Abenteuer schlägt die höchste erreichte Arena vor. Level auswählen startet eine
freigegebene Stufe bei Arena 1. Im Standard gibt es pro überzähligem Segment
zwei Punkte und pro voller Restminute einen Punkt. Das Tor startet die nächste
Arena automatisch. Nach dem letzten Tor beginnt Level 5 wieder mit Arena 1.
Die Option „von vorne“ erhält
Freischaltungen. Nächste Arena übernimmt Punkte, Neustart derselben Arena setzt
sie zurück. Nach Stufe 5/Arena 10 wird die Ego-Kamera dauerhaft freigeschaltet.
Keine erfundene Skin- oder Custom-Arenafreischaltung.

## Früchte und Specials

Food Classic startet mit 1 Frucht, maximal 1, sofortiger Ersatz. Plenty startet
mit 2, maximal 5; Eden mit 5, maximal 10. Bei Plenty/Eden wird zeitgesteuert ein
Objekt nachgefüllt: nächster Versuch nach 2,5 s unter der Startmenge, sonst 5 s.
In Custom mit Zeitlimit und festem Ziel füllen Plenty und Eden bei Unterschreiten
der Startmenge sofort eine gewöhnliche Frucht nach. So begrenzt der Nachfülltakt
die erreichbaren Ziele nicht. Schwierigkeit und Wege hängen weiter von der
Kombination aus Ziel, Spielfeld, Tempo und Zeitlimit ab.
Startfrüchte sind gewöhnlich; beim späteren Nachfüllen kann ein Pilz erscheinen
(1 von 12, höchstens zwei gleichzeitig). Auch bei abgeschalteten Specials bleiben
Pilze Teil des Food-Systems. Freie Positionen werden endlich aus der statisch
verbundenen Region gewählt. Die Platzsuche bevorzugt auf beiden Achsen
mindestens drei Felder Abstand zum Kopf und acht freie Nachbarn. Sie ermittelt
alle passenden Felder. Fehlen diese, nutzt sie andere freie Felder, damit
enge Gänge spielbar bleiben. Hier weicht sie von den 20 Zufallsversuchen
der Referenz ab. Die normale Fruchtsorte wechselt beim Nachfüllen. Custom
setzt den Nachfüllzähler nach Aufnahme neu. Bei vollem Bestand und beim
Bewegungsstopp wartet der Zähler.

| Item | Effekt |
| --- | --- |
| Pilz | 1500 ms Bewegungssperre; Kürzparameter zufällig 1–3, bis Parameter+1 Segmente entfernen; −3×Parameter Punkte. Uhr läuft. |
| Schnecke | Halbes Tempo, 5000 ms aktive Bewegungszeit, +10 Punkte. |
| Blitz | Doppeltes Tempo, 5000 ms aktive Bewegungszeit, +10 Punkte. Ersetzt Schnecke und umgekehrt. |
| Serum | Nächster erlaubter Körperbiss kürzt statt zu töten; danach verbraucht, +20 Punkte beim Aufnehmen. In Abenteuer bereits ohne Serum möglich; dort kein Serum-Spawn. |
| Pfeil | Nächste mögliche Körperkreuzung wird eine erhöhte Brückenzelle; Fähigkeit verbraucht, +20 Punkte beim Aufnehmen. Kein Durchfahren von Mauern. |
| Wirbel | Kopf-/Schwanzfolge und Bewegungsrichtung umkehren, 1000 ms Bewegungsstopp, +10 Punkte. |
| Diätgetränk | Kürzparameter 3: bis vier Segmente entfernen, −9 Punkte, Mindestlänge beachten. |

Ab der Tabellenschwelle sind Specials bis zum Arenawechsel freigegeben,
auch nach Kürzung. In Custom entscheidet die Karte. Danach beträgt der Abstand
5000–9999 ms, höchstens drei Specials gleichzeitig. Keine erfundene Ablaufzeit
für liegende Specials. Pfeil und Serum schließen sich auch als ausliegende Items und während einer Brücke aus.

Stein/Kiste wird zerstört, wenn **alle acht direkten und diagonalen Nachbarzellen**
eigenen, nicht erhöhten Körper enthalten. Lose Umkreisung genügt nicht.
Belohnung: 50/80/110/140/170/200 Punkte; Kisten können stattdessen einen
Specialversuch auslösen. Keine goldene Multiplikatorfrucht, kein Stern, Herz,
Uhr oder Geist als angebliches Originalitem.

## Eigene Festlegungen für offene Randfälle

- Kürzen beendet spätestens bei Länge 3. Zu naher Körperbiss kann diese Länge
  unterschreiten: Custom verliert; Abenteuer verwendet die Wandreaktion.
- Rückschritt braucht eine bekannte freie vorige Schwanzzelle. Fehlt sie, oder
  liegt inzwischen Futter/ein Item darauf, bleibt der Körper für den Stopp stehen.
- Brücke: genau eine erhöhte Körperzelle, Geradeausausfahrt erzwungen. Ausfahrt
  muss statisch und vom Körper frei sein; Custom-Randdurchgang gilt auch für
  die Ausfahrt; kein neuer Brückenbau bis diese Zelle
  den Schwanz verlassen hat. Komplexe Original-Brückensonderfälle bleiben offen.
- Wirbel entfaltet wartendes Zufallswachstum am neuen Schwanz; keine doppelten
  Kopfzellen. Beim Kürzen kann der Abbau einer Brücke einen Kürzversuch verbrauchen.
- Eine Kiste löst mit Wahrscheinlichkeit 1/3 einen Specialversuch aus.
  Scheitert er, gibt es keine Ersatzpunkte. Alle im selben Zug vollständig
  umschlossenen Hindernisse werden geprüft. Die exakte Teilstrecke beim
  Wirbel und die Reihenfolge simultaner Treffer bleiben Annäherungen.

## Steuerung, Kameras und Vollbild

Steuerkreuz, relative Zeigerbewegung (Empfindlichkeit 1–5) oder direktes
Cursor-Folgen. Menüs immer per Steuerkreuz. Classic-Kamera und Draufsicht mit absoluten Richtungen,
aktuelle Richtung halten beschleunigt. Verfolger/Ego: links/rechts relativ
drehen, hoch halten beschleunigt. Relative Zeigergesten wählen eine Weltrichtung;
Cursor-Folgen wird durch inverse Kameraprojektion auf die Bodenebene abgebildet.
Die normalisierte Bildschirmposition bleibt gespeichert und wird vor jedem
Rasterzug anhand der aktuellen Kamera neu projiziert, auch ohne neue Mausbewegung.
Relative Remote-Kurven beziehen sich auf die letzte gepufferte Richtung.

Follow wählt pro Zug einen erlaubten Nachbarn zum Ziel, bei Gleichstand bevorzugt
geradeaus. Keine vollständige Wegsuche oder Sicherheitsgarantie. Nach Ankunft
fährt die Schlange weiter. Austritt, Himmel außerhalb der Bodenprojektion,
Cursorwechsel, Resize, Pause und Hintergrund löschen das Ziel. Draufsicht lässt
bei variablen Rastern Ränder frei; diese zählen nicht als Spielfeld.

Die Classic-Kamera folgt dem Kopf bei fester Ausrichtung. Der Verfolger führt
Auge und Blickziel mit getrennten Zeitkonstanten nach. Ego nutzt 2 Grad Neigung,
0,8 Höhe und 0,2 Versatz. Die Übersicht ist in allen Perspektiven verfügbar.
Toröffnung, Nachschub und Zerstörung haben eigene Signale. Hinzu kommen
drei Farben, drei Muster, Vollbild und getrennte Musik-/Effektlautstärken.
Softwareperspektive auf Canvas, keine neue 3D-Engine. Positionshinweise für das
nächste Objekt nutzen Distanz und Stereopanorama relativ zur Kamera; optional
mono, wenn StereoPanner fehlt. Musik bleibt eigene Greensleeves-Synthese, siehe
[MUSIC.md](MUSIC.md). Pause/Hintergrund stoppt Audio vollständig.

Vollbild blendet beim Spielen Titel/Seitenmenü aus. OK/Zurück öffnet Pause mit
Overlay-Menü und Vollbildschalter; Browser-Fullscreen wird zusätzlich versucht.
Ablehnung lässt das große Layout nutzbar; nativer Ausstieg pausiert die Runde.

## Profilwechsel und Nachweisgrenzen

Speicherschlüssel bleibt v2. `rulesVersion: 3` trennt neue Bestwerte von alten
Punktregeln: frühere Werte einmalig in Legacy-Feldern archivieren, aktive
Bestwerte neu beginnen. Einstellungen und Fortschrittsindex bleiben erhalten;
ein alter Sechs-Gärten-Index bezeichnet nun die entsprechende Arena im ersten
Level. Ab 0.5 teilen beide Spielweisen die Bestwerte aus 0.3/0.4.
Die Übersicht zeigt je einen datierten Bestwert pro Classic-Tempo sowie für
Abenteuer und Custom. Frühere Bestwerte ohne Datum zeigen einen Strich.

Jeder Modus erhält einen eigenen Speicherplatz. Pause, Hintergrund, Verlassen
der App über den Seitenwechsel und automatische Arenawechsel sichern die Runde.
Fortsetzen stellt Raster, Zeit, Effekte, Tempo, Regeln und Punkte her. Es beginnt
mit Countdown an der letzten ganzen Rasterposition ohne wartende Kurve oder Boost.
Verwerfen, Niederlage und manuelles Spielende löschen den jeweiligen Stand.
Neue Runden fragen vor dem Überschreiben nach. Unter Bestwerte lässt sich der
Name mit Links/Rechts und OK eingeben. Die Eingaben `#12345`, `#fpCam` und
`#120178` schalten die fünfte Stufe, Ego beziehungsweise Übungsbefehle in der
Pause frei. Der Übungsmodus gilt für die aktuelle Sitzung. Bestwerte und
Freischaltungen bleiben auch dabei aktiv.

Tests prüfen verbundene Felder und alle 50 TV-Arcade-Abschlüsse mit kontrolliert gesetzten
Früchten als legalen Abschlusszeugen; dies beweist keinen zufälligen Komplettlauf.
Für Klassisch führt [der Kampagnentest](../tests/unit/campaign.test.mjs)
jeden Abschnitt einzeln mit regulärem Zufallsgenerator aus. Die Teststeuerung
wählt Richtungen und probiert bis zu sechs reproduzierbare Startwerte pro
Abschnitt. Jeder Abschnitt muss mindestens einmal durch das Tor beendet werden.
Weitere Tests spielen beide Einstiegsvarianten bis zum Menüwechsel. Browserprüfungen, Original-Laufzeitbeobachtung und echte LG-Abnahme
sind getrennte Nachweise. TV-Installation, Latenz, Perspektivleistung und Ton auf
dem G4 bleiben offen. [TV-Testplan](TV-TESTPLAN.md).
