#!/usr/bin/env bash
set -euo pipefail
umask 077

: "${CLOUDFLARE_ACCOUNT_ID:?Cloudflare account required}"
: "${V138_BACKUP_RECIPIENT:?public backup recipient required}"
: "${AWS_ACCESS_KEY_ID:?bucket-scoped R2 credentials required}"
: "${AWS_SECRET_ACCESS_KEY:?bucket-scoped R2 credentials required}"

[[ "$CLOUDFLARE_ACCOUNT_ID" =~ ^[0-9a-f]{32}$ ]]
native_recipient='^age1[0-9a-z]{58}$'
ssh_recipient='^ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAI[A-Za-z0-9+/]{43}$'
if [[ ! "$V138_BACKUP_RECIPIENT" =~ $native_recipient && ! "$V138_BACKUP_RECIPIENT" =~ $ssh_recipient ]]; then
  echo 'Expected one public age or SSH Ed25519 backup recipient without a comment.' >&2
  exit 1
fi

case "${1:-}" in
  probe|alpine-eye-v138-test) target="$1";;
  *) echo 'Only the harmless probe and the isolated V138 test database are supported.' >&2; exit 1;;
esac

[[ "$(stat -f -c %T /dev/shm)" == tmpfs ]]
scratch="$(mktemp -d /dev/shm/alpine-d1.XXXXXXXX)"
trap 'rm -rf -- "$scratch"' EXIT
export WRANGLER_SEND_METRICS=false AWS_DEFAULT_REGION=auto AWS_EC2_METADATA_DISABLED=true
export AWS_CONFIG_FILE="$scratch/aws-config" AWS_SHARED_CREDENTIALS_FILE=/dev/null
printf '[default]\ns3 =\n    addressing_style = path\n' > "$AWS_CONFIG_FILE"
bucket=alpine-eye-secure-backups
endpoint="https://${CLOUDFLARE_ACCOUNT_ID}.eu.r2.cloudflarestorage.com"
stamp="$(date -u +%Y%m%dT%H%M%SZ)"
key="v138/$target/$stamp-${scratch##*.}.age"
r2() {
  env -u CLOUDFLARE_API_TOKEN aws --endpoint-url "$endpoint" s3api "$@"
}

# Read bucket usage before exporting. Stop for an unexpectedly large inventory.
r2 list-objects-v2 --bucket "$bucket" --no-paginate --max-keys 1000 --output json > "$scratch/list.json"
bytes="$(node --input-type=module -e '
  import {readFileSync} from "node:fs";
  const result=JSON.parse(readFileSync(process.argv[1],"utf8"));
  if(result.IsTruncated!==false || (result.Contents??[]).some(item=>!Number.isSafeInteger(item.Size)||item.Size<0)) {
    throw Error("R2 inventory could not be bounded; no backup uploaded.");
  }
  console.log((result.Contents??[]).reduce((bytes,item)=>bytes+item.Size,0));
' "$scratch/list.json")"
if (( bytes + 67108864 > 1000000000 )); then
  echo 'The backup bucket would exceed its 1 GB budget. No backup uploaded.' >&2
  exit 1
fi

if [[ "$target" == probe ]]; then
  printf 'ALPINE EYE V138 recovery key check. No customer data.\n' > "$scratch/input"
else
  : "${CLOUDFLARE_API_TOKEN:?D1 Edit token required for export}"
  printf 'name = "v138-d1-backup"\n' > "$scratch/wrangler.toml"
  if ! env -u AWS_ACCESS_KEY_ID -u AWS_SECRET_ACCESS_KEY -u AWS_SESSION_TOKEN \
    npx --yes wrangler@4.170.0 d1 export "$target" --remote \
    --output "$scratch/input" --config "$scratch/wrangler.toml" > "$scratch/d1.log" 2>&1; then
    echo 'D1 export failed. Check the database name and D1 Edit permission.' >&2
    exit 1
  fi
fi
test -s "$scratch/input"
age --encrypt --recipient "$V138_BACKUP_RECIPIENT" --output "$scratch/backup.age" "$scratch/input"
rm -- "$scratch/input"
if (( $(stat -c %s "$scratch/backup.age") > 67108864 )); then
  echo 'Encrypted backup exceeds its 64 MiB upload limit.' >&2
  exit 1
fi
digest="$(sha256sum "$scratch/backup.age" | cut -d ' ' -f 1)"
r2 put-object --bucket "$bucket" --key "$key" --body "$scratch/backup.age" > /dev/null
r2 get-object --bucket "$bucket" --key "$key" "$scratch/verified.age" > /dev/null
cmp -s "$scratch/backup.age" "$scratch/verified.age"
if [[ "$target" == probe && -n "${V138_PROBE_OUTPUT:-}" ]]; then
  install -m 600 -- "$scratch/verified.age" "$V138_PROBE_OUTPUT"
fi
printf 'Encrypted object verified: %s (SHA-256 %s)\n' "$key" "$digest"
