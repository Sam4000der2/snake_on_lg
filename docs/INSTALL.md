# Snake on LG installieren – 0.5.0

Zielgerät: LG OLED55G49LS (G4, 2024). Die lokale Browserprüfung ist bestanden;
Installation und Bediengefühl auf echter LG-Hardware sind noch unbestätigt.
Diese Version ist deshalb eine Beta zur Geräteabnahme.

1. `de.local.snakeonlg_0.5.0_all.ipk` aus den Release-Assets herunterladen.
   Ein Quellcode-ZIP ist kein TV-Installationspaket.
2. Optional die übrigen Assets und `SHA256SUMS` herunterladen und im selben
   Verzeichnis unter Linux mit `sha256sum --check SHA256SUMS` prüfen.
3. Developer Mode App auf dem TV aktivieren und den TV im webOS Dev Manager koppeln.
   Die Anleitung des Dev Managers und die verbleibende Developer-Mode-Sitzung beachten.
4. Im Dev Manager das `.ipk` zur Paketinstallation auswählen, installieren und
   **Snake on LG** starten. Beim Spielen ist kein Internet nötig.
5. Für Updates dieselbe App-ID `de.local.snakeonlg` verwenden. Die alte App nicht
   vorher deinstallieren, wenn Einstellungen/Bestwerte übernommen werden sollen.

## Modi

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


- **Classic spielen:** eine Frucht, Wachstum und Bestwertjagd. Wände und Körper beenden die Runde.
- **Abenteuer im Standardmodus** mit fünf Level-Stufen × zehn Arenen, Ziellänge und Tor vor Zeitablauf.
  Wandkontakt wirft zurück, Körperbiss kürzt; Sackgasse/Zeitablauf verliert.
- **Benutzerdefiniert:** zehn Karten, Food Classic/Plenty/Eden, Wachstum Classic/Random,
  Hindernisse, Specials, Randdurchgang und Zeitlimit einstellen.

Pilz stoppt die Schlange 1500 ms und kürzt samt Punkteabzug, die Uhr läuft weiter.
Schnecke/Blitz beeinflussen das Tempo, Serum erlaubt einen Körperbiss, Pfeil eine
Körperbrücke, Wirbel kehrt die Schlange um, Diät kürzt. Acht Körpernachbarn
zerstören Steine/Kisten. Tor bleibt nach Ziellänge offen. Eigene Karten und
Randfälle nach statisch geprüften Snake-III-Befunden; vollständiger Regelvertrag
im Quellcode-Repository unter docs/GAMEPLAY.md.

## Bedienung, Design und Vollbild

- Steuerkreuz wählt Menüeinträge, OK bestätigt und pausiert. Zurück navigiert beziehungsweise
  öffnet Pause/Fortsetzen. Home und Fokusverlust pausieren; Rückkehr läuft nicht automatisch weiter.
- Einstellungen → Steuerung: **Steuerkreuz**, **Zeigerbewegung**, **Zeiger folgen**.
  Relative Zeigerbewegung lenkt mit kurzem Impuls; Empfindlichkeit 1–5, Standard 3.
  „Zeiger folgen“ steuert fortlaufend zur Cursorposition über erlaubte Nachbarzellen,
  sperrt Gegenrichtung und unmittelbare Kollisionen. Nach Ankunft fährt die Schlange
  weiter; eine sichere vollständige Wegsuche gibt es nicht.
- Zeiger-Modi brauchen den Cursor im Spielfeld. Nach Austritt, Cursor-Ausblenden oder Pause
  ist ein neues Ziel/eine neue Bewegungsbasis nötig. Menüs bleiben per Steuerkreuz bedienbar.
- Einstellungen → **Bild und Ton**: Kamera/Übersicht, drei Farben, drei Muster, Vollbild, Musikschalter und
  getrennte Musik-/Effektlautstärke. „Ton“ im Einstellungsmenü schaltet alles stumm.
- Vollbild blendet während des Spiels Titel und Seitenmenü aus. OK/Zurück öffnet ein
  Pausenmenü über dem Feld; dort lässt sich Vollbild ebenfalls umschalten. Im Browser
  wird zusätzlich Browser-Vollbild angefragt. Bei fehlender Unterstützung bleibt die
  große Spielfeldansicht verfügbar. Verlassen des Browser-Vollbilds pausiert die Runde.
- Kameras: Classic mit fester Blickrichtung, Draufsicht, 3D-Verfolger, Ego nach Abenteuerabschluss. Draufsicht
  lenkt absolut, Verfolger/Ego dreht mit Links/Rechts; Hoch halten beschleunigt.
  In Draufsicht die aktuelle Richtung halten. Boost bei Klassisch gilt im Abenteuer und optional in Custom.
- Start/Fortsetzen beginnen mit 3–2–1. Neustart und Verlassen einer laufenden Runde
  brauchen eine Bestätigung. Bestwerte, Fortschritt, Design und Einstellungen werden lokal gespeichert.

Beim Update von 0.3 oder 0.4 bleiben Bestwerte und Fortschritt erhalten. Nur für ältere
Punktregeln aus 0.2 und früher werden Bestwerte einmalig archiviert und
neue Tabellen gestartet. Einstellungen und Fortschrittsindex bleiben erhalten.

„TV-Diagnose“ bietet Geräteinfo, Tastenevents, Speicher- und Tontest.
Die Musik ist eine eigene lokale Synthese der gemeinfreien Traditionsmelodie
Greensleeves. Quellen und Lizenzhinweise liegen auch im IPK (`THIRD_PARTY.txt`).

Das Projekt entsteht mit OpenAI Codex mittels **Vibe Coding**. Anforderungen und
Entscheidungen stammen aus dem Dialog mit dem Nutzer; Code und Dokumentation
wurden mit KI-Unterstützung erstellt. Automatisierte Prüfungen ersetzen keine
Geräteabnahme. Eigenständiges MIT-lizenziertes Fanprojekt ohne Verbindung zu LG
oder Nokia; keine Originalgrafiken oder Spielquelltexte übernommen.
