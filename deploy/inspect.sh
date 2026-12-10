#!/usr/bin/env bash
# Только читает. Ничего не меняет. Покажи вывод этому чату.
set -euo pipefail

echo "=== OS"
uname -a
. /etc/os-release 2>/dev/null && echo "$PRETTY_NAME"

echo
echo "=== Node"
node -v 2>/dev/null || echo "node: нет"
npm -v 2>/dev/null || echo "npm: нет"

echo
echo "=== Занятые порты"
ss -ltnp 2>/dev/null | awk 'NR==1 || /LISTEN/'

echo
echo "=== systemd сервисы (работают)"
systemctl list-units --type=service --state=running --no-pager --no-legend 2>/dev/null | awk '{print $1}'

echo
echo "=== nginx: включённые сайты"
ls -1 /etc/nginx/sites-enabled 2>/dev/null || echo "нет sites-enabled"

echo
echo "=== nginx: server_name"
grep -RhE "server_name|listen " /etc/nginx/sites-enabled 2>/dev/null | sed 's/^ *//'

echo
echo "=== docker"
docker ps --format '{{.Names}}\t{{.Ports}}' 2>/dev/null || echo "docker: нет или не запущен"

echo
echo "=== pm2"
pm2 list 2>/dev/null | head -20 || echo "pm2: нет"

echo
echo "=== диск / память"
df -h / | tail -1
free -m | head -2
