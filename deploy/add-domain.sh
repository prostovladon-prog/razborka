#!/usr/bin/env bash
# Подключает домен к уже работающей игре на порту 8091.
# Не трогает другие сайты: свой файл, проверка конфликта, nginx -t.
#
# Запуск:
#   sudo DOMAIN=307424.hosted-by-kvmka.com ./deploy/add-domain.sh
set -euo pipefail

DOMAIN="${DOMAIN:-}"
PORT="${PORT:-8091}"
SERVICE="razborka"
APP_DIR="${APP_DIR:-/opt/razborka}"

die() { echo "ОШИБКА: $*" >&2; exit 1; }

[ "$(id -u)" -eq 0 ] || die "нужен root"
[ -n "$DOMAIN" ] || die "укажи DOMAIN=..."
[ -d "$APP_DIR" ] || die "нет $APP_DIR — сначала установи игру"
[ -f "/etc/nginx/sites-available/${SERVICE}.conf" ] && die "конфиг ${SERVICE}.conf уже есть — домен уже подключён?"

# домен не должен использоваться другим сайтом
if grep -Rqs "server_name[^;]*${DOMAIN}" /etc/nginx/sites-enabled/; then
  die "домен ${DOMAIN} уже занят другим сайтом — выбери другой"
fi

# порт должен отвечать
curl -fsS "http://127.0.0.1:${PORT}/api/health" >/dev/null \
  || die "игра не отвечает на ${PORT} — сначала подними сервис"

echo "== nginx config"
sed -e "s/__DOMAIN__/${DOMAIN}/" -e "s/__PORT__/${PORT}/" \
  "$APP_DIR/deploy/nginx-subdomain.tpl" > "/etc/nginx/sites-available/${SERVICE}.conf"
ln -s "/etc/nginx/sites-available/${SERVICE}.conf" "/etc/nginx/sites-enabled/${SERVICE}.conf"

if ! nginx -t; then
  rm -f "/etc/nginx/sites-enabled/${SERVICE}.conf" "/etc/nginx/sites-available/${SERVICE}.conf"
  die "nginx -t не прошёл — конфиг удалён, другие сайты целы"
fi

systemctl reload nginx
echo "OK: http://${DOMAIN}"

echo
echo "HTTPS:"
echo "  certbot --nginx -d ${DOMAIN}"
echo "В BotFather: /setdomain -> https://${DOMAIN}"
