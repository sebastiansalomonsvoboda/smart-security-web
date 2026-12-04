#!/usr/bin/env bash
# The key owner runs this offline with a downloaded test backup.
set -euo pipefail
umask 077
[[ $# -eq 2 && -f "$1" && -f "$2" ]] || {
  echo 'Usage: bash automation/v138-verify-restore.sh encrypted-backup.age local-identity-file' >&2
  exit 1
}
[[ "$(stat -f -c %T /dev/shm)" == tmpfs ]]
scratch="$(mktemp -d /dev/shm/alpine-restore.XXXXXXXX)"
trap 'rm -rf -- "$scratch"' EXIT
age --decrypt --identity "$2" --output "$scratch/restore.sql" "$1"
if ! sqlite3 -batch -bail -safe "$scratch/restore.sqlite" < "$scratch/restore.sql" > "$scratch/import.log" 2>&1; then
  echo 'Local SQL restore failed. Review the export format before a D1 restore.' >&2
  exit 1
fi
[[ "$(sqlite3 -batch -bail "$scratch/restore.sqlite" 'PRAGMA integrity_check;')" == ok ]]
tables="SELECT count(*) FROM sqlite_master WHERE type='table' AND name IN (
  'entitlements','usage','global_usage','report_cache','targets','events',
  'subscriptions','email_settings','deliveries','monitor_status','report_jobs');"
[[ "$(sqlite3 -batch -bail "$scratch/restore.sqlite" "$tables")" == 11 ]]
printf 'Offline restore verified. Integrity check and all 11 expected V138 tables passed.\n'
