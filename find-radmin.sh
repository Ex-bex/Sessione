#!/usr/bin/env bash
set -euo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$DIR"

if ! command -v node >/dev/null 2>&1; then
  echo "Ошибка: для автообнаружения требуется Node.js (https://nodejs.org)"
  exit 1
fi

exec node scripts/discover.js "$@"
