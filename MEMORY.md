# Übergabe

Stand: 19.12.2026. Details in den verlinkten Dokumenten; kurz halten.

- Nutzerziel: Snake auf **LG OLED55G49LS**, TV-Remote, offline `.ipk` via webOS Dev Manager. Ausdrücklich modular. Erneute Fortsetzung nach P0 beauftragt.
- Referenzannahme Nokia Snake III noch nicht genauer bestätigt. TV: G4 (2024); installierte Firmware unbekannt.
- Repo: `/home/sascha/Dokumente/snake_on_lg/snake-on-lg`, `main`, kein Remote. P0-Basiscommit `6529876`; übergeordnetes `.git` ist read-only.
- Neuer Nutzerauftrag: **öffentlich auf GitHub veröffentlichen, Vibe-Coding-Hinweis und fertiges Release inklusive IPK**. Ausdrücklich autorisiert; kein weiterer Freigabedialog. Zielname `snake-on-lg`; Besitzer zuerst erfolgreich per API bestätigen.
- **Classic 0.1.0 lokal umgesetzt:** Früchte, Wachstum, Score, Wand-/Körperkollision, volles Feld als Sieg, drei Tempi, Bestwerte, Countdown, Pause, Hilfe, Einstellungen und Verwerfen-Dialoge.
- P0-Diagnose bleibt unter „TV-Diagnose“ erreichbar. Zurück am Diagnose-Hauptmenü / „Zum Spiel“ kehrt zu Classic zurück. Eine gemeinsame RAF-Loop, nur aktiver Controller wird getaktet.
- Module: `game` reiner Rasterkern, `play` reine Spielsitzung/Zeit, `settings` Tempo-Konstanten, `input` Gate und Zweier-Richtungspuffer. `app/classic.ts` verdrahtet Ports, `ui/classic.ts` DOM, `render` Canvas. Weiterhin eigene P0-Controller/Probe.
- Kernelvertrag: `createGame(config, random)`, `step(state, turn, random)` → neuer Zustand/Ereignisse. Zufall explizit injiziert; finite Liste freier Zellen; alte Snapshots bleiben unverändert.
- Regeln: 30×18, Startlänge 4, +10 pro Frucht, kein Randdurchgang/180°-Wenden. Zwei gültige Kurven FIFO, eine je Rasterzug; Wiederholungen im Spiel ignoriert. Tempo 250/180/130 ms.
- Steuerung wählbar `dpad`/`pointer`; relative sichtbare Zeigerbewegung innerhalb Canvas, fünf Empfindlichkeiten (Default 3). Pure Geste + DOM-Adapter in `input/pointer.ts`; skalierte Koordinaten, neue Basis nach Cursorwechsel/Pause/Eintritt/Lücke. Menüs weiterhin per Steuerkreuz. Keine Rohsensor-API.
- Start/Fortsetzen: 3–2–1, danach erster Rasterzug erst nach einem vollen Zugintervall. Pause leert Puffer und Teilintervall. Große Zeitlücken >250 ms / Hintergrund pausieren; kein automatisches Fortsetzen.
- Speicherung gemeinsam für Classic/Diagnose: `snake-on-lg.settings.v2`, Schema 2 mit Tempo/Bestwerten, Probe-Zähler/Mute. Bestehende Diagnose-v1 wird beim Laden übernommen, alter Schlüssel bleibt erhalten. Bei Schreibfehlern Werte im Adapter für diese Sitzung behalten.
- Toolchain unverändert: Node 22.21.1 / npm 11.21.1, TypeScript 5.8.3, esbuild 0.28.2, Playwright 1.63.0; Node-Test-Runner.
- Befehle: `npm ci`, `npm run dev`, `npm run check`, `npm test`, `npm run test:browser`, `npm run package`. Builds/tests mit `dist`-Mutation nacheinander. Keine neuen Abhängigkeiten.
- Paket: `release/de.local.snakeonlg_0.1.0_all.ipk`, gleiche App-ID wie P0; GNU tar/ar. Artefakte nicht versionieren. CLI-Vergleich weiterhin offen.
- MIT festgelegt; `LICENSE.txt` und `THIRD_PARTY.txt` im Paket. Vibe Coding mit OpenAI Codex in README, Anleitung und Release Notes offengelegt.
- `npm run release:prepare`: aktuelles IPK + INSTALL.md + RELEASE_NOTES.md + SHA256SUMS. `.github/workflows/ci.yml` prüft PR/main und publiziert bei passendem Versionstag als Pre-release. Cloud-Lauf noch nicht erprobt.
- GitHub aktuell blockiert: `gh api user --jq .login` → Verbindung zu api.github.com fehlgeschlagen; `gh auth status` meldet ungültige Anmeldung (Netzfehler kann Ursache sein). Konfigurierter Account Sam4000der2 noch nicht erfolgreich verifiziert. Plugin bietet keine Repo-/Release-Erstellung. Ablauf in docs/RELEASING.md.
- Build: Chrome 108, IIFE, relative Assets; keine Runtime-Bibliothek, kein Backend/CDN. Eigenes Icon und einfache Canvas-Frucht. Spiel-Soundeffekte und grafische Ausarbeitung folgen P2.
- Lokale Browserläufe mit modernem Chrome; Timer für Classic gezielt über Playwright Clock gesteuert, keine TV-Laufzeit-/Latenzabnahme. P0-Lifecycle-Regressionsfälle bleiben erhalten.
- Bisherige Umgebungsgrenzen: direkter Dev-Server bekam EPERM, CLI-Netzzugriff scheiterte. Diese Schritte nicht als erfolgreich getestet darstellen. HTTP-Testserver und Datei-URL im Browser erfolgreich.
- [Projekt](PROJECT.md), [Roadmap](docs/ROADMAP.md), [Architektur](docs/ARCHITECTURE.md), [TV-Tests](docs/TV-TESTPLAN.md), [Classic-Prüfprotokoll](docs/test-runs/2026-12-19-classic.md).
- **Nächster Schritt:** GitHub-Veröffentlichung bei verfügbarem API-Zugang abschließen (docs/RELEASING.md). Geräteabnahme P0.2/P1.5 am G4, danach P2-Gestaltung/Sound. Adventure bleibt P3. Keine TV-Installation oder Veröffentlichung erfolgt.
- Aktuelle lokale Checks: `npm run check`, 44 Verhaltenstests, neun Browserabläufe; `release:prepare` und alle SHA256SUMS geprüft. Workflow-YAML geparst; Cloud-Lauf offen.
- Beide aktuellen unabhängigen Reviews auf Basis `6529876`: **0 Findings** nach erneutem vollständigen Review. Ein falscher Countdown-Steuerungshinweis wurde behoben und beide Varianten direkt geprüft. Berichte unter `reviews/`; lokalen Abschlusscommit mit `git log -1` feststellen.
