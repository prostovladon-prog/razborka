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
if command -v systemctl >/dev/null 2>&1 && systemctl list-units --full -all | grep -q "${SERVICE}.service"; then
  sudo systemctl restart "$SERVICE"
elif command -v pm2 >/dev/null 2>&1; then
  pm2 restart "$SERVICE"
else
  echo "no systemd/pm2 — перезапусти процесс вручную"
fi

echo "== done"
