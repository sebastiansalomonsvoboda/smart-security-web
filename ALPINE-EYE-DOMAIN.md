# ALPINE EYE · Domainintegration V135

| Hostname | Zweck |
|---|---|
| `security.alpine-eye.com` | V135-Sicherheits-App. Zuerst geschützt abnehmen. |
| `alpine-eye.com` | Für die Unternehmenshomepage reserviert. |
| `app.alpine-eye.com` | Für das spätere App-Portal reserviert. |

Dieser Plan ersetzt für die Sicherheits-App den früheren Parallelplan mit `app.alpineeye.workers.dev`. Bestehendes Cloudflare-Konto und GitHub Free verwenden. Die bestehende SMART-SECURITY-App und ihre Worker, Adressen, Repositories und Datenbanken bleiben während der Abnahme erreichbar.

## Private Bereitstellung

1. Im vorhandenen Konto die Zone `alpine-eye.com` und ihr aktives DNS prüfen. Vor dem Routenwechsel **Cloudflare Zero Trust → Access → Applications** öffnen und den genauen Host `security.alpine-eye.com` mit Zugriff für die autorisierte E-Mail schützen. Den Audience-Wert berücksichtigen. Wenn die vorhandene Anwendung den neuen Host als zusätzliches Ziel unterstützt, denselben AUD verwenden. Andernfalls eine separate private Backend-Instanz für den neuen AUD einplanen. Die Audience des laufenden Stagings bleibt gültig.
2. `node staging/build.mjs --domain` erzeugt das Domain-Paket. Das Profil `staging/wrangler.security.toml` beschreibt den dedizierten Worker `alpine-eye-security-v135` und hat keine öffentliche Route. Nur dieses Profil im bestehenden Konto verwenden. Das alte Markenprofil mit Worker-Name `app` könnte im bestehenden Konto den Produktionsworker adressieren. Nach Anmeldung im bestehenden Konto und Kontrolle des Worker-Namens kann der geschlossene Kandidat mit `npx --yes wrangler@4.170.0 deploy --config staging/wrangler.security.toml` bereitgestellt werden. Dem Domain-Worker nach bestätigtem Access ausschliesslich `security.alpine-eye.com` als **Custom Domain** zuordnen. Cloudflare verwaltet dafür DNS und TLS. Apex und `app.alpine-eye.com` unangetastet lassen.
3. Im privaten Browserfenster ohne Anmeldung `/`, `/sw.js`, `/v135.webmanifest`, einen direkten Icon-Pfad, `/api/v135/staging/health` und Kamera-Proxy testen. Bei anonym ausgelieferten Inhalten die neue Route wieder entfernen und stoppen. Dann anmelden und die private API mit `ready:true` bestätigen.

## Verbindungen und Funktionsabnahme

- V135-API und LIVE VIEW verwenden relative Endpunkte auf dem App-Origin. Das Backend wird via privater Service Binding erreicht. Kameradaten kommen über einen authentifizierten Leseproxy von der bestehenden LIVE-VIEW-API. Diese benötigt dafür keine Änderung ihrer Browser-CORS-Konfiguration. Access und JWT-Signatur, Audience und Issuer bleiben wirksam. Die App ist im privaten Modus weiterhin auf Access angewiesen. Vor einer öffentlichen Freigabe muss die gewünschte Authentifizierung für öffentliche UI und private API separat festgelegt und getestet werden.
- Die separate ältere KI-Beta verwendet weiterhin eine harte Origin-Allowlist. Der neue Origin ist dort noch nicht aktiv. Soll die Beta auf der neuen Domain funktionieren, einen dedizierten, genehmigten Beta-Worker mit exakter Origin-Allowlist für `https://security.alpine-eye.com` und seinen bestehenden serverseitigen Schutzmechanismen vorbereiten. Den laufenden KI-Worker dafür nicht umkonfigurieren. V135-TRAVEL-REPORT nutzt dagegen bereits seine Same-Origin-API. E-Mail-Zustellung bleibt bis zur Freigabe deaktiviert. Der bestehende E-Mail-Text benötigt vor ihrer Aktivierung einen Link zur neuen Domain.
- PWA-Manifest, Icons, Startpfad und Service Worker verwenden relative URLs. Installation, Browserdaten und Push-Abos sind an den Origin gebunden. Auf dem iPhone vom neuen Host installieren, erneut bei Access anmelden, Push aktivieren und Zustellung auf dem Gerät bestätigen. Gespeicherte Berichte und Favoriten bleiben am bisherigen Host. Die bestehende Installation für den Rückfall behalten.
- Nach Access-Prüfung DE, EN, FR und IT sowie SOS, Checklisten, Reisehinweise, LIVE VIEW mit Winterthur und Rotem Turm, TRAVEL REPORT, SMART ALERT, Push und PWA auf der neuen URL prüfen. Kostenpflichtige KI-/Wetter-/E-Mail-Aufrufe nur im bereits freigegebenen Rahmen auslösen. Vor der öffentlichen Freigabe bei Fehlern ausschliesslich die neue Route entfernen und den alten Link weiterverwenden.

[Cloudflare Custom Domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/) · [Cloudflare Access](https://developers.cloudflare.com/workers/configuration/cloudflare-access/)
