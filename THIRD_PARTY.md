# Fremdbestandteile

Stand: 19.12.2026.

**Keine Spielquelltexte, Bilder, Sounds oder Fonts anderer Projekte übernommen.**
Die ausgelieferte App hat keine externe Laufzeitbibliothek. Icon und Testton werden
aus eigenem Code erzeugt. Die genannten Snake-Projekte sind reine Recherchequellen.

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
