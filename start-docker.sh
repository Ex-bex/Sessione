#!/usr/bin/env bash
set -euo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$DIR"

export PORT="${1:-${PORT:-8080}}"
export HOST_NAME="$(hostname 2>/dev/null || echo localhost)"

RADMIN_LIST=""
LAN_LIST=""
if command -v hostname >/dev/null 2>&1; then
  for ip in $(hostname -I 2>/dev/null || true); do
    case "$ip" in
      26.*) RADMIN_LIST="${RADMIN_LIST:+${RADMIN_LIST},}${ip}" ;;
      127.*|172.17.*|172.18.*|*:* ) ;;
      *) LAN_LIST="${LAN_LIST:+${LAN_LIST},}${ip}" ;;
    esac
  done
fi

export HOST_RADMIN_IPS="$RADMIN_LIST"
export HOST_LAN_IPS="$LAN_LIST"

docker compose up -d --build

echo "=============================================================="
echo "  Sessione Prep запущен в Docker!"
echo "  Локально:        http://localhost:${PORT}"
echo "  По имени хоста:  http://${HOST_NAME}:${PORT}"
if [ -n "$HOST_RADMIN_IPS" ]; then
  IFS=',' read -ra RIPS <<< "$HOST_RADMIN_IPS"
  for rip in "${RIPS[@]}"; do
    echo "  Radmin VPN:      http://${rip}:${PORT}"
  done
fi
if [ -n "$HOST_LAN_IPS" ]; then
  IFS=',' read -ra LIPS <<< "$HOST_LAN_IPS"
  for lip in "${LIPS[@]}"; do
    echo "  Локальная сеть:  http://${lip}:${PORT}"
  done
fi
echo "  Остановка:       docker compose down"
echo "=============================================================="
