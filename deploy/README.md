# Деплой рядом с другими играми

Задача: поставить «Разборку» на сервер, где уже работают другие проекты, ничего не сломав.

## Принцип изоляции

| Что | Разборка | Почему безопасно |
|---|---|---|
| Папка | `/opt/razborka` | своя, ничего не перезаписывает |
| Порт | `8091` (проверяется) | не совпадает с 80/3000/8080 других игр |
| Сервис | `razborka.service` | отдельный systemd-юнит |
| Env | `/etc/razborka.env` | свои переменные |
| Nginx | отдельный файл `razborka.conf` | другие сайты не редактируются |
| Домен | поддомен `razborka.домен.ру` | отдельный server block |
| Данные | `server/db.json` | своя база |

Единственное общее — nginx и системные пакеты. Nginx перезагружается (`reload`), а не перезапускается, и только после `nginx -t`.

## Шаг 0. Посмотреть, что уже занято

```bash
scp deploy/inspect.sh root@сервер:/tmp/
ssh root@сервер 'bash /tmp/inspect.sh'
```

Скрипт только читает: порты, сервисы, сайты nginx, docker, pm2.

## Шаг 1. DNS

Добавить A-запись:

```
razborka.твойдомен.ру  ->  IP сервера
```

Без поддомена путь `/razborka/` делать не стоит: у игры абсолютные пути к `/assets/...`, они сломаются.

## Шаг 2. Установка

```bash
sudo DOMAIN=razborka.твойдомен.ру BOT_TOKEN=123456:ABC ./deploy/install.sh
```

Скрипт сам:
1. проверит, что папки/сервиса/конфига/порта ещё нет;
2. склонирует репозиторий;
3. создаст env и права;
4. поднимет `razborka.service` и проверит `/api/health`;
5. добавит nginx-конфиг, проверит `nginx -t`, сделает `reload`.

Если `nginx -t` не прошёл — конфиг удаляется, остальные сайты не тронуты.

## Шаг 3. HTTPS и Telegram

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d razborka.твойдомен.ру
```

BotFather: `/setdomain` → `https://razborka.твойдомен.ру`.

## Обновления

```bash
chmod +x /opt/razborka/deploy/update.sh
cd /opt/razborka && ./deploy/update.sh
```

`git pull` → `gen-art` → тесты → `systemctl restart razborka`. Если тесты упали — не перезапускает.

## Откат

```bash
sudo ./deploy/rollback.sh
```

Удаляет только сервис и nginx-конфиг «Разборки».

## Если порт 8091 занят

```bash
sudo PORT=8097 DOMAIN=... BOT_TOKEN=... ./deploy/install.sh
```
