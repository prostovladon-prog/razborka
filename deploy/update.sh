#!/usr/bin/env bash
# Обновление на сервере: pull -> арт -> рестарт
set -euo pipefail

APP_DIR="${APP_DIR:-/opt/razborka}"
SERVICE="${SERVICE:-razborka}"

cd "$APP_DIR"

echo "== git pull"
git pull --ff-only

echo "== art.js"
node tools/gen-art.js

echo "== tests"
node tools/run-tests.js || { echo "tests failed, abort"; exit 1; }

echo "== restart"
as_root() {
  if (( EUID == 0 )); then "$@"; else sudo "$@"; fi
}
port=${PORT:-8080}
if command -v systemctl >/dev/null 2>&1 && [[ $(systemctl show -p LoadState --value "${SERVICE}.service") == loaded ]]; then
  if [[ -f /etc/$SERVICE.env ]]; then
    configured=$(as_root awk -F= '$1=="PORT"{print $2; exit}' "/etc/$SERVICE.env")
    port=${configured:-$port}
  fi
  as_root systemctl restart "$SERVICE"
elif command -v pm2 >/dev/null 2>&1; then
  pm2 restart "$SERVICE"
else
  echo "no systemd/pm2 — перезапусти процесс вручную"
  exit 1
fi

echo "== проверка API входа"
# Запрос без подписи Telegram должен дойти до проверки авторизации.
for attempt in {1..10}; do
  code=$(curl -s --max-time 3 -o /dev/null -w '%{http_code}' -H 'Content-Type: application/json' \
    -d '{"action":"session"}' "http://127.0.0.1:$port/api/game") || code=000
  if [[ $code == 401 ]]; then
    echo "== done — API входа отвечает"
    exit 0
  fi
  sleep 1
done
echo "Ошибка /api/game на порту $port (HTTP $code). Проверь процесс $SERVICE и его журнал." >&2
exit 1
