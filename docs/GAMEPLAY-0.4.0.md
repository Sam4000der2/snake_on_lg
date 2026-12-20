# Spielregeln und Snake-III-Bezug

Stand: **0.4.0**, 20.12.2026. Einzelspieler, unabhängig implementiert nach der
bereitgestellten Snake-III-3.07.2-JAR und dem Dekompilat. [Originalbefunde und
Fundstellen](SNAKE-III-3.07.2.md) vergleichen historisch mit 0.2.0. Hier steht der
aktuelle Vertrag. Keine Originalkarten, Grafiken, Musik oder Quelltexte übernommen.
Mehrspieler ist vom Nutzer ausgenommen. Originalspiel nicht ausgeführt.

## Neues in 0.4.0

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
  Ein geschlossenes Tor blockiert. Ein Pfeil hat Vorrang vor dem Biss.
- **Custom → Rundenziel** lässt Endlos, 3/5/10/15/20/30 normale Früchte,
  10/12/15/20/30/40 Segmente, 25/50/100/200/500 Punkte oder dieselben Längen
  mit anschließender Torfahrt zu. Ein Pilz zählt nie als Frucht. Zufallswachstum
  zählt als eine Frucht. Ziele ohne Tor gewinnen direkt. Optionales Zeitlimit
  ist eine Frist, bei Ablauf endet die Runde. Custom schaltet keine Arenen frei.
- **Arena & Futter** bündelt Karte, Futter, Wachstum, Hindernisse, Specials und
  Haltebeschleunigung. Letztere kann die globale Einstellung übernehmen oder
  überschreiben. Zufallsstart gilt für die aktuelle Runde inklusive ihrer Neustarts.
  Die gespeicherten Regeln bleiben dabei erhalten. Vor 0.4 gespeicherte Profile
  starten mit Endlos, tödlichen Kollisionen und globaler Haltebeschleunigung.

## Gemeinsamer Kern

Startlänge 9, Mindestlänge beim Kürzen 3, Obergrenze 149 Segmente. Eine normale
Frucht bringt ein Segment und 5 Punkte. Äpfel, Birnen und Kirschen sind gleichwertig.
Custom „Random“ wählt 1–5 Wachstumsiterationen, jeweils 5 Punkte; das Längenlimit
begrenzt auch die vergüteten Iterationen. Zusätzliche Segmente starten als
übereinanderliegende Schwanzsegmente und entfalten sich beim Weiterfahren.

Basisintervalle Leicht/Normal/Schnell: 250/180/130 ms. Je 20 Wachstumsiterationen
steigt das Tempo um Faktor 1,15; jede Abenteuer-Level-Stufe zählt eine weitere
Erhöhung, insgesamt höchstens vierfaches Basistempo. Diese TV-Skalierung bildet
keine geräteabhängige Original-Tickrate exakt ab. Schnecke verdoppelt, Blitz oder
manuelles Beschleunigen halbiert das Intervall; beide Beschleunigungen addieren
sich nicht. Halten lässt sich in Einstellungen abschalten.

Keine direkte 180°-Wende; höchstens zwei gültige Kurven FIFO. Start/Fortsetzen:
3–2–1. Pause, Hintergrund und Frame-Lücken über 250 ms halten Uhr, Bewegung und
Effekte an; Rückkehr startet nicht automatisch. Ein Pilz-/Rückstoß-/Wirbel-Stopp
hält nur die Bewegung und das Tempoeffektbudget an: **die Rundenuhr läuft weiter**.

## Modi und Abenteuerstruktur

| Modus | Umfang |
| --- | --- |
| Classic | 30×18, eine sofort nachgefüllte Frucht, keine Pilze/Specials/Innenmauern; Wand und Körper tödlich. Volles Feld gewinnt bei kleinen Testfeldern; auf dem Standardfeld greift vorher Länge 149. Bestwert je Basistempo. |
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
Referenztabellen; Mauerverläufe und Start-/Torpositionen sind eigene Entwürfe.
Alle freien Kartenfelder sind verbunden. Der Torstatus bleibt nach erreichter
Ziellänge offen, auch wenn die Schlange anschließend schrumpft. Erst Einfahren
ins offene Tor beendet die Arena. Ein geschlossenes Tor blockiert ohne Rückstoß.

Im Standard-Abenteuer prüft ein Wandkontakt seitliche Auswege. Ohne statisch freien seitlichen
Ausweg verliert man; andernfalls Rückschritt und 1000 ms Stopp. Eigener Körper
wird beim erlaubten Biss am Treffer abgeschnitten; Punktabzug 3 je entferntem
Segment abzüglich eines Segments, begrenzt auf 0. Serum wird dabei verbraucht.

Hauptmenü startet den höchsten freigeschalteten Abschnitt; „von vorne“ erhält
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
verbundenen Region gewählt; Körperblockaden können vorübergehend Wege versperren.

| Item | Effekt |
| --- | --- |
| Pilz | 1500 ms Bewegungssperre; Kürzparameter zufällig 1–3, bis Parameter+1 Segmente entfernen; −3×Parameter Punkte. Uhr läuft. |
| Schnecke | Halbes Tempo, 5000 ms aktive Bewegungszeit, +10 Punkte. |
| Blitz | Doppeltes Tempo, 5000 ms aktive Bewegungszeit, +10 Punkte. Ersetzt Schnecke und umgekehrt. |
| Serum | Nächster erlaubter Körperbiss kürzt statt zu töten; danach verbraucht, +20 Punkte beim Aufnehmen. In Abenteuer bereits ohne Serum möglich; dort kein Serum-Spawn. |
| Pfeil | Nächste mögliche Körperkreuzung wird eine erhöhte Brückenzelle; Fähigkeit verbraucht, +20 Punkte beim Aufnehmen. Kein Durchfahren von Mauern. |
| Wirbel | Kopf-/Schwanzfolge und Bewegungsrichtung umkehren, 1000 ms Bewegungsstopp, +10 Punkte. |
| Diätgetränk | Kürzparameter 3: bis vier Segmente entfernen, −9 Punkte, Mindestlänge beachten. |

Specialversuche bei ausreichender Länge (Custom ab 11); danach Abstand
5000–9999 ms, höchstens drei Specials gleichzeitig. Keine erfundene Ablaufzeit
für liegende Specials. Pfeil/Serum nicht erneut anbieten, solange Fähigkeit oder
entsprechendes Item bereits vorhanden ist; während einer Brücke kein neuer Pfeil.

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
  Kopfzellen. Kürzen entfernt auch erhöhte Segmente regulär.
- Bei abgeschalteten Specials oder vollem Speciallimit gibt eine zerstörte Kiste
  Punkte. Diese Schalter-/Limitfälle werden nicht als originalidentisch behauptet.

## Steuerung, Kameras und Vollbild

Steuerkreuz, relative Zeigerbewegung (Empfindlichkeit 1–5) oder direktes
Cursor-Folgen. Menüs immer per Steuerkreuz. Draufsicht: absolute Richtungen,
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

Bild und Ton: Classic-Draufsicht/3D-Verfolger/Ego (nach Abschluss), Übersichtskarte,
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
Level. Kein übernommener laufender Spielstand.

Tests prüfen verbundene Felder und alle 50 Abschlüsse mit kontrolliert gesetzten
Früchten als legalen Abschlusszeugen; dies beweist keinen zufälligen Komplettlauf.
Weitere Tests spielen beide Einstiegsvarianten bis zum Menüwechsel. Browserprüfungen, Original-Laufzeitbeobachtung und echte LG-Abnahme
sind getrennte Nachweise. TV-Installation, Latenz, Perspektivleistung und Ton auf
dem G4 bleiben offen. [TV-Testplan](TV-TESTPLAN.md).
