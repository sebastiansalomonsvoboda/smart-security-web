# V139 · Travel Report

## Arbeitsplan und Status

- [x] Ausgangsstand und Produktionspfad erfassen.
- [x] Entwicklungszweig vom ausgelieferten Web-Commit abzweigen und Git-Ausgangsstände sichern.
- [x] Bericht, Datenqualität und Quellen verbessern.
- [x] Fehlerfälle und mobile Berichte automatisiert prüfen.
- [x] Änderungen als [Draft-PR #30](https://github.com/sebastiansalomonsvoboda/smart-security-web/pull/30) vorlegen.
- [ ] Authentifizierte Abnahme und Produktionsfreigabe durch den Betreiber.

## Ausgangsstand

Der geschützte GitHub-Lauf [47573207932](https://github.com/sebastiansalomonsvoboda/smart-security-web/actions/runs/47573207932) meldete Web-Commit `7a849e4ba8420195c5028f08523cea56b399c724` auf Worker-Version `249a28cb-e4b5-48b6-8b68-9d17f5cff2a6` mit 100 % Traffic hinter Access. Die Rückfallversion aus diesem Lauf ist `d65e8649-72d7-4201-ad9a-008be27f0b6c`. Der vorausgehende lesende [Diagnoselauf](https://github.com/sebastiansalomonsvoboda/smart-security-web/actions/runs/47551382714) dokumentiert Backend `alpine-eye-security-api-v135` unter Version `2ea5db18-9e97-414c-aa36-258b9c9efcdf` mit 100 % Traffic zum Prüfzeitpunkt. Die Cloudflare-Telemetrie lieferte dort HTTP 403.

Der Web-Release wird unabhängig von `main` ausgeliefert. Dieser Entwicklungszweig soll gegen `v139-public-visitor-access` geprüft werden. Der geschützte Produktionsworkflow läuft auf dem dafür vorgesehenen Automationszweig und benötigt weiterhin die Reviewer-Freigabe.

## Rückfall

Vor einer späteren Veröffentlichung aktive Worker-Version, Traffic, Service Bindings und Schutzbaseline nochmals lesend bestätigen. Die dabei ermittelte aktive Web-Version als unmittelbare Rückfallversion festhalten. Bei fehlerhafter Abnahme im geschützten Release-Prozess auf genau diese Version zurückschalten und Access, Traffic sowie Bindings erneut prüfen. Dieses Arbeitspaket benötigt keine Migration.

## Änderungen und Datenquellen

- Das Formular erstellt den Basisbericht unabhängig von der KI. Die KI-Rückmeldung unterscheidet Anmeldung, bestätigte fehlende PREMIUM-Berechtigung, Kontingent und sonstige Ablehnung. Unterkunft und Freitext bleiben ausserhalb der KI-Anfrage. Der Backend-Code verlangt für Bericht und Wetter die serverseitige PREMIUM-Berechtigung. Ein HTTP 403 allein beweist die Ursache für ein bestimmtes Konto nicht.
- Wetter prüft die gelieferten Tage und kennzeichnet Teilabdeckung, fehlende Prognosen und Fehler. Ohne verfügbare Prognosedaten gibt es für London einen direkten Link zur amtlichen Vorhersage. Das vorhandene Open-Meteo-Backend benötigt weiterhin die bisherige Freigabe und Anbieterkonfiguration.
- London erhält den amtlichen regionalen [Met-Office-Warnfeed](https://weather.metoffice.gov.uk/guides/rss) hinter der vorhandenen privaten Feed-Route. Meldungen und direkte Originallinks werden nur bei auswertbarem Feed angezeigt. Ein Fehler ist keine Entwarnung. Der Feed ist eine Momentaufnahme für London und Südostengland, keine Vorhersage für spätere Reisedaten.
- London erhält [TfL-Richtwerte](https://content.tfl.gov.uk/taxi-fare-card-2026.pdf) für Heathrow–Innenstadt, [Ubers individuelle Preisschätzung](https://www.uber.com/global/en/price-estimate/), [NHS-Notaufnahmen](https://www.nhs.uk/nhs-services/urgent-and-emergency-care-services/find-urgent-and-emergency-care-services/), [St Thomas’ Hospital](https://www.guysandstthomas.nhs.uk/our-services/emergency-department), [britische Notrufnummern](https://www.gov.uk/guidance/999-and-112-the-uks-national-emergency-numbers) und [Verhaltenshinweise für die U-Bahn](https://www.visitlondon.com/traveller-information/getting-around-london/london-tube). Für andere Reiseziele bleiben fehlende Datensätze sichtbar. Es gibt keine globale Krankenhaus- oder Tarifdatenbank.
- Die lokale Meldungsliste verwendet die publizierte Auswahl, wenn verfügbar, und den mitgelieferten Stand als Rückfall. Sie filtert auf jüngste Veröffentlichungen und den Ortsnamen als eigenes Wort, entfernt Duplikate und kennzeichnet den Ortsbezug per Schlagzeile. Die Liste belegt keine Vollständigkeit und keine fehlende Gefahr.
- Der Bericht scrollt nach der Erstellung zur Überschrift. Webcam-Vorschauen beanspruchen weniger Platz. Vier Sprachen, bestehende Verschlüsselung und stabile Pfade bleiben berücksichtigt.

## Infrastruktur und Grenzen

| Repository | `main` bei Prüfung | Befund |
| --- | --- | --- |
| smart-security-web | `eb16d9b` | Enthält V134.3, GitHub Pages liest `main`. Geschützte V139-Domain nutzt einen separaten Workflow. |
| smart-security-ai | `d1c853f` | Privates Intelligence-Service-Binding. Die tatsächliche Kontoberechtigung und die LIVE-Anbieter-Konfiguration waren nicht lesend überprüfbar. |
| smart-security-android | `88dec00` | Android-Test- und Release-Workflow vorhanden. Keine Änderung am Android-Code und kein Test auf einem echten Gerät. |
| smart-security-liveview | `f9c4791` | Separate LIVE VIEW-Seite über GitHub Pages auf `main`. |
| smart-security-liveview-api | `58492b5` | Separate produktive und Staging-Wrangler-Konfiguration. Die private Web-Route verwendet den bestehenden Kamera-Host. Direkte API-Antwort meldet `v134.1`, die Worker-UUID war nicht auslesbar. |

Die Web-, Backend- und Automations-Git-Bundles sind lokal geprüft. Die Backend-Sicherung hält den lokalen V138-Zweig `18141ec` fest. Die im Cloudflare-Protokoll belegte Backend-Version ist separat oben dokumentiert. Die Werkzeuge lesen keine produktiven Datenbanken. Für die spätere Abnahme sind der echte Zugriff mit einem autorisierten Konto, die zugehörige PREMIUM-Berechtigung, Wetter- und KI-Antworten sowie ein realer Gerätetest zu verifizieren.


## Lokale und lesende Prüfungen

- Web-Regression mit Chromium: 41 bestanden, 2 übersprungen (WebKit). Desktop, iPhone-, Android- und Tablet-Viewports sowie DE, EN, FR und IT. Die Testdaten decken Zürich–London, die KI-Antworten 200 und 403, eine teilweise Wetterprognose, lange Reisezeiträume, Quelle und Fehlerfall beim Warnfeed, verschlüsseltes Speichern, Löschen und Wiederöffnen ab. Teilen, Drucken, PDF, LIVE VIEW, AE INTELLIGENCE-Oberfläche, SMART ALERT, Sitzungswechsel, Datenschutz und Cache-Aktualisierung laufen als lokale Regression mit Fixtures.
- Backend-Regression: 19 bestanden im lokalen Quellstand `18141ec`.
- Geschützter Build, Build-Fingerabdrücke, exakt 27 bestehende öffentliche Pfade, unveränderte Kopie des SVG-Masters und Wrangler 4.170.0 Dry-Run bestanden.
- Lesende HTTP-Prüfung: Die alte SMART SECURITY-App antwortete mit HTTP 200 und sichtbarem V134.3. Die separate LIVE VIEW API antwortete mit HTTP 200 und Anbieterliste. Bei 10 km lieferte sie 8 Einträge in Winterthur einschliesslich Roter Turm, 50 in London und 9 in New York. Das prüft die separate API direkt, ohne Zugriff auf den geschützten Web-Worker.
- Der Netzwerkproxy blockierte den direkten Abruf der geschützten ALPINE EYE-Domain. Authentifizierte LIVE-Anmeldung, reale Kontoberechtigung, tatsächliche KI-Anfrage, LIVE-Open-Meteo-Prognose, physische Mobilgeräte und Web Analytics sind damit noch nicht abgenommen. Die automatisierte Prüfung des Kandidaten geschieht im [Entwicklungsworkflow](https://github.com/sebastiansalomonsvoboda/smart-security-web/actions/runs/47592482118).


## Externe Abnahme des Entwicklungszweigs

- Der [erste GitHub-Lauf](https://github.com/sebastiansalomonsvoboda/smart-security-web/actions/runs/47592482118) bestand die Browser- und Build-Prüfung. Der amtliche Warnfeed antwortete mit HTTP 301. Der [zweite Quellenbefund](https://github.com/sebastiansalomonsvoboda/smart-security-web/actions/runs/47592773819) bestätigte, dass der Redirect zum exakt gleichen Feed-Pfad auf `www.metoffice.gov.uk` führt und die Folgeantwort HTTP 200 liefert. Diese Antwort meldet den MIME-Typ `application/atom+xml`, enthält aber nachweislich einen RSS-Container.
- Der Adapter akzeptiert ausschliesslich den geprüften HTTPS-Hostwechsel, den amtlichen Pfad und ein XML-Format mit RSS-Container. Die [echte Quellenprüfung](https://github.com/sebastiansalomonsvoboda/smart-security-web/actions/runs/47592840573) war erfolgreich. Die in der UI sichtbaren Warnmeldungen selbst wurden mit einer Testwarnung geprüft. Die Quellenprüfung vermeidet personenbezogene Informationen und verwendet keine Cloudflare-Zugangsdaten.

## Phase 2 · Authentifizierte und internationale Abnahme

### LIVE-403

Die bisherige lesende Telemetrieabfrage erhielt selbst HTTP 403. Ein aktueller eigener Zugriff auf beide ALPINE-EYE-Hosts scheiterte im Workspace bereits am Netzwerkproxy. Beides liefert keinen Nachweis zum 403 des betroffenen Nutzers. Die Backend-Implementierung unterscheidet `origin`, `human_identity_required` und `premium_required` mit HTTP 403. Fehler bei JWT-Signatur, Issuer, Audience oder Laufzeit werden als `unauthenticated` mit HTTP 401 beantwortet, sofern die Anfrage das Backend erreicht. Ein Access-Redirect entsteht hingegen vor dem Worker. PREMIUM hängt an der verifizierten Identität im vorhandenen Berechtigungsspeicher.

Auf dem LIVE-Host liest der [Abnahmetest](../v139-travel-acceptance.browser.js) nur den Access- und Entitlement-Status. Auf dem isolierten Testhost sendet er nach bestätigtem PREMIUM zwei synthetische Requests an das bestehende Report- und Wetter-Backend. Er gibt weder Benutzer-ID noch Text, Authentifizierungsheader oder Reisedaten aus. Ein Cache-Treffer gilt bei der ersten Abnahme allein nicht als neuer KI-Aufruf. Bei nachgewiesenem Berechtigungsfehler prüft der Betreiber die bestehende Zuordnung für das betroffene Konto im richtigen Environment. Es gibt keine automatische Hochstufung.

### Datenquellen

Der Entwicklungsworkflow prüft alle zehn vorgegebenen Städte über die bestehenden Open-Meteo- und Photon-Geocoder mit Land und Koordinaten. Er prüft auch, ob der mitgelieferte Datenstand einen verifizierten Notruf, nationale Reisehinweise und einen Nachrichteneintrag je Land enthält. Ein vorhandener Nachrichteneintrag ist kein Nachweis einer lokalen Meldung. Ausgabe und Wetter-Nachweis stehen in der Zusammenfassung des Entwicklungsworkflows.

US-Zielorte verwenden zusätzlich die amtlichen NWS-Warnungen nach Ortskoordinate über den vorhandenen geschützten Feed-Pfad. Die Behörde erhält nur die auf drei Nachkommastellen gerundete Zielkoordinate und keine Sitzungsdaten. Für andere bisher nicht direkt angebundene Regionen verweist der Bericht auf die amtliche Warnübersicht der WMO. Die bestehenden nationalen Reisehinweise werden auch unter medizinischer Versorgung und lokalen Gepflogenheiten verlinkt. Das ergänzt London um länderübergreifende, nachvollziehbare Quellen. Lokale Klinikregister und zuschlagsabhängige Fahrpreise sind ausserhalb der bereits geprüften Londoner Referenzdaten noch nicht systematisch angebunden.

### Geschützte Geräteabnahme

1. Die zuständige Person pinnt den geprüften Kandidaten für den bestehenden geschützten Test-Release. Verwende `node staging/build.mjs --domain --private-travel-test` und `staging/wrangler.v139-travel-test.toml` nur für `alpine-eye-security-v138-test`. Der Build enthält keine Besucherdatei. Verwende einen eigenen Test-Verschlüsselungsschlüssel und ein bereits korrekt berechtigtes Testkonto. Produktionsschlüssel und produktive Datenbanken sind dafür nicht erforderlich.
2. Vor Aktivierung im bestehenden geschützten Prozess `node automation/v139-travel-cloud-preflight.mjs` ausführen. Das Skript prüft nur lesend Test-Worker, Test-Service-Binding, Bindungstypen, anonyme Access-Challenges, Rollback-Version und Web-Analytics-Inventar. `workers.dev` und Previews müssen deaktiviert sein. Eine anonyme Anfrage auf den Testhost muss nach der Aktivierung wieder die Access-Anmeldung fordern.
3. Auf dem Testhost [die Abnahmeseite](https://v138-test.alpine-eye.com/travel-acceptance.html) öffnen und einmal «Prüfung starten» wählen, sobald der Test-Kandidat bereitgestellt ist. Erwartet werden Access 204, PREMIUM, ein neuer KI-Text sowie ein numerischer Wettertag. Auf iPhone Safari und Android Chrome jeweils den synthetischen Bericht Zürich–London erstellen und einmal speichern, abmelden, wieder anmelden und erneut öffnen. Wenn ein zweites autorisiertes Testkonto bereitsteht, muss der Bericht dort fehlen. Den Test mit Return nach Offline und einem Standort ausserhalb Londons abschliessen. Keine personenbezogenen Reisedaten für die Abnahme nutzen.

### Web Analytics und Rollback

Der Build bindet keinen Analytics-Beacon ein. Accountseitig injizierte Cloudflare Web Analytics, deren Hostregeln sowie Einwilligungs- und Datenschutzhinweise sind separat am tatsächlichen Netzverkehr und im Dashboard zu prüfen. Im privaten Browser die Netzwerkliste für Gast und angemeldete Ansicht auf `static.cloudflareinsights.com` und `/cdn-cgi/rum` kontrollieren. Falls ein Beacon erscheint, nur Host, Pfad, Zeitpunkt und den wirksamen Schalter dokumentieren, ohne Cookies, Inhalte oder IDs zu übernehmen.

Vor der Testaktivierung die eine aktive Test-Worker-Version, ihr Routing und das Test-Backend festhalten. Bei unerwarteter anonymer Erreichbarkeit, Binding-Abweichung oder Fehler in der Testabnahme sofort auf genau diese Version zurückrollen und alle Access-Challenges erneut prüfen. Ein späterer Produktionsrelease hat eine separate Freigabe, frische Produktionsbaseline und eigenen Rollback. Der vorliegende Entwicklungsworkflow besitzt weder Cloudflare-Schreibrechte noch eine Deployment-Aktion.

## Nach Release #22 · verbleibende Abnahme

Der persönliche LIVE-Test auf dem iPhone bestätigt Zürich–London und den Basisbericht bei beiden KI-Schalterstellungen. Der KI-Schalter allein belegt keine generierte Empfehlung.

Der [geschützte Test-Backend-Lauf](https://github.com/sebastiansalomonsvoboda/smart-security-web/actions/runs/47598899717) enthält die Korrektur für D1-Zählwerte. D1 kann Änderungen aus Quota-Triggern mitzählen. Die frühere Prüfung auf genau eine Änderung konnte dadurch erfolgreiche Reservierungen und Abschlüsse als Fehler behandeln. Der [separate OpenAI-Test](https://github.com/sebastiansalomonsvoboda/smart-security-web/actions/runs/47602247261) erzeugte einen echten Text ohne Wiederholung. Er lief auf dem isolierten Test-Backend und war kein authentifizierter Konto-End-to-End-Test. Die Produktionsbaseline wurde dort mit Web `249a28cb-e4b5-48b6-8b68-9d17f5cff2a6` und Backend `2ea5db18-9e97-414c-aa36-258b9c9efcdf` dokumentiert. Der tatsächliche Fehlergrund der betroffenen LIVE-Sitzung bleibt offen. Der Backend-Kandidat übernimmt die Trigger-Korrektur und einen begrenzten Wiederholungsversuch bei gekappten OpenAI-Ausgaben. Der einmalige Test-Cron ist aus dem Kandidaten entfernt.

Der [geschützte Test-Web-Lauf](https://github.com/sebastiansalomonsvoboda/smart-security-web/actions/runs/47646913577) meldete Version `0e040e76-8c07-4909-bcfb-8a50705b0a91`, neun geschützte anonyme Pfade und verfügbare verschlüsselte Testspeicherung. Rollenwechsel, gespeicherte Berichte und angemeldete Analytics auf realen Browsern stehen weiterhin aus. Der Analytics-Inventarabruf erhielt HTTP 403. Die Browser-Diagnose kann jetzt zusätzlich ein HTML-Merkmal und einen im aktuellen Tab beobachteten Beacon erkennen. Eine leere Netzwerkliste ersetzt keine Prüfung der wirksamen Dashboard-Regel.

London-Hinweise stammen aus der [U-Bahn-Etikette](https://www.visitlondon.com/traveller-information/getting-around-london/london-tube) und dem [Trinkgeldleitfaden](https://www.visitlondon.com/traveller-information/essential-information/money/tipping) der offiziellen Tourismusorganisation Visit London. Der Hinweis zur Servicegebühr benötigt keine KI.

**Kompakte Geräteabnahme.** In einem Browserprofil mit zwei bereits autorisierten Testkonten anmelden. Konto A erstellt einen synthetischen Bericht mit frischer KI-Antwort, speichert ihn und öffnet ihn nach Neuladen erneut. Abmelden und prüfen, dass `/app` die Anmeldung fordert. Konto B darf den Bericht nicht sehen. Nach Rückkehr zu A muss er noch vorhanden sein. Auf iPhone und Android mindestens die Erstellung und das Wiederöffnen prüfen. Analytics im Dashboard und den Netzverkehr im angemeldeten Tab prüfen, inklusive einer Navigation weg von der Seite. Vor jeder späteren Worker-Aktivierung alte Web- und Backend-Version, vollständiges Routing und Bindungen erfassen und bei Fehlern ausschliesslich auf die jeweilige vorherige Version zurückschalten. Kein D1-Export und keine Wiederherstellung der pausierten Datensicherung.

## Gemeinsamer Kandidat nach dem iPhone-Test Zürich–Paris

Der iPhone-Test vom 6. Dezember 2026 um 18:31 Uhr MEZ belegt eine weiterhin fehlende KI-Empfehlung und eine leere Kultursektion auf dem zu diesem Zeitpunkt ausgelieferten Stand. Der frühere [koordinierte Lauf 47678077049](https://github.com/sebastiansalomonsvoboda/smart-security-web/actions/runs/47678077049) wurde vor der Aktivierung beendet, damit die Änderungen gemeinsam geprüft werden können. Letzter unabhängig protokollierter Produktionsstand ist Web 249a28cb-e4b5-48b6-8b68-9d17f5cff2a6 und Backend 2ea5db18-9e97-414c-aa36-258b9c9efcdf. Der neue gesicherte Ablauf liest beide Traffic-Stände vor jeder Änderung erneut. Die frühere echte OpenAI-Generierung erfolgte ausschliesslich auf dem isolierten Test-Backend. Für die betroffene LIVE-Sitzung bleibt die konkrete Antwort des authentifizierten Requests unbekannt.

- Tagesmeldung zeigt eine belegte globale Meldung. Amtliche USGS-Ereignisse werden bevorzugt, relevante weltweite Medienmeldungen mit Quelle bleiben eine Ausweichmöglichkeit. Eine zweite, passende Meldung verwendet die bestätigte Region oder die aktuelle Länderauswahl. Die vorhandene GPS-Einwilligung wird wiederverwendet. Die Meldungslogik versendet keine GPS-Koordinaten.
- Reiselage zeigt bis zu drei relevante Landesmeldungen in einer kompakten Gruppe. Veröffentlichungszeit und Abrufstatus sind getrennt. Der manuelle Abruf beginnt sofort. Bei Ausfall bleiben gültige letzte Meldungen mit ihrem ursprünglichen Datenstand erhalten. Die Seite unterscheidet eine Prüfung des veröffentlichten Snapshots vom authentifizierten Live-Abruf.
- Der GitHub-Zeitplan für den gemeinsamen Länder- und Weltsnapshot ist auf sechs Durchläufe täglich vorbereitet. GitHub kann geplante Läufe verzögert starten. Der bestehende Collector wird erst dann tatsächlich alle vier Stunden eingeplant, wenn der enge Workflow-PR auf dem Standardbranch freigegeben ist. Bis dahin bleibt der bestehende Sechs-Stunden-Takt aktiv. Der Kandidat nutzt weiterhin den vorhandenen Feed.
- Der Reisebericht bietet für alle 150 unterstützten Länder und Gebiete eine direkt zugeordnete amtliche Kultur- und Gesetzesreferenz, selbst wenn der Advisory-Feed ausfällt. Konkrete lokale Hinweise sind für Paris und London belegt. Die Texte werden nicht mit KI erzeugt.
- Der Besucher-Build aktualisiert die öffentliche Snapshot-Datei über dieselbe bestehende Route /news.json. PRIVATE APIs, Login-Fluss, Verschlüsselung und die 27 vorgesehenen öffentlichen Pfade bleiben an den bestehenden Schutz gebunden. Die öffentliche Freischaltung bleibt NO-GO.

## Gebündelter Kandidat nach der iPhone-Abnahme 19:24–19:29 MEZ

Der [vorherige kombinierte Lauf](https://github.com/sebastiansalomonsvoboda/smart-security-web/actions/runs/47684446818) wurde vor dem geschützten Deployment abgebrochen. Seine Tests beziehen sich auf den früheren Entwicklungskandidaten. Der koordinierte Release liest den Produktionsstand erneut und verlangt verfügbare Rückfallversionen, bevor er Cloudflare verändert.

- Die Startseite nutzt zwei kompakte Meldungszeilen, wenn ein regional passender Treffer vorliegt. Der flache Banner unter «Beliebte Tipps» verwendet eine lokale Designfläche. Die Produktionsvorschau enthält keine Kontaktadresse, externe Werbung oder Tracking.
- Reiselage sucht zuerst nationale und lokale Treffer, dann bestätigte Regionen, weitere Sprachen, einen Zeitraum von bis zu sieben Tagen und bei Faro, Lusaka und Winterthur zusätzlich ausgewählte amtliche Domains. Überschriften ohne belastbare Ortszuordnung werden nicht als lokal ausgewiesen. Unbedeutende Erdbeben ohne erkennbare Auswirkungen werden herausgefiltert. Amtliche Reisehinweise können freie Zeilen füllen. Sind weniger als drei verifizierte Einträge verfügbar, bleibt die Liste kürzer.
- Der Layouttest füllt die Startseite mit zwei Meldungen und die Reiselage mit drei Meldungen. Er prüft Faro, Lusaka, Winterthur und Tokio sowie den Fehlerzustand beim Aktualisieren. Die synthetischen Überschriften dienen der Layout- und Geografieprüfung. Die vernetzte CI kontrolliert separat die tatsächliche Geokodierung für Faro und Lusaka. Fehlende Übersetzungen sind als Original gekennzeichnet.
- Offene Seiten prüfen News alle vier Stunden und beim nächsten Sichtbarwerden. Der separate [Zeitplan-PR #31](https://github.com/sebastiansalomonsvoboda/smart-security-web/pull/31) enthält die Änderung für den serverseitigen Vier-Stunden-Lauf. Die Änderung ist abtrennbar und wurde noch nicht auf dem Standardbranch aktiviert.

## KI-Befund zum LIVE-Test vom 6. Dezember 2026 um 19:40 MEZ

Der auf dem iPhone bestätigte V138-Test verwendete den geschützten Testhost. Sein Web-Build aktivierte die private Beta. Die Web-Konfiguration für den V138-LIVE-Release und der V139-Besucher-Build lieferten die Chat-Oberfläche ohne Online-Formular aus. Das erklärt den Offline-Modus unabhängig vom OpenAI-Zustand. Reiseempfehlungen verwenden einen separaten Endpunkt mit serverseitiger PREMIUM-Prüfung. Im betroffenen LIVE-Konto bleibt der Status bis zur authentifizierten Prüfung offen. Ein früheres Inventar meldete eine fehlende OpenAI-Bindung. Der geschützte Release prüft den aktuellen Zustand erneut, bevor er eine Worker-Version hochlädt oder aktiviert.

Der neue Kandidat nutzt im angemeldeten Bereich die vorhandene INTELLIGENCE-Service-Bindung für Safety-Bot, AE INTELLIGENCE und Reisebriefing. Er verwendet denselben OpenAI-Anbieter und das bestehende Secret des privaten ALPINE-EYE-Backends. Die Gästeansicht bleibt offline. Eine erkennbare Einwilligung, verifizierte Identität, Same-Origin-Zugriff und begrenzte kontobezogene Nutzung sind erforderlich. Die PREMIUM-Prüfung für KI-Reiseberichte bleibt bestehen. Es gibt keine D1-Migration und keine Speicherung der Chat-Eingaben im Backend. Die Diagnose protokolliert nur Fehlerkategorien oder Statuscodes.

Der Reisebericht verwendet zusätzlich den geografischen Meldungsfilter und führt zum offiziellen Uber-Preisrechner, soweit dieser eine Fahrt anbietet. Ausserhalb belegter Tarifregionen werden keine Zahlen geschätzt. Ausserhalb verifizierter Anbieterabdeckung bleiben amtliche Verweise oder ein transparenter Fehlstatus sichtbar. Ein erfolgreicher Test mit simuliertem Anbieter, ein grüner Health-Status oder eine erfolgreiche Geokodierung zählen nicht als echte KI-Abnahme.
