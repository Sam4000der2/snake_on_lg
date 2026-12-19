# Übergabe

Stand: 19.12.2026. Details in den verlinkten Dokumenten; kurz halten.

- Nutzer: Snake auf **LG OLED55G49LS**, Remote, später `.ipk` via webOS Dev Manager. Ausdrücklich modular. Am 19.12.2026 Fortsetzung beauftragt.
- Referenzannahme Nokia Snake III noch nicht genauer bestätigt. TV: G4 (2024); installierte Firmware unbekannt.
- Repo: `/home/sascha/Dokumente/snake_on_lg/snake-on-lg`, `main`, kein Remote. Übergeordnetes `.git` ist read-only; Projekt-Unterordner hat reguläres Git.
- **P0.1 lokal umgesetzt:** Diagnoseoberfläche, steuerbare Bewegungsprobe, numerische LG-Tastencodes, OK-/Klick-Entdopplung, Pause, Speicher, Testton, Geräteinfo und Beenden-Dialog.
- Kein Classic-Spielkern/Score/Kollision; keine TV-Installation oder Hardware-Abnahme.
- Module: `app`, `input`, `loop`, `probe`, `render`, `ui`, `storage`, `audio`, `platform`; öffentliche APIs, erlaubte Kanten und Importzyklen automatisch geprüft.
- Toolchain: Node 22.21.1 / npm 11.21.1, TypeScript 5.8.3, esbuild 0.28.2, Playwright 1.63.0; Node-Test-Runner statt zusätzlichem Vitest.
- `npm ci`, `npm run dev`, `npm run check`, `npm test`, `npm run test:browser`, `npm run package`. Setup hier offline aus vorhandenem Cache geprüft. `.npmrc`: Lifecycle-Skripte aus; native esbuild-Funktion durch Build geprüft.
- Build: Chrome 108, IIFE, relative Assets, 80px-PNG aus eigener Pixelzeichnung. Keine Runtime-Abhängigkeit, kein CDN/Backend.
- Direkter `npm run dev`-Start hier durch Port-Bindung `EPERM` blockiert; derselbe HTTP-Server und direkte Datei-URLs sind in den Browser-Tests erfolgreich geprüft. Kein dauerhafter Server gestartet.
- Paket: `release/de.local.snakeonlg_0.0.1_all.ipk`; Linux GNU tar/ar, deterministische Inhalte und Standard-webOS-Metadaten. Build/Release sind ignoriert.
- CLI-Netzinstallation scheiterte an DNS/Netzzugriff; offizieller CLI-Vergleich weiterhin offen. `npm run package:ares` setzt bereits installiertes `ares-package` voraus.
- Beenden: eigener Bestätigungsdialog + `window.close()` auf TV; Browser zeigt Hinweis. Keine LG-SDK-Bibliothek nötig. Lang-Zurück/Home bleiben Systemfunktionen.
- [Projekt](PROJECT.md), [Roadmap](docs/ROADMAP.md), [Architektur](docs/ARCHITECTURE.md), [Recherche](docs/RESEARCH.md), [TV-Tests](docs/TV-TESTPLAN.md).
- Open Source: keine Übernahme; DOM-Spiel patorjk bietet für die Plattformprobe keine passende Abkürzung, konkrete Quelldatei ließ sich online nicht zuverlässig lesen. Lizenz-/Dateiprüfung bleibt vor jedem späteren Import nötig.
- **Nächster lokaler Schritt: P1.1**, browserunabhängigen Snake-Kern mit Verhaltenstests entwickeln. Parallel **P0.2**: Nutzer kann das Diagnosepaket am G4 installieren und TV-01 bis TV-07 prüfen.
- Abschluss P0.1: `npm run check`, 17 Verhaltenstests, 3 Browserabläufe, Paketierung und Dokumentationschecks erfolgreich. Beide aktuellen unabhängigen Reviews **0 Findings**: [Code](reviews/codex_code_review.md), [Verifikation](reviews/codex_verification.md).
- Review-Korrekturen: OK-Klicks während Halten und 400 ms ab jedem OK-Keyup sperren, auch nach verlorenem Fokus/clear; unbekannte geerbte Tastennamen ignorieren. Regressionen vorhanden.
- Implementierungsstand lokal committet; aktuellen Commit mit `git log -1 --oneline` anzeigen. Keine Veröffentlichung oder TV-Installation erfolgt.
