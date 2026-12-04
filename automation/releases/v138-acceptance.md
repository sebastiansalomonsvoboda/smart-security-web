# V138 · Abnahme und LIVE-Vorbereitung

Der geschützte GitHub-Lauf [47377486057](https://github.com/sebastiansalomonsvoboda/smart-security-web/actions/runs/47377486057) hat den Testhost bereitgestellt. Der Schritt umfasst D1-Migration, Schemaprüfung und anonyme Access-Weiterleitungen. Die Browser-Anmeldung und eine echte OpenAI-Antwort bleiben separate Abnahmepunkte.

## Testhost

- Ausschliesslich https://v138-test.alpine-eye.com verwenden. Anonym müssen App, Manifest, Service Worker und API zum erwarteten Access-Login weiterleiten.
- Nach Anmeldung die Test-App öffnen. Die Prüfroutine auf dem V138-Web-Branch liegt unter `automation/v138-ai-smoke.browser.js`. Sie prüft V138, D1 und die KI-Bindung und stellt genau eine Anfrage ohne Websuche. Sie erwartet eine Textantwort und loggt keine Antwortinhalte.
- Im Browser einmal DE, EN, FR und IT prüfen. SOS, Offline-Chat, Notrufnummern, Checklisten, LIVE TRACKER und LIVE VIEW öffnen. Winterthur mit 1, 5, 10 und 25 km testen. Anschliessend auf einem iPhone Navigation, Tastatur, Logo und PWA prüfen.
- Travel Report und SMART ALERT ausschliesslich mit synthetischen Testdaten verwenden. Benachrichtigungen und externe Datenquellen separat abnehmen, sofern sie für diese Umgebung genehmigt konfiguriert sind.

## LIVE-Freigabe und Rückfall

1. Den exakten abgenommenen Web-Commit und die drei aktiven Worker-Versionen für Web, Backend und KI unmittelbar vor dem Wechsel dokumentieren. Den aktuellen D1-Zeitpunkt erfassen und einen verschlüsselten separaten Export im autorisierten Ablageort aufbewahren. Der Export gehört weder ins Repository noch in unverschlüsselte Actions-Artefakte.
2. Die bestehende Domain und Access-Konfiguration prüfen. Den Web-Kandidaten mit `node staging/build.mjs --domain --enable-ai` bauen und das Original-Logo vergleichen. Das vorbereitete Profil `staging/wrangler.v138-release.toml` bindet weiterhin das LIVE-Backend. Vor Aktivierung das Gateway-Credential für den LIVE-Web-Worker privat mit dem KI-Worker synchronisieren. Falls dafür eine Rotation nötig ist, auch den privaten Test-Web-Worker synchronisieren und seine Funktion danach prüfen. Keine Datenbankmigration für den Web-Wechsel.
3. Den freigegebenen Web-Worker aktivieren. Anonyme Access-Weiterleitungen und angemeldet KI, D1 und LIVE VIEW nachprüfen. Bei Fehlern die vorherige Web-Version wieder auf 100 Prozent setzen und die Access-Prüfung wiederholen. Falls KI-Credentials rotiert wurden, auch deren gleichzeitige Gültigkeit prüfen. Ein Worker-Rollback stellt D1-Daten nicht wieder her.
4. Für kleine CSS-Updates den unabhängigen Check beibehalten. Auto-Release erst mit dem abgenommenen Git-Basiscommit und der tatsächlich aktivierten Cloudflare-Versions-ID aktivieren. Der automatische Build muss das KI-Profil und exakt dieselben Worker-Bindungen wie das freigegebene V138-Profil verwenden. Eine abweichende Basisversion muss den Upload blockieren.

## Persönliche Abnahme und Backend-Nachweis

Der Projektinhaber bestätigte auf seinem iPhone `AE INTELLIGENCE ON`, eine ausführliche Online-Antwort mit Webrecherche, Quellenlinks und Zeitstempel sowie das unveränderte ALPINE-EYE-Design. Das ist ein beobachteter Nutzertest. Die exakte Anfrage, ihr Antwortzeitpunkt und ihre Quellen wurden nicht geteilt.

Im gepinnten Backend führt der Online-Modus einen POST an OpenAI Responses mit erzwungener Websuche aus. Eine erfolgreiche Antwort mit `live: true` erfordert laut Code einen vom Anbieter als abgeschlossen gemeldeten `web_search_call`. Quellenlinks werden aus dessen Zitationsannotationen übernommen. Der angezeigte Abrufzeitpunkt belegt das Alter der Antwort. Die Aktualität jeder Quelle muss anhand ihres eigenen Publikations- oder Änderungsdatums geprüft werden. Der Codebeleg ersetzt keinen Zugriff auf die Nutzungsdaten des tatsächlichen Aufrufs. Für die Zuordnung den UTC-Zeitpunkt mit der OpenAI-Projektnutzung abgleichen. Für die Quellenprüfung zuerst offizielle Primärquellen und deren Datum mit den konkreten Aussagen abgleichen.

## Verschlüsseltes D1-Backup in privatem R2

`automation/v138-backup-d1.sh` unterstützt explizit freigegebene D1-Zielnamen. Der Export liegt während des Laufs in RAM. Das Skript verschlüsselt mit einem öffentlichen age-Empfänger, löscht den Klartext und lädt nur Ciphertext nach R2. Anschliessend lädt es den Ciphertext nochmals herunter und vergleicht die Bytes. Abhängigkeiten sind Linux mit tmpfs, age, AWS CLI und Wrangler 4.170.0.

Cloudflare R2 muss in diesem Konto bereits aktiviert sein oder kostenrechtlich separat freigegeben werden. Der private Bucket `alpine-eye-v138-backups` benötigt weder Public Development URL noch Custom Domain. Der R2-Zugang erhält Object Read & Write ausschliesslich für diesen Bucket. D1-Exportrechte sind separat vom R2-Zugang. In GitHub gehören die R2-Zugangsdaten in ein geschütztes Environment. Der age-Privatschlüssel bleibt ausserhalb GitHub und Cloudflare beim Sicherungsverantwortlichen. Der öffentliche age-Empfänger genügt zum Erstellen. Eine Testwiederherstellung erfolgt in einer frischen, isolierten D1-Datenbank. Erst ihr Erfolg bestätigt die Wiederherstellbarkeit. Die LIVE-Datenbank wird bei diesem Test nicht verändert.

Die Workflow-Vorlage liegt unter `automation/releases/v138-backup-workflow.yml`. Ein manuell startbarer GitHub-Workflow muss auf dem Default-Branch registriert sein. Die Vorlage ist noch nicht registriert. Vor der Integration Build-Trigger prüfen und die bestehende Reviewer- und Branch-Regel beibehalten. Die erste Sicherung und Rückleseprüfung mit der V138-Testdatenbank ausführen.
