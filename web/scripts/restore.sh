#!/usr/bin/env bash
# Usage: scripts/restore.sh <file.dump> [media.tar]  — overwrites the DB (and media).
set -euo pipefail
cd "$(dirname "$0")/.."
dump=$(realpath "$1")
docker compose exec -T db pg_restore -U koon10 -d koon10 --clean --if-exists --no-owner < "$dump"
if [ -n "${2:-}" ]; then
  docker compose run --rm --no-deps -T --entrypoint tar app -C /app/media -xf - < "$2"
fi
echo restored
