#!/usr/bin/env bash
set -euo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$DIR"

PORT="${1:-${PORT:-8080}}"
HOST="${HOST:-0.0.0.0}"

if command -v node >/dev/null 2>&1; then
  exec node scripts/server.js "$PORT"
fi

PYTHON_BIN=""
if command -v python3 >/dev/null 2>&1; then
  PYTHON_BIN="python3"
elif command -v python >/dev/null 2>&1; then
  PYTHON_BIN="python"
else
  echo "Ошибка: не найден ни node, ни python3. Установите Node.js или Python 3, либо запустите через Docker: docker compose up -d"
  exit 1
fi

PORT="$("$PYTHON_BIN" -c '
import socket, sys
start = int(sys.argv[1])
for p in range(start, start + 25):
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        if s.connect_ex(("127.0.0.1", p)) != 0:
            print(p)
            sys.exit(0)
print(start)
' "$PORT")"

URL="http://localhost:${PORT}/"

"$PYTHON_BIN" -m http.server "$PORT" --bind "$HOST" >/dev/null 2>&1 &
SERVER_PID=$!

cleanup() {
  if kill -0 "$SERVER_PID" >/dev/null 2>&1; then
    kill "$SERVER_PID" >/dev/null 2>&1 || true
  fi
}
trap cleanup EXIT INT TERM

for _ in $(seq 1 25); do
  if "$PYTHON_BIN" -c "import socket; s=socket.socket(); s.settimeout(0.2); s.connect(('127.0.0.1', ${PORT})); s.close()" 2>/dev/null; then
    break
  fi
  sleep 0.1
done

echo "=============================================================="
echo "  Sessione Prep — Тренажер и Экзамен (ПДД РК)"
echo "  Локально:       $URL"
if command -v hostname >/dev/null 2>&1; then
  for ip in $(hostname -I 2>/dev/null || true); do
    case "$ip" in
      26.*) echo "  Radmin VPN:     http://${ip}:${PORT}/" ;;
      127.*|*:* ) ;;
      *)    echo "  По сети / VPN:  http://${ip}:${PORT}/" ;;
    esac
  done
fi
echo "  Нажмите Ctrl+C для остановки сервера"
echo "=============================================================="

if [ "${NO_OPEN:-0}" != "1" ] && [ -n "${DISPLAY:-}${WAYLAND_DISPLAY:-}" ]; then
  if command -v xdg-open >/dev/null 2>&1; then
    xdg-open "$URL" >/dev/null 2>&1 &
  elif command -v gio >/dev/null 2>&1; then
    gio open "$URL" >/dev/null 2>&1 &
  fi
fi

wait "$SERVER_PID"
