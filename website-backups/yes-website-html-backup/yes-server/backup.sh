#!/usr/bin/env bash
# Encrypted backup of the database and uploads. Run nightly from cron. See README.
set -euo pipefail
: "${DATA_DIR:?}" "${BACKUP_DIR:?}" "${BACKUP_PASSPHRASE_FILE:?}"
KEEP_DAYS=${KEEP_DAYS:-30}; STAMP=$(date -u +%Y%m%d-%H%M%S); TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
cd "$(dirname "$0")"
node -e "require('better-sqlite3')(process.argv[1]).backup(process.argv[2]).then(()=>process.exit(0))" "$DATA_DIR/yes.db" "$TMP/yes.db"
mkdir -p "$BACKUP_DIR"; chmod 700 "$BACKUP_DIR"; OUT="$BACKUP_DIR/yes-$STAMP.tar.gz.gpg"
GPG=(gpg --batch --yes --pinentry-mode loopback --passphrase-file "$BACKUP_PASSPHRASE_FILE")
tar -C "$TMP" -cf - yes.db -C "$DATA_DIR" uploads | gzip | "${GPG[@]}" --symmetric --cipher-algo AES256 -o "$OUT"
"${GPG[@]}" -d "$OUT" 2>/dev/null | tar -tz >/dev/null   # prove the backup can be decrypted and read
find "$BACKUP_DIR" -name 'yes-*.gpg' -mtime +"$KEEP_DAYS" -delete
[ -z "${BACKUP_UPLOAD_CMD:-}" ] || eval "$BACKUP_UPLOAD_CMD \"$OUT\""
echo "backup ok: $OUT"
