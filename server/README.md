# Сервер

HTTP-слой поверх эталонной игровой модели (`../server.js`).

## Запуск

```bash
BOT_TOKEN=123456:ABC PORT=8080 node server/index.js
```

Дев-режим без Telegram:

```bash
DEV=1 PORT=8080 node server/index.js
curl -H "x-dev-user: u1" http://localhost:8080/api/state
```

## Что внутри

- статика из корня проекта (index.html, assets);
- проверка Telegram initData по HMAC-SHA256;
- API: session, state, lots, bid, inspect, strip, install, service, exchange, respond;
- сохранение состояния в `server/db.json` (дебаунс 800 мс);
- идемпотентность через ключи операций (передаются в домен).

## Проверка

```bash
node server/smoke.js
```

Поднимает сервер на 8093, логинится, ставит ставку, делает диагностику и разбор, проверяет состояние.

## Ограничения

- одна игровая инстанция в памяти, без БД и репликации;
- клиент пока работает на локальном движке; для продакшена нужен async-клиент к этому API;
- завершение лотов — фоновая задача, здесь её нет (вызывать `closeDueLots` по крону).
