#!/usr/bin/env bash
# Убирает только «Разборку». Другие игры не трогает.
set -euo pipefail

SERVICE="razborka"
DIR="/opt/razborka"

[ "$(id -u)" -eq 0 ] || { echo "нужен root"; exit 1; }

systemctl disable --now "$SERVICE" 2>/dev/null || true
rm -f "/etc/systemd/system/${SERVICE}.service"
systemctl daemon-reload

rm -f "/etc/nginx/sites-enabled/${SERVICE}.conf" "/etc/nginx/sites-available/${SERVICE}.conf"
nginx -t && systemctl reload nginx

rm -f "/etc/${SERVICE}.env"

echo "сервис и nginx-конфиг удалены"
echo "папка $DIR оставлена (удали вручную, если не нужна): sudo rm -rf $DIR"
