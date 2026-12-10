# РАЗБОРКА — ассеты третьей волны

Привоз, разбор, новые машины и новые слоты. Правило прежнее:
**один ассет = один промпт = одна генерация = один PNG.** Без контактных листов и наборов.

Эталоны: машины — `cars/e36.png`, детали — `parts/engine.png`, иконки — `ui/icon-auction.png`.
Стиль-блоки — из `PROMPTS.md` (`STYLE-3D`, `STYLE-UI`, `STYLE-ICON`).

---

## 1. Новые машины (12) · 1600×1200 · 3/4 спереди слева

```
STYLE-3D
Subject: <описание>
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/2106.png`
```
STYLE-3D
Subject: boxy Soviet sedan, 1970s, rectangular body, chrome grille, small steel wheels, faded beige paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens, wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection, no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/moskvich.png`
```
STYLE-3D
Subject: rounded Soviet sedan, 1970s, chrome bumpers, simple steel wheels, light blue paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens, wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection, no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/volga.png`
```
STYLE-3D
Subject: large Soviet sedan, 1980s, long body, chrome grille, black paint, slightly worn
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens, wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection, no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/integra.png`
```
STYLE-3D
Subject: 1990s Japanese compact coupe, round headlights, low stance, white paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens, wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection, no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/mark2.png`
```
STYLE-3D
Subject: 1990s Japanese sedan, boxy body, four doors, dark grey paint, subtle lip spoiler
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens, wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection, no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/wrx.png`
```
STYLE-3D
Subject: rally-bred Japanese sedan, hood scoop, big rear wing, gold wheels, blue paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens, wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection, no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/rx7.png`
```
STYLE-3D
Subject: 1990s Japanese sports coupe, rounded body, pop-up headlights, red paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens, wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection, no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/s13.png`
```
STYLE-3D
Subject: 1990s Japanese hatchback coupe, pop-up headlights, long nose, white paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens, wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection, no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/audi80.png`
```
STYLE-3D
Subject: 1990s German compact sedan, boxy body, simple grille, silver paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens, wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection, no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/golf2.png`
```
STYLE-3D
Subject: 1980s German hatchback, boxy three-door, small steel wheels, red paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens, wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection, no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/w124.png`
```
STYLE-3D
Subject: late 1980s German executive sedan, boxy body, chrome grille, dark blue paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens, wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection, no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/e30.png`
```
STYLE-3D
Subject: 1980s German sports coupe, boxy body, quad round headlights, silver paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens, wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection, no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

---

## 2. Новые детали (4) · 1024×1024 · прозрачный фон

```
STYLE-3D
Subject: <деталь>
Arrangement: single object, centered, three-quarter top view, slight tilt,
             full object visible with 10% margin.
Isolated on pure white background, no shadow, no floor, no text, no labels.
Output 1024x1024 PNG.
```

### `assets/parts/brakes.png`
```
STYLE-3D
Subject: brake disc with caliper, worn steel, slight rust on the edge, single object
Arrangement: single object, centered, three-quarter top view, slight tilt, full object visible with 10% margin.
Isolated on pure white background, no shadow, no floor, no text, no labels.
Output 1024x1024 PNG.
```

### `assets/parts/exhaust.png`
```
STYLE-3D
Subject: exhaust system, muffler with two pipes, used steel, soot stains, single object
Arrangement: single object, centered, three-quarter view, slight tilt, full object visible with 10% margin.
Isolated on pure white background, no shadow, no floor, no text, no labels.
Output 1024x1024 PNG.
```

### `assets/parts/radiator.png`
```
STYLE-3D
Subject: engine radiator, aluminium core with plastic tanks, used, bent fins, single object
Arrangement: single object, centered, three-quarter view, full object visible with 10% margin.
Isolated on pure white background, no shadow, no floor, no text, no labels.
Output 1024x1024 PNG.
```

### `assets/parts/steering.png`
```
STYLE-3D
Subject: steering rack with tie rod ends, oily cast metal, used, single object
Arrangement: single object, centered, three-quarter top view, full object visible with 10% margin.
Isolated on pure white background, no shadow, no floor, no text, no labels.
Output 1024x1024 PNG.
```

---

## 3. Иконки вкладки «Привоз» · 256×256

### `assets/ui/tab-delivery.png`
```
STYLE-ICON
Subject: flatbed tow truck silhouette, small, thick readable shape, muted grey metal
Composition: centered, 256x256 PNG, transparent background, 24px safe margin, no text.
```

### `assets/ui/tab-delivery-on.png`
```
STYLE-ICON
Subject: flatbed tow truck silhouette, solid gold with warm glow
Composition: centered, 256x256 PNG, transparent background, 24px safe margin, no text.
```

---

## 4. Иконки бригады и лома · 256×256

### `assets/ui/icon-scrap.png`
```
STYLE-ICON
Subject: pile of scrap metal, crumpled fender and crushed pipe, rusted steel with gold glints
Composition: centered, 256x256 PNG, transparent background, 24px safe margin, no text.
```

### `assets/ui/icon-invite.png`
```
STYLE-ICON
Subject: two simple human silhouettes side by side with a link chain between them,
         gold and steel, thick readable shape
Composition: centered, 256x256 PNG, transparent background, 24px safe margin, no text.
```

---

## 5. Пустой привоз и фон · 1024×1024 и 1080×1920

### `assets/ui/empty-delivery.png`
```
STYLE-3D
Subject: empty flatbed tow truck in a dark garage yard at night, folded ramps, dust,
         no car on the bed, no people
Camera: three-quarter front view, eye level, 50 mm lens, centered.
Isolated on pure white background, no ground shadow, no text, no license plate.
Output 1024x1024 PNG.
```

### `assets/bg/bg-delivery.png`
```
STYLE-3D
Subject: dark garage yard with a tow truck, stacks of used tires and pallets,
         hanging lamps, wet asphalt, warm light pools, haze
Composition: vertical 1080x1920, cinematic depth of field, empty space at the top for UI,
             no people, no text.
```

---

## 6. Куда класть

```
assets/cars/2106.png  moskvich.png  volga.png  integra.png  mark2.png  wrx.png
assets/cars/rx7.png   s13.png       audi80.png golf2.png    w124.png  e30.png
assets/parts/brakes.png  exhaust.png  radiator.png  steering.png
assets/ui/tab-delivery.png  tab-delivery-on.png
assets/ui/icon-scrap.png    icon-invite.png
assets/ui/empty-delivery.png
assets/bg/bg-delivery.png
```

Пока файлов нет, на экране показывается чертёж машины и буквенные заглушки —
вёрстка не ломается.

## 7. Приёмка

- [ ] Машина целиком, 3/4 спереди слева, как у `e36`
- [ ] Прозрачный или чистый белый фон
- [ ] Нет текста, номеров, логотипов, тени на земле
- [ ] Детали — один объект, 1024×1024
- [ ] Иконки читаются в 22 px на тёмном фоне
- [ ] Размеры точно как в задании

---

## 8. Перегенерация: что не совпало

Проверка показала: три PNG вышли «немецким купе» вместо нужных моделей.
Их надо перегенерировать по уточнённым промптам.

### `assets/cars/audi80.png` — Audi 80 B4 (седан!)
```
STYLE-3D
Subject: 1990s German compact SEDAN, four doors, flat boxy roof, simple rectangular
headlights, thin chrome grille, silver paint. Not a coupe, no rear wing, no kidney grille.
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens, wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection, no text, no license plate, no brand logos.
Output 1600x1200 PNG.
```

### `assets/cars/w124.png` — Mercedes W124 (седан с хромом)
```
STYLE-3D
Subject: late 1980s German executive SEDAN, four doors, upright body, large chrome
radiator grille with vertical slats and star on the hood, rectangular headlights,
dark blue paint. No BMW kidney grille.
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens, wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection, no text, no license plate.
Output 1600x1200 PNG.
```

### `assets/cars/integra.png` — Honda Integra DC2 (купе)
```
STYLE-3D
Subject: 1990s Japanese compact coupe, low nose, thin rectangular headlights,
    smooth rounded body, small rear spoiler, white paint.
    No BMW grille, no boxy 1980s body.
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens, wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection, no text, no license plate.
Output 1600x1200 PNG.
```

### `assets/cars/volga.png` — ГАЗ 24 (большой седан)
```
STYLE-3D
Subject: large Soviet sedan, 1980s, very long body, thick chrome bumpers,
    wide horizontal grille, black paint, slightly worn.
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens, wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection, no text, no license plate.
Output 1600x1200 PNG.
```

## 9. Правило против «все машины — BMW»

В каждый промпт добавлять негатив:

```
NEGATIVE: BMW kidney grille, Audi rings, Mercedes star, any brand badge,
    duplicate of previous car, coupe when sedan is requested.
```

И проверять силуэт до генерации: количество дверей, форма крыши, тип решётки.
