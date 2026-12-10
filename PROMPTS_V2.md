# РАЗБОРКА — новые ассеты для вертикального среза

Правило прежнее: **один ассет = один промпт = одна генерация = один PNG**.
Никаких контактных листов, готовых экранов и наборов иконок в одном файле.
Текст, цены, таймеры, рамки и прогресс рисует интерфейс — на PNG их быть не должно.

Стиль берётся из `PROMPTS.md`: `STYLE-3D`, `STYLE-UI`, `STYLE-ICON`.
Эталоны: машины — `cars/e36.png`, детали — `parts/engine.png` и `parts/wheels.png`.

## Нужность для первого среза

| Ассет | Нужен | Зачем |
|---|---|---|
| `ui/icon-auction.png` | да | вкладка «Лоты», метка торгов |
| `ui/icon-exchange.png` | да | вкладка «Обмен» |
| `ui/icon-watchlist.png` | да | кнопка «В желаемое» и пустое состояние |
| `ui/icon-reserved.png` | да | плашка «зарезервировано» в карточке лота |
| `ui/empty-auction.png` | желательно | пустой список лотов |
| `ui/empty-exchange.png` | желательно | пустой список обменов |

Пока PNG нет, интерфейс работает на текстовых метках — подстановка автоматическая.

---

## 1. `assets/ui/icon-auction.png`

**Экран:** Рынок → вкладка «Лоты», заголовки торгов.
**Размер:** 256×256. **Фон:** прозрачный. **Поле:** 24 px от края.

```
STYLE-ICON
Subject: auction gavel, heavy wooden mallet with worn gold band, angled 45 degrees,
thick readable silhouette, single object, centered.
Palette: dark steel #1A1E25, warm gold #F2C14E, bone handle #C9BBA3.
Reference: match the weight and light of parts/engine.png.
No text, no letters, no watermark, no shadow, no ground, no frame.
Output 256x256 PNG, transparent background, 24px safe margin.
```

---

## 2. `assets/ui/icon-exchange.png`

**Размер:** 256×256. **Фон:** прозрачный.

```
STYLE-ICON
Subject: two thick arrows forming a closed exchange loop, one gold one pale steel,
sharp readable shape, centered, symmetrical.
Palette: warm gold #F2C14E, cold steel #8FB8FF, dark outline.
Reference: same lighting and bevel as ui/icon-bolt.png.
No text, no letters, no watermark, no shadow, no frame.
Output 256x256 PNG, transparent background, 24px safe margin.
```

---

## 3. `assets/ui/icon-watchlist.png`

**Размер:** 256×256. **Фон:** прозрачный.

```
STYLE-ICON
Subject: folded bookmark ribbon with a small gold rivet, slightly worn fabric,
thick readable silhouette, centered, vertical.
Palette: deep steel #22262E, warm gold #F2C14E.
Reference: same wear and lighting as ui/badge-gift.png.
No text, no letters, no watermark, no shadow, no frame.
Output 256x256 PNG, transparent background, 24px safe margin.
```

---

## 4. `assets/ui/icon-reserved.png`

**Размер:** 256×256. **Фон:** прозрачный.

```
STYLE-ICON
Subject: closed leather wallet with a gold clasp and a small padlock,
thick readable silhouette, centered.
Palette: dark leather #1A1E25, warm gold #F2C14E.
Reference: same metal treatment as ui/icon-lock.png.
No text, no letters, no watermark, no shadow, no frame.
Output 256x256 PNG, transparent background, 24px safe margin.
```

---

## 5. `assets/ui/empty-auction.png`

**Экран:** Рынок → «Лоты», когда подходящих лотов нет.
**Размер:** 1024×1024. **Фон:** прозрачный или чистый белый.

```
STYLE-3D
Subject: empty car auction podium in a dark garage, low round platform,
single hanging lamp above, dust in the light beam, no car, no people.
Camera: 3/4 front view, eye level, 50 mm lens, centered.
Palette: dark steel, concrete, warm yellow pool of light, deep shadows.
Reference: same garage mood and light as bg/bg-catalog.png.
No text, no letters, no watermark, no car, no shadow on the floor plane.
Output 1024x1024 PNG, transparent or pure white background, 8% margin.
```

---

## 6. `assets/ui/empty-exchange.png`

**Экран:** Рынок → «Обмен», когда предложений нет.
**Размер:** 1024×1024. **Фон:** прозрачный или чистый белый.

```
STYLE-3D
Subject: open wooden exchange crate, empty inside, two small arrows carved on the lid,
dim workshop light from the left, dust.
Camera: 3/4 top view, slight tilt, centered.
Palette: dark wood, steel corners, warm gold accents.
Reference: same material and light as ui/empty-box.png.
No text, no letters, no watermark, no items inside, no shadow on the floor plane.
Output 1024x1024 PNG, transparent or pure white background, 8% margin.
```

---

## Проверка после генерации

- [ ] PNG открывается на тёмном фоне `#14171C` и читается
- [ ] Размер ровно 256×256 или 1024×1024
- [ ] Прозрачный фон, без белого прямоугольника
- [ ] Нет букв, цифр, рамок, водяных знаков
- [ ] Нет тени на земле
- [ ] Иконка читается в 22 px (уменьшить и посмотреть)

## Куда класть

```
assets/ui/icon-auction.png
assets/ui/icon-exchange.png
assets/ui/icon-watchlist.png
assets/ui/icon-reserved.png
assets/ui/empty-auction.png
assets/ui/empty-exchange.png
```

Код подхватит по этим путям; ничего переписывать не нужно.
