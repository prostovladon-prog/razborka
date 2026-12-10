# РАЗБОРКА — ПАКЕТ ПРОМПТОВ ДЛЯ ГПТ

Этот файл отдаётся ГПТ целиком. Внутри — **63 отдельные генерации**.
Каждый ассет генерируется **отдельно**, отдельным промптом, отдельным файлом.
Никаких «сделай мне экран целиком» — только по одной детальке.

---

# 0. ПРАВИЛА ДЛЯ ГПТ (читать первым)

1. **Один ассет = одна генерация.** Не объединять, не делать сетки, не рисовать несколько объектов в одном кадре.
2. **Никакого текста на картинках.** Все надписи («РАЗБОРКА», «Взять в проект», «МЕЧТА») рисует код. Текст в генерации = брак.
3. **Один и тот же стиль** во всех ассетах. Перед каждой генерацией вставлять STYLE-блок.
4. **Фон:** либо прозрачный, либо чистый белый `#FFFFFF`. Никаких сцен, столов, травы, пола.
5. **Без теней на земле.** Тень рисует код. Тень внутри объекта (объём) — можно.
6. **Ничего не обрезать.** Объект целиком, с отступом 8–10% от края.
7. **Размер и формат** — строго как указано. PNG.
8. **Не менять слова в STYLE-блоке** между генерациями. Это единственное, что держит стиль.
9. Порядок работы — строго по разделам 1 → 8. Сначала эталон, потом всё остальное по нему.
10. Если модель не знает конкретную машину — рисовать **по описанию формы**, а не по названию.

---

# 1. ПАЛИТРА

| Роль | Цвет |
|---|---|
| Фон | `#08090B` |
| Панель | `#14171C` |
| Тёмная сталь | `#1A1E25` |
| Золото (акцент) | `#F2C14E` |
| Тёплый металл | `#B8892A` |
| Тревога / мечта | `#FF6B3D` |
| Средний класс | `#8FB8FF` |
| Успех | `#58D68D` |
| Текст | `#ECEEF2` |
| Вторичный текст | `#858D99` |

---

# 2. ТРИ STYLE-БЛОКА

## STYLE-3D — машины, детали, фоны

```
STYLE-3D:
stylized semi-realistic 3D render, dark garage mood, slightly desaturated palette,
crisp clean edges, soft studio light from top-left, subtle cool rim light on the right,
strong readable silhouette, game asset quality, no lens flare, no vignette,
no text, no watermarks, no people.
```

## STYLE-UI — кнопки, плашки, панели

```
STYLE-UI:
dark garage game interface element, brushed gold and dark steel, subtle scratches and wear,
soft light from top-left, thin clean bevel, crisp edges, readable at small size,
empty center, no text, no letters, no icons, no shadow, isolated on pure white background.
```

## STYLE-ICON — иконки

```
STYLE-ICON:
single flat-shaded game icon, thick readable silhouette, gold and dark steel palette,
subtle outer glow, centered, isolated on pure white background,
no text, no shadow, transparent-friendly clean edges.
```

## NEGATIVE (добавлять к каждому промпту)

```
NEGATIVE:
text, letters, numbers, watermark, logo, signature, multiple objects, collage, grid,
background scene, floor, grass, table, shadow on ground, blurry, low quality,
distorted geometry, melted shapes, cut off, cropped, frame, border, ui mockup, screenshot.
```

---

# 3. ФОНЫ ЭКРАНОВ (5)

Все: `1080×1920`, вертикально, без машин, без текста, пустое место сверху под интерфейс.

### 3.1 `bg/bg-catalog.png`
```
STYLE-3D
Subject: dark garage interior, concrete floor, tool wall, hanging lamps,
warm yellow light pools, deep shadows, slight fog and dust in the air,
empty upper half for interface, no cars, no people, no text.
Composition: vertical 1080x1920, cinematic depth of field, camera at chest height.
```

### 3.2 `bg/bg-project.png`
```
STYLE-3D
Subject: workshop bay with an empty car lift, workbench with scattered tools,
blueprints pinned on the wall, dramatic warm side light, dark and moody,
empty space at the top, no cars, no people, no text.
Composition: vertical 1080x1920, cinematic depth of field.
```

### 3.3 `bg/bg-garage.png`
```
STYLE-3D
Subject: row of empty parking bays in a dark underground garage,
concrete columns, flickering ceiling lamps, wet floor reflections,
no cars, no people, no text.
Composition: vertical 1080x1920, symmetrical perspective.
```

### 3.4 `bg/bg-market.png`
```
STYLE-3D
Subject: dark auto parts market at night, shelves with boxes and used parts,
warm hanging bulbs, haze, closed shutters, no people, no text.
Composition: vertical 1080x1920, depth of field.
```

### 3.5 `bg/bg-top.png`
```
STYLE-3D
Subject: dark garage hall with a spotlighted empty podium,
dust particles in the light beam, smoke near the floor, no cars, no people, no text.
Composition: vertical 1080x1920, low camera angle.
```

---

# 4. КАРКАС: КНОПКИ, ПЛАШКИ, ПАНЕЛИ (16)

Все элементы — **9-slice**: плоская плитка, края 48 px без деталей, центр пустой.

### 4.1 `ui/btn-primary.png` — главная кнопка
```
STYLE-UI
Subject: wide horizontal rounded rectangle plate, brushed gold metal, subtle bevel,
soft inner glow at the top, clean flat center, corners radius 48.
Composition: centered, 1200x300 PNG, 48px safe margin on every side, no text.
```

### 4.2 `ui/btn-primary-pressed.png` — нажатая
```
STYLE-UI
Subject: same wide gold plate as reference, but pressed: darker gold,
inset shadow at the top, no outer glow.
Composition: centered, 1200x300 PNG, 48px safe margin, no text.
```

### 4.3 `ui/btn-ghost.png` — второстепенная
```
STYLE-UI
Subject: wide rounded rectangle plate, dark steel, thin gold border 2px,
flat matte center, subtle edge highlight.
Composition: centered, 1200x300 PNG, 48px safe margin, no text.
```

### 4.4 `ui/btn-disabled.png` — выключенная
```
STYLE-UI
Subject: wide rounded rectangle plate, flat grey steel, no glow, no border highlight,
slightly dusty and matte.
Composition: centered, 1200x300 PNG, 48px safe margin, no text.
```

### 4.5 `ui/chip-idle.png` — фильтр неактивный
```
STYLE-UI
Subject: small pill shape, dark steel, thin grey border, flat matte.
Composition: centered, 600x220 PNG, 40px safe margin, no text.
```

### 4.6 `ui/chip-active.png` — фильтр активный
```
STYLE-UI
Subject: small pill shape, solid brushed gold, soft outer glow, thin bright edge.
Composition: centered, 600x220 PNG, 40px safe margin, no text.
```

### 4.7 `ui/card-plate.png` — карточка машины
```
STYLE-UI
Subject: vertical rounded rectangle card, dark steel gradient, 1px lighter border,
subtle inner top highlight, flat empty center, corners radius 40.
Composition: 1024x1024 PNG, 64px safe margin, no text, no image inside.
```

### 4.8 `ui/panel-plate.png` — большая панель
```
STYLE-UI
Subject: large flat panel, dark steel, barely visible grain, thin border,
soft top highlight, corners radius 40.
Composition: 1024x1024 PNG, 64px safe margin, no text.
```

### 4.9 `ui/sheet-plate.png` — нижняя шторка
```
STYLE-UI
Subject: bottom sheet plate, rounded top corners only, dark steel gradient,
thin light line on the top edge, grabber notch in the center top.
Composition: 1080x1200 PNG, 64px safe margin, no text.
```

### 4.10 `ui/spec-plate.png` — ячейка характеристик
```
STYLE-UI
Subject: small square plate, dark steel, thin border, soft inner shadow at the edges.
Composition: 512x512 PNG, 40px safe margin, no text.
```

### 4.11 `ui/slot-plate.png` — строка слота
```
STYLE-UI
Subject: wide horizontal row plate, dark steel, thin border, subtle left edge highlight.
Composition: 1200x240 PNG, 40px safe margin, no text.
```

### 4.12 `ui/slot-plate-done.png` — слот собран
```
STYLE-UI
Subject: same wide row plate, tinted muted green, thin green border,
very subtle inner glow.
Composition: 1200x240 PNG, 40px safe margin, no text.
```

### 4.13 `ui/bar-track.png` — жёлоб прогресса
```
STYLE-UI
Subject: long thin groove, dark steel, inset shadow, rounded ends.
Composition: 1024x64 PNG, no text.
```

### 4.14 `ui/bar-fill.png` — заполнение прогресса
```
STYLE-UI
Subject: long thin bar, brushed gold, soft glow, rounded ends.
Composition: 1024x64 PNG, no text.
```

### 4.15 `ui/toast-plate.png` — всплывающее сообщение
```
STYLE-UI
Subject: compact rounded plate, light bone-grey surface, soft shadow under the shape only.
Composition: 900x240 PNG, 48px safe margin, no text.
```

### 4.16 `ui/tabbar-plate.png` — нижняя навигация
```
STYLE-UI
Subject: long horizontal bar, near-black steel, thin top edge highlight,
slight grain, flat, straight top edge.
Composition: 1080x260 PNG, 40px safe margin, no text.
```

---

# 5. ИКОНКИ ВКЛАДОК (10)

Все: `256×256`, прозрачный фон, один объект.
Каждая — **отдельная генерация**. Активная и неактивная версии одного значка — тоже отдельно.

### 5.1 `ui/tab-catalog.png`
```
STYLE-ICON
Subject: grid of four squares, catalog icon, muted grey metal, flat.
```

### 5.2 `ui/tab-catalog-on.png`
```
STYLE-ICON
Subject: grid of four squares, catalog icon, solid gold with warm glow.
```

### 5.3 `ui/tab-project.png`
```
STYLE-ICON
Subject: blueprint sheet with a car outline and a checklist mark, muted grey metal.
```

### 5.4 `ui/tab-project-on.png`
```
STYLE-ICON
Subject: blueprint sheet with a car outline and a checklist mark, solid gold with warm glow.
```

### 5.5 `ui/tab-garage.png`
```
STYLE-ICON
Subject: garage gate with a small car silhouette inside, muted grey metal.
```

### 5.6 `ui/tab-garage-on.png`
```
STYLE-ICON
Subject: garage gate with a small car silhouette inside, solid gold with warm glow.
```

### 5.7 `ui/tab-market.png`
```
STYLE-ICON
Subject: price tag with a bolt through it, muted grey metal.
```

### 5.8 `ui/tab-market-on.png`
```
STYLE-ICON
Subject: price tag with a bolt through it, solid gold with warm glow.
```

### 5.9 `ui/tab-top.png`
```
STYLE-ICON
Subject: champion cup with a small checkered flag, muted grey metal.
```

### 5.10 `ui/tab-top-on.png`
```
STYLE-ICON
Subject: champion cup with a small checkered flag, solid gold with warm glow.
```

---

# 6. ПЛАШКИ И ЗНАЧКИ (8)

### 6.1 `ui/badge-start.png`
```
STYLE-UI
Subject: small angular nameplate ribbon, dark steel, faint gold edge, empty center.
Composition: 512x200 PNG, 40px safe margin, no text.
```

### 6.2 `ui/badge-mid.png`
```
STYLE-UI
Subject: small angular nameplate ribbon, dark steel, faint cold blue edge, empty center.
Composition: 512x200 PNG, 40px safe margin, no text.
```

### 6.3 `ui/badge-dream.png`
```
STYLE-UI
Subject: small angular nameplate ribbon, dark steel, faint orange fire edge, empty center.
Composition: 512x200 PNG, 40px safe margin, no text.
```

### 6.4 `ui/badge-gift.png` — плашка «набор от деда»
```
STYLE-UI
Subject: small paper tag with a string hole, aged parchment texture, torn edge,
warm gold tint, empty center.
Composition: 512x256 PNG, 40px safe margin, no text.
```

### 6.5 `ui/icon-check.png`
```
STYLE-ICON
Subject: thick checkmark, solid green metal, small glow.
```

### 6.6 `ui/icon-lock.png`
```
STYLE-ICON
Subject: heavy padlock, dark steel with gold keyhole.
```

### 6.7 `ui/icon-arrow.png`
```
STYLE-ICON
Subject: thick right-pointing chevron, solid gold.
```

### 6.8 `ui/icon-bolt.png`
```
STYLE-ICON
Subject: single hex bolt, worn steel, slight rust.
```

---

# 7. ДЕТАЛИ (8)

Это то, что игрок собирает. **Каждая деталь — отдельная генерация, отдельный файл.**
`1024×1024`, прозрачный (или чистый белый) фон, один объект по центру, 10% отступ.

### 7.1 `parts/kuzov.png`
```
STYLE-3D
Subject: bare car body shell, unpainted grey metal, no wheels, no engine, no glass,
dents and scratches, primer spots.
Arrangement: single object, centered, three-quarter top view, slight tilt, full object visible.
Isolated on pure white background, no shadow, no floor, no text.
Output 1024x1024 PNG.
```

### 7.2 `parts/engine.png`
```
STYLE-3D
Subject: inline-six engine block with intake manifold and valve cover, oily metal,
worn hoses, single object.
Arrangement: centered, three-quarter top view, slight tilt.
Isolated on pure white background, no shadow, no floor, no text.
Output 1024x1024 PNG.
```

### 7.3 `parts/gearbox.png`
```
STYLE-3D
Subject: manual transmission gearbox, cast aluminium housing, oily and used,
single object.
Arrangement: centered, three-quarter top view, slight tilt.
Isolated on pure white background, no shadow, no floor, no text.
Output 1024x1024 PNG.
```

### 7.4 `parts/suspension.png`
```
STYLE-3D
Subject: coilover shock absorber with yellow spring, used metal, slight rust,
single object.
Arrangement: centered, vertical, three-quarter view, slight tilt.
Isolated on pure white background, no shadow, no floor, no text.
Output 1024x1024 PNG.
```

### 7.5 `parts/wheels.png`
```
STYLE-3D
Subject: single alloy wheel with tire, five-spoke, used, slight brake dust,
single object.
Arrangement: centered, three-quarter view, slight tilt.
Isolated on pure white background, no shadow, no floor, no text.
Output 1024x1024 PNG.
```

### 7.6 `parts/interior.png`
```
STYLE-3D
Subject: sport bucket seat, worn dark leather, visible stitching, slightly torn side bolster,
single object.
Arrangement: centered, three-quarter front view, slight tilt.
Isolated on pure white background, no shadow, no floor, no text.
Output 1024x1024 PNG.
```

### 7.7 `parts/electrics.png`
```
STYLE-3D
Subject: engine wiring harness with ECU connector, tangle of wires and plugs,
single object.
Arrangement: centered, top view, slight tilt.
Isolated on pure white background, no shadow, no floor, no text.
Output 1024x1024 PNG.
```

### 7.8 `parts/optics.png`
```
STYLE-3D
Subject: single headlight unit, glass lens, chrome reflector, used,
single object.
Arrangement: centered, three-quarter front view, slight tilt.
Isolated on pure white background, no shadow, no floor, no text.
Output 1024x1024 PNG.
```

### 7.9–7.24 — состояния деталей (опционально, по желанию)

Для любой детали из 7.1–7.8 можно сделать две доп. версии, тем же промптом с заменой последней строки:

- убитая → `heavily rusted, cracked, dirty, broken, missing parts`
- идеал → `restored, clean, polished, like new`

Имена файлов: `<деталь>-worn.png` и `<деталь>-ideal.png`
(например `wheels-worn.png`, `engine-ideal.png`).

---

# 8. МАШИНЫ (12)

Каждая — **отдельная генерация**. `1600×1200`, прозрачный (или чистый белый) фон.
Ракурс, свет и камера — **одинаковые у всех**, иначе будет 12 разных игр.

Общий каркас промпта:

```
STYLE-3D
Subject: <ОПИСАНИЕ ИЗ ТАБЛИЦЫ>
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

| № | Файл | Subject |
|---|---|---|
| 8.1 | `cars/2107.png` | boxy Soviet sedan, 1980s, rectangular body, chrome grille, small steel wheels, faded beige paint |
| 8.2 | `cars/2110.png` | rounded Russian compact sedan, late 1990s, smooth simple body, silver paint |
| 8.3 | `cars/civic.png` | 1990s Japanese compact hatchback, low and light, thin pillars, dark blue paint |
| 8.4 | `cars/e36.png` | 1990s German sports coupe, boxy but wide, flared arches, M-style bumpers, blue paint |
| 8.5 | `cars/e46.png` | early 2000s German sedan, smooth surfaces, sharp shoulder line, silver paint |
| 8.6 | `cars/s14.png` | 1990s Japanese coupe, low nose, wide rear arches, white paint, subtle wing |
| 8.7 | `cars/evo.png` | rally-bred Japanese sedan, big rear wing, hood vents, wide arches, white paint |
| 8.8 | `cars/mustang.png` | American muscle coupe, long hood, short rear deck, retro round lights, red paint |
| 8.9 | `cars/supra.png` | 1990s Japanese sports coupe, rounded body, big rear wing, black paint |
| 8.10 | `cars/r34.png` | late 1990s Japanese sports coupe, aggressive boxy shape, big rear wing, blue paint |
| 8.11 | `cars/m3e92.png` | late 2000s German coupe, muscular body, power dome hood, white paint |
| 8.12 | `cars/p911.png` | classic 1980s German sports car, round headlights, sloping fastback rear, red paint |

---

# 9. ЛОГОТИП И ПРОЧЕЕ (4)

### 9.1 `ui/logo.png`
```
STYLE-ICON
Subject: emblem, broken car silhouette merged with a wrench and a gear,
angular and bold, gold metal on dark, readable at 24 pixels,
centered, no text.
Composition: 1024x1024 PNG, transparent or pure white background.
```

### 9.2 `ui/coin.png`
```
STYLE-ICON
Subject: single coin, embossed ruble sign, scratched gold metal, front view.
Composition: 512x512 PNG, isolated on pure white background, no text.
```

### 9.3 `ui/empty-project.png`
```
STYLE-3D
Subject: empty garage bay with a single hanging lamp, dust in the light,
no car, no people, no text.
Composition: 1024x1024 PNG, dark, muted.
```

### 9.4 `ui/empty-box.png`
```
STYLE-3D
Subject: open wooden crate with old car parts inside, dim light, dust,
no people, no text.
Composition: 1024x1024 PNG, dark, muted.
```

---

# 10. ПОРЯДОК ГЕНЕРАЦИИ

Строго по шагам, иначе стиль «поплывёт».

1. `bg/bg-catalog.png` — задаёт настроение.
2. `cars/e36.png` — **эталон стиля машин**. Добиться, чтобы нравилось.
3. `ui/card-plate.png` + `ui/btn-primary.png` — эталон интерфейса.
4. `parts/engine.png` + `parts/wheels.png` — эталон деталей.
5. Остальные машины по одной, прикладывая `e36.png` как reference.
6. Остальные детали по одной, прикладывая `engine.png` как reference.
7. Все кнопки и плашки, прикладывая `btn-primary.png`.
8. Иконки вкладок.
9. Остальные фоны.
10. Логотип — последним.

---

# 11. КАК ПЕРЕДАВАТЬ В ГПТ

Каждый раз — отдельным сообщением, в таком виде:

```
Сгенерируй один ассет по промпту ниже. Только один объект, без текста.
Формат: PNG, <размер>. Фон: прозрачный или чистый белый.
STYLE-3D / STYLE-UI / STYLE-ICON: <вставить блок>
NEGATIVE: <вставить негатив>
Subject: <строки из нужного пункта>
```

Для второй и последующих машин добавлять:

```
Reference: прикладываю предыдущую машину. Сохрани тот же стиль,
тот же ракурс, тот же свет, ту же посадку камеры. Меняется только кузов.
```

---

# 12. ЧЕК-ЛИСТ ПРИЁМКИ

- [ ] Один объект, ничего лишнего в кадре
- [ ] Нет текста, букв, цифр, водяных знаков
- [ ] Фон прозрачный или чисто белый, без сцены
- [ ] Нет тени на земле
- [ ] Объект не обрезан, есть отступ от края
- [ ] Ракурс совпадает с эталоном
- [ ] Свет сверху-слева
- [ ] Размер точно как в задании
- [ ] Вес до 1.5 МБ
- [ ] На тёмном фоне читается (проверить, наложив на `#08090B`)

---

# 13. ИМЕНА ФАЙЛОВ — ШПАРГАЛКА

```
assets/
  bg/      bg-catalog.png  bg-project.png  bg-garage.png  bg-market.png  bg-top.png
  cars/    2107 2110 civic e36 e46 s14 evo mustang supra r34 m3e92 p911   (.png)
  parts/   kuzov engine gearbox suspension wheels interior electrics optics (.png)
  ui/      logo coin btn-primary btn-primary-pressed btn-ghost btn-disabled
           chip-idle chip-active card-plate panel-plate sheet-plate spec-plate
           slot-plate slot-plate-done bar-track bar-fill toast-plate tabbar-plate
           tab-catalog tab-catalog-on tab-project tab-project-on tab-garage
           tab-garage-on tab-market tab-market-on tab-top tab-top-on
           badge-start badge-mid badge-dream badge-gift
           icon-check icon-lock icon-arrow icon-bolt
           empty-project empty-box                                    (.png)
```

Кидаешь файлы в эти папки — код подхватит сам. Ничего переписывать не надо.
