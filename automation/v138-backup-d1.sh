#!/usr/bin/env bash
set -euo pipefail
umask 077

: "${CLOUDFLARE_ACCOUNT_ID:?Cloudflare account required}"
: "${CLOUDFLARE_API_TOKEN:?D1 read token required}"
: "${V138_BACKUP_RECIPIENT:?public backup recipient required}"
: "${V138_R2_BUCKET:?private R2 bucket required}"
: "${AWS_ACCESS_KEY_ID:?bucket-scoped R2 credentials required}"
: "${AWS_SECRET_ACCESS_KEY:?bucket-scoped R2 credentials required}"

[[ "$CLOUDFLARE_ACCOUNT_ID" =~ ^[0-9a-f]{32}$ ]]
# Accept a native age recipient or a dedicated SSH Ed25519 encryption identity.
native_recipient='^age1[0-9a-z]{58}$'
ssh_recipient='^ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAI[A-Za-z0-9+/]{43}$'
if [[ ! "$V138_BACKUP_RECIPIENT" =~ $native_recipient && ! "$V138_BACKUP_RECIPIENT" =~ $ssh_recipient ]]; then
  echo 'Expected one public age or SSH Ed25519 backup recipient without a comment.' >&2
  exit 1
fi
[[ "$V138_R2_BUCKET" == "alpine-eye-v138-backups" ]]
case "${1:-}" in
  alpine-eye-v138-test|smart-security-v135-staging) database="$1";;
  *) echo 'Database is outside the approved V138 backup scope.' >&2; exit 1;;
esac

[[ "$(stat -f -c %T /dev/shm)" == tmpfs ]]
scratch="$(mktemp -d /dev/shm/alpine-d1.XXXXXXXX)"
trap 'rm -rf -- "$scratch"' EXIT
export WRANGLER_SEND_METRICS=false AWS_DEFAULT_REGION=auto AWS_EC2_METADATA_DISABLED=true
endpoint="https://${CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com"
stamp="$(date -u +%Y%m%dT%H%M%SZ)"
destination="s3://${V138_R2_BUCKET}/${database}/${stamp}-${scratch##*.}.sql.age"
# Explicit config prevents Wrangler from resolving a database alias via a working tree.
printf 'name = "v138-d1-backup"\n' > "$scratch/wrangler.toml"
if ! env -u AWS_ACCESS_KEY_ID -u AWS_SECRET_ACCESS_KEY npx --yes wrangler@4.170.0   d1 export "$database" --remote --output "$scratch/backup.sql" --config "$scratch/wrangler.toml"   > "$scratch/d1.log" 2>&1; then
  echo 'D1 export failed. Check the database name and scoped D1 export permission.' >&2
  exit 1
fi
test -s "$scratch/backup.sql"
age --encrypt --recipient "$V138_BACKUP_RECIPIENT"   --output "$scratch/backup.sql.age" "$scratch/backup.sql"
rm -- "$scratch/backup.sql"
digest="$(sha256sum "$scratch/backup.sql.age" | cut -d ' ' -f 1)"
aws --endpoint-url "$endpoint" s3 cp "$scratch/backup.sql.age" "$destination" --only-show-errors
aws --endpoint-url "$endpoint" s3 cp "$destination" "$scratch/verified.age" --only-show-errors
cmp -s "$scratch/backup.sql.age" "$scratch/verified.age"
printf 'Encrypted backup verified for %s at %s. SHA-256 %s\n' "$database" "$stamp" "$digest"
