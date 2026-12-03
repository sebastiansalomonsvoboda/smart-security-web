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
