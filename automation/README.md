# Geschützte ALPINE EYE Deployments

Die Workflow-Definition liegt auf `v135-deployment-automation`. Ein Draft-PR gegen `v135-security-domain` startet den Validierungsjob ohne Secrets. Pushes ausschliesslich auf `v135-deployment-automation` stellen nach Reviewer-Freigabe den geschützten Runner für `check` bereit. Ein GitHub-PR-Merge mit regulärer Merge-Commit-Nachricht auf `v135-deployment-automation` stellt das geschützte Deployment zur Reviewer-Freigabe bereit. Dafür ist kein zusätzlicher Trigger-Commit nötig. Sonstige Pushes bleiben Leseprüfungen. Ein Push mit exakt der Commit-Nachricht `Request protected deployment to security.alpine-eye.com` stellt stattdessen das geschützte Deployment zur selben Reviewer-Freigabe bereit. Dafür ist kein Main-Merge nötig. Die optionale manuelle Ausführung über `workflow_dispatch` benötigt die Definition auf dem Default-Branch. Für Preflight und geschütztes Deployment wird der Push-Pfad verwendet. `main` bleibt unangetastet. Produktionsworker, bestehende DNS-Ziele und das Corporate Design bleiben ausserhalb des Ablaufs.

## Einmalige Einrichtung

In GitHub unter **Settings → Environments** das Environment `alpine-eye-protected` anlegen. Nur den geschützten Branch `v135-deployment-automation` zulassen und einen Reviewer verlangen. Secrets nur in diesem Environment anlegen. Kein Cloudflare-Schlüssel in Git, CLI-Ausgaben oder Chat.

| Typ | Name | Inhalt |
|---|---|---|
| Variable | `CLOUDFLARE_ACCOUNT_ID` | ID des bestehenden Cloudflare-Kontos |
| Variable | `ALPINE_EYE_ACCESS_ISSUER` | HTTPS-Team-URL der bestehenden Zero-Trust-Organisation |
| Secret | `ALPINE_EYE_ACCESS_EMAIL` | Autorisierte Test-E-Mail-Adresse |
| Secret | `ALPINE_EYE_CLOUDFLARE_TOKEN` | Autorisierter API-Token für genau dieses Konto und diese Zone |
| Secret | `ALPINE_EYE_BACKEND_READ_TOKEN` | Vorhandener oder neuer GitHub-Zugang mit **Contents: Read** ausschliesslich zum privaten Backend-Repo |

Den Cloudflare-Token unter **My Profile → API Tokens** als benutzerdefinierten Token anlegen oder einen vorhandenen mit denselben Rechten verwenden. Konto: **Workers Scripts Write**, **Access: Apps and Policies Edit**, **Access: Organizations, Identity Providers, and Groups Read**, **D1 Read**. Zone `alpine-eye.com`: **Zone Read**, **DNS Read**, **Workers Routes Edit**. Der Workflow verwendet eine Worker Custom Domain. Cloudflare erzeugt dazu DNS und TLS. Es werden keine separaten DNS-Schreibrechte, keine SSL-Schreibrechte und kein globaler Schlüssel benötigt. Cloudflare kann Namen für Rechte unterschiedlich als Write oder Edit anzeigen. Falls Wrangler für die Kontoermittlung einen HTTP-403 meldet, nur dann **Account Settings Read** für dieses Konto ergänzen.

[GitHub Environments](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments) · [Cloudflare-Token](https://dash.cloudflare.com/profile/api-tokens) · [Worker-Rollen](https://developers.cloudflare.com/workers/authorization/workers/) · [Cloudflare Custom Domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)

## Ablauf und Grenzen

1. **check** starten. Der Runner prüft lokal die App und den gepinnten Backend-Stand. Cloudflare-Preflight prüft die aktive Zone, das erforderliche Schema im vorhandenen Staging-D1-Ziel, Access-Team und öffentliche Signaturschlüssel, Hostname und DNS-Kollisionen. Neue Schreibrechte sind erst beim nächsten Schritt praktisch verifiziert.
2. **deploy** nach bestandenem Preflight starten. Der Runner legt bei Bedarf eine exakte E-Mail-Access-Anwendung an. Abweichende vorhandene Policies werden nicht überschrieben. Nach bestätigter Access-Regel veröffentlicht er die zwei dedizierten Worker mit abgeschalteten Entwicklungs- und Preview-URLs, bindet das vorhandene Staging-D1 und hängt nur den Zielhost an. Danach muss jeder anonyme Prüfpfad zur Access-Anmeldung der erwarteten Organisation führen. Bei unerwartetem Ergebnis schlägt der Job fehl. In diesem Fall keine Freigabe erteilen. Die Worker erzwingen zusätzlich JWT vor Auslieferung geschützter Inhalte.
3. Einmal mit der autorisierten E-Mail anmelden und mindestens Health, LIVE VIEW, PWA und Push auf dem Zielgerät abnehmen. Die App- und API-Versionen aus den Wrangler-Ausgaben für **rollback** aufbewahren. **rollback** validiert beide Versions-IDs im jeweiligen dedizierten Worker, setzt sie ohne erzwungenen Override auf 100 Prozent und wiederholt die Access-Prüfung. D1-Daten werden vom Worker-Rollback nicht zurückgesetzt. Die bestehende SMART-SECURITY-Produktion ist der unveränderte Rückfall. Der Workflow löscht keine Ressourcen und hat keinen Modus für öffentliche Freischaltung.

Es werden keine Datenbanken angelegt oder migriert. Die vorhandene Staging-Datenbank muss das V135-Schema enthalten. Die dedizierte API aktiviert keinen Cron. KI-Beta, OpenAI, Wetter und E-Mail bleiben ohne separate, genehmigte Konfiguration geschlossen. Der Workflow braucht keine kostenpflichtigen GitHub-Runner oder Cloudflare-Features. Für weitere Apps ein eigenes geprüftes Profil, eigene Worker und eine eigene GitHub-Concurrency-Gruppe anlegen. Die CLI und das API-Skript bilden die Basis. Keine Benutzerwerte unkontrolliert als Worker- oder Routennamen annehmen.

## Überprüfung vom 3. Dezember 2026

Die GitHub-API bestätigte das Environment, einen erforderlichen Reviewer, fehlenden Admin-Bypass und die exakte Branch-Freigabe für `v135-deployment-automation`. Der GitHub-Zugang erhält HTTP 403 bei der Auflistung der Environment-Secrets und -Variablen. Deren Vorhandensein wurde vom Betreiber bestätigt, ihre Gültigkeit und Rechte sind erst im geschützten Runner prüfbar. Die manuelle Workflow-API liefert vor der Aktivierung HTTP 404. Der direkte Cloudflare-Abruf aus der Entwicklungsumgebung ist blockiert.

Lokal bestanden elf gezielte Prüfungen, darunter die Ablehnung bei DNS-Kollision, fremdem Worker, fehlendem D1-Schema und fehlenden Access-Signaturschlüsseln. Die Cloudflare-Antworten dafür waren Test-Fixtures. Die tatsächliche Cloudflare-Access- und D1-Abnahme erfordert den Runner.

### Geschützter Runner 47127860784

GitHub bestätigt erfolgreichen Checkout, Node-Setup, den Abruf der gepinnten privaten Backend-Revision sowie den vollständigen Regressionsschritt. Der anschliessende Cloudflare-Preflight endete mit Exitcode 1. Die Check-Annotation enthielt keine Cloudflare-Fehlerdetails und der Download der Runner-Logs wurde vom Netzwerkproxy abgewiesen. Damit ist die Cloudflare-Ursache für diesen Lauf offen. Der Push-Pfad führte ausschliesslich `check` aus.

Kontrollierte Vorabfehler werden jetzt als GitHub-Annotation mit Prüfschritt und gegebenenfalls HTTP-Status und numerischem Cloudflare-Code ausgegeben. Umgebungswerte, Antworttexte und Zugangsdaten werden nicht ausgegeben. Zwölf lokale Schutz- und Preflight-Tests bestanden, einschliesslich des Tests für die bereinigte Annotation.

### Geschützte V138-Testumgebung

Der V138-Testlauf baut den gepinnten Web-Kandidaten und prüft die Deployment-Logik vor der GitHub-Reviewer-Freigabe. Die bestehenden geschützten Cloudflare-Secrets sind erst nach der Freigabe verfügbar. Der geschützte Job bündelt die Cloudflare-Leseprüfungen und das anschliessende Testdeployment in derselben Freigabe. Er prüft Zone, Worker-Routing, Access-Konfiguration und Signaturschlüssel, Zustand des privaten KI-Workers und D1-Zugriff. Bei einem abgewiesenen Lesezugriff endet der Lauf vor jeder Änderung.

Für V138 verwendet der Lauf das zusätzliche Environment-Secret `ALPINE_EYE_V138_D1_TOKEN` in `alpine-eye-protected`. Tokenumfang ist **Account → D1 → Edit** für genau das Konto mit `alpine-eye.com`. Die bestehende Cloudflare-Automatisierung und der vorhandene KI-Schlüssel bleiben unverändert. Die D1-Berechtigung gilt kontoweit. Der Workflow verwendet sie ausschliesslich für die separate Datenbank `alpine-eye-v138-test`, die er anhand des exakten Namens auswählt. Er legt sie nur bei Bedarf an und prüft ihr Schema vor Änderungen an Access und Worker-Routen.

Schreibrechte sind erst bei der tatsächlichen Cloudflare-Operation nachweisbar. Der Testhost wird erst nach Einrichtung und Verifikation seiner exakten Access-App angebunden. Der Lauf prüft danach die anonyme Weiterleitung. Die Anmeldung und eine echte Anbieterantwort sind separate Abnahmepunkte.
