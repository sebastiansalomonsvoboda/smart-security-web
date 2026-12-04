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

Der Projektinhaber bestätigte auf seinem iPhone `AE INTELLIGENCE ON`, eine ausführliche Online-Antwort mit Webrecherche, Quellenlinks und Zeitstempel sowie das unveränderte ALPINE-EYE-Design. Das ist ein beobachteter Nutzertest. Test am 04.12.2026, Antwortzeitpunkt 18:49:44 MEZ (17:49:44 UTC), auf iPhone mit Chrome unter https://v138-test.alpine-eye.com. Frage: «Wie ist die aktuelle Sicherheitslage in Zürich?» Die Antwort enthielt laut Testbericht Sicherheitshinweise, Notrufnummern und praktische Schutzmassnahmen. Die vollständigen Ziel-URLs und der vollständige Antworttext liegen nicht vor.

### Ergänzender OpenAI-Nutzungsnachweis

Laut dem vom Projektinhaber gemeldeten OpenAI-Nutzungsabgleich vom 04.12.2026 zeigte das Dashboard für den Zeitraum 00:00–18:22 Uhr (vermutlich UTC) eine API-Anfrage, 10’294 Tokens und angezeigte Gesamtkosten von 0,01 USD. Unter der UTC-Annahme liegt der Antwortzeitpunkt des iPhone-Tests (17:49:44 UTC beziehungsweise 18:49:44 MEZ) in diesem Fenster. Die zeitliche Übereinstimmung ergänzt den beobachteten Funktionstest. Die Zeitzone der Anzeige und die Zuordnung der aggregierten Nutzung zum einzelnen V138-Aufruf wurden nicht unabhängig bestätigt.

### Quellenprüfung für Zürich

- **Auswärtiges Amt.** Offizielle, landesweite Primärquelle für Reisehinweise. Die recherchierte Fassung weist den Stand 04.12.2026 und «unverändert gültig seit 25.06.2026» aus. Sie stützt allgemeine Vorsichtsmassnahmen, etwa gegen Taschendiebstahl an stark besuchten Orten. Für aktuelle Ereignisse in Zürich braucht es lokale Meldungen. [Reise- und Sicherheitshinweise Schweiz](https://www.auswaertiges-amt.de/de/service/laender/schweiz-node/schweizsicherheit-206208)
- **polizeiticker.ch.** Privates Medienportal, das nach eigener Auskunft auf Polizeimitteilungen zurückgreift. Es ist eine Sekundärquelle. Ohne Artikel-URL und Datum lässt sich keine Zürcher Meldung zeitlich oder inhaltlich zuordnen. [Impressum](https://polizeiticker.ch/impressum) · [Selbstbeschreibung](https://polizeiticker.ch/ueber-uns)
- **Verkehrsmeldungen der Stadt Zürich.** Offizielle laufend gepflegte Quelle für Verkehrsbeschränkungen infolge von Baustellen und Anlässen. Die Übersichtsseite allein belegt kein einzelnes Verkehrsereignis am Testzeitpunkt. [Verkehrsmeldungen](https://www.stadt-zuerich.ch/de/aktuell/verkehrsmeldungen.html)
- **KR-Nr. 81/2026MTT_RAFMTT_RAF.** Exakter Titeltreffer im amtlichen Zürcher Regierungsratsbeschluss 246 vom 11.03.2026 zur Sicherheit an Bahnhöfen nach einem Angriff in Embrach. Die Quelle eignet sich als kantonaler Hintergrund. Für die Tageslage der Stadt Zürich am 04.12.2026 ist sie zu alt und räumlich zu breit. Bei Anzeige des Zitats wäre der sprechende Dokumenttitel verständlicher. [Regierungsratsbeschluss 246/2026 (PDF)](https://www.zh.ch/bin/zhweb/publish/regierungsratsbeschluss-unterlagen./2026/246/RRB-2026-0246.pdf)

Die Seiten wurden über ihre Titel identifiziert. Ohne Linkziele oder Antworttext konnte ich die Zuordnung zu einzelnen Aussagen, die angegebenen Notrufnummern und den damaligen Abrufstand der dynamischen Seiten nicht prüfen. Für akute Vorfälle zuerst datierte Originalmeldungen von Stadt- und Kantonspolizei heranziehen. [Stadt Zürich](https://www.stadt-zuerich.ch/de/aktuell/medienmitteilungen.html) · [Kanton Zürich](https://www.zh.ch/de/news-uebersicht.html)

Im gepinnten Backend führt der Online-Modus einen POST an OpenAI Responses mit erzwungener Websuche aus. Eine erfolgreiche Antwort mit `live: true` erfordert laut Code einen vom Anbieter als abgeschlossen gemeldeten `web_search_call`. Quellenlinks werden aus dessen Zitationsannotationen übernommen. Der angezeigte Abrufzeitpunkt belegt das Alter der Antwort. Die Aktualität jeder Quelle muss anhand ihres eigenen Publikations- oder Änderungsdatums geprüft werden. Die Zuordnung zu einer einzelnen API-Anfrage bleibt separat zu bestätigen. Für die Quellenprüfung zuerst offizielle Primärquellen und deren Datum mit den konkreten Aussagen abgleichen.

## Verschlüsseltes D1-Backup in privatem R2

`automation/v138-backup-d1.sh` unterstützt explizit freigegebene D1-Zielnamen. Der Export liegt während des Laufs in RAM. Das Skript verschlüsselt mit einem öffentlichen age-Empfänger, löscht den Klartext und lädt nur Ciphertext nach R2. Anschliessend lädt es den Ciphertext nochmals herunter und vergleicht die Bytes. Abhängigkeiten sind Linux mit tmpfs, age, AWS CLI und Wrangler 4.170.0.

Der Projektinhaber hat den privaten Standard-Bucket `alpine-eye-secure-backups` in der EU-Jurisdiktion autorisiert und deaktivierten öffentlichen Zugriff gemeldet. Der Runner verwendet den EU-S3-Endpunkt `https://<account-id>.eu.r2.cloudflarestorage.com` mit Pfadadressierung. Der R2-Zugang erhält Object Read & Write ausschliesslich für diesen Bucket. D1-Exporte benötigen laut Cloudflare D1 Edit und können die Datenbank während des Exports sperren. Der erste Lauf verwendet den vorhandenen geschützten V138-D1-Token nur für die isolierte Testdatenbank. Der Probe-Modus benötigt kein D1-Token. In GitHub gehören die R2-Zugangsdaten in ein geschütztes Environment. Der age-Privatschlüssel bleibt ausserhalb GitHub und Cloudflare beim Sicherungsverantwortlichen. Der öffentliche age-Empfänger genügt zum Erstellen. Eine Testwiederherstellung erfolgt in einer frischen, isolierten D1-Datenbank. Erst ihr Erfolg bestätigt die Wiederherstellbarkeit. Die LIVE-Datenbank wird bei diesem Test nicht verändert.

Die Workflow-Vorlage liegt unter `automation/releases/v138-backup-workflow.yml`. Ein manuell startbarer GitHub-Workflow muss auf dem Default-Branch registriert sein. Die Vorlage ist noch nicht registriert. Vor der Integration Build-Trigger prüfen und die bestehende Reviewer- und Branch-Regel beibehalten. Die erste Sicherung und Rückleseprüfung mit der V138-Testdatenbank ausführen.

### Einmaliger iPhone-Ablauf

1. Im [Cloudflare-Dashboard](https://dash.cloudflare.com/?to=/:account/r2/overview) für den bestehenden Bucket unter **Manage R2 API Tokens** einen Object-Read-&-Write-Zugang für genau diesen Bucket erstellen. Access Key ID und Secret Access Key als `ALPINE_EYE_V138_R2_ACCESS_KEY_ID` und `ALPINE_EYE_V138_R2_SECRET_ACCESS_KEY` im geschützten GitHub-Environment hinterlegen.
2. Den Schlüssel lokal verwahren. Wer nur ein iPhone nutzt, kann optional mit einer kompatiblen App wie [AgePony](https://apps.apple.com/app/agepony-file-encryption/id6774821172) eine neue dedizierte Ed25519-Identität erstellen und ausschliesslich ihren öffentlichen Teil kopieren. Alternativ kann ein autorisierter Sicherungsverantwortlicher auf einem Rechner einen nativen age-Empfänger erzeugen. Für den Workflow genügt der öffentliche Empfänger in `ALPINE_EYE_V138_BACKUP_RECIPIENT`. Kein privater Schlüssel gehört in GitHub, Cloudflare oder Chat.
3. Die Bucket-Einrichtung ist abgeschlossen. Vor dem ersten Export ein harmloses Testdokument mit genau diesem Empfänger verschlüsseln und auf dem iPhone entschlüsseln. Die erste D1-Sicherung und Rückleseprüfung erfolgt danach mit der isolierten V138-Testdatenbank.

Die Automatisierung stoppt ab einem geplanten Bucket-Gesamtvolumen von mehr als 1 GB, einem Exportobjekt über 64 MiB oder einer nicht vollständig erfassten Objektliste. Andere Buckets und kontoweite Operationen bleiben ausserhalb dieser lokalen Grenze. Nach der Wiederherstellungsprobe eignet sich ein wöchentlicher statt täglicher Zeitplan. Eine automatische Löschregel oder ein Cron-Trigger ist noch nicht aktiv.

Für die Wiederherstellungsprobe kann der Schlüsselinhaber `automation/v138-verify-restore.sh` auf einem vertrauenswürdigen Linux-Rechner ohne Cloudflare-Zugangsdaten ausführen. Die temporäre SQLite-Datenbank liegt in RAM, wird auf Integrität sowie die elf erwarteten Tabellen geprüft und danach entfernt. Ein zusätzlicher D1-Import ist nur in einer neuen Wegwerf-Datenbank vorgesehen.

### Vorgeschlagene Aufbewahrung und erste Freigabe

Der geschützte Probe-Workflow sichert genau eine harmlose Textdatei als verschlüsseltes GitHub-Artefakt mit drei Tagen Aufbewahrung. Der Download im Artefakt besteht aus den verifizierten, aus EU-R2 zurückgelesenen Bytes. Erst nach persönlicher Bestätigung der Entschlüsselung den isolierten D1-Export und die Wiederherstellungsprobe starten.

Für den späteren Betrieb sind wöchentliche Exporte mit 28 Tagen Aufbewahrung vorgesehen. Die Regeln sollen nur die Backup-Präfixe des separaten Buckets betreffen. Vorgeschlagen sind sieben Tage für `v138/probe/` und 28 Tage für `v138/alpine-eye-v138-test/`. Vor Aktivierung einer Löschregel die vorhandenen Objekte und die gewünschte Frist bestätigen. Individuell freigegebene langfristige Wiederherstellungspunkte benötigen einen eigenen Präfix ausserhalb der Ablaufregel. Ein unbeaufsichtigter Zeitplan ist erst nach erfolgreicher Wiederherstellungsprobe und separater Entscheidung zur sicheren, auf Backups begrenzten Ausführung vorgesehen. Die bestehende GitHub-Reviewer-Pflicht bleibt aktiv.

### Backup-Pause und Wiedereinstieg

Der Projektinhaber hat die Backup-Einrichtung und Wiederherstellungsprüfung vorübergehend pausiert. Der [R2-Probelauf 47409452041](https://github.com/sebastiansalomonsvoboda/smart-security-web/actions/runs/47409452041) war erfolgreich. Der Runner verschlüsselte eine harmlose Testdatei, lud sie in den privaten EU-R2-Bucket und verglich den Rückdownload bytegenau. Das verschlüsselte [Testarchiv](https://github.com/sebastiansalomonsvoboda/smart-security-web/actions/runs/47409452041/artifacts/15882116469) wurde mit drei Tagen GitHub-Aufbewahrung bereitgestellt.

Wiedereinstieg erst auf Wunsch des Projektinhabers. Die persönliche Entschlüsselung mit AgePony ist bisher nicht bestätigt. Erwarteter Text: «ALPINE EYE V138 recovery key check. No customer data.» Falls das GitHub-Artefakt abgelaufen ist, eine neue harmlose verschlüsselte Probe unter der bestehenden Zugriffskontrolle bereitstellen. Erst nach persönlicher Entschlüsselungsbestätigung mit dem Export der isolierten V138-Testdatenbank und der Wiederherstellungsprobe fortfahren. Während der Pause bleiben Konfiguration, Backup-Dateien und LIVE unverändert.
