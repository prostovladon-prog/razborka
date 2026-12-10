#!/usr/bin/env bash
# Подключает домен к уже работающей игре.
# Поддерживает sites-available/sites-enabled и conf.d. Не трогает другие сайты.
#
#   sudo DOMAIN=razborka.77-221-147-102.sslip.io ./deploy/add-domain.sh
set -euo pipefail

DOMAIN="${DOMAIN:-}"
PORT="${PORT:-8091}"
SERVICE="razborka"
APP_DIR="${APP_DIR:-/opt/razborka}"

die() { echo "ОШИБКА: $*" >&2; exit 1; }

[ "$(id -u)" -eq 0 ] || die "нужен root"
[ -n "$DOMAIN" ] || die "укажи DOMAIN=..."
[ -d "$APP_DIR" ] || die "нет $APP_DIR"
command -v nginx >/dev/null 2>&1 || die "nginx не установлен. Проверь, что обслуживает 443: ss -ltnp | grep :443"

# порт игры должен отвечать
curl -fsS "http://127.0.0.1:${PORT}/api/health" >/dev/null \
  || die "игра не отвечает на ${PORT}: systemctl status ${SERVICE}"

# куда класть конфиг
if [ -d /etc/nginx/sites-available ]; then
  CONF="/etc/nginx/sites-available/${SERVICE}.conf"
  LINK="/etc/nginx/sites-enabled/${SERVICE}.conf"
else
  mkdir -p /etc/nginx/conf.d
  CONF="/etc/nginx/conf.d/${SERVICE}.conf"
  LINK=""
fi
[ -e "$CONF" ] && die "конфиг $CONF уже есть"

if grep -Rqs "server_name[^;]*${DOMAIN}" /etc/nginx/sites-enabled /etc/nginx/conf.d 2>/dev/null; then
  die "домен ${DOMAIN} уже занят другим сайтом"
fi

echo "== конфиг: $CONF"
sed -e "s/__DOMAIN__/${DOMAIN}/" -e "s/__PORT__/${PORT}/" \
  "$APP_DIR/deploy/nginx-subdomain.tpl" > "$CONF"
if [ -n "$LINK" ]; then
  mkdir -p /etc/nginx/sites-enabled
  ln -sf "$CONF" "$LINK"
fi

if ! nginx -t; then
  rm -f "$CONF" "$LINK"
  die "nginx -t не прошёл — конфиг удалён, другие сайты целы"
fi
systemctl reload nginx

echo "OK: http://${DOMAIN}"

if command -v certbot >/dev/null 2>&1; then
  echo "HTTPS: certbot --nginx -d ${DOMAIN}"
else
  echo "certbot не установлен. Поставь:"
  echo "  apt install -y certbot python3-certbot-nginx"
  echo "  certbot --nginx -d ${DOMAIN}"
fi
echo "BotFather: /setdomain -> https://${DOMAIN}"
