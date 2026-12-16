#!/usr/bin/env bash
# Usage: scripts/restore.sh <file.dump> [media.tar]  — overwrites the DB (and media).
set -euo pipefail
cd "$(dirname "$0")/.."
dc() { docker compose --env-file .env.prod "$@"; }
dump=$(realpath "$1")
dc exec -T db pg_restore -U koon10 -d koon10 --clean --if-exists --no-owner < "$dump"
if [ -n "${2:-}" ]; then
  dc run --rm --no-deps -T --entrypoint tar app -C /app/media -xf - < "$2"
fi
echo restored
