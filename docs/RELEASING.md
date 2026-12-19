# GitHub-Veröffentlichung

Stand: 19.12.2026. Nutzerauftrag: öffentliches GitHub-Repository und ein fertiges
Release mit IPK und sichtbarem Vibe-Coding-Hinweis. Diese Veröffentlichung ist
ausdrücklich autorisiert; kein weiterer Freigabedialog dafür nötig.

## Vorbereitetes Ergebnis

- Projektlizenz: MIT; `LICENSE.txt` und `THIRD_PARTY.txt` liegen auch im IPK.
- README, Installationsanleitung und Release Notes nennen Vibe Coding mit OpenAI Codex.
- Version `0.1.0`; [Release Notes](releases/v0.1.0.md), [Installation](INSTALL.md).
- `npm run release:prepare` erzeugt das aktuelle IPK, `INSTALL.md`,
  `RELEASE_NOTES.md` und `SHA256SUMS` unter dem ignorierten `release/`.
- [GitHub-Workflow](../.github/workflows/ci.yml) prüft Pull Requests und `main`.
  Ein Tag `v0.1.0` startet dieselben Checks und publiziert nach Erfolg die vier
  Release-Assets. Der Release-Job allein hat Schreibrechte. Das erste Release
  ist wegen der offenen TV-Abnahme ein Pre-release.

Lokale Vorbereitung und tatsächliche Veröffentlichung getrennt dokumentieren.
Der Workflow wurde hier noch nicht auf GitHub ausgeführt.

## Ablauf bei verfügbarem GitHub-Zugang

1. `gh auth status` und `gh api user --jq .login` prüfen. Der lokal konfigurierte
   Name `Sam4000der2` ist ohne erfolgreiche API-Antwort noch kein verifizierter Besitzer.
   Anmeldung bei Bedarf lokal mit `gh auth login --hostname github.com` erneuern;
   Tokens nicht in Chat, Dokumentation oder Repository kopieren.
2. Geplanten öffentlichen Namen `snake-on-lg` im bestätigten Konto prüfen.
   Ein vorhandenes fremdes Repository weder überschreiben noch ungeprüft verwenden.
3. Checks und beide unabhängigen Codex-Reviews gemäß AGENTS.md abschließen,
   aktuellen Stand committen; generierte Pakete bleiben außerhalb von Git.
4. Im Projektverzeichnis mit `gh repo create snake-on-lg --public --source .
   --remote origin --push --description "Modular offline Snake for LG webOS TV, built with OpenAI Codex"`
   veröffentlichen. Diesen Schritt nur ausführen, wenn Name frei und kein Remote vorhanden ist.
5. Commit auf `main` prüfen; CI erfolgreich abwarten. Annotierten Tag
   `git tag -a v0.1.0 -m "Snake on LG 0.1.0 Classic Beta"` anlegen und
   `git push origin v0.1.0` ausführen. Tags nicht verschieben oder erzwingen.
6. Mit `gh release view v0.1.0` kontrollieren: Pre-release sichtbar, Vibe-Coding-Hinweis,
   installierbares IPK und alle Begleitdateien vorhanden. Assets frisch herunterladen
   und `sha256sum --check SHA256SUMS` prüfen. Erst dann Status auf veröffentlicht setzen.

Falls Actions nicht verfügbar ist, dieselben Checks lokal ausführen,
`npm run release:prepare` verwenden, Commit/Tag pushen und das Release einmalig
mit `gh release create v0.1.0 --verify-tag --prerelease --title "Snake on LG v0.1.0 – Classic Beta"
--notes-file release/RELEASE_NOTES.md release/de.local.snakeonlg_0.1.0_all.ipk
release/INSTALL.md release/RELEASE_NOTES.md release/SHA256SUMS` anlegen.
Nicht parallel zum automatischen Release laufen lassen.

Für spätere Versionen npm-Manifest, Lockfile und appinfo gemeinsam erhöhen,
neue `docs/releases/vX.Y.Z.md` anlegen und die Installationsanleitung anpassen.
Der Workflow paketiert in einem frischen Checkout nur die jeweilige Version.

## Aktuelle Zugangssperre

Die lokale GitHub-CLI erreicht `api.github.com` in dieser verwalteten Umgebung
nicht (`error connecting to api.github.com`). `gh auth status` meldet zusätzlich
eine ungültige Anmeldung; wegen des fehlenden Netzzugriffs lässt sich die
tatsächliche Token-Gültigkeit hier nicht abschließend unterscheiden.
Ein geprüftes GitHub-Konto, Remote-Repository oder öffentliches Release existiert
für dieses Projekt daher bisher nicht. Ein verfügbarer GitHub-Plugin-Kandidat
bietet keine Werkzeuge zum Anlegen von Repositorys und Releases und löst diese
konkrete Sperre nicht. Keine Installation allein dafür angefordert.
