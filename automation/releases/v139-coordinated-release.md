# V139 · Geschütztes Backend und Web

Der Lauf benötigt einen Reviewer im bestehenden Environment alpine-eye-protected. Der Validierungsjob erhält keinen Cloudflare-Token. Der geschützte Job prüft die vollständigen SHAs und wiederholt die Backend-Tests vor dem ersten Cloudflare-Zugriff.

## Reihenfolge und Rückfall

1. Beide aktiven Versionen, Laufzeit, Bindungen, vorhandene Schlüsseltypen und Rückfallversionen bestätigen. Der offizielle Host muss weiterhin sowohl bei den 27 vorgesehenen Besucherausnahmen als auch auf allen geprüften privaten Routen zur erwarteten Access-Anmeldung führen.
2. Beide Worker-Versionen ohne Traffic hochladen und Tag, Laufzeit und Bindungen prüfen. Erst danach das Backend aktivieren, Access erneut prüfen und dann das Web aktivieren.
3. Bei fehlgeschlagenem technischem Nachtest zuerst das Web und danach das Backend zurückschalten. Den vorherigen Traffic-Stand und die Access-Challenges anschliessend erneut prüfen. Fremde Aktivierungen werden nicht überschrieben.

Der Lauf setzt keine Access- oder Analytics-Regeln, führt keine D1-Migrationen aus und aktiviert keine öffentlichen Pfade. Cloudflare Analytics wird mit dem vorhandenen Token lesend geprüft. HTTP 403 bedeutet, dass der Abruf mit diesem Token abgelehnt wurde. Der effektive Status ist in der vorhandenen Eigentümeransicht zu bestätigen.

## Einmalige authentifizierte Abnahme nach erfolgreichem Release

[Geschützter LIVE-Einstieg in Chrome](https://security.alpine-eye.com/app)

Im selben Browserprofil einmal mit dem bereits berechtigten Konto A einen synthetischen KI-Reisebericht erstellen und speichern. Abmelden und prüfen, dass /app die Anmeldung fordert. Als B anmelden und prüfen, dass der Bericht fehlt. Danach als A erneut öffnen. Bestehende Ortssuche und Basisbericht werden nicht separat wiederholt. Für Analytics die wirksame Host-Regel ansehen und im angemeldeten Browser prüfen, ob ein Beacon gesendet wird. Der automatische Build- und API-Nachweis ersetzt diese Anmeldung nicht.

## Besuchermodus und Login-Name

Die [27 exakten Besucherausnahmen](https://github.com/sebastiansalomonsvoboda/smart-security-web/blob/dev/v139-travel-report-quality/automation/releases/v139-public-access.md#cloudflare-settings) sind vorbereitet. Der Kandidatentest prüft sämtliche Pfade, die eingeschränkten Methoden, Unterpfade und die private App. Aktuell soll jede Ausnahme am Edge weiterhin abgefangen werden. Erst nach erfolgreicher Sicherheitsabnahme und ausdrücklicher finaler Zustimmung den Public-Override-Satz anwenden. Danach mit dem bestehenden read-only Probe-Modus alle 27 öffentlichen Antworten sowie die privaten Access-Challenges prüfen.

Die historische Einrichtung in automation/cloudflare.mjs verwendete als eigenständigen Access-Anwendungsnamen ALPINE EYE Security V135. Die Prüfungen unterscheiden diesen Namen von der V139-Webanwendung. Die vorbereitete kosmetische Korrektur ist der versionslose Name ALPINE EYE SECURITY in der vorhandenen Self-hosted Access-Anwendung für security.alpine-eye.com. Den Namen getrennt von den Routenausnahmen überprüfen. App-ID, Audience, Issuer, Anmeldeverfahren, Richtlinien und Session-Dauer beim Speichern unverändert prüfen. App und Policy nicht ersetzen.

## Gemeinsamer Kandidat

Der neue Lauf ersetzt den vor seiner Freigabe beendeten Lauf 47678077049. Er umfasst gemeinsam die V139-KI-Korrektur, Kulturquellen für alle 150 unterstützten Reiseziele sowie Tagesmeldungen und Reiselage mit den kompakten Layouts. Der [eng begrenzte Zeitplan-Draft](https://github.com/sebastiansalomonsvoboda/smart-security-web/pull/31) gehört zur gemeinsamen Abnahme. GitHub wertet den Zeitplan erst auf dem Standardbranch aus. Es gibt keinen automatischen Default-Branch-Merge.

Die Workflow-Prüfung erfasst weder private Sitzungswerte noch Berichtsinhalte. Fehlende Live-AI-Konfiguration wird als Kennzeichen vor der ersten Mutation gemeldet. Eine aktuelle Prüfantwort des betroffenen angemeldeten Kontos kann der Review-Lauf erst mit einem autorisierten Browserkontext nachweisen.

### Nachprüfung für kompakte iPhone-Ansichten

Die Browserprüfung stoppte den vorigen Lauf vor der Reviewer-Freigabe. Tests der 320-Pixel-Ansicht hatten in Chromium und WebKit einen Überlauf auf der Startseite nachgewiesen. Der gemeinsame Kandidat enthält die Korrektur und prüft dieselben Viewports erneut.

Das vorhandene LIVE-Inventar vom 4. Dezember 2026 führte am privaten Backend keinen OPENAI_API_KEY auf. Dieser Befund ist historisch. Der geschützte Preflight liest die tatsächlich aktive Backend-Version erneut und meldet ausschliesslich das Vorhandensein von Schlüssel und Modell. Fehlt eine Bindung, stoppt der Lauf vor dem Upload. Es wird kein Schlüssel übertragen.
