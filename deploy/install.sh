#!/usr/bin/env bash
# Установка «Разборки» рядом с другими играми.
# Ничего не трогает: своя папка, свой порт, свой сервис, свой поддомен.
#
# Запуск:
#   sudo DOMAIN=razborka.example.com BOT_TOKEN=123:ABC ./deploy/install.sh
#
# Порт по умолчанию 8091. Если занят — скрипт остановится.
set -euo pipefail

DIR="/opt/razborka"
SERVICE="razborka"
PORT="${PORT:-8091}"
DOMAIN="${DOMAIN:-}"
BOT_TOKEN="${BOT_TOKEN:-}"
REPO="${REPO:-https://github.com/prostovladon-prog/razborka.git}"

die() { echo "ОШИБКА: $*" >&2; exit 1; }

[ "$(id -u)" -eq 0 ] || die "нужен root: sudo ..."
[ -n "$DOMAIN" ] || die "укажи DOMAIN=razborka.твойдомен.ру"
[ -n "$BOT_TOKEN" ] || die "укажи BOT_TOKEN=123456:ABC"

# ── проверки, чтобы не сломать существующее ──────────
[ -e "$DIR" ] && die "$DIR уже существует — установка отменена"
systemctl list-unit-files 2>/dev/null | grep -q "^${SERVICE}.service" && die "сервис $SERVICE уже есть"
ss -ltn 2>/dev/null | awk '{print $4}' | grep -qE "[:.]${PORT}$" && die "порт $PORT занят — задай другой: PORT=8092"
[ -e "/etc/nginx/sites-available/${SERVICE}.conf" ] && die "nginx-конфиг ${SERVICE}.conf уже есть"

# ── код ──────────────────────────────────────────────
echo "== clone"
git clone "$REPO" "$DIR"

echo "== env"
cat > "/etc/${SERVICE}.env" <<EOF
BOT_TOKEN=${BOT_TOKEN}
PORT=${PORT}
EOF
chmod 600 "/etc/${SERVICE}.env"

echo "== права"
mkdir -p "$DIR/server"
chown -R www-data:www-data "$DIR/server"

# ── сервис ───────────────────────────────────────────
echo "== systemd"
cp "$DIR/deploy/razborka.service" "/etc/systemd/system/${SERVICE}.service"
systemctl daemon-reload
systemctl enable --now "$SERVICE"
sleep 2

curl -fsS "http://127.0.0.1:${PORT}/api/health" >/dev/null \
  || { journalctl -u "$SERVICE" -n 40 --no-pager; die "сервис не отвечает на порту $PORT"; }

# ── nginx: отдельный server block ────────────────────
echo "== nginx"
sed -e "s/__DOMAIN__/${DOMAIN}/" -e "s/__PORT__/${PORT}/" \
  "$DIR/deploy/nginx-subdomain.tpl" > "/etc/nginx/sites-available/${SERVICE}.conf"
ln -s "/etc/nginx/sites-available/${SERVICE}.conf" "/etc/nginx/sites-enabled/${SERVICE}.conf"

if ! nginx -t; then
  rm -f "/etc/nginx/sites-enabled/${SERVICE}.conf" "/etc/nginx/sites-available/${SERVICE}.conf"
  die "nginx -t не прошёл — конфиг удалён, остальные сайты не тронуты"
fi
systemctl reload nginx

echo
echo "ГОТОВО"
echo "  игра:  http://${DOMAIN}"
echo "  API:   http://${DOMAIN}/api/health"
echo "  сервис: systemctl status ${SERVICE}"
echo
echo "HTTPS:"
echo "  sudo apt install -y certbot python3-certbot-nginx"
echo "  sudo certbot --nginx -d ${DOMAIN}"
echo
echo "В BotFather: /setdomain -> https://${DOMAIN}"
