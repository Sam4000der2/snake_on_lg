# Übergabe

Stand: 18.12.2026. Kurz halten; Details stehen in den verlinkten Dokumenten.

- Auftrag: zunächst gründlich planen, Projekt-MD und AGENTS.md erstellen, neues Git-Repository; noch kein Spiel bauen.
- Nutzergerät bestätigt: **LG OLED55G49LS**, OLED evo G4 (2024). LG nennt webOS 24 / Magic Remote; installierte Firmware unbekannt.
- Ziel: offline paketierte webOS-Web-App, `.ipk` via webOS Dev Manager, komplette Remote-Bedienung.
- Referenzannahme: Nokia Snake III; konkrete Variante noch nicht bestätigt.
- Repo: `/home/sascha/Dokumente/snake_on_lg/snake-on-lg`, Branch `main`, kein Remote.
- Unterordner erforderlich: übergeordnetes `.git/` ist ein leeres Read-only-Mount. Normales Git im Projektunterordner funktioniert.
- [Projektplan](PROJECT.md), [Roadmap](docs/ROADMAP.md), [Architektur](docs/ARCHITECTURE.md), [Recherche](docs/RESEARCH.md), [TV-Tests](docs/TV-TESTPLAN.md).
- Noch kein `package.json`, keine Abhängigkeiten, kein Spiel, kein Build oder TV-Test.
- Tooling beobachtet: Node 22.21.1 / npm 11.21.1; `ares-package` nicht im PATH. Für Planung nichts installiert.
- Open Source: drei Kandidaten recherchiert, kein Import. Rembound: MIT-Repo-Lizenz, aber GPL-Dateiheader; fidelisrafael: README MIT, GitHub-Erkennung Unlicense. Nicht ungeprüft übernehmen.
- Architekturvorschlag: TypeScript + Canvas 2D + DOM-Menüs, esbuild-IIFE für lokale Paketdateien, getrennte Engine und Plattformadapter.
- Nutzer betont ausdrücklich **Modularität**: klare Schnittstellen, unabhängiger Kern, austauschbare Adapter; siehe Modulverträge in der Architektur.
- **Nächster konkreter Schritt: P0.1** der [Roadmap](docs/ROADMAP.md), minimales Diagnoseprojekt und reproduzierbare Paketierung aufsetzen.
- P0-TV-Check: Tastencodes/Repeats, Grafik, Storage, Back-Verhalten, Hintergrundpause, tatsächliche webOS-Version erfassen. Nutzer kann Paket selbst installieren.
- Planung abgeschlossen. Beide unabhängigen Reviews: **0 Findings**; Berichte [Code-/Dokumentationsreview](reviews/codex_code_review.md) und [Auftragsverifikation](reviews/codex_verification.md).
- Planungschecks: UTF-8/LF, lokale Markdown-Links, Codeblöcke und Whitespace fehlerfrei; `git diff --cached --check` erfolgreich. Ignore-Regeln für neun typische Artefakt-/Secretpfade geprüft. Keine Spiel-/Buildtests vorhanden, kein TV-Test ausgeführt.
- Initialer Planungscommit auf `main`; mit `git log -1 --oneline` anzeigen. Nächste Arbeit bleibt P0.1, keine Veröffentlichung erfolgt.
