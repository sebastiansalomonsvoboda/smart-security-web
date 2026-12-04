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
