# Snake on LG

Ein geplantes Snake-Spiel für den **LG OLED55G49LS (OLED evo G4, Modelljahr 2024)**,
vollständig mit der TV-Fernbedienung spielbar. Installation später als `.ipk`
über den webOS Dev Manager. Spielerische und visuelle Orientierung: Nokia Snake III.

**Stand: 18.12.2026 – Planung vorhanden; Spiel und installierbares Paket noch nicht implementiert.**

## Einstieg

| Datei | Inhalt |
| --- | --- |
| [PROJECT.md](PROJECT.md) | Ziele, Spielkonzept, Umfang, Annahmen und offene Fragen |
| [AGENTS.md](AGENTS.md) | Arbeitsregeln für spätere Agenten |
| [MEMORY.md](MEMORY.md) | Kurze Übergabe mit aktuellem Stand und nächstem Schritt |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Arbeitspakete mit Abhängigkeiten und Abnahmekriterien |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Geplante Architektur, Build und Regeln für die Spiellogik |
| [docs/RESEARCH.md](docs/RESEARCH.md) | Quellen, webOS-Grundlagen und Open-Source-Vergleich |
| [docs/TV-TESTPLAN.md](docs/TV-TESTPLAN.md) | Spätere Paketierung, Installation und Tests am Zielgerät |
| [THIRD_PARTY.md](THIRD_PARTY.md) | Status übernommener Fremdbestandteile |

## Weiterarbeiten

1. `AGENTS.md`, `PROJECT.md` und `MEMORY.md` lesen.
2. Mit **P0.1** aus der Roadmap beginnen: minimales, paketierbares TV-Testprojekt.
3. Das erste Paket soll Fernbedienung, Grafik und App-Lebenszyklus prüfen.
4. Danach den Classic-Modus entwickeln; TV-Tests und Browser-Tests getrennt protokollieren.

Aktuell gibt es kein `package.json`, keine npm-Skripte und keine Abhängigkeiten.
Geplante Befehle stehen ausdrücklich als Zukunftsstand in der Architekturdokumentation.
Es ist keine Installation von Entwicklungswerkzeugen für diese Planungsphase nötig.

## Repository

Lokales, eigenständiges Git-Repository, Hauptbranch `main`. Es ist kein Remote
eingerichtet und nichts auf GitHub veröffentlicht. Die Lizenz für eigenen Code
wird vor einer Veröffentlichung festgelegt; Vorschlag: MIT. Bislang wurde kein
Quellcode eines anderen Spiels übernommen.
