# Деплой

## 1. Сервер (Ubuntu, 1 vCPU / 1 ГБ достаточно для старта)

```bash
sudo apt update && sudo apt install -y git nginx nodejs npm
sudo git clone <repo-url> /opt/razborka
cd /opt/razborka

# токен бота
sudo tee /etc/razborka.env >/dev/null <<'EOF'
BOT_TOKEN=123456:ABC-DEF
PORT=8080
EOF

sudo cp deploy/razborka.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now razborka

sudo cp deploy/nginx.conf /etc/nginx/sites-available/razborka
sudo ln -sf /etc/nginx/sites-available/razborka /etc/nginx/sites-enabled/razborka
sudo nginx -t && sudo systemctl reload nginx
```

HTTPS: `sudo certbot --nginx -d razborka.example.com`.

В Telegram BotFather:
```
/setmenugroup
/setdomain → https://razborka.example.com
```

## 2. Обновление

Один раз дать права на скрипт:

```bash
chmod +x /opt/razborka/deploy/update.sh
```

Дальше любое обновление:

```bash
cd /opt/razborka && ./deploy/update.sh
```

Скрипт: `git pull` → `gen-art` → тесты → рестарт. Если тесты упали — откат не делается, сервис не перезапускается.

## 3. Docker (альтернатива)

```bash
docker compose up -d --build
```

Данные лежат в `server/db.json`, подключены томом.

## 4. Что обновляется само

- Изменения в `app.js`, `styles.css`, `index.html` — сразу после рестарта.
- Новые PNG в `assets/cars/` — после `npm run art` (это делает `update.sh`).
- `data.js`, `cars*.js`, `premium30.js` — модели и цены.
