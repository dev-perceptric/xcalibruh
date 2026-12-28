#!/usr/bin/env bash
# Saves the whole database to /docker/xcalibruh/backups and keeps the last 7 days. Runs every night and before each
# update. These copies are on the same server and hold customer data: copy them somewhere else too before launch.
# Back: get a shell in the database with `docker exec -i xcalibruh-db-1`, then pg_restore -U supabase_admin -d postgres --clean --if-exists < file
set -euo pipefail
. "$(dirname "$(readlink -f "$0")")/lib.sh"
umask 077
mkdir -p "$DIR/backups"
f=$DIR/backups/$(date -u +%Y-%m-%d-%H%M%S).dump
dc exec -T db pg_dump -U supabase_admin -d postgres -Fc > "$f.part" || { rm -f "$f.part"; die "the backup failed"; }
[ "$(stat -c %s "$f.part")" -gt 20000 ] || { rm -f "$f.part"; die "the backup is empty"; }
mv "$f.part" "$f"
find "$DIR/backups" -name '*.dump' -mtime +7 -delete
