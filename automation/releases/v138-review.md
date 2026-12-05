# ALPINE EYE SECURITY · V138-Freigabeübersicht

Der Review-Branch baut auf `privacy-notice-review` (`04f4471`) auf. Dieser
Stand enthält die laufende V138-Integration (`d588ad1`), den rechtlichen
Entwurf und die bisherigen Freigabeschalter. Die Änderungen dienen der
isolierten Prüfung.

| Bereich | Stand | Vor Freigabe offen |
| --- | --- | --- |
| LIVE TRACKER | Neun Standorte. Die drei bisherigen Einträge bleiben verfügbar. Der Worker-Adapter für Zürcher CC0-Sensorzählungen und sechs Hallenbäder verwendet Zeitstempel und Quellenzustände. Suche und Filter arbeiten lokal. | Echte CSV-Zeilen und Quellenzeit unter zulässigem Zugriff prüfen, dann einen authentifizierten End-to-End-Abruf vom Test-Worker abnehmen. Bei FORTYSEVEN technischen Datenvertrag und Erlaubnis einholen. |
| Header und Navigation | Unverändertes Logo. Die sichtbare V138-Angabe erscheint unter **Mehr → Einstellungen → Über ALPINE EYE SECURITY**. LIVE VIEW und AE INTELLIGENCE verwenden die vorhandenen Routen. | Übergabeprüfung auf physischem iPhone mit Safari und Brave sowie Android. |
| Tarifvergleich | Ausschliesslich FREE und PREMIUM. Der Kandidat zeigt keine Paketpreise oder weiteren Werbepakete. Die Kontaktfunktion unterstützt eine bestätigte geschäftliche Adresse. Es gibt keine Kaufschranke. | Geschäftliche Kontaktadresse und gegebenenfalls später die Angebotsdetails separat freigeben. |
| Datenschutz | Viersprachige Entwürfe. Der Ausnahmepfad ist lokal getestet und ausgeschaltet. | Persönliche Bestätigung aller Punkte aus [Datenschutz-Freigabe](../../legal/RELEASE.md). Nach Textfreigabe ausschliesslich den Datenschutzpfad freigeben. Anonymes HTTPS 200 und Access-Schutz für App, APIs und Nachbarpfade prüfen. |
| PANOMAX | Sechsseitiges deutsches/englisches Original identifiziert. | Erst nach anonymem HTTPS-Nachweis und bestätigten Betreiberangaben das unveränderte Originalformat ausfüllen und zur persönlichen Unterschrift liefern. |
| Sicherungen und Produktion | Es wurde kein Backup- oder Wiederherstellungstest, kein Datenbankexport, keine Änderung produktiver Daten und kein Deployment ausgelöst. | Pausierte Prüfungen bleiben aus. Freigabe des Gesamtstands erfolgt separat. |

Zur Datenkette, Bedeutung der Messwerte, weiteren Schweizer und
internationalen Quellen und Anfrage an den Betreiber siehe
[LIVE-TRACKER-Quellendokumentation](../../occupancy/README.md).

GitHub meldet einen erfolgreichen [geschützten V137-Workflow](https://github.com/sebastiansalomonsvoboda/smart-security-web/actions/runs/47357915589)
und einen erfolgreichen [V138-Testworkflow](https://github.com/sebastiansalomonsvoboda/smart-security-web/actions/runs/47377486057).
Die laufende produktive Version konnte aus dieser Umgebung nicht direkt
bestätigt werden. Der Cloud-Proxy hat die direkten HTTP-Aufrufe des
Produktionshosts, des Zürcher CSV-Feeds und der FORTYSEVEN-Website vor dem
Zielserver abgelehnt. Die beantragte Hostfreigabe lag ausserhalb der
veröffentlichten Cloud-Konfiguration.

Für die Auslieferungsprüfung den V138-Testbuild mit
`node staging/build.mjs --domain --enable-ai` erstellen. Ein Test der
anonymen Route mit aktiviertem Freigabeschalter im isolierten Fixture
verifiziert den Router, aber keinen produktiven HTTP-Status.

## Technischer Gesamtstand nach Prioritätenwechsel

PR #29 ist der Integrationsbranch. Der Vergleich mit dem Kandidaten
`6b6285c` bestätigt den Header ohne Badge, die Versions-Metadaten hinter der
Einstellungsanzeige, FREE/PREMIUM, den vorhandenen KI-Pfad und LIVE VIEW. Der
Kontaktbereich verwendet einen direkten Mail-Link unabhängig von Datenschutz
oder PANOMAX. Im Domain-Build setzt `ALPINE_PARTNER_EMAIL` ausschliesslich
eine ausdrücklich für Werbepartnerschaften bestätigte öffentliche Adresse.
Ohne Adresse zeigt der Bereich den Konfigurationshinweis. Es gibt keine
Pakete oder Tracking-Integration. Historische Entwicklung bleibt erhalten.

Der Adapter und die sechs Zürcher Standorte bleiben im Kandidaten. Der
Worker fragt die Messwerte nur bei explizitem
`V138_OCCUPANCY_FEEDS_ENABLED=true` ab. Ohne Freigabe zeigt die App den
Status und die offiziellen Quellenlinks, ohne externe Abrufe oder erfundene
Zahlen. Ein separater GitHub-CI-Job prüft die öffentliche CC0-CSV ohne
Cloudflare-Zugang oder Deployment. Ein erfolgreicher Abruf in CI ersetzt
keinen späteren angemeldeten Worker-Test. Die FORTYSEVEN-Anfrage steht
unverändert in der Quellenübersicht.

Datenschutz, PANOMAX und Backup sind pausiert. Die vier Browserentwürfe,
der abgeschlossene LIVE-Abgleich und das sechsseitige Original wurden
privat und bytegleich gesichert. Die öffentlichen Branches enthalten
weiterhin die bereits vorhandenen Entwürfe ohne die privaten Kontaktdaten.
Die pausierten Aufgaben sind keine technischen Freigabeschritte für dieses
Update. Die nicht freigegebenen neuen Datenabrufe bleiben ausgeschaltet.

Vor einer LIVE-Umschaltung den tatsächlich aktiven Worker und die bisher
aktiven Bindungen unmittelbar prüfen und die Rückfallversion festhalten.
Der letzte belegte lesende Lauf meldete Web-Version
`08c6dc1a-734b-49c0-a98d-a63657e88d5b` bei 100 Prozent und listete
`V138_AI_ENABLED` im LIVE-Web-Worker nicht. Der getrennte V138-Testbetrieb
hat den Online-Assistenten erfolgreich geprüft. Diese unterschiedlichen
Aktivierungsstände beibehalten. Die Anwesenheit des KI-Codes im Kandidaten
ist keine Freigabe für seine erstmalige Aktivierung in LIVE. Nach separater
LIVE-Freigabe nur den bestätigten Web-Stand ausliefern, ohne Änderungen an
D1, Access oder der Backup-Konfiguration. Danach anonymen Zugriffsschutz
und angemeldet Navigation, KI im bisherigen Modus und LIVE VIEW prüfen.
Bei Fehlern die zuvor erfasste Web-Version wieder aktivieren.

Zum letzten bestätigten LIVE-Profil gehört der Domain-Build ohne
`--enable-ai`. Das LIVE-Wrangler-Profil übernimmt keine neue KI-Variable
und keine neue KI-Bindung. Vor Verwendung mit der dann tatsächlich
aktiven LIVE-Konfiguration abgleichen. Der getrennte V138-Testbuild
mit KI bleibt verfügbar.
