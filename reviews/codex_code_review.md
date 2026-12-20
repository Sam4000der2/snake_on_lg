# Code-Review 0.5.0 · 20.12.2026

**3 Findings** in der ersten Prüfung der lokalen Änderungen seit `7ecfa50`.

1. In `src/render/index.ts` schaltet die Perspektive mit der Cursorpräsenz
   zwischen vorwärts und rückwärts interpolierten Feldschritten um. Ein
   reproduzierbares Beispiel in Classic mit klassischer Spielweise ist der
   Zustand nach 13 Schritten zu 250 ms. Die Kopfposition springt beim Setzen
   eines Zeigerziels ohne verstrichene Spielzeit von x=12 auf 11, beim Löschen
   wieder zurück. Die Interpolation sollte an die Steuerungsart gebunden sein.
   Auch TV-Arcade und Entspannt sollten die angezeigte Kamera für die
   Rückprojektion verwenden.
2. In `src/play/checkpoint.ts` lässt `Object.hasOwn` durch Schlüsselumwandlung
   einen beschädigten Gegenstand mit `kind: ["slow"]` durch. Beim Einsammeln
   liefert die Fallunterscheidung keinen Zustand. Die folgende Zerstörungsprüfung
   bricht mit einer Exception ab. Die Prüfung muss den Typ string verlangen.
3. In `src/play/index.ts` kann die Schlange im Frame unmittelbar nach einer
   Betäubung trotz abgelaufener Frist das Ziel erreichen. Bei Custom, Schnell,
   zwei von drei Früchten, nächster Frucht direkt voraus, 5 ms Restzeit,
   30 ms Stopp und aktivem Boost führt ein zulässiger Frame von 250 ms zum Sieg.
   Die Frist muss beim Ende des Stopps vor der nächsten Bewegung greifen.

Geprüft wurden Spielregeln und Zeitverarbeitung, Eingabe- und Kamerapfade,
Arenenaufbau, Speicherdaten, Menüs, Modulgrenzen, Tests und Releaseänderungen
einschließlich neuer Dateien. `npm run check`, `npm test` mit 100 bestandenen
Tests und `git diff --check` liefen erfolgreich. Die drei Fälle wurden in
separaten Node-Proben reproduziert. Browser, Paket und LG-Gerät wurden in
diesem Code-Review nicht ausgeführt.
