# РАЗБОРКА — ассеты и промпты

Правило пайплайна: **каждый объект — отдельная генерация и отдельный PNG**.
Машины отдельно, детали отдельно, фон отдельно. Код склеивает их по именам.

---

## 1. Куда кладём файлы

```
razborka/
  assets/
    cars/      2107.png, 2110.png, civic.png, e36.png, e46.png,
               s14.png, evo.png, mustang.png, supra.png, r34.png,
               m3e92.png, p911.png
    parts/     kuzov.png, engine.png, gearbox.png, suspension.png,
               wheels.png, interior.png, electrics.png, optics.png
    bg/        catalog.png, project.png
    ui/        logo.png, coin.png
```

Файла нет → на его месте чертёж/буква. Файл появился → встал сам. Код не трогаем.

---

## 2. Технические требования

| Тип | Размер | Фон | Ракурс |
|---|---|---|---|
| Машина | 1600×1200 | прозрачный (или чистый белый) | 3/4 спереди слева |
| Деталь | 1024×1024 | прозрачный (или чистый белый) | 3/4 сверху |
| Фон | 1080×1920 | — | вертикальный |
| Логотип | 1024×1024 | прозрачный | — |

---

## 3. Стиль-блок (вставлять в каждый промпт)

Это ядро консистентности. Один и тот же текст — во всех генерациях.

```
STYLE LOCK:
stylized semi-realistic 3D render, dark garage mood, slightly desaturated palette,
crisp clean edges, soft studio light from top-left, subtle cool rim light on the right,
strong readable silhouette, game asset quality, no lens flare, no vignette,
no text, no watermarks, no people.
```

Негатив (для моделей с negative prompt):

```
cartoon, flat vector, anime, sketch, low quality, blurry, distorted wheels,
extra wheels, warped body, melted shapes, text, letters, license plate,
background objects, ground shadow, reflections, multiple cars, cut off edges.
```

---

## 4. Машины

Общий промпт:

```
STYLE LOCK
Subject: [ОПИСАНИЕ]
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection.
Output 1600x1200 PNG.
```

> Если модель не знает конкретную марку — **описывай форму**, а не название. Это важнее.

| Файл | Описание (вставлять в Subject) |
|---|---|
| `2107.png` | boxy Soviet sedan, 1980s, rectangular body, chrome grille, small steel wheels, faded beige paint |
| `2110.png` | rounded Russian compact sedan, late 1990s, simple smooth body, silver paint |
| `civic.png` | 1990s Japanese compact hatchback, low and light, thin pillars, dark blue paint |
| `e36.png` | 1990s German sports coupe, boxy but wide, flared arches, M-style bumpers, blue paint |
| `e46.png` | early 2000s German sedan, smooth surfaces, sharp shoulder line, silver paint |
| `s14.png` | 1990s Japanese coupe, low nose, wide rear arches, white paint, subtle wing |
| `evo.png` | rally-bred Japanese sedan, big rear wing, hood vents, wide arches, white paint |
| `mustang.png` | American muscle coupe, long hood, short rear deck, retro round lights, red paint |
| `supra.png` | 1990s Japanese sports coupe, rounded body, big rear wing, black paint |
| `r34.png` | late 1990s Japanese sports coupe, aggressive boxy shape, big rear wing, blue paint |
| `m3e92.png` | late 2000s German coupe, muscular body, power dome hood, white paint |
| `p911.png` | classic 1980s German sports car, round headlights, sloping fastback rear, red paint |

---

## 5. Детали (генерируются отдельно, каждая своим промптом)

```
STYLE LOCK
Subject: [ДЕТАЛЬ]
Arrangement: single object, centered, floating, three-quarter top view,
             slight tilt, full object visible with 10% margin.
Isolated on pure white background, no shadow, no floor, no text, no labels.
Output 1024x1024 PNG.
```

| Файл | Subject |
|---|---|
| `kuzov.png` | bare car body shell, unpainted metal, no wheels, no engine, no glass |
| `engine.png` | inline-six engine block with intake manifold and valve cover, oily metal |
| `gearbox.png` | manual transmission gearbox, cast aluminium housing, used |
| `suspension.png` | coilover shock absorber with spring, yellow spring, used metal |
| `wheels.png` | single alloy wheel with tire, five-spoke, used, slight brake dust |
| `interior.png` | sport bucket seat, worn leather, visible stitching |
| `electrics.png` | engine wiring harness with ECU connector, tangle of wires |
| `optics.png` | single headlight unit, glass lens, chrome reflector |

**Опционально — 3 состояния одной детали.** Если хочешь «убитая / норм / идеал», генерируй по тому же промпту с добавкой:

- `worn` → `heavily rusted, cracked, dirty, broken`
- `ideal` → `restored, clean, polished, like new`

Файлы: `wheels-worn.png`, `wheels-ideal.png`. Код пока берёт базовый вариант.

---

## 6. Фон

`bg/catalog.png` — задний план каталога:

```
STYLE LOCK
Dark garage interior, concrete floor, tool wall, hanging lamps, warm yellow light pools,
deep shadows, slight fog, empty space in the upper half for UI text,
no cars, no text, vertical composition 1080x1920, cinematic depth of field.
```

`bg/project.png` — фон проекта:

```
STYLE LOCK
Workshop bay with a car lift, scattered tools on a bench, blueprints on the wall,
dramatic warm side light, dark and moody, empty space at top,
no cars, no text, vertical 1080x1920.
```

---

## 7. UI-мелочи

`ui/logo.png` — **без текста**, только знак:

```
STYLE LOCK
Emblem: broken car silhouette merged with a wrench and a gear, angular,
bold shapes, gold metal on dark, small and readable at 24 px,
centered, isolated on pure white background, no text.
```

`ui/coin.png`:

```
STYLE LOCK
Single coin icon, embossed ruble sign, scratched gold metal,
front view, centered, isolated on pure white, no text.
```

> Слово «РАЗБОРКА» рисуется **кодом**, а не генератором. Текст в картинках всегда врёт.

---

## 8. Как добиться консистентности (важно)

1. Сгенерируй **одну** машину. Добейся, чтобы она нравилась.
2. Сохрани её как **reference** и прикладывай к каждой следующей: «same rendering style, same camera, same lighting as reference».
3. Если модель поддерживает seed — фиксируй его.
4. Никогда не меняй слова в STYLE LOCK между генерациями.
5. Генерируй **по одной машине за раз**. Пакетная генерация = разные стили.

---

## 9. Чек-лист приёмки ассета

- [ ] Прозрачный фон (или белый, который убирается без остатка)
- [ ] Машина целиком в кадре, ничего не обрезано
- [ ] Колёса ровные, не «восьмёркой»
- [ ] Ракурс как у остальных: 3/4 спереди слева
- [ ] Нет текста, номеров, чужих логотипов
- [ ] Свет сверху-слева
- [ ] Нет тени на земле (тень рисует код)
- [ ] Размер 1600×1200, вес до 1.5 МБ

---

## 10. Порядок работы

1. Фон `catalog.png` — сразу даёт настроение экрану.
2. Одна машина (`e36.png`) — задаёт стиль всем остальным.
3. Детали `engine.png`, `wheels.png` — видно, как они смотрятся в списке.
4. Остальные машины по одной.
5. Логотип — в конце, когда стиль устоялся.
