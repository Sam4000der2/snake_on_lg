# Snake III: historische Webrecherche zum Vergleich mit 0.2.0

**Aktualisiert durch die lokale Originalreferenz:**
[Snake III 3.07.2 gegen 0.2.0](SNAKE-III-3.07.2.md). Die folgende Matrix
hält den Recherchestand **vor** Sichtung der bereitgestellten JAR fest.
Insbesondere Pilz, Special-Liste, Wachstum, Umschließen, Levelstruktur und
Freischaltungen sind im neuen Vergleich präziser oder korrigiert beschrieben.
Aussagen über fehlende Originalhilfe unten sind historische Grenzen, kein aktueller Stand.

Stand: **19.12.2026**. Verglichener Programmstand: **0.2.0, Commit `0d6f2ce`**.
„Snake IIO“ im Auftrag wird aufgrund des ausdrücklich genannten Snake III als
Tippfehler gelesen. Gegenstand ist Nokias farbiges **Snake III**, vor allem die
3D-Fassung; weder Snake II noch das eigenständige **Snakes** sind die Referenz.

**Ergebnis:** 0.2.0 übernimmt das Modus-Grundgerüst und einige beschriebene
Grundmechaniken. Es ist eine eigenständige TV-Adaption. Die Aussage „alle Regeln
und Mechaniken von Snake III umgesetzt“ wäre durch diesen Vergleich nicht gedeckt.
Besonders relevant sind die abweichende Kollisionsreaktion, die eigenen Items und
Karten sowie fehlende Kamera-, Raumklang- und Mehrspielerfunktionen. Bei mehreren
Originaldetails reicht die Quellenlage noch nicht für eine genaue Spezifikation.

## Methode und Aussagegrenzen

Verglichen wurden die unten verlinkten Texte mit dem tatsächlichen Quelltext,
insbesondere `game`, `play`, `levels`, `input`, `settings`, `app`, `render` und
`audio`. Gesucht wurde auf Deutsch, Englisch, Italienisch, Spanisch, Russisch und
Chinesisch, sowohl breit als auch nach Kollisionen, Selbstbiss, Items, Zeit,
Tempo, Kampagne, Kamera und Spielhilfe. Die Matrix deckt die recherchierten
Originalmerkmale und die regelrelevanten Entscheidungen unserer Implementierung
ab. Sie ersetzt kein vollständiges Original-Handbuch.

Es wurde **kein Originalspiel ausgeführt und kein Gameplay-Video angesehen**.
Eine vollständige Original-Spielhilfe oder Liste sämtlicher Items und Karten
ließ sich nicht verifizieren. Einige Texte waren nur über den Suchindex lesbar;
das ist bei den Quellen vermerkt. Downloadportale und heutige Emulatorseiten
sind keine Nokia-Primärdokumentation. Wiederholungen derselben Beschreibung auf
anderen Seiten zählen nicht als unabhängige Bestätigung.

Der zeitgenössische Gerätetest [Q2](https://www.gsmarena.com/nokia_5300-review-117p6.php)
bezieht sich auf ein Nokia 5300. Die in
[Q1](https://www.mobygames.com/game/247722/snake-iii/) erwähnte Sprite-Variante
zeigt, dass Gerätefassungen auseinandergehalten werden müssen. Die hier
beschriebenen 3D-Merkmale gelten daher nicht automatisch für jede Snake-III-Ausgabe.
Eine konkrete Originalversion des Nutzers ist bisher nicht benannt.

## Quellenregister

Alle Quellen zuletzt am 19.12.2026 recherchiert. Die Kennungen in den Tabellen
verweisen auf diese Links; ihre Einstufung gilt auch dort.

| Kennung und Quelle | Einordnung und Grenze |
| --- | --- |
| [Q1 – MobyGames: Snake III](https://www.mobygames.com/game/247722/snake-iii/) | Redaktionell bearbeitbare Spieledatenbank, retrospektive Übersicht; Beschreibung im Suchindex vollständig lesbar, Direktaufruf teils fehlgeschlagen. Brauchbar für Modus-Grundzüge, keine genaue Original-Regelspezifikation. |
| [Q2 – GSMArena: Nokia 5300 review, S. 6](https://www.gsmarena.com/nokia_5300-review-117p6.php) | GSMArena-Team, **04.12.2006**, vollständiger Text direkt gelesen, Abschnitt „Having fun“. Zeitgenössischer Gerätetest und stärkster hier gefundener Beleg für die Kamerafunktion dieser Gerätefassung. |
| [Q3 – Giocattoleria: Gioco per cellulare Nokia: Snake III](https://www.giocattoleria.it/articoli-bambino/giochi-cellulare-online/giochi-nokia/gioco-per-cellulare-nokia-snake-iii.html) | **01.12.2008**, Bericht im Suchindex vollständig lesbar; Direktaufruf fehlgeschlagen. Nennt Details, aber weder Build noch belastbare Messwerte; bei Torbeschreibung sprachlich ungenau. |
| [Q4 – PHONEKY, Spiel-ID 90276](https://mobile.phoneky.com/games/?id=j4j90276) | Katalogtext, direkt gelesen; als 240×320/3D gelistet. Werblicher Beschreibungstext, ursprüngliche Publisher-Provenienz nicht gesichert. Kein eigener Ton-/Gerätetest. |
| [Q5 – PHONEKY, Spiel-ID 100609](https://mobile.phoneky.com/games/?id=j4j100609) | Anderer Katalogeintrag, direkt gelesen; als 240×320/3D/Bluetooth gelistet. Beschreibt Sichtfeld und Übersichtskarte. Derselbe Host wie Q4; keine zweite unabhängige Primärquelle. |
| [Q6 – VideoGameGeek: Snake III](https://videogamegeek.com/videogame/249504/snake-iii) | Text im Suchindex lesbar, Direktaufruf fehlgeschlagen. Die Kampagnenangabe steht ausdrücklich unter **„User summary“**; Gerätefassung und Herkunft fehlen. |
| [Q7 – GCORES: 手游史丨《贪吃蛇》背后的那些有趣故事](https://www.gcores.com/articles/135976) | 芒果冰OL, **15.04.2021**, vollständiger Text direkt gelesen. Ausdrücklich ein Nutzerbeitrag, rückblickender Serienartikel; Abschnitt zu III beschreibt eine Kollisionsreaktion ohne Modus-/Versionszuordnung. Einige andere historische Angaben wirken fehlerhaft; keine alleinige Implementierungsvorgabe. |
| [Q8 – DayDayNews: Erinnerungsbericht, Artikel 1018914](https://daydaynews.cc/zh-my/game/1018914.html) | Relevante Passage im Suchindex lesbar; Direktaufruf fehlgeschlagen. Hinweise auf Selbstbiss, nachteilige Nahrung und Benommenheit; Text vermischt stellenweise Snakes/III. Keine abgesicherte Itemliste oder unabhängige Bestätigung von Q7. |
| [Q9 – Grey Fox: Snake III – Adventure Mode – Mobile Gaming on Nokia C2-01](https://www.youtube.com/watch?v=dZ6XPT4E6tA) | **30.11.2019**, Upload-Beschreibung im Suchindex gelesen. Autor beschreibt eigenes Spielen auf dem C2-01 und benennt Itemwirkungen. Besser zugeordneter Erfahrungsbericht als allgemeine Portalseiten; **Video selbst nicht angesehen**, keine visuelle Einzelverifikation oder genaue Wirkungsparameter. |

## Leseschlüssel

- **Grundprinzip ähnlich:** Beschreibung und Code stimmen in diesem Punkt grob
  überein; genaue Werte, Randfälle und Gerätevarianten sind damit nicht bestätigt.
- **Abweichung:** Der Code bietet ein beschriebenes Merkmal nicht oder anders.
  Die Belastbarkeit des Originalbelegs steht in der betreffenden Zeile.
- **Offen:** Keine hinreichend genaue Originalangabe; unsere Entscheidung darf
  nicht als authentischer Originalwert gelten.
- **TV-Erweiterung:** Eigene Anpassung an die gewünschte TV-Bedienung. Ihr Vorhandensein
  sagt nichts über Vollständigkeit des ursprünglichen Spiels aus.

## Modi, Wachstum und Kollisionen

Codebelege: [Spielkern](../src/game/index.ts), [Typen](../src/game/types.ts),
[Spielablauf](../src/play/index.ts), [Level und Custom](../src/levels/index.ts).

| Merkmal | Snake III: recherchierter Befund | 0.2.0: tatsächliches Verhalten | Bewertung |
| --- | --- | --- | --- |
| Modusauswahl | Classic, Custom, Adventure (Q1). | Alle drei Modi verwenden denselben modularen Regelkern. | Grundprinzip ähnlich. |
| Classic-Fruchtzahl | Eine Frucht gleichzeitig (Q1). | Genau eine; nach Einsammeln Ersatz auf freiem Feld. | Grundprinzip ähnlich. |
| Fruchtarten | Apfel, Birne, Kirschen (Q1). | Drei Darstellungen wechseln anhand von Punktestand/Fruchtindex; der Kern kennt keine unterschiedlichen Fruchtarten. | Optische Auswahl ähnlich, Art-Regeln offen. |
| Wachstum und Wertung | Fruchtbasierte Verlängerung; genaue Einzelwerte nicht belegt. | Jede Frucht +1 Segment und +10 Punkte, mit Stern +20 Punkte. Keine unterschiedlichen Nährwerte. | Offen; eigene Werte. |
| Raster und Start | Originalmaße, Startlänge und Startausrichtung nicht gesichert. | 30×18, Länge 4, Kopf bei (10,9), anfangs nach rechts; Koordinaten ab 0. | Offen; eigene Werte. |
| Classic-Kollision | Körper-/Wandtreffer beendet Spiel (Q1). | Körper, Außenwand oder Innenhindernis beendet die Runde sofort. Classic selbst hat keine Innenhindernisse. | Grundprinzip ähnlich. |
| Custom-Kollision | Wie Classic tödlich beschrieben (Q1). | Wie Classic; Randdurchgang kann Außenwandkontakt verhindern. | Grundprinzip ähnlich; Wrap-Originaloption offen. |
| Abenteuer-Kollision | Gegenüber Classic toleranter, Verlust bei Sackgasse/Zeitablauf (Q1). | Kollidierender Zug blockiert, falls noch mindestens eine nicht entgegengesetzte kollisionsfreie Richtung existiert; sonst Niederlage. | Nur Grundidee ähnlich; wichtige Detailabweichung möglich, siehe nächste Zeile. |
| Körperverkürzung / Benommenheit | Q7 berichtet Verkürzung und kurzzeitige Benommenheit nach Körper-/Wandtreffern, ohne Modusangabe. | Keine Verkürzung, kein Punktabzug, kein zeitgesteuerter Stun. Beim Blockieren bleibt der komplette Kernzustand gleich; der Rundentimer läuft weiter. | Beschriebene Mechanik fehlt. Modus, Auslöser, Abzug und Dauer vor Umsetzung bestätigen. |
| Kollisionswiderspruch | Q1 unterscheidet tödliches Classic von tolerantem Abenteuer; Q7 verallgemeinert. | Modi sind ausdrücklich verschieden. | Keine pauschale Regel „in III ist jeder Treffer harmlos“ ableiten. Möglich sind Modus-/Versionsunterschiede. |
| Selbstbissposition | Q8 erwähnt eine zum Biss passende Kürzung; genaue Schnittregel, Modus, fester Längenabzug und Mindestlänge nicht gesichert. | Körper wird niemals abgeschnitten. | Offen; keine genaue Original-Selbstbissmechanik abgebildet. |
| Gegenrichtung | Exakte Eingabe-/Kollisionsrandfälle nicht belegt. | Direkte 180°-Wende gesperrt. | Offen. |
| Frei werdendes Schwanzfeld | Originalbehandlung nicht belegt. | Darf beim selben Zug betreten werden, wenn die Schlange dabei nicht wächst. | Offen. |
| Volles Feld | Original-Endzustand und mögliche Höchstpunktzahl nicht gesichert. | Ohne Ausgang gewinnt die Runde, wenn keine Frucht mehr übrig ist. | Offen; eigene Abschlussregel. |
| Fruchtplatzierung | Verteilung, Erreichbarkeitsprüfung und Wartezeiten nicht gesichert. | Gleichmäßige Auswahl aus berechneten freien Feldern; bei Hindernissen auf statisch verbundene Bodenregion begrenzt. Keine Weggarantie unter Berücksichtigung des eigenen Körpers. | Offen; eigene technische Entscheidung. |

Q7 ist ein ernst zu nehmender Recherchehinweis, aber keine ausreichend genaue
Vorgabe für eine neue Kollisionsregel. Insbesondere belegt der Beitrag weder
„Selbstbiss kostet immer X Segmente“ noch eine bestimmte Punktebuße oder Stun-Dauer.
Solche Zahlen werden hier bewusst nicht ergänzt.

## Tempo, Eingaben und Zeit

Codebelege: [Spielablauf](../src/play/index.ts), [Eingabe](../src/input/index.ts),
[Kurvenpuffer](../src/input/turn-buffer.ts), [Einstellungen](../src/settings/index.ts).

| Merkmal | Snake III: recherchierter Befund | 0.2.0: tatsächliches Verhalten | Bewertung |
| --- | --- | --- | --- |
| Grundtempo | Anpassbares Tempo beschrieben (Q4); Skala nicht gesichert. | Leicht/Normal/Schnell: 250/180/130 ms je Rasterzug. | Auswahlprinzip ähnlich, Werte offen. |
| Beschleunigen durch Halten | Q3 nennt Tempoänderung bei gehaltener Richtungstaste. Genaue Tastenbelegung und Modi bleiben unklar. | Keine Beschleunigung; Richtungs-Repeats werden im Spiel ignoriert. | Beschriebene Funktion fehlt; vor Implementierung Originalhilfe prüfen. |
| Automatische Beschleunigung | Q5 spricht unspezifisch von zunehmendem Tempo; kein belegter Zusammenhang mit Länge, Zeit oder Modus. | Tempo bleibt abgesehen von der Schnecke fest. | Offen; keine Original-Beschleunigungskurve bekannt. |
| Kurven-Timing | Q2 kritisiert subjektiv das Timing; keine messbare Eingaberegel. | Bis zu zwei gültige Kurven gepuffert, höchstens eine je Zug. | Offen; Originalpuffer nicht aus Kritik ableiten. |
| Start/Fortsetzen | Original-Countdown und erster Zug nicht gesichert. | 3–2–1; erster Zug nach einem zusätzlichen vollständigen Zugintervall. | Offen; eigene Bedienregel. |
| Zeitverbrauch | Abenteuer-Zeitlimit beschrieben (Q1). | Nur aktive Spielphase verbraucht Zeit; Uhr läuft auch während blockierter Abenteuer-Züge. | Grundprinzip ähnlich, Detail offen. |
| Gleichzeitiger Ablauf/Bewegung | Reihenfolge im Original nicht belegt. | Zeitablauf wird vor dem nächsten Rasterzug ausgewertet und beendet die Runde. | Offen. |
| Pause und Unterbrechung | Genaue Originalsemantik nicht gesichert. | Pause erhält Restzeit und Effekte. Hintergrundwechsel oder Frame-Lücke über 250 ms pausiert, ohne Züge nachzuholen. | TV-Erweiterung; keine Originalgleichheit behauptet. |

## Abenteuer, Karten und Fortschritt

Codebelege: [Leveldaten](../src/levels/index.ts), [Controller](../src/app/classic.ts),
[Persistenz](../src/storage/index.ts). Unsere sechs Karten samt Namen und Zielwerten
stehen in [GAMEPLAY.md](GAMEPLAY.md); sie wurden eigenständig entworfen.

| Merkmal | Snake III: recherchierter Befund | 0.2.0: tatsächliches Verhalten | Bewertung |
| --- | --- | --- | --- |
| Ziel und Ausgang | Länge erreichen, Tür öffnet nächsten Level (Q1). | Tor ist bis zur Ziellänge gesperrt; Betreten des offenen Tors schließt die Karte ab. | Grundprinzip ähnlich. |
| Zeitlimit | Abenteuer unter Zeitdruck (Q1). | Je Karte 100/110/120/130/140/150 s. | Prinzip ähnlich; sämtliche Zahlen eigene Werte. |
| Zahl/Gliederung | Q6 behauptet fünf Gruppen mit je zehn Arenen. Ein einzelner Nutzerbeitrag, keine gesicherte Gesamtzahl. | Sechs einzelne Gärten; keine Kapitel oder 50-Arenen-Kampagne. | Eigener Umfang; „Original hat sicher 50 Level“ ist nicht verifiziert. |
| Kartenlayouts | Kein vollständiger Original-Levelplan gesichert. | Sechs eigene Mauerlayouts, Tore und Ziele; Ziellängen 9/12/15/18/21/24. | Kein Nachweis originalgetreuer Karten. |
| Schwierigkeit/Verteilung | Original-Fruchtzahl je Arena und Itemfreischaltungen offen. | Stets drei Früchte und aktivierte Items; erstes Level ohne Innenmauern. | Offen; eigene Verteilung. |
| Freischaltung | Gesperrte Abschnitte laut Q6. | Höchster freigeschalteter Garten gespeichert; Hauptmenü setzt dort an. | Grobe Ähnlichkeit, Speicherdetail nicht bestätigt. |
| Levelwechsel | Originalübernahme von Körper, Score und Effekten nicht genau belegt. | Nächster Garten erhält Punkte, setzt Körper auf Länge 4, Zeit und Effekte zurück. Kein zusätzlicher Abschlussbonus. | Offen. |
| Neustart und Leben | Original-Leben, Checkpoints, Continue und Neustartstrafe nicht gesichert. | Neustart derselben Karte mit 0 Punkten; keine Leben oder gespeicherte laufende Runde. Freischaltungen bleiben erhalten. | Offen; nicht als vollständiges Original-Fortschrittssystem bezeichnen. |
| Kampagnenende | Originalabschluss und Wiederholung nicht gesichert. | Nach Garten 6 kein weiterer Garten; Freischaltwert bleibt bei Garten 6. | Eigene Begrenzung. |

## Benutzerdefiniert

Codebelege: [Konfiguration](../src/levels/index.ts), [Menü/Controller](../src/app/classic.ts).

| Merkmal | Snake III: recherchierter Befund | 0.2.0: tatsächliches Verhalten | Bewertung |
| --- | --- | --- | --- |
| Kartengestaltung | Levelgestaltung konfigurierbar (Q1); ein freier Kacheleditor ist damit nicht belegt. | Auswahl aus sechs vorhandenen Layouts; kein freies Zeichnen oder Importieren. | Grundprinzip ähnlich, Umfang offen. |
| Fruchtmenge | Einstellbare Menge (Q1). | Ausschließlich 1, 3 oder 5 gleichzeitig. | Prinzip ähnlich, Originalgrenzen offen. |
| Hindernisse/Power-ups | Getrennt schaltbar (Q1). | Beide unabhängig an/aus. | Grundprinzip ähnlich; konkrete Regeln siehe Items. |
| Zufallseinstellungen | Vorhanden (Q1). | Jede verfügbare Option wird einmal zufällig ausgewählt; keine prozedural erzeugten Mauern. | Grundprinzip ähnlich; Originalverteilung offen. |
| Randdurchgang | Für Snake III hier nicht ausreichend belegt. | Wahlweise Wrap an allen vier Rändern. | Eigene Option, Originalstatus offen. |
| Custom-Timer | Originalwerte und Abschaltbarkeit nicht belegt. | Ohne Zeitlimit oder 60/120/180 s; kein Ausgang/Ziellängenauftrag. | Eigene Ausgestaltung. |
| Konfiguration speichern | Original-Speicherumfang nicht gesichert. | Alle Custom-Werte bleiben im Profil erhalten. | Offen. |

## Nahrung, Items und Effekte

Codebelege: [Spielkern](../src/game/index.ts), [Timer](../src/play/index.ts),
[Fruchtdarstellung](../src/render/fruit.ts), [Objektdarstellung](../src/render/objects.ts).
**Eine vollständige Original-Itemliste ist nicht nachgewiesen.** Die drei eigenen
Items dürfen deshalb nicht zusammenfassend als „alle Snake-III-Power-ups“ gelten.

| Merkmal | Snake III: recherchierter Befund | 0.2.0: tatsächliches Verhalten | Bewertung |
| --- | --- | --- | --- |
| Pilz | Stoppt vorübergehend die Zeit (Q3). | Violetter Pilz friert Rundentimer 5 s ein, die Schlange bewegt sich weiter. Ohne Timer ohne Zeitnutzen. | Effektgrundidee ähnlich; Farbe, 5 s und Randfälle nicht bestätigt. |
| Verlangsamen / Schnecke | Q9 nennt verlangsamende Items im Abenteuer; Symbol und Parameter fehlen. | Schnecke verdoppelt Zugintervall für 30 erfolgreiche Rasterzüge. | Beschriebene Effektklasse ähnlich; Symbol, Faktor und Dauer eigene Werte. |
| Stern | Dieser Itemtyp nicht verifiziert. | Doppelte Fruchtpunkte für 30 erfolgreiche Rasterzüge, kein zusätzliches Wachstum. | Eigenes Item. |
| Tempo-Boost als Item | Q9 nennt vorübergehende Beschleunigung im Abenteuer. | Kein beschleunigendes Item; Schnecke verlangsamt ausschließlich. | Beschriebener Effekt fehlt; Dauer/Faktor offen. |
| Bewegungsumkehr als Item | Q9 nennt Umkehr der Bewegungsrichtung. Keine Erklärung, ob Kopf/Schwanz tauschen oder die Eingabe geändert wird. | Kein solcher Effekt. Die normale Gegenrichtungssperre bleibt bestehen. | Beschriebener Effekt fehlt; genaue Semantik vor Umsetzung prüfen. |
| Nachteilige Nahrung | Schwacher Erinnerungshinweis in Q8; Typ, Wirkung und Modus ungeklärt. | Keine verdorbene/negative Nahrung, kein Nahrungsschaden. | Offen; mögliche Lücke, keine gesicherte Original-Itemdefinition. |
| Weitere Power-ups | Vollständige Typen und Auslöser unbekannt. | Nur Pilz, Schnecke und Stern. | Vollständigkeit nicht belegt. |
| Spawn | Originalhäufigkeit/-zufall/-Levelabhängigkeit nicht gesichert. | Nach Fruchtaufnahme bei durch 30 teilbarem Score und freiem Itemplatz. Typ aus Score berechnet; bei einfachen Zehnerschritten Pilz/Schnecke/Stern. Doppelwertung oder liegenbleibende Items können diese Reihenfolge überspringen. | Eigene Spawnregel. |
| Anzahl/Verfallszeit | Original nicht gesichert. | Höchstens ein Zusatzitem; kein zeitlicher Verfall am Boden. Bei Platzmangel kann Fruchtersatz ein Item entfernen. | Offen; eigene Priorisierung. |
| Stapeln/Erneuern | Original nicht gesichert. | Schnecke und Stern ersetzen einander; neue Wirkung erhält 30 Züge. Erneuter Pilz setzt Zeitstopp auf 5 s; Zeitstopp ist unabhängig vom Zug-Effekt. | Offen; eigene Effektverwaltung. |
| Zählen der Effektdauer | Original nicht gesichert. | Nur erfolgreiche Bewegungen reduzieren die Zugdauer; blockierte Abenteuer-Züge nicht. Pause hält Zug-Effekte und Zeitstopp an. | Offen; eigene Zeitsemantik. |
| Fruchttyp und Bonus | Unterschiedliche Fruchtwerte oder zeitabhängige Boni nicht belegt. | Arten rein kosmetisch; keine Frucht-TTL, Serienboni oder Punkteabzüge. | Offen. |

## Kamera, Darstellung, Ton und Mehrspieler

Codebelege: [Renderer](../src/render/index.ts), [Audio](../src/audio/index.ts),
[Musik](../src/audio/music.ts), [Einstellungen](../src/settings/index.ts).

| Merkmal | Snake III: recherchierter Befund | 0.2.0: tatsächliches Verhalten | Bewertung |
| --- | --- | --- | --- |
| 3D und Kamerawahl | Zwei Ansichten einschließlich Kopf-Verfolgerkamera im Nokia-5300-Test (Q2). | Feste Canvas-2D-Draufsicht mit plastisch gezeichneten Figuren; keine Kamerawahl oder 3D-Geometrie. | Klar fehlendes Merkmal der belegten 3D-Fassung. |
| Sichtfeld und Übersicht | Q5 beschreibt begrenzten Hauptausschnitt und eine kleine Übersichtskarte darunter. | Ganzes 30×18-Feld jederzeit sichtbar; kein Scrolling, keine Minimap. | Beschriebene Präsentation fehlt; Katalogbeleg, noch kein eigener Bildabgleich. |
| Farben | Q3 nennt drei Farbkombinationen. | Koralle/Limette/Sonnengelb, zusätzlich Ringel/Punkte/einfarbig: neun Kombinationen. Keine übernommenen Originaltexturen. | Auswahlprinzip ähnlich; eigene Paletten/Muster. |
| Figur/Umgebung | Cartoonstil beschrieben (Q1). | Garten, runder Kopf, Augen, Blinzeln, Schatten und Früchte; eigene Grafiken. | Gestalterische Annäherung; kein gemessener Bildgleichheitsnachweis. |
| Kollisionsanimation | Benommenheit in Q7, überraschter Ausdruck in Q8 berichtet. | Keine eigene Stun-/Selbstbissreaktion. | Mögliche weitere Ausdrucks-/Feedbacklücke; Belege schwächer als für Kamera. |
| Räumlicher Ton | Q4 beschreibt akustische Ortung von Früchten, Items und Gegnern. | Ereignistöne und Mono-Musik ohne positionsabhängiges Panning oder Entfernungsmodell. Audioport erhält keine Objektpositionen. | Beschriebenes 3D-Audiomerkmal fehlt. |
| Musik und Effekte | Originaltracks, Varianten und genaue Cue-Zuordnung hier nicht verifiziert. | Eigene Greensleeves-Synthese und synthetische Ereignistöne; Itemton verwendet Sammel-Cue. Musik startet beim Fortsetzen neu. | Bewusste eigene Musik gemäß Nutzerwunsch; kein Original-Soundtrack. |
| Bluetooth-Zweispieler | Classic/Custom gegen Menschen, Abenteuer allein (Q4). | Alle Modi nur für eine Person; keine zweite Schlange oder Netzwerksitzung. | Mehrspieler fehlt; Abenteuer-Solobetrieb ähnlich. |
| Gegnerregeln | Kollision, Sieg, Synchronisierung und Punktevergabe im Original nicht gesichert. | Nicht implementiert. | Zusätzlich offen; aus Bluetooth-Erwähnung keine genaue Spielregel ableiten. |
| Bestwerte | Tabellenstruktur, Einträge und Original-Scoring nicht hinreichend gesichert. | Classic-Bestwert je Tempo, je ein separater Abenteuer-/Custom-Bestwert; keine Namensrangliste. | Funktion vorhanden, Gleichheit offen. |

## Bewusste TV-Anpassungen einschließlich Vollbild

Codebelege: [Zeigeradapter](../src/input/pointer.ts), [Folgen](../src/input/follow.ts),
[Fullscreen](../src/platform/fullscreen.ts), [Controller](../src/app/classic.ts).

| Merkmal | Verhalten in 0.2.0 | Einordnung |
| --- | --- | --- |
| Steuerkreuz | Absolute Bildschirmrichtungen; Menüs in jedem Steuerungsmodus bedienbar. | TV-Anpassung. Original-Tastenzuordnung bei wechselnder Kamera nicht gesichert. |
| Relative Zeigerbewegung | Richtungsimpulse, Empfindlichkeit 1–5. | TV-Erweiterung nach Nutzerauftrag. |
| Direktes Cursor-Folgen | Pro Rasterzug beste legale Nachbarzelle zum Ziel, Gleichstand bevorzugt geradeaus. Kein Anhalten am Ziel und keine vollständige Wegsuche. | TV-Erweiterung; keine freie analoge Bewegung oder belegte Originalsteuerung. |
| Vollbild | Gespeichertes großes Spielfeldlayout; Titel/Seitenpanel während Countdown und Spiel ausgeblendet, HUD bleibt sichtbar. Browser-API wird nach Nutzeraktion versucht; Ablehnung lässt Layout nutzbar. | **Implementiert.** Kein Kameraersatz; Raster und Regeln bleiben gleich. Gerätespezifische Abnahme weiter offen. |
| Pause/Rückkehr | OK/Klick/Zurück erreichbar; nativer Browser-Vollbildausstieg und Hintergrund pausieren. | TV-Anpassung. |
| Musik-/Designoptionen | Getrennte Lautstärken, Haupt-Mute und gespeicherte Farben/Muster. | Gewünschte Produktfunktionen; Original-Optionsumfang nicht vollständig belegt. |

## Fortsetzbarer Arbeitsplan

Dieser Auftrag liefert Recherche und Vergleich, keine stillen Änderungen am Spiel.
Version, Programmcode und Release-Artefakt bleiben bei 0.2.0. Vor einem Ausbau
sollten die folgenden Referenzfragen in dieser Reihenfolge geklärt werden:

1. **Kollisionen und Items:** Original-Spielhilfe einer identifizierten Gerätefassung
   beschaffen. Wand, Hindernis und Selbstbiss in jedem Modus getrennt prüfen;
   Bissposition, Körperlänge, Score, Restzeit und Eingabesperre vor/nach Kontakt
   erfassen. Sämtliche Items mit Symbol, Effekt, Dauer, Spawn, Verfall und
   Wechselwirkung dokumentieren. Q9 liefert konkrete Suchziele für Umkehr,
   Beschleunigung und Verlangsamung; Bilder und genaue Wirkung noch prüfen.
   Schrumpfen/Stun und negative Nahrung bleiben bis dahin offene Regeln;
   Schneckenparameter und Stern sind weiterhin als eigene Entwürfe benannt.
2. **Tempo und Steuerung:** Halten/Loslassen der Richtungstaste gegen Einzelklicks
   prüfen; Kamera, Modus, Beschleunigungsfaktor und eventuelle automatische
   Tempokurve erfassen. Keine geratenen Originalwerte aus allgemeinen Snake-Regeln.
3. **Kampagne:** Abschnitt-/Arena-Auswahl und Freischaltung ansehen. Die Angabe
   5×10 erst anhand identifizierter Originalfassung bestätigen, dann Struktur,
   Ziele und Progression planen. Sechs eigene Karten sind kein Original-Levelsatz;
   auch 50 erfundene Karten würden diese Lücke nicht belegen.
4. **Präsentation:** Optionalen Kameramodus und Übersichtskarte getrennt planen.
   Bei drehender Kamera die Transformation von Steuerkreuz und Cursorziel
   ausdrücklich definieren; die jetzigen Weltkoordinaten im Spielkern erhalten.
   Räumliches Audio benötigt Objektpositionen und einen eigenen Audioadapter.
5. **Mehrspieler:** Zweite Schlange, Gegnerkollisionen und Sitzungsmodell wären
   ein eigener Ausbau. Der Hinweis auf Original-Bluetooth bedeutet keine bereits
   vorhandene oder geprüfte Bluetooth-Unterstützung auf webOS.

Für spätere Änderungen die Modulgrenzen beibehalten: Kollisions-/Itemregeln in
`game`, Zeitabläufe in `play`, Inhalte und Freischaltstruktur in `levels` bzw.
Persistenz/Controller, Kameratransformation und Grafik in `render`, Positionsaudio
über einen erweiterten Port in `audio`. Neue Effekte zuerst als verifizierte
Regelvertragsänderung dokumentieren und dann mit deterministischen Verhaltenstests
prüfen. Die offenen Geräteprüfungen stehen weiterhin im [TV-Testplan](TV-TESTPLAN.md).

Eine künftige Originalbeobachtung soll mindestens Geräte-/Spielversion, Modus,
Arena, Hilfetext oder Video-Zeitmarke, Eingabe, Zustand vorher/nachher und
Belegsicherheit festhalten. So bleiben Quellenbefund, Produktentscheidung und
Implementierung auch bei späterer Fortsetzung unterscheidbar.

## Weitere Suchspuren und ausgeschlossene Verwechslungen

- [Juancrack97: Snake III (Java ME), 28.02.2020](https://www.youtube.com/watch?v=lzXNAqgAhck)
  und [Abenteuer auf Nokia C2-01](https://www.youtube.com/watch?v=dZ6XPT4E6tA)
  sind Kandidaten für spätere Bild-/Hilfemenüprüfung. **Nicht angesehen**;
  die Autorenaussagen aus Q9 sind Textbelege, keine selbst beobachteten Videobefunde.
- [j2me.one](https://j2me.one/game/snake-iii) nennt einen Instructions-Menüpunkt,
  kennzeichnet die gelistete Fassung aber als ungetestet. Nur Suchindex lesbar;
  kein Original-Hilfetext gewonnen. Angegebene Browser-Tasten/F11 gehören zum
  Emulator und sind kein Nachweis ursprünglicher Nokia-Bedienung.
- **Snakes / Snakes Subsonic** haben andere Spielkonzepte. Die im Serienartikel
  Q7 zuvor genannten 37 Level und Buchstabenboni werden hier nicht auf III übertragen.
- Die [Nokia-9210-Anleitung von 2001](https://my9210.bs0dd.net/Arch/9210/Documents/CDRomsw_en.pdf)
  betrifft **Snake EX**. Eine dortige Power-up-Liste ist kein Snake-III-Handbuch.
- Gleichnamige Flash-, Scratch- und heutige Androidspiele wurden ausgeschlossen.
  Moderne HTML5-Portale und kopierte Katalogtexte liefern keine unabhängige
  Bestätigung der Originalsteuerung. Ein unspezifischer Punkteabzug-Hinweis auf
  [Dhapaak](https://www.dhapaak.com/category/snake-games/) reicht nicht als Regelbeleg.

Damit ist der recherchierbare Vergleich dokumentiert; der Nachweis **aller**
Originaldetails bleibt ausdrücklich offen. Ein Prozentsatz zur Originaltreue wäre
ohne vollständige Original-Spezifikation und identifizierte Referenzfassung irreführend.
