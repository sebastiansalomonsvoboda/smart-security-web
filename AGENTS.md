# AGENTS.md

## 1. Projektziel & Aktueller Stand
- ALPINE EYE / SMART SECURITY: mobile Sicherheits- und Reise-PWA mit SOS, Reisehinweisen, News, LIVE VIEW, LIVE TRACKER, Safety-Bot, AE INTELLIGENCE und Travel Report.
- Ziel-URL laut Betreiber: https://security.alpineeye.app/; ältere Runbooks nennen security.alpine-eye.com. Aktiven Origin vor Deployment prüfen.
- Stand 09.12.2026: main enthält den älteren Web-Stand; neuere Release-Arbeit liegt in Entwicklungsbranches, insbesondere alpineeye-app-v139-copy.
- V137.7 Security-Dashboard ist der vom Betreiber genannte Referenzstand; exakte Patchversion im geprüften V137-Branch nicht bestätigt. V137-Luxury-Intelligence ist in v137-luxury-intelligence dokumentiert.
- PR #13 wurde am 03.12. in v135-auto-release gemergt: unabhängiger Frontend-Gate-Test, LIVE-TRACKER-Kartentitel 17 → 18 px; keine API-/Security-Änderung.
- V138/V139: geschützter KI-Test, Feed-Diagnose, Besucherzugang und Report-Schutz. Release-Nachweise siehe automation/releases/ im V139-Branch; Branchstand nicht mit LIVE gleichsetzen.

## 2. Ordnerstruktur & Wichtige Dateien
- main: index.html (App/HTML/CSS/JS), README.md, smart-security-translations.yml, ai-config.json, advisories.json, multi-advisories.json, news.json.
- Neuere Branches: v135.css, v135.js, v135-config.json (UI, Logik, Feature-Konfiguration); v135.webmanifest, sw.js, icons/ (PWA/Branding). Dateinamen bleiben trotz neuer Versionsnummern bestehen.
- occupancy/data.mjs und occupancy/ui.mjs: LIVE-TRACKER-Daten und Darstellung.
- staging/build.mjs, staging/deploy.mjs, staging/worker.mjs, staging/wrangler*.toml: Cloudflare-Build, Web-Worker und Deployment-Profile.
- deployment/web/ wurde in den geprüften main-, V137- und V139-Bäumen nicht gefunden; nicht als vorhandenen Pfad voraussetzen.
- Backend separat: smart-security-ai (private INTELLIGENCE-Service-Binding, /api/v135, D1); smart-security-liveview-api (Kameraquellen). Web-Worker nutzt Same-Origin-Proxies.
- test/*.test.cjs: Node-Tests; liveview/occupancy in main, weitere Deployment-, Staging-, Privacy- und Visitor-Tests in neueren Branches.
- .github/workflows/: CI, unabhängiges Frontend-Gate, Feed-Updates; neuere Branches mit geschütztem Deployment.
- automation/releases/, automation/README.md, ALPINE-EYE-DOMAIN.md: Release-Nachweise und Runbooks in neueren Branches. Historische SMART-SECURITY-V*.html nicht ungefragt bearbeiten.

## 3. Design & Technik-Regeln
- Swiss Executive / Luxury Intelligence: Navy #0A1324 / #19283C, Gold #D6BA80, helles Gold #EBD7A4; bestehende CSS-Farben und Statussemantik beibehalten.
- Avenir Next, Avenir, system-ui, sans-serif; Original-AE-Logo unverzerrt lassen.
- Mobile-first, kompakte Karten, Grid/Flex, Topbar/Bottom-Navigation, responsive Desktop-Ansicht; Safe Areas beachten. Bedienelemente möglichst 44 px, Formulare 16 px, kein horizontaler Overflow.
- Vanilla HTML/CSS/JavaScript, ES-Module, Node.js 22+, Cloudflare Workers; keine neuen Frameworks ohne Auftrag.
- DE/EN/FR/IT erhalten; vorhandene Komponenten, Übersetzungen und relative URLs wiederverwenden.
- Access/JWT, private APIs, Secrets, Kosten- und KI-Schalter nicht umgehen. Keine erfundenen Live-Daten, Kapazitäten oder Prognosen; Quelle, Messzeit und Ausfälle sichtbar machen.
- Keine Secrets, persönlichen Daten oder Schlüssel in Repo/Logs; keine produktiven Deployments, Access- oder Datenbankänderungen ohne ausdrückliche Freigabe.

## 4. Arbeitsweise & Spar-Regeln für Codex
- Lies immer zuerst diese AGENTS.md, statt das ganze Repo unnötig zu durchsuchen.
- Halte Änderungen gezielt auf die betroffenen Dateien begrenzt; keine unnötigen Refactorings oder Abhängigkeiten.
- Starte keine langen `gh run watch`-Schleifen, ausser der Betreiber fragt ausdrücklich danach. CI-Status bei Bedarf einmalig abfragen.
- Aktualisiere am Ende jedes grösseren Tasks kurz den Abschnitt «Aktueller Stand» in dieser AGENTS.md; keine lange Historie anhängen.
- Prüfe vor Änderungen den aktiven Branch und die betroffenen Dateien. main ist die dauerhafte Dokumentationsbasis; Entwicklungsbranches sind Zwischenstände.
- Gezielt testen: `node --test test/<datei>.test.cjs`; bei übergreifenden Änderungen `node --test test/*.test.cjs`. Playwright bei Bedarf: `npm install --no-save --no-package-lock playwright`, `npx playwright install chromium`.
- Nur vorhandene, passende Tests ausführen; echte Anbieter-/LIVE-Tests von simulierten Tests unterscheiden. Ergebnis und offene Prüfungen kurz melden.

## 5. Offene Punkte / Nächste Schritte
- Tatsächlich ausgelieferten Commit und Origin bestätigen; V139-Änderungen nach Abnahme kontrolliert in den dauerhaften Hauptstand übernehmen.
- V139: anonyme und angemeldete Besucherpfade, private API-Abweisung, Feed-Ausfälle, Report-Isolation und Cache-Updates prüfen; Access nicht global deaktivieren.
- Online-KI nur nach expliziter Freigabe aktivieren; Offline-Safety-Bot und SOS erhalten.
- LIVE TRACKER: echte Quellen/Messzeiten prüfen; Prognosen erst nach historischem Backtest, unbekannte Kapazitäten leer lassen.
- Echte iOS/WebKit-, PWA-/Push- und geschützte End-to-End-Abnahme nach Bedarf; offene Release-Checks in den V139-Runbooks nachlesen.
