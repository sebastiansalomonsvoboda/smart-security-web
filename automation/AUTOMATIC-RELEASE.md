# ALPINE EYE V135 · automatische Web-Updates

Der LIVE-TRACKER-Erstrelease lief wegen des neuen privaten API-Endpunkts über `alpine-eye-protected`. GitHub bestätigte Lauf 47178355985 als erfolgreich. Der Release-Commit enthält LIVE TRACKER. Solange keine Quelle autorisiert ist, zeigt das Modul keine Besucherzahlen.

## Einmalig aktivieren

1. Im Web-Repository **Settings → Branches** nur `v135-auto-release` schützen. Änderungen via Pull Request mit Review und erfolgreichem Regressionsjob verlangen. Direkte Pushes und Admin-Bypass sperren. Bei der Prüfung besonders auf Skripte, Datenabfragen und Datenschutz achten. Dateigrenzen können keine Codeprüfung ersetzen.
2. Unter **Settings → Environments** `alpine-eye-auto` anlegen. Nur `v135-auto-release` zulassen. `CLOUDFLARE_ACCOUNT_ID` und `ALPINE_EYE_ACCESS_ISSUER` wie beim bestehenden geschützten Environment als Variablen hinterlegen. Als `ALPINE_EYE_AUTO_TOKEN` nur einen Token mit **Individual Workers Editor** für `alpine-eye-security-v135` verwenden. Falls die vorhandene Cloudflare-Konfiguration diese enge Berechtigung nicht zulässt, bleibt der automatische Weg deaktiviert. Den bestehenden Access-/D1-/Routing-Token nicht in das automatische Environment kopieren.
3. Nach Prüfung des Bootstrap-Commits die Repository-Variable `ALPINE_AUTO_BASELINE` auf dessen vollständige SHA setzen. Ohne diese Variable läuft nur die Validierung. Die Variable ist zugleich die geprüfte Vergleichsbasis. Beim späteren Austausch der Basis durch einen anderen Sicherheitsstand erneut die geschützte Freigabe verwenden.

## Betrieb

Normale Änderungen an den zugelassenen Frontend-Dateien laufen nach Codeprüfung und Tests automatisch. Änderungen an Workflow, Worker, Backend, Build, Standortregister, Access, Datenbank oder Service Bindings bleiben ausserhalb des automatischen Pfads. Diese Änderungen erfordern den bestehenden Reviewer-Ablauf auf `v135-deployment-automation`. Die beiden Push-Deployments teilen sich die Concurrency-Gruppe.

Der automatische Pfad aktualisiert ausschliesslich die Version des dedizierten Web-Workers. Er verwendet den geprüften Backend-Binding-Namen, überprüft Access vor und nach der Aktivierung und speichert die vorherige aktive Version als Rückfallziel. Bei fehlgeschlagener Prüfung stellt er die vorherige Version wieder her, wenn die neu hochgeladene Version aktiv wurde. Eine daneben laufende manuelle Worker-Änderung führt zum Abbruch. DNS, Access-Regeln, D1 und die produktive LIVE-VIEW-API werden nicht geschrieben.

Die Repository-Integration konnte das Environment nicht anlegen (HTTP 403). Das Schreiben bleibt bis zur beschriebenen Einrichtung deaktiviert. [Cloudflare Worker-Berechtigungen](https://developers.cloudflare.com/workers/authorization/workers/)

## Unabhängige Pflichtprüfung

Der bisherige Check `regression` läuft aus dem PR-Kontext. Bei null erforderlichen Reviews ist er allein kein unabhängiger Sicherheitsnachweis. Die zusätzliche Prüfung läuft als `pull_request_target` auf dem exakten SHA des Zielbranches. Sie behandelt den PR ausschliesslich als API-Daten und checkt weder seinen Code aus noch führt sie ihn aus. Nur die separat installierte GitHub App kann die Pflichtprüfung mit der erwarteten App-Identität veröffentlichen. Das blosse Nachbilden des Checknamens mit GitHub Actions erfüllt die Regel nicht.

Der automatische Pfad erlaubt eng begrenzte Änderungen an vorhandenen CSS-Deklarationen in `v135.css`. Selektoren, externe CSS-Ressourcen, ausführbarer Code, Workflows, API, Quellendaten und sonstige Änderungen bleiben im geschützten Ablauf. Die Regel ist absichtlich konservativ. Eine neue Datenquelle oder ein neues ausführbares Frontend-Modul benötigt eine geschützte Freigabe.

### Einmalige Administration

1. Den Bootstrap-PR zu `v135-auto-release` persönlich prüfen und erst dann zusammenführen. Danach eine private GitHub App ohne Webhook auf **diesem Repository allein** installieren. Rechte: **Checks: Read and write**, **Pull requests: Read and write**, **Contents: Read and write** für die geschützte automatische Merge-Funktion. Keinen Ruleset-Bypass zulassen. In der GitHub-App einen privaten Schlüssel erzeugen.
2. Das Environment `alpine-eye-review` auf `v135-auto-release` beschränken. Den Schlüssel als Environment-Secret `ALPINE_REVIEW_APP_PRIVATE_KEY` und die App-ID als Environment-Variable `ALPINE_REVIEW_APP_ID` hinterlegen. `ALPINE_REVIEW_ENABLED=true` als Repository-Variable setzen. Auf einem zulässigen Test-PR den neuen Check abwarten. Anschliessend als zusätzliche Pflichtprüfung `ALPINE EYE independent frontend gate` mit **dieser GitHub App als erwarteter Quelle** hinterlegen. Den bestehenden `regression`-Check beibehalten. Erst mit dieser App-Bindung ist die unabhängige Prüfung verpflichtend.
3. Erst danach `ALPINE_REVIEW_AUTO_MERGE=true` als Repository-Variable setzen. `ALPINE_AUTO_BASELINE` auf den tatsächlich zusammengeführten Bootstrap-Commit setzen. Im vorhandenen Environment `alpine-eye-auto` den auf den dedizierten Web-Worker beschränkten Token als `ALPINE_EYE_AUTO_TOKEN` ergänzen. Keine weiter reichenden Produktions-, D1-, Access- oder Routing-Tokens verwenden. Danach eine sichere CSS-Wertänderung als Test-PR prüfen.
