#!/usr/bin/env bash
# Consistent copy of the database and the photos, 30 kept. OL_BACKUPS chooses the folder.
set -euo pipefail
umask 077; cd "$(dirname "$0")/.."; D=${OL_BACKUPS:-$HOME/backups/openlife}; mkdir -p "$D"; F="$D/openlife-$(date +%F-%H%M%S)"
docker compose exec -T openlife node -e "const{DatabaseSync:D}=require('node:sqlite');const fs=require('node:fs');fs.rmSync('/data/backup.db',{force:true});new D('/data/openlife.db').exec(\"VACUUM INTO '/data/backup.db'\")" 2>/dev/null
tar -czf "$F.tar.gz.part" -C data backup.db media $(test -f data/secret.key && echo secret.key); rm -f data/backup.db; mv "$F.tar.gz.part" "$F.tar.gz"
ls -1t "$D"/openlife-*.tar.gz | tail -n +31 | xargs -r rm -f; echo "$F.tar.gz $(stat -c %s "$F.tar.gz")"
