# Fremdbestandteile

Stand: 20.12.2026.

**Keine Spielquelltexte, Bilder, Audioaufnahmen oder Fonts anderer Projekte übernommen.**
Die ausgelieferte App hat keine externe Laufzeitbibliothek. Icon, Garten, Schlange,
Früchte, Items und Spieleffekte entstehen aus eigenem Code. Die genannten
Snake-Projekte sind Recherchequellen. Karten, Grafik und technische Umsetzung sind
eigenständig. Seit 0.3.0 werden statisch geprüfte Regeln und Parameter aus der
bereitgestellten Snake-III-3.07.2-Referenz unabhängig implementiert. Originalcode,
Originalkarten und Originalassets wurden nicht übernommen; offene Randfälle
haben dokumentierte eigene Festlegungen (im Repository: docs/GAMEPLAY.md).

Musik: **Greensleeves**, gemeinfreie englische Traditionsmelodie, als eigene
vereinfachte Synthese mit eigener Begleitung, Klangfarbe und Loop. Notenfolge und
Synthesecode: `src/audio/music.ts`. Keine fremde Aufnahme, MIDI- oder Notensatzdatei
importiert. Nachweis: Mutopia-2008/01/20-1265, Ralf Axel Gehlert,
https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1265 und
https://www.mutopiaproject.org/ftp/Traditional/GreensleevesAcc/GreensleevesAcc-a4.pdf,
dort ausdrücklich Public Domain; Bedeutung der Freigabe unter
https://www.mutopiaproject.org/legal.html. Quellen am 19.12.2026 geprüft.
Die Melodie ist gemeinfrei; die eigene technische Umsetzung steht unter MIT.
Weiterer Provenienznachweis im Repository: `docs/MUSIC.md`.

Entwicklungswerkzeuge (über `package.json`/Lockfile, nicht im TV-Paket):

| Werkzeug | Version | Lizenz | Zweck |
| --- | --- | --- | --- |
| TypeScript | 5.8.3 | Apache-2.0 | Typecheck |
| esbuild | 0.28.2 | MIT | Browser-Bundle mit plattformspezifischem nativen Dev-Paket |
| Playwright / playwright-core | 1.63.0 | Apache-2.0 | Browser-Verifikation |

Die Werkzeuglizenzen liegen in den installierten npm-Paketen. Sie werden nicht als
TV-Laufzeit mitgeliefert. Dieses Dokument wird als `THIRD_PARTY.txt` im Build gebündelt.

Vergleich und Lizenzbeobachtungen: [docs/RESEARCH.md](docs/RESEARCH.md).
Eigener Code steht unter der MIT-Lizenz in `LICENSE`; der Build enthält den
vollständigen Text als `LICENSE.txt` neben diesem Fremdhinweis.

Bei einer späteren Übernahme pro Bestandteil festhalten:

- Projekt, Autor und Quell-URL.
- Exakte Commit-ID / Version und übernommene Originaldateien.
- Lizenz pro Datei einschließlich Header und vollständiger mitgelieferter Lizenztexte.
- Zielpfad und eigene Änderungen.
- Herkunft und Lizenz aller enthaltenen Assets, getrennt vom Programmcode prüfen.
- Ort des Lizenzhinweises im ausgelieferten `.ipk`.

Abhängigkeiten später über Manifest und Lockfile dokumentieren; benötigte
Lizenzhinweise ebenfalls in das Paket aufnehmen. Ein README-Lizenzhinweis allein
reicht bei widersprechenden Dateiheadern nicht als Freigabe zur Übernahme.
