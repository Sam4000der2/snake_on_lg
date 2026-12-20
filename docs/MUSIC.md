# Musik und Ton

Stand: 20.12.2026, Version 0.3.0.

Das Spiel nutzt die gemeinfreie Traditionsmelodie **Greensleeves** als eigene
vereinfachte, gezupfte Spielmusik-Fassung. Musikdaten und Klangerzeugung liegen
in `src/audio/music.ts`; `src/audio/index.ts` steuert Wiedergabe und Effekte.
Die Melodie ist gemeinfrei; unser Synthesecode steht unter der Projekt-MIT-Lizenz.

## Herkunft und Lizenznachweis

| Feld | Nachweis |
| --- | --- |
| Werk | Greensleeves, Traditional, englische Melodie aus dem 16. Jahrhundert |
| Nachweis des gemeinfreien Materials | [Mutopia 1265](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1265), Eintrag „Public Domain“ |
| Belegter Notensatz | Ralf Axel Gehlert, Mutopia-2008/01/20-1265, [PDF](https://www.mutopiaproject.org/ftp/Traditional/GreensleevesAcc/GreensleevesAcc-a4.pdf); am Fuß ausdrücklich Public Domain |
| Erläuterung der Freigabe | [Mutopia-Lizenzseite](https://www.mutopiaproject.org/legal.html), Abschnitt Public Domain: freie Änderung, Aufführung und Aufnahme |
| Eigene Bearbeitung | Vereinfachte Melodienotation, eigene Begleitung, Klangfarben, Tempo, Hüllkurve und Loop für Web Audio |
| Übernommene digitale Dateien | Keine fremde Audioaufnahme, kein MIDI, kein Notensatz- oder Spielquelltext importiert |
| Version / Abruf | Datierter Mutopia-Eintrag wie oben; Quellen am 19.12.2026 geprüft, keine fremde Repository-Commit-ID |
| Hinweis im Paket | Vollständiger Herkunftshinweis in `THIRD_PARTY.txt` |

Es handelt sich um eine neue synthetische Wiedergabe der traditionellen Melodie,
nicht um eine Aufnahme von Nokia oder einer anderen Interpretation.

## Technisches Verhalten

Mono-PCM mit 22050 Hz wird einmal pro AudioContext aus Noten erzeugt und als
Buffer geloopt. Kein Download, Codec oder Netzwerkzugang ist nötig. Eine leise
Begleitung liegt unter der Melodie. Countdown, Start, Frucht, Game-over und Sieg
haben eigene kurze synthetische Effekte.

Der AudioContext wird erst nach einer Nutzeraktion freigegeben. Bei Pause,
Hintergrund, Moduswechsel oder Verlassen werden alle Quellen gestoppt und der
Context suspendiert. Fortsetzen startet einen neuen Musikloop mit Countdown.
Nach Game-over endet die Musik und ein kurzer Abschlussklang erklingt.
Veraltete oder verspätet abgelehnte Audioanfragen dürfen keine neuere Sitzung stoppen.
Game-over/Sieg entwerten auch einen noch ausstehenden Musikstart; eine verspätete
Freigabe darf danach keinen Musikloop oder Countdown mehr starten.

Tests prüfen endliche PCM-Werte, Energie, Pegelreserve, Loop-Ränder, getrennte
Lautstärken und Abbruchfälle. Der Browserlauf startet einen echten AudioContext
und Quellen, prüft Effekte und Suspendierung. Hörbarkeit und Lautstärke auf dem
LG-TV sind weiterhin im Gerätetest zu prüfen.

Seit 0.3.0 ergänzt ein kurzer eigener Syntheseton alle 1500 ms Positionshinweise
für das nächste Objekt (normale Frucht oder Special) mit Distanzdämpfung und
kamerabezogenem Stereopanorama. Er folgt der Effektlautstärke/Haupt-Mute und
kann keine gestoppte Audio-Sitzung neu starten; Mono-Fallback ohne StereoPanner.
