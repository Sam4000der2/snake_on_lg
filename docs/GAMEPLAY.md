# Spielregeln und Snake-III-Bezug

Stand: Version 0.2.0, 19.12.2026. Ziel ist das farbige, verspielte Nokia Snake III.
Die drei Spielmodi, Früchte, Kartenwahl, Power-ups und Abenteuerziele orientieren
sich an den zugänglichen Spielbeschreibungen. Karten, Grafik und genaue Zahlen
sind eigenständige Umsetzungen; ein vollständiger Original-Nachbau ist nicht belegt.
Der [ausführliche Vergleich mit Snake III](SNAKE-III-COMPARISON.md) dokumentiert
den Abgleich mit dem Quelltext von 0.2.0, Quellenstärke und offene Originalregeln.

## Gemeinsame Regeln

30 × 18 Felder, Startlänge 4, ein Segment und 10 Punkte je Frucht. Äpfel, Birnen
und Kirschen wechseln in der Darstellung; ihre Grundwertung ist gleich.
Schwierigkeit Leicht/Normal/Schnell: 250/180/130 ms je Rasterzug. Direkte 180°-Wenden
sind gesperrt. Höchstens zwei gültige Kurven werden gepuffert. Start und Fortsetzen
beginnen mit 3–2–1. Pause und Hintergrund stoppen Takt, Timer, Effekte und Audio.

## Die drei Modi

| Modus | Aufgabe und Regeln |
| --- | --- |
| Classic | Eine Frucht gleichzeitig, keine Zusatzitems oder Innenmauern. Wand oder Körper beendet die Runde. Vollständige Belegung gewinnt. Bestwert getrennt je Tempo. |
| Abenteuer | Drei Früchte gleichzeitig, sechs eigene Gärten, Mauern und Power-ups. Ziellänge erreichen, dann das geöffnete Tor betreten. Eine Wand-/Körperberührung blockiert den Zug; in einer echten Sackgasse ohne erlaubten Zug oder nach Zeitablauf endet die Runde. Bestwert und höchster freigeschalteter Garten werden gespeichert. |
| Benutzerdefiniert | Eine der sechs Karten, 1/3/5 Früchte, Hindernisse und Power-ups an/aus, Randdurchgang und Zeitlimit ohne/60/120/180 s. „Zufällige Einstellungen“ mischt diese Optionen. Classic-Kollisionsregeln; eigener Bestwert. Einstellungen werden gespeichert. |

Abenteuerfortschritt: Das Hauptmenü startet den zuletzt freigeschalteten Garten.
„Abenteuer von vorne“ beginnt bei Garten 1 und erhält bereits freigeschaltete
Gärten. Nach Erfolg geht es mit „Nächster Garten“ weiter; die Punkte werden
mitgenommen. „Erneut spielen“ und Neustart starten denselben Garten mit 0 Punkten.

| Garten | Ziellänge | Zeit |
| --- | --- | --- |
| Sonniger Obstgarten | 9 | 100 s |
| Zwischen den Hecken | 12 | 110 s |
| Die alten Mauern | 15 | 120 s |
| Kirschenallee | 18 | 130 s |
| Der verwunschene Hof | 21 | 140 s |
| Das goldene Gartentor | 24 | 150 s |

Alle freien Kartenfelder und Tore sind vor Beginn verbunden. Fruchtwahl erfolgt
aus einer endlichen Liste freier, zur Startregion verbundener Felder. Der Körper
kann Wege vorübergehend blockieren; mitwachsender Körper bleibt Teil des Spiels.
Automatisierte Spielzüge prüfen, dass alle sechs Gärten im Zeitbudget abschließbar sind.

## Items

Zusatzitems können nach Fruchtaufnahme bei durch 30 teilbarem Punktestand
erscheinen, wenn Platz vorhanden ist; es liegt höchstens eines gleichzeitig.
Der Typ wird aus dem Score berechnet: bei einfachen Zehnerschritten Pilz,
Schnecke, Stern und erneut von vorn. Doppelwertung oder liegenbleibende Items
können Teile der Folge überspringen. Früchte haben Vorrang bei knappem Platz.

| Symbol | Effekt |
| --- | --- |
| Violetter Pilz | Der Timer steht 5 Sekunden still; die Schlange bewegt sich weiter. Ohne Zeitlimit hat das Item keinen Zeitvorteil. |
| Schnecke | Doppeltes Zugintervall für 30 erfolgreiche Rasterzüge. |
| Goldener Stern | 20 statt 10 Punkte pro Frucht für 30 erfolgreiche Rasterzüge. |

Schnecke und Stern ersetzen einander; erneutes Einsammeln setzt die Laufzeit neu.
Der Pilz beeinflusst den Timer unabhängig davon. Die konkreten Laufzeiten,
Wertungen und die letzten beiden Item-Ausprägungen sind eigene Designwerte.

## Drei Steuerungsarten

- **Steuerkreuz:** absolute Bildschirmrichtungen. Menüs bleiben in allen Modi damit bedienbar.
- **Zeigerbewegung:** Ein kurzer relativer Impuls über dem Spielfeld lenkt. Empfindlichkeit
  1–5, höhere Stufe reagiert auf kleinere Bewegungen. Erste Position nach Eintritt/
  Cursorwechsel setzt eine neue Basis.
- **Zeiger folgen:** Cursorposition im Spielfeld ist das Ziel. Bei jedem Rasterzug
  wählt die Schlange eine erlaubte, kollisionsfreie Nachbarzelle, die dem Ziel am
  nächsten liegt; bei Gleichstand fährt sie bevorzugt geradeaus. Gegenrichtung,
  Mauern, Körper und geschlossenes Tor bleiben gesperrt. Nach Ankunft fährt sie
  weiter und kann kreisen. Dies ist lokale Lenkung ohne vollständige Wegsuche;
  für jede Situation ist kein sicherer Weg garantiert. Empfindlichkeit gilt hier
  nicht, weil eine absolute Zielposition verwendet wird.

Außerhalb des Felds, bei Cursor-Ausblenden, Pause oder App-Wechsel wird das Ziel
gelöscht. Ohne neues Ziel fährt die Schlange in ihrer bisherigen Richtung weiter.
Ein Zielring zeigt den aktuellen Punkt. OK/Klick und Zurück pausieren.

## Bild und Ton

Einstellungen → Bild und Ton: drei Farbpaletten (Koralle, Limette, Sonnengelb),
drei Muster (Ringel, Punkte, einfarbig), Vollbild, Musik an/aus und unabhängige
Musik-/Effektlautstärken 0–100 % in 20er-Schritten. „Ton“ im Einstellungsmenü ist
der gemeinsame Hauptschalter. Musik beginnt nach dem Start einer Runde, endet
bei Pause/Verlassen und startet beim Fortsetzen neu. [Musiknachweis](MUSIC.md).

Vollbild vergrößert das Spielfeld und blendet während Countdown/Spiel Titel und
Seitenmenü aus; Pause und Game-over zeigen ein Menü über dem Feld. Das Raster
wird nicht verzerrt. Im Browser wird zusätzlich die Fullscreen-API angefordert,
falls verfügbar. Bei Ablehnung bleibt die große Spielfeldansicht nutzbar.
Verlassen des Browser-Vollbilds pausiert eine laufende Runde. Auf dem TV muss
dies zusammen mit der ohnehin bildschirmfüllenden App geprüft werden.

## Quellen und Grenzen der Orientierung

- [MobyGames: Snake III](https://www.mobygames.com/game/247722/snake-iii/): drei Modi,
  Fruchttypen, Custom-Optionen, Abenteuer mit Länge/Tor/Timer und Verlust bei
  Sackgasse/Zeitablauf; abgerufen 19.12.2026.
- [Giocattoleria, 01.12.2008](https://www.giocattoleria.it/articoli-bambino/giochi-cellulare-online/giochi-nokia/gioco-per-cellulare-nokia-snake-iii.html):
  zeitstoppender Pilz, kräftige Farben und wählbares Schlangendesign; abgerufen 19.12.2026.

Kein Original-Levelplan oder vollständiges Item-Handbuch wurde verfügbar gemacht.
Insbesondere ist die tolerante Abenteuer-Kollision unsere dokumentierte
Auslegung der Beschreibung; Original-Selbstbiss-/Schrumpfdetails sind nicht
verifiziert. Die Kamera bleibt in Draufsicht. Bluetooth-Mehrspieler und eine
3D-Verfolgerkamera werden nicht als implementiert ausgegeben.

Die vertiefte Recherche ergänzt einen rückblickenden Hinweis auf Verkürzung und
Benommenheit nach Kollisionen sowie eine gerätebezogene Upload-Beschreibung von
Umkehr-, Beschleunigungs- und Verlangsamungsitems. Das sind keine selbst
beobachteten Gameplay-Befunde; genaue Regeln bleiben offen. Körperverkürzung,
Stun, Umkehr und beschleunigende Items fehlen in 0.2.0. Der
[Vergleich](SNAKE-III-COMPARISON.md) enthält Quellen und Folgefragen. Die Angaben
oben beschreiben weiterhin ausschließlich das tatsächlich implementierte Spiel.
