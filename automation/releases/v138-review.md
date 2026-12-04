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
