#!/usr/bin/env bash
# Usage: scripts/backup.sh [dir]  — DB dump + media tar, keeps 7 days.
set -euo pipefail
umask 077  # dumps hold customer leads
cd "$(dirname "$0")/.."
dc() { docker compose --env-file .env.prod "$@"; }
dir=${1:-./backups}; mkdir -p "$dir"; dir=$(cd "$dir" && pwd)
ts=$(date +%Y%m%d-%H%M)
dc exec -T db pg_dump -U koon10 -Fc koon10 > "$dir/koon10-$ts.dump"
dc run --rm --no-deps -T --entrypoint tar app -C /app/media -cf - . > "$dir/koon10-media-$ts.tar"
find "$dir" -name 'koon10-*' -mtime +7 -delete
echo "$dir/koon10-$ts.dump"
