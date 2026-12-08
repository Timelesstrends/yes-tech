#!/usr/bin/env bash
# Usage: BACKUP_PASSPHRASE_FILE=/path ./restore.sh backup.tar.gz.gpg /target/dir   (target must be empty; stop the server first)
set -euo pipefail
: "${BACKUP_PASSPHRASE_FILE:?}"; [ -d "$2" ] && [ -z "$(ls -A "$2")" ] || { echo "target must be an empty directory"; exit 1; }
gpg --batch --pinentry-mode loopback --passphrase-file "$BACKUP_PASSPHRASE_FILE" -d "$1" | tar -xz -C "$2"
echo "restored to $2 (yes.db and uploads/). Copy them into DATA_DIR."
