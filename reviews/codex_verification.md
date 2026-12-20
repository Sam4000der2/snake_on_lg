# Unabhängige Auftragsprüfung für 0.5.0

20.12.2026 · Erste Runde · Basis `7ecfa50` einschließlich neuer Arbeitsdateien

## Ergebnis

**2 Findings**

1. In Klassisch setzt die Sitzung den Nachfüllzähler für Plenty und Eden nur bei
   geändertem Fruchtzähler zurück. Ein Pilz verbraucht ebenfalls einen Platz.
   Die vorliegende Referenz behandelt beide Fälle zusammen (`al.java` 659–715).
   Ein gültiger Plenty-Spielstand mit 4500 ms bis Nachschub und einem Pilz vor
   dem Kopf ergibt nach 500 ms Bewegung noch 4000 ms bei nur einem Futterplatz
   in Benutzung. Erwartet sind 2500 ms und ein ruhender Zähler im Bewegungsstopp.
2. In `src/play/index.ts` überspringt die abgelaufene Rundenuhr zu Beginn eines
   Frames bei aktiver Betäubung die Niederlage. Endet der Stopp im selben Frame,
   kann die verbleibende Bewegung noch einen Sieg auslösen. Reproduziert mit
   einem gültigen klassischen Custom-Spielstand bei Schnell, 60 s Frist,
   zwei von drei Früchten, Blitz mit 3000 ms, je 50 ms Restzeit und Stopp,
   Futter auf (11,9) und Startkopf auf (10,9). Nach dem Countdown ergibt
   `advance(250)` einen Sieg bei 0 ms. Der Zeitverlust muss beim Aufheben
   der Sperre vor der nächsten Bewegung greifen.

## Abdeckung

- Abgleich mit dem Vergleich zu Snake III 3.07.2, Regelvertrag, Menüführung,
  Kamera, Kampagne, Spielständen, Benutzerregeln und TV-Arcade.
- `npm run check`, 99 Unit- und 17 Browsertests bestanden. 1200 zusätzliche
  Startvarianten aus beiden Spielweisen, drei Modi und allen Stufen wurden
  auf gültige Spielstände vor und während laufender Runden geprüft.
- `npm run release:prepare` erfolgreich. Drei SHA-256-Prüfsummen geprüft.
  Sieben App-Dateien im IPK stimmen byteweise mit `dist` überein.

Keine Ausführung der Nokia-Referenz, keine LG-Geräteprüfung oder Veröffentlichung.
Die eigenen Karten und die TV-Optionen sind bewusste Abweichungen.
