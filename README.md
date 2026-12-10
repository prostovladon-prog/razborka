# РАЗБОРКА

Telegram Mini App: разбор доноров, сборка машин из деталей, аукционы, обмен и бригада.

## Что внутри

```
index.html          точка входа
app.js              интерфейс
styles.css          стили
server.js           игровая модель (ставки, обмен, разбор, сервис)
data.js             каталог: 214 моделей с готовым артом
cars100.js          первая волна моделей
premium30.js        премиум
cars400.js          четвёртая волна (400, ждут арт)
art.js              список моделей с PNG (генерируется)
assets/             214 PNG машин, детали, интерфейс, фоны
server/index.js     HTTP-сервер: статика + API + initData
tools/              тесты, симуляция, генераторы
tests.html          тесты в браузере
```

## Локальный запуск

Открыть `index.html` — игра работает без сервера (локальный движок).

Сервер:

```bash
DEV=1 PORT=8080 node server/index.js
# Windows PowerShell: $env:DEV="1"; $env:PORT="8080"; node server/index.js
```

## Проверки

```bash
npm test        # 73 теста домена
npm run smoke   # HTTP: логин, ставка, разбор
npm run sim     # симуляция рынка -> SIMULATION.md
npm run validate
```

## Обновление каталога артом

1. Положить новые PNG в `assets/cars/`.
2. `npm run art` — пересоберёт `art.js`.
3. Модели автоматически появятся в каталоге.

## Скорость картинок

- В списках (каталог, привоз, лоты, гараж) — превью `assets/cars/thumbs/<id>.webp`, 480×360, ~20–40 КБ.
- Полный PNG 1600×1200 грузится только в карточке машины.
- Если превью нет — автоматически подставляется полноразмерный PNG.
- Картинки кэшируются на год (`immutable`), списки ленивые (`loading="lazy"`).
- Пересобрать превью: `npm run thumbs` (нужен Python + Pillow).

## Деплой

См. `deploy/README.md`. Коротко:

```bash
git clone <repo> /opt/razborka
cd /opt/razborka
BOT_TOKEN=... PORT=8080 node server/index.js
```

Обновление на сервере:

```bash
cd /opt/razborka && ./deploy/update.sh
```

`update.sh` делает `git pull`, пересобирает `art.js` и перезапускает сервис.

## Ограничения

- Клиент пока играет на локальном движке; API готов для перехода на серверную игру.
- Одна инстанция в памяти, состояние в `server/db.json`.
- Завершение лотов — фоновая задача (крон раз в минуту).
