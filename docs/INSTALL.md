# Snake on LG installieren – 0.1.0

Zielgerät: LG OLED55G49LS (G4, 2024). Die lokale Browserprüfung ist bestanden;
Installation und Bediengefühl auf echter LG-Hardware sind noch unbestätigt.
Dieses erste Release ist deshalb eine Beta zur Geräteabnahme.

1. `de.local.snakeonlg_0.1.0_all.ipk` aus den Release-Assets herunterladen.
   Das Quellcode-ZIP ist kein installierbares TV-Paket.
2. Optional die übrigen Assets und `SHA256SUMS` herunterladen und im selben
   Verzeichnis unter Linux mit `sha256sum --check SHA256SUMS` prüfen.
3. Developer Mode App auf dem TV aktivieren und den TV im webOS Dev Manager koppeln.
   Die Anleitung des Dev Managers und die verbleibende Developer-Mode-Sitzung beachten.
4. Im Dev Manager das `.ipk` über die Paketinstallation auswählen, installieren und
   **Snake on LG** starten. Die App benötigt beim Spielen kein Internet.
5. Für Updates dieselbe App-ID `de.local.snakeonlg` verwenden. Eine bestehende
   P0-App nicht vorher deinstallieren, wenn Einstellungen übernommen werden sollen.

## Bedienung

- Standard: Steuerkreuz lenkt in Bildschirmrichtungen. OK bestätigt oder pausiert;
  Zurück öffnet Pause beziehungsweise geht eine Menüebene zurück.
- Einstellungen → Steuerung: zwischen **Steuerkreuz** und **Zeigerbewegung** wechseln.
  Menüs bleiben in beiden Modi mit dem Steuerkreuz bedienbar.
- Zeigerbewegung: den sichtbaren Zeiger innerhalb des Spielfelds kurz in die
  gewünschte Richtung bewegen. Die Änderung der Zeigerposition lenkt die Schlange.
  Einstellungen → Zeiger-Empfindlichkeit: **1** benötigt größere Bewegungen,
  **5** reagiert auf kleine Bewegungen; Standard **3**. Beides wird gespeichert.
- Nach Eintritt ins Spielfeld oder Wiedererscheinen des Zeigers zunächst eine
  Ausgangsposition setzen. Erst die folgende Bewegung lenkt. An Bildschirmrändern
  den Zeiger zurück zur Spielfeldmitte bewegen; keine unbegrenzte Sensorsteuerung.
- OK beziehungsweise Klick auf das Spielfeld pausiert. Fortsetzen startet einen
  neuen 3–2–1-Countdown. Nach Home oder Fokusverlust bleibt die Runde pausiert.

Jede Frucht gibt 10 Punkte und ein Segment; Wände und eigener Körper beenden die
Runde. Drei Tempi und getrennte Bestwerte sind vorhanden. „TV-Diagnose“ bietet
Tastenevents, Geräteinfo, Speicher- und Tontest.

Das Projekt wurde mit OpenAI Codex mittels Vibe Coding entwickelt. Anforderungen
und Entscheidungen stammen aus dem Dialog mit dem Nutzer; Code und Dokumentation
wurden mit KI-Unterstützung erstellt. Automatisierte Prüfungen ersetzen keine
Geräteabnahme. Eigenständiges, MIT-lizenziertes Fanprojekt ohne Verbindung zu LG
oder Nokia; keine Originalgrafiken oder Spielquelltexte übernommen.
