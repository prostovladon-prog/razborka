#!/usr/bin/env bash
# Подключение поддомена через Caddy (у пользователя Caddy, не nginx).
# Добавляет ОТДЕЛЬНЫЙ site-блок в конец Caddyfile, существующие не трогает.
#
#   sudo DOMAIN=razborka.77-221-147-102.sslip.io ./deploy/add-caddy.sh
set -euo pipefail

DOMAIN="${DOMAIN:-}"
PORT="${PORT:-8091}"
CADDYFILE="${CADDYFILE:-/etc/caddy/Caddyfile}"

die() { echo "ОШИБКА: $*" >&2; exit 1; }

[ "$(id -u)" -eq 0 ] || die "нужен root"
[ -n "$DOMAIN" ] || die "укажи DOMAIN=..."
command -v caddy >/dev/null 2>&1 || die "caddy не найден в PATH"
[ -f "$CADDYFILE" ] || die "нет $CADDYFILE"

curl -fsS "http://127.0.0.1:${PORT}/api/health" >/dev/null \
  || die "игра не отвечает на ${PORT}"

if grep -q "${DOMAIN}" "$CADDYFILE"; then
  die "домен ${DOMAIN} уже есть в Caddyfile"
fi

BAK="${CADDYFILE}.bak.$(date +%Y%m%d-%H%M%S)"
cp "$CADDYFILE" "$BAK"
echo "бэкап: $BAK"

cat >> "$CADDYFILE" <<EOF

# razborka (добавлено автоматически)
${DOMAIN} {
    encode gzip
    reverse_proxy 127.0.0.1:${PORT}
}
EOF

if ! caddy validate --config "$CADDYFILE" --adapter caddyfile >/dev/null 2>&1; then
  cp "$BAK" "$CADDYFILE"
  die "caddy validate не прошёл — Caddyfile восстановлен"
fi

systemctl reload caddy 2>/dev/null || caddy reload --config "$CADDYFILE" --adapter caddyfile

echo "OK: https://${DOMAIN}"
echo "Проверка: curl -I https://${DOMAIN}"
echo "BotFather: /setdomain -> https://${DOMAIN}"
