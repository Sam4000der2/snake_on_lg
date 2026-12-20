# Originalreferenz: Snake III 3.07.2 gegen unsere Version 0.2.0

Der [aktuelle Vergleich mit 0.4.0](SNAKE-III-VS-0.4.0.md) erfasst die verbleibenden Unterschiede.
Der aktuelle Regelvertrag steht in [GAMEPLAY.md](GAMEPLAY.md).
Diese Recherchematrix vergleicht weiterhin mit dem unveränderten Stand 0.2.0;
„fehlt“ in den historischen Spalten ist keine aktuelle Funktionsliste.

Stand: **20.12.2026**. Maßstab ist die vom Nutzer lokal bereitgestellte JAR.
Der gewünschte Ausbau umfasst **Einzelspieler**. Mehrspieler bleibt außerhalb
des Umsetzungsziels. Dieses Dokument aktualisiert die frühere
[Webrecherche](SNAKE-III-COMPARISON.md) mit Befunden aus der Originalreferenz.

## Identität und tatsächlich untersuchtes Material

| Merkmal | Befund |
| --- | --- |
| Lokale Datei | `SnakeIII-3.07.2.jar`, vom Nutzer im übergeordneten Arbeitsordner abgelegt |
| Größe | 266934 Bytes |
| SHA-256 zur Wiedererkennung | `e5ce4ff582af8b5d7e1725c627bcb4fbacea89e4f3badb39164c84bf1d13c930` |
| Manifest | `MIDlet-Name: Snake III`, `MIDlet-Vendor: Nokia`, `MIDlet-Version: 3.07.2` |
| Laufzeitangaben | MIDP 2.0 / CLDC 1.1; `SNAKE_SPEED: 65536` |
| 3D-Ressourcen | Unter anderem `snake.m3g`, `walls.m3g`, `obstacles.m3g` |
| Sprachressource | `lang.en-US`, 123 indizierte Texte; Hilfetexte und Menübegriffe direkt gelesen |
| Weitere Prüfungen | Pilzbeschreibung zusätzlich in Französisch, Spanisch und Portugiesisch gelesen; Frucht-/Special-Symbole visuell gesichtet; ausgewählte Klassen statisch mit `javap` gelesen |
| Quelltextvergleich vom 20.12. | Nutzerverzeichnis `src-decompiled/` mit 49 CFR-0.152-Dekompilaten; kritische Regeln zusätzlich an einer frischen Dekompilierung derselben JAR und ihrem Bytecode geprüft |

Das Manifest identifiziert die vorliegende Referenzdatei; es ist kein Nachweis
eines unveränderten Nokia-Originaldownloads. Eine konkrete Gerätebindung lässt
sich aus `Nokia-Platform: *` nicht ableiten. Die Versionsnummer darf nicht
automatisch mit dem Erstveröffentlichungsjahr 2005 gleichgesetzt werden.

**Nicht durchgeführt:** Ausführung im Emulator/auf Nokia-Hardware, vollständiger
Durchlauf oder Messung der Laufzeitparameter. Die Zahlen unten sind statische
Codebefunde, keine gemessenen Spielzeiten. Die JAR, Bilder, Musik, Levelraster und fremder Spielcode
werden nicht in die TV-App oder ins Repository übernommen.

## Belegschlüssel

- **H0:** `lang.en-US`, Textindex 0: Abenteuerhilfe.
- **H1:** Textindex 1: kamerabhängige Steuerung und zuschaltbares Beschleunigen.
- **H2:** Textindex 2: Custom, Wachstum, zerstörbare Hindernisse und sechs Specials.
- **H3:** Textindex 3: Einstieg, Früchte und Pilz.
- **M:** Indizierte Menütexte derselben Datei; einzelne Indizes stehen unten.
- **B:** Statische Bytecode-Sichtung mit vorhandenem `javap`, keine Ausführung
  der Spielklassen. Methoden, Felddeskriptoren und Bytecode-Adressen dienen der
  Wiederauffindbarkeit; obfuskierte Feldnamen allein haben keine fachliche Bedeutung.
- **I:** Direkt betrachtete Bildressourcen; ein Symbol allein beweist keinen Effekt.

Diese Befunde haben für **diese Datei** Vorrang vor abweichenden Portaltexten
oder Erinnerungen. Mehrere Sprachen derselben JAR sind keine unabhängigen Quellen.

## Tatsächliche Nahrung und Specials

H2 benennt sechs Specials und ihre Wirkung ausdrücklich. Die Kennungen unten
sind **Platzhalter im Hilfetext**, nicht pauschal Bilddatei- oder Spielzellen-IDs.
Der Hilfe-Bildlader `ar.a:(Ljava/lang/String;)Ljavax/microedition/lcdui/Image;`
tauscht `spec_2` und `spec_5` ausdrücklich und ergänzt `_24` vor dem Laden.
Eine direkte Zuordnung allein anhand des Dateinamens wäre für diese beiden
Items daher falsch; die separat betrachteten 32er-Bilder ersetzen diesen Pfad nicht.

| Referenz | Original laut Spielhilfe | Unsere 0.2.0 | Vergleich |
| --- | --- | --- | --- |
| `food_0`, `food_1`, `food_2` (H3/I) | Apfel, Kirschen und Birne in den Bildern. | Dieselben drei Fruchtdarstellungen, jeweils +1 Segment/+10 Punkte. | Arten passen, Werte weichen ab: normale Wachstumsiteration im Referenzcode +5 Punkte; Custom kann zufälliges Wachstum wählen. Keine Banane in diesen drei Fruchtbildern. |
| `food_3` (H3/I/B) | Pilz hält die Schlange an; Code setzt 1500 ms Bewegungssperre, Abenteueruhr läuft weiter. Zusätzlich Kürzung/Punkteabzug, siehe Quellcodeabgleich. | Pilz stoppt ausschließlich den Rundentimer für 5 s; Schlange fährt weiter. | **Klare Abweichung.** Die frühere Auslegung als reiner Zeitstopp war durch den Portaltext fehlgeleitet. |
| `spec_0` (H2/B) | **Snail / Schnecke:** halbes Normaltempo, 5000-ms-Effektbudget. | Schnecke, doppeltes Zugintervall für 30 Züge. | Tempofaktor passt, Ablauf unterscheidet sich. Keine Schildkröte als Originalbezeichnung. |
| `spec_1` (H2) | **Flash / Blitz:** schneller. | Fehlt. | Fehlende Mechanik. |
| `spec_2` (H2) | **Serum:** erlaubt, in den eigenen oder gegnerischen Körper zu beißen und diesen zu kürzen. | Fehlt; Abenteuer blockiert beim Selbstbiss lediglich. | Fehlende Mechanik; eigene Körperkürzung gehört zum Einzelspieler-Ziel. Serum nicht pauschal als Wand-Unverwundbarkeit interpretieren. |
| `spec_3` (H2) | **Twister / Wirbel:** Kopf und Schwanz tauschen. | Fehlt. | Fehlende Mechanik; bloßes Umdrehen der Eingaberichtung wäre nicht dasselbe. |
| `spec_4` (H2/B) | **Arrow / Pfeil:** im Besitz über ein Körperstück hinweg überbrücken; bei angelegter Brücke verbraucht. | Fehlt. | Fehlende Mechanik. Kein allgemeiner Geistmodus durch Wände; Grenzfälle der Brücke noch prüfen. |
| `spec_5` (H2/B) | **Diet drink / Diätgetränk:** Schlange wird kürzer; Kürzparameter 3 im Code, mit Mindestlänge und Sonderfällen. | Fehlt. | Fehlende Mechanik. Kein Beleg für ein Scherensymbol; Parameter nicht mit garantiert drei entfernten Segmenten verwechseln. |
| Eigener Stern | In H2 kein Punkteverdopplungs-Stern unter den sechs Specials. | Stern verdoppelt Fruchtpunkte für 30 Züge. | Eigener Zusatz; nicht als Snake-III-Special behandeln. Das Vorhandensein einer `spri_star.png` allein belegt keinen solchen Itemeffekt. |

Die zuvor ergänzte Tabelle mit goldener Bonusfrucht, Schildkröte, Schere,
Extra-Zeit-Uhr, Schutzgeist und Extraleben ist **keine zutreffende Wiedergabe
dieser Spielhilfe**. Ob irgendeine andere Gerätefassung zusätzliche Mechaniken
besitzt, ist damit nicht widerlegt. Für unsere Referenz sind zunächst die
tatsächlich benannten Specials maßgeblich; keine geratenen Ersatzsymbole einführen.

Auch der genannte Code **787898** ist kein belastbarer Snake-III-Beleg:
[GameFAQs ordnet ihn Nokia Bounce zu](https://gamefaqs.gamespot.com/mobile/926464-bounce/cheats).

## Custom und bisher übersehene Mechanik

| Merkmal | Originalreferenz | Unsere 0.2.0 |
| --- | --- | --- |
| Start / Zufallsstart | H2 und M117–118 bieten aktuelle oder zufällige Einstellungen. | Beides vorhanden. |
| Arena | H2/M92–94: Arenawahl; B `ar.d()` erstellt Auswahl aus allen zehn Vorlagen. | Sechs eigene Karten. Kein Original-Layout importiert. |
| Food | H2/M97–99 und Code: Classic/Plenty/Eden mit Unter-/Obergrenzen 1/1, 2/5, 5/10. | 1/3/5; andere Bestands-/Nachlieferungsregel. |
| **Growth** | H2/M100–104: Wachstumsrate separat einstellbar. | Fehlt; Fruchtwachstum ist fest +1 Segment. |
| Hindernisse / Specials | H2/M106–113: getrennte Schalter. | Beide vorhanden, aber andere Regeln/Itemmenge. |
| **Umschließen** | H2: Steine und Kisten durch vollständiges Umschließen zerstören. Darin können Bonuspunkte bzw. aktivierte Specials liegen. | Fehlt; Mauern unveränderlich, Items erscheinen punktabhängig auf freiem Boden. |
| Randdurchgang / Custom-Timer | H2 bestätigt diese beiden Optionen nicht. | Vorhandene eigene Optionen. Keine Originalgleichheit behaupten. |

Der ergänzte Quellcodeabgleich unten präzisiert das Umschließen als acht belegte
Nachbarzellen einschließlich Diagonalen; eine beliebige große geschlossene
Schleife ist kein gleichwertiger Ersatz. Schalter- und Belohnungsrandfälle
müssen noch gezielt geprüft werden.

## Abenteuer: fünf Levels mit zehn wiederverwendeten Arenen

H0 verlangt ausdrücklich **eine bestimmte Schlangenlänge**, danach öffnet sich
die Tür; die verbleibende Zeit ist zu beachten. Ein unabhängiger Zähler gefressener
Früchte wird dort nicht als Torbedingung genannt. Unsere Längenbedingung passt
daher grundsätzlich besser als die zuletzt vorgeschlagene Fruchtzähler-Regel.

Die statische Sichtung konkretisiert die bisherige Community-Angabe:

- **Zehn Arenavorlagen:** `h.a:[[[B` wird in `h.<clinit>` bei Bytecode 1568–25123
  als Array der Länge 10 initialisiert. Die Vorlagen haben unterschiedliche Größen.
- **Fünf auswählbare Level-Stufen:** `ar.g()` baut bei Bytecode 43–149 genau fünf
  Einträge mit gesperrtem/freigeschaltetem Zustand auf.
- **Wiederverwendung:** `h.a(int,int)` setzt beim Überschreiten der Arenazahl
  den Arenaindex zurück und erhöht die Level-Stufe, begrenzt auf 0–4
  (Bytecode 910–1084). Es handelt sich nicht um 50 verschiedene hinterlegte Karten.
- **Tempo:** Bei Beginn der ersten Arena werden Geschwindigkeitswerte aus
  `SNAKE_SPEED` aufgebaut und je Level-Stufe erhöht
  (`h.a(int,int)`, Bytecode 1288–1497). Ein universeller Millisekundenwert lässt
  sich daraus ohne Betrachtung des Taktes nicht seriös behaupten.

Damit ist die Struktur **5 Level-Stufen × 10 Arenen** für diese Datei wesentlich
besser belegt als vorher. Sie bedeutet nicht fünf unabhängige Welten mit jeweils
neuen Karten. Ob die gesamte Progression exakt so im laufenden Spiel angezeigt
wird und wie das Ende präsentiert wird, wurde nicht durchgespielt.

Die folgenden Zahlen wurden aus den statischen Tabellen gelesen und an ihren
Verwendungen geprüft. Es sind **Befunde der Referenz**, keine bereits übernommenen
TV-Spielwerte. Ganze Original-Levelraster werden hier nicht veröffentlicht.

| Arena | Rasterbreite × Höhe | Ziellänge | Startzeit |
| --- | --- | --- | --- |
| 1 | 22×13 | 20 | 120 s |
| 2 | 20×22 | 22 | 150 s |
| 3 | 20×22 | 24 | 180 s |
| 4 | 20×20 | 26 | 210 s |
| 5 | 20×20 | 28 | 210 s |
| 6 | 23×21 | 30 | 240 s |
| 7 | 23×21 | 34 | 270 s |
| 8 | 25×20 | 38 | 270 s |
| 9 | 24×20 | 40 | 300 s |
| 10 | 26×20 | 40 | 300 s |

Belegketten: Raster aus `h.a:[[[B`; Längen aus `h.a:[I` im Vergleich mit
`Vector.size()` vor der Torfreigabe in `al.a:(I)Z`, Bytecode 6668–6715;
Zeiten aus `h.e:[I`, Übernahme in die laufende Zeituhr bei
`h.a(int,int)`, Bytecode 1127–1135. Keine einzelnen Ticks oder Timer-Randfälle gemessen.
Unsere sechs Karten mit festem 30×18-Raster, Ziellängen 9–24 und 100–150 s
bilden diese Struktur und Größen nicht ab.

Die Behauptungen „Welt 1 ohne Außenwände“ und „Zeitlimits erst in Welt 2–3“
sind damit nicht bestätigt. Schon die erste Arena erhält in diesem Aufbau eine
Startzeit von 120 s. Randdurchgang, Hindernisvarianten und die genaue Darstellung
pro Level-Stufe müssen gesondert geprüft werden.

## Kamera, Steuerung und Freischaltungen

- **Classic-Kamera:** H1 beschreibt absolute Richtungen. Optionales „Speed-up“
  beschleunigt beim Halten der entsprechenden Richtungstaste.
- **3D chaser:** H1 beschreibt Links/Rechts als relative Kurven; Hoch beschleunigt
  bei eingeschaltetem Speed-up. Unsere Richtungen sind immer absolut, eine
  Verfolgerkamera und manuelles Beschleunigen fehlen.
- **First person:** M88–89 enthalten eine weitere Kamera. Der Menüaufbau
  `ar.commandAction(...)`, Bytecode 1750–1842, fügt diese dritte Auswahl nur bei
  gesetztem `ar.e:Z` hinzu. Der Abschlusszweig in `al.a:(I)Z`, Bytecode
  5051–5157, setzt dieses Flag am Ende von Level-Stufe 5/Arena 10.
  Damit besteht ein **statischer Beleg für eine freigeschaltete Ego-Kamera**;
  die tatsächliche Ansicht wurde nicht ausgeführt.
- **Overview:** M77–79 belegen einen eigenen Schalter. Unsere feste Gesamtansicht
  besitzt keine gesonderte Übersichtskarte.
- **Farben:** M70–76 und `ar.c()` bauen Rot/Grün/Gelb als drei Auswahlen auf.
  Der geprüfte Menüpfad enthält keine Skin-Freischaltbedingung. Die behauptete
  Freischaltung zusätzlicher Skins oder Custom-Arenen durch Weltabschlüsse
  ist in diesen Pfaden nicht belegt; die Ego-Kamera ist ein anderes Extra.

Vollbild, relative Magic-Remote-Zeigerbewegung, Empfindlichkeit und direktes
Cursor-Folgen bleiben unsere gewünschten TV-Anpassungen. Kamerawahl und passende
Koordinatentransformation müssen modular geplant werden; eine gedrehte Kamera
darf die Rasterregeln nicht stillschweigend ändern.

## Quellcodeabgleich vom 20.12.2026

Der Nutzer hat zusätzlich `src-decompiled/` und das Werkzeug `cfr-0.152.jar`
bereitgestellt. Die 49 Java-Dateien sind **Dekompilate**, keine veröffentlichten
Nokia-Entwicklerquellen. Sie enthalten doppelte Feldnamen mit unterschiedlichen
Typen sowie Stellen, die CFR nicht vollständig strukturieren konnte. Deshalb
wurden die kritischen Regeln an einer frischen Dekompilierung **derselben,
unveränderten JAR** mit `--renamedupmembers true` und am `javap`-Bytecode geprüft.
Die unveränderte SHA-256 steht oben. Unterschiedliche lokale Variablennamen
und Formatierung verhindern einen behaupteten bytegleichen Quelltextnachweis;
die folgenden Ergebnisse beziehen sich auf die JAR, mit dem Dekompilat als Lesehilfe.

Die Referenzwerte werden nicht pauschal in den Spielkern kopiert. Sie beschreiben
das Originalverhalten, das ein späterer eigener Regelvertrag nachbilden soll.

| Mechanik | Statischer Originalbefund | Unterschied zu 0.2.0 |
| --- | --- | --- |
| Startkörper | `h.d:()V` ruft den Reset auf; `al.a:(I)V` erstellt neun Körperzellen. | Vier Startsegmente. |
| Mindestlänge beim Kürzen | Einzelspieler setzt den Konfigurationswert auf 3; Kürzschleife entfernt nur oberhalb dieser Länge. | Kein Kürzen implementiert. |
| Pilz | Im Aufnahmezweig des Feldtyps 19: Bewegungssperre 1500 ms. Der Rundentimer wird separat in `h.b:()V` weiter abgezogen, solange die Schlange lebt und das Spiel nicht pausiert ist. | Nur die Uhr steht für 5 s; Schlange fährt weiter. |
| Pilzstrafe | Übergibt zufällig einen Kürzparameter 1–3. Die Hilfsroutine unternimmt Parameter+1 Entfernungsversuche, begrenzt durch Mindestlänge/Brückensonderfälle. Sie zieht 3×Parameter Punkte ab; Score wird bei 0 begrenzt. | Kein Längen-/Punkteverlust. Nicht als harmloser Zeitbonus modellieren. |
| Schnecke / Blitz | Aufnahme setzt dasselbe Effektbudget auf 5000 ms; langsames/normal/schnelles Tempo stehen im Verhältnis 1:2:4. Neuer Tempoeffekt ersetzt den alten. | Schnecke hält 30 erfolgreiche Rasterzüge; Blitz fehlt. |
| Effektzeit | Budget wird mit dem internen Zeitdelta abgebaut. Frühe Rückkehr bei Pause oder Bewegungssperre hält den Abbau an. | Zugzahl als Ablaufmaß; andere Wechselwirkung mit Stillstand. Kein Anspruch auf exakt gemessene 5 s Wandzeit. |
| Serum | Besitzflag wird beim Körperbiss gelöscht. Im Abenteuer ist Körperkürzung auch ohne Serum erlaubt; der zufällige Abenteuer-Spawn wählt die fünf anderen Specials. | Kein Serum und kein Körperabschneiden. Sechs Custom-Specials nicht mit sechs gleichverteilten Abenteuer-Specials verwechseln. |
| Pfeil | Besitzflag wird beim Anlegen der Körperbrücke gelöscht; eine Brückenposition wird bis zum Abbau verfolgt. Kein allgemeiner Wanddurchgang. | Keine Brücke. |
| Diätgetränk | Referenz übergibt den festen Kürzparameter 3: bis zu vier Entfernungsversuche, Mindestlänge/Brückenfälle beachten; Punkteabzug 9. | Fehlt. Keine pauschale Halbierung des Körpers. |
| Wirbel | Kehrt die Körperfolge um, richtet die Bewegung am neuen Kopf aus, setzt 1000 ms Bewegungssperre; anschließend +10 Punkte. | Fehlt. Eingaben lediglich spiegeln würde nicht passen. |
| Wand/Hindernis im Abenteuer | Kollisionsroutine prüft die beiden seitlichen Nachbarn. Wenn eine Ausweichmöglichkeit erkannt wird: Kopf zurücksetzen und 1000 ms Bewegungsstopp; Körperlänge bleibt in diesem Pfad erhalten. Sonst Niederlage. | Kollidierender Zug blockiert ohne Rückschritt/Stun. Unsere Prüfung sucht kollisionsfreie Richtungen und behandelt Körperfelder anders. |
| Körperbiss | Abenteuer bzw. Serum erlaubt Abschneiden am getroffenen Körperbereich über die Kürzroutine; verbraucht vorhandenes Serum. Punktabzug folgt deren Parameter. | Körperkontakt blockiert nur. Exakte Brücken-/Mindestlängen-Randfälle noch separat verifizieren. |
| Classic/Custom ohne Schutz | Im entsprechenden Wand-/Körper-Kollisionspfad wird die Runde beendet. | Grundprinzip passt. Detailtiming vor einer Rastergrenze ist im Original feiner aufgelöst. |
| Fruchtwachstum | Normal ein Wachstumsdurchlauf; Custom „Random“ wählt 1–5. Normale Iteration vergibt +5 Punkte; die Längenobergrenze wird im selben Pfad geprüft und kann Wachstum begrenzen. | Stets +1 Segment/+10 Punkte, kein Growth-Schalter. |
| Automatisches Tempo | Nach 20 verbrauchten Wachstumsiterationen wird ein Tempowert mit einer ganzzahligen Rechnung ungefähr um 15 % erhöht; Obergrenze und Moduszweige sind zu beachten. | Keine längen-/wachstumsabhängige Beschleunigung. Die drei frei gewählten Tempi ersetzen diese Regel nicht. |
| Food-Auswahl | Die Food-Optionen Classic/Plenty/Eden verwenden Unter-/Obergrenzen 1/1, 2/5, 5/10. Abenteuer nutzt die dritte Stufe. Plenty/Eden und Abenteuer liefern zeitgesteuert nach, mit Budgets 2500/5000 ms je nach Bestand. Custom mit Food=Classic ersetzt dagegen direkt nach Aufnahme. | 1/3/5 feste Zielzahlen bzw. drei Abenteuerfrüchte, sofortiger Ersatz. |
| Special-Spawn | Spawnaufruf setzt das nächste Zufallsbudget auf 5000–9999 ms; Erstversuch und Freigabe hängen vom Spielzustand/der Länge ab. Bei drei liegenden Specials bricht der Spawn ab. Custom berücksichtigt seinen Specials-Schalter. | Scoreabhängig und höchstens ein Zusatzitem. |
| Liegedauer | In den untersuchten Spawn-/Aufnahme-/Tickpfaden kein individueller Ablaufzähler für jedes liegende Special gefunden. Tempoeffektdauer und Spawnabstand sind andere Größen. | Die Nutzerbehauptung „Bonus-Items verschwinden stets nach kurzer Zeit“ ist damit nicht bestätigt. Keine erfundene TTL ergänzen. |
| Umschließen | Einzelnes Hindernis wird erst bei mindestens acht Körperzellen und acht belegten Nachbarzellen einschließlich Diagonalen zerstört. `g.b:[[B` enthält genau diese acht Nachbarn. | Keine zerstörbaren Hindernisse. Eine beliebige große geschlossene Schleife wäre eine andere Regel. |
| Belohnung beim Zerstören | Zweig vergibt 50/80/110/140/170/200 Punkte; eine Kiste kann stattdessen einen Special-Spawn versuchen. Schalter-/Limitfälle dabei gesondert beachten. | Fehlt. Kein Nachweis einer eigenständigen goldenen Multiplikatorfrucht. |
| Torfreigabe | Beim Erreichen der Ziellänge wird ein Freigabeflag gesetzt. Kürzen setzt dieses Flag im geprüften Pfad nicht zurück. | Eintritt prüft die aktuelle Länge. Der Unterschied wird relevant, sobald Kürzen hinzugefügt wird. |

Fundstellen für die Wiederaufnahme: Aufnahme und Bewegungsablauf in
`al.a:(I)Z`, Kürzen in `al.a:(IIIZ)V`, Kollision in `al.c:(I)V`, Umkehr in
`al.b:(I)V`, Special-Spawn in `h.a:(IIBZI)V`, Fruchtnachlieferung in
`h.a:(IBBBI)V`, Uhr im Tick `h.b:()V`, Punktebegrenzung in `av.a:(IB)V`.
Ausgewählte überprüfte Bytecode-Adressen: Pilz 4219–4222, Schnecke 4760–4763,
Blitz 4797–4800 in `al.a:(I)Z`; die jeweilige Schreiboperation setzt den
oben beschriebenen Bewegungs-/Effektzähler. Die numerischen Zelltypen sind
keine automatisch identischen `spec_`-Bildindizes; Zuordnung über Hilfetext,
Aufnahmezweig und Darstellung prüfen.

Dies klärt die zentralen Einzelspieler-Regeln deutlich genauer. Der vollständige
Ablauf bleibt ein statischer Befund; fließende Kopfpositionen, Überbrückung,
Kürzen nahe der Mindestlänge, deaktivierte Specials bei Kisten und Speichern/
Fortsetzen benötigen noch gezielte Randfallprüfung. Originalcode wird weder
kompiliert noch als Implementierung in unsere App übernommen.

## Noch offene Regeln und nächste Umsetzungsschritte

Die JAR beseitigt wichtige Irrtümer, ist aber noch kein vollständig ausgeführter
Verhaltenstest. Offen bleiben insbesondere die Laufzeitbestätigung und die genannten
Kollisions-/Brückenrandfälle, Verhalten an Längenobergrenzen sowie Details zu
Speichern/Fortsetzen und Kampagnenende. Effektbudgets, zentrale Spawnregeln,
Punkte-/Wachstumswerte und das Acht-Nachbarn-Kriterium sind inzwischen statisch geprüft. Die schon vorhandene statische Bytecode-Sichtung
ist keine vollständige Auswertung sämtlicher Regelpfade.

Für den Einzelspieler-Ausbau zuerst verifizierte Regelverträge ableiten:

1. Pilz als Bewegungsstopp mit Kürzung/Punkteabzug und weiterlaufender Uhr spezifizieren.
2. Sechs originale Special-Effektklassen und Growth-Option modellieren; vorhandenen
   Stern ausdrücklich als eigenen Zusatz behandeln oder aus einem Originalprofil entfernen.
3. Acht-Nachbarn-Zerstörung und Längen-/Kollisionsregeln definieren; verbleibende Grenzfälle gezielt prüfen.
4. Fünf Level-Stufen, zehn Arenen, variable Raster, Ziele/Zeiten und Fortschritt
   planen. Eigene Levelgestaltung bleibt von Original-Layoutübernahme getrennt.
5. Kamera, Übersicht, Speed-up und die freischaltbare Ego-Ansicht als getrennte
   Module/Adapter spezifizieren. Erst dann implementieren und passend testen.

Der Code bleibt bei **0.2.0**. Die begonnenen frei abgeleiteten Regeländerungen
wurden vollständig zurückgenommen. Diese Etappe liefert den nun am konkreten
Snake III ausgerichteten Vergleich; sie behauptet keine fertige Originaladaption.

Ergänzung für die unabhängige Implementierung (20.12.): `h` enthält außerdem die
Special-Längenschwellen 11/13/14/15/16/16/18/20/22/24 für die zehn Arenen
(Dekompilat: statischer Initialisierer, Verwendung in der Spawnprüfung). Auch diese
Zahlen sind Parameterbefunde, keine Bestätigung eines durchgespielten Originals.

## Vertiefter Abgleich für Version 0.4.0

Erneut geprüft wurden die mitgelieferte englische Hilfe sowie die lokalen
CFR-Dateien `z.java` und `ar.java`. Die folgenden Angaben beziehen sich auf
3.07.2. Die Darstellung wurde statisch untersucht, ein Lauf auf einem Nokia
wurde nicht beobachtet.

| Aspekt | Befund | Umsetzung auf dem TV |
| --- | --- | --- |
| Perspektive | `z`, Konstruktor und Kamerazweige 0/1 verwenden 60° Sichtfeld und eine um 55° geneigte Position in Abstand 5,5. Der Verfolgerzweig enthält einen horizontalen Versatz mit Faktor 1,25. | Diese Größen bilden die Ausgangswerte für die Verfolgeransicht. Die Draufsicht bleibt für den TV verfügbar. |
| Bewegung | `z` aktualisiert Blickziel und Position getrennt mit gewichteten Differenzen. | Eigene Interpolation zwischen Rasterzügen, weicher kurzer Drehbogen. Keine gemessene Gleichheit der Bewegungszeiten. |
| Custom | Hilfe H2 und `ar.java` um Zeilen 799–801, 875–883 trennen den Start mit gespeicherten Regeln, Zufallsstart und Setup. Die Liste enthält Arena, Futter, Wachstum, Hindernisse, Specials und Beschleunigung. | Direkter Start, Zufallsrunde und drei kurze Einstellungsseiten mit Kartenvorschau. |
| Kollisionen und Ziele | Die geprüfte Custom-Liste belegt keine freien Schalter für Wandbetäubung, Selbstbiss oder eine Siegbedingung. Die Abenteuerhilfe nennt Ziellänge und Tor. | Nutzerspezifische Ergänzungen sind die Kollisionswahl, fünf Custom-Ziele und Entspannt. Standard bleibt bei Länge und Tor. |

Die Spielgrafik und Menüs sind eigenständig gezeichnet. Die statischen
Fundstellen belegen weder ein identisches Menüdesign noch eine identische
3D-Darstellung. Der [Regelvertrag](GAMEPLAY.md) nennt die TV-Entscheidungen.
