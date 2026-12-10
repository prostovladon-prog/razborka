# РАЗБОРКА — 100+ машин: пакет промптов

**106 машин**, каждая — отдельная генерация и отдельный PNG.
Никаких контактных листов, сеток и «нарисуй мне каталог».

## Правила

1. Один автомобиль = один промпт = один файл.
2. Размер 1600×1200, прозрачный фон (если модель не умеет — чистый белый, вырежем).
3. Ракурс, свет и камера — как у `assets/cars/e36.png`. Это эталон.
4. Без текста, номеров, логотипов и тени на земле.
5. Генерировать партиями по 8–10, прикладывая e36 как reference.
6. Проверять силуэт: число дверей, форма крыши, тип решётки. Иначе получится 100 одинаковых BMW.

## Негатив (добавлять всегда)

```
NEGATIVE: BMW kidney grille, Audi rings, Mercedes star, any brand badge,
duplicate of previous car, coupe when sedan is requested, wrong number of doors,
text, license plate, watermark, ground shadow, multiple cars, collage, grid.
```

## Куда класть

```
assets/cars/<id>.png
```

Имя файла = `id` из заголовка. Пока PNG нет, в игре показывается чертёж — вёрстка не ломается.

---

## СССР / РФ

### `assets/cars/2101.png` — ВАЗ 2101 (1974)

```
STYLE-3D
Subject: boxy Soviet sedan, round headlights, chrome grille, faded blue paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/2103.png` — ВАЗ 2103 (1976)

```
STYLE-3D
Subject: boxy Soviet sedan, chrome bumpers, beige paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/2105.png` — ВАЗ 2105 (1980)

```
STYLE-3D
Subject: boxy Soviet sedan, rectangular headlights, white paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/2108.png` — ВАЗ 2108 (1986)

```
STYLE-3D
Subject: Soviet hatchback, angular body, red paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/2109.png` — ВАЗ 2109 (1987)

```
STYLE-3D
Subject: five-door Soviet hatchback, angular body, dark red paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/2114.png` — ВАЗ 2114 (2003)

```
STYLE-3D
Subject: compact Russian hatchback, rounded nose, silver paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/2115.png` — ВАЗ 2115 (2005)

```
STYLE-3D
Subject: compact Russian sedan, rounded body, blue paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/moskvich2140.png` — Москвич 2140 (1982)

```
STYLE-3D
Subject: boxy Soviet sedan, chrome grille, green paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/volga2410.png` — ГАЗ 2410 (1985)

```
STYLE-3D
Subject: large Soviet sedan, long body, chrome grille, black paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/gaz3102.png` — ГАЗ 3102 (1982)

```
STYLE-3D
Subject: large Soviet sedan, rectangular headlights, dark grey paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/uaz469.png` — УАЗ 469 (1972)

```
STYLE-3D
Subject: Soviet off-road SUV, flat panels, canvas top, olive paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/niva.png` — ВАЗ Нива 2121 (1977)

```
STYLE-3D
Subject: small Soviet SUV, boxy body, round headlights, white paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/priora.png` — Лада Приора (2007)

```
STYLE-3D
Subject: modern Russian sedan, rounded body, silver paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/granta.png` — Лада Гранта (2011)

```
STYLE-3D
Subject: compact Russian sedan, simple body, white paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```


## Япония

### `assets/cars/ae86.png` — Toyota Corolla AE86 (1983)

```
STYLE-3D
Subject: 1980s Japanese compact coupe, boxy pop-up headlights, white and black paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/supra3.png` — Toyota Supra MK3 (1987)

```
STYLE-3D
Subject: 1980s Japanese sports coupe, long nose, white paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/celica.png` — Toyota Celica GT-Four (1992)

```
STYLE-3D
Subject: 1990s Japanese rally coupe, round lights, red paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/mr2.png` — Toyota MR2 SW20 (1990)

```
STYLE-3D
Subject: 1990s Japanese mid-engine coupe, wedge shape, black paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/chaser.png` — Toyota Chaser JZX100 (1998)

```
STYLE-3D
Subject: 1990s Japanese sedan, boxy body, white paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/mark90.png` — Toyota Mark II JZX90 (1994)

```
STYLE-3D
Subject: 1990s Japanese sedan, boxy body, silver paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/crown95.png` — Toyota Crown (1995)

```
STYLE-3D
Subject: 1990s Japanese sedan, long body, dark green paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/hilux.png` — Toyota Hilux (1990)

```
STYLE-3D
Subject: 1990s Japanese pickup truck, boxy body, white paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/s13n.png` — Nissan Silvia S13 (1989)

```
STYLE-3D
Subject: 1990s Japanese coupe, pop-up headlights, white paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/s15.png` — Nissan Silvia S15 (1999)

```
STYLE-3D
Subject: late 1990s Japanese sports coupe, smooth body, silver paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/r32.png` — Nissan Skyline R32 (1989)

```
STYLE-3D
Subject: late 1980s Japanese sports coupe, boxy body, gunmetal paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/r33.png` — Nissan Skyline R33 (1995)

```
STYLE-3D
Subject: 1990s Japanese sports coupe, rounded body, white paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/z350.png` — Nissan 350Z (2003)

```
STYLE-3D
Subject: 2000s Japanese sports coupe, smooth body, orange paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/laurel.png` — Nissan Laurel C33 (1990)

```
STYLE-3D
Subject: 1990s Japanese sedan, boxy body, dark blue paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/civic_eg.png` — Honda Civic EG (1992)

```
STYLE-3D
Subject: 1990s Japanese hatchback, rounded body, red paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/integra_dc5.png` — Honda Integra DC5 (2001)

```
STYLE-3D
Subject: 2000s Japanese coupe, sharp headlights, white paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/s2000.png` — Honda S2000 (1999)

```
STYLE-3D
Subject: late 1990s Japanese roadster, long hood, red paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/nsx.png` — Honda NSX (1990)

```
STYLE-3D
Subject: 1990s Japanese supercar, wedge body, red paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/prelude.png` — Honda Prelude (1996)

```
STYLE-3D
Subject: 1990s Japanese coupe, sleek body, silver paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/integra_r.png` — Honda Integra Type R (1997)

```
STYLE-3D
Subject: 1990s Japanese coupe, white paint, red accents
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/evo5.png` — Mitsubishi Lancer Evo V (1998)

```
STYLE-3D
Subject: 1990s Japanese rally sedan, big rear wing, white paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/evo9.png` — Mitsubishi Lancer Evo IX (2005)

```
STYLE-3D
Subject: 2000s Japanese rally sedan, aggressive nose, grey paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/evo10.png` — Mitsubishi Lancer Evo X (2008)

```
STYLE-3D
Subject: 2000s Japanese rally sedan, sharp nose, black paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/eclipse.png` — Mitsubishi Eclipse (1995)

```
STYLE-3D
Subject: 1990s Japanese coupe, rounded body, green paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/gto.png` — Mitsubishi 3000GT (1991)

```
STYLE-3D
Subject: 1990s Japanese sports coupe, wide body, red paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/impreza22b.png` — Subaru Impreza 22B (1998)

```
STYLE-3D
Subject: 1990s Japanese rally coupe, wide arches, blue paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/legacy.png` — Subaru Legacy GT (1998)

```
STYLE-3D
Subject: 1990s Japanese sedan, rear wing, white paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/rx7fc.png` — Mazda RX-7 FC (1986)

```
STYLE-3D
Subject: 1980s Japanese coupe, pop-up headlights, white paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/mx5.png` — Mazda MX-5 NA (1989)

```
STYLE-3D
Subject: 1980s Japanese roadster, round headlights, red paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/rx8.png` — Mazda RX-8 (2003)

```
STYLE-3D
Subject: 2000s Japanese coupe, four doors, blue paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/cappuccino.png` — Suzuki Cappuccino (1993)

```
STYLE-3D
Subject: tiny Japanese roadster, boxy body, red paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/gt86.png` — Toyota GT86 (2012)

```
STYLE-3D
Subject: 2010s Japanese coupe, low nose, white paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/mr2aw.png` — Toyota MR2 AW11 (1985)

```
STYLE-3D
Subject: 1980s Japanese wedge coupe, pop-up headlights, silver paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/celica_st.png` — Toyota Celica ST185 (1990)

```
STYLE-3D
Subject: 1990s Japanese rally coupe, round lights, white paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/crown_ath.png` — Toyota Crown Athlete (2005)

```
STYLE-3D
Subject: 2000s Japanese sedan, sharp body, black paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/s14kouki.png` — Nissan Silvia S14 Kouki (1998)

```
STYLE-3D
Subject: late 1990s Japanese coupe, angled headlights, white paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```


## Европа

### `assets/cars/golf1.png` — VW Golf Mk1 (1976)

```
STYLE-3D
Subject: 1980s German hatchback, boxy body, green paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/jetta.png` — VW Jetta Mk2 (1985)

```
STYLE-3D
Subject: 1980s German sedan, boxy body, white paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/passat.png` — VW Passat B3 (1990)

```
STYLE-3D
Subject: 1990s German sedan, wedge nose, silver paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/scirocco1.png` — VW Scirocco Mk1 (1977)

```
STYLE-3D
Subject: 1970s German coupe, wedge body, orange paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/scirocco2.png` — VW Scirocco Mk2 (1985)

```
STYLE-3D
Subject: 1980s German coupe, wedge body, red paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/golf3.png` — VW Golf Mk3 GTI (1994)

```
STYLE-3D
Subject: 1990s German hatchback, rounded body, black paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/e21.png` — BMW 320i E21 (1979)

```
STYLE-3D
Subject: 1970s German sedan, boxy body, quad headlights, silver paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/e30_318.png` — BMW 318i E30 (1985)

```
STYLE-3D
Subject: 1980s German sedan, boxy body, quad headlights, white paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/e34.png` — BMW 535i E34 (1990)

```
STYLE-3D
Subject: 1980s German sedan, boxy body, dark grey paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/e39.png` — BMW 528i E39 (1998)

```
STYLE-3D
Subject: 1990s German sedan, smooth body, silver paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/e39m5.png` — BMW M5 E39 (1999)

```
STYLE-3D
Subject: 1990s German super sedan, quad exhaust, blue paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/e36_328.png` — BMW 328i E36 (1996)

```
STYLE-3D
Subject: 1990s German sedan, boxy body, black paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/w201.png` — Mercedes 190E (1984)

```
STYLE-3D
Subject: 1980s German sedan, boxy body, grey paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/w123.png` — Mercedes W123 (1979)

```
STYLE-3D
Subject: 1970s German sedan, chrome bumpers, beige paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/w202.png` — Mercedes C180 W202 (1995)

```
STYLE-3D
Subject: 1990s German sedan, rounded body, silver paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/w210.png` — Mercedes E320 W210 (1997)

```
STYLE-3D
Subject: 1990s German sedan, twin headlights, dark blue paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/w140.png` — Mercedes S600 W140 (1994)

```
STYLE-3D
Subject: 1990s German luxury sedan, long body, black paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/w124_500.png` — Mercedes 500E W124 (1992)

```
STYLE-3D
Subject: 1990s German super sedan, wide arches, black paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/audi100.png` — Audi 100 C3 (1985)

```
STYLE-3D
Subject: 1980s German sedan, wedge body, silver paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/a4.png` — Audi A4 B5 (1997)

```
STYLE-3D
Subject: 1990s German sedan, rounded body, black paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/a3.png` — Audi A3 8L (1997)

```
STYLE-3D
Subject: 1990s German hatchback, rounded body, blue paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/quattro.png` — Audi Quattro (1983)

```
STYLE-3D
Subject: 1980s German coupe, boxy wide arches, white paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/tt.png` — Audi TT (1999)

```
STYLE-3D
Subject: late 1990s German coupe, rounded body, silver paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/p964.png` — Porsche 911 964 (1990)

```
STYLE-3D
Subject: 1990s German sports car, round headlights, red paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/p993.png` — Porsche 911 993 (1995)

```
STYLE-3D
Subject: 1990s German sports car, wide rear, black paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/p996.png` — Porsche 911 996 (2001)

```
STYLE-3D
Subject: 2000s German sports car, oval headlights, silver paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/p944.png` — Porsche 944 (1985)

```
STYLE-3D
Subject: 1980s German coupe, pop-up headlights, red paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/kadett.png` — Opel Kadett E (1986)

```
STYLE-3D
Subject: 1980s German hatchback, boxy body, white paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/manta.png` — Opel Manta B (1980)

```
STYLE-3D
Subject: 1970s German coupe, long hood, orange paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/omega.png` — Opel Omega (1994)

```
STYLE-3D
Subject: 1990s German sedan, long body, grey paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/escort.png` — Ford Escort Mk2 (1977)

```
STYLE-3D
Subject: 1970s European coupe, boxy body, yellow paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/bmw_m1.png` — BMW M1 (1978)

```
STYLE-3D
Subject: 1970s German mid-engine supercar, wedge body, white paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/lotus_esprit.png` — Lotus Esprit (1987)

```
STYLE-3D
Subject: 1980s British wedge supercar, low body, white paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/ferrari_308.png` — Ferrari 308 GTB (1977)

```
STYLE-3D
Subject: 1970s Italian sports coupe, pop-up lights, red paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/lambo_countach.png` — Lamborghini Countach (1985)

```
STYLE-3D
Subject: 1980s Italian supercar, wedge body, white paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/vw_bus.png` — VW T2 Bus (1972)

```
STYLE-3D
Subject: 1970s German van, two-tone paint, round headlights
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/mini.png` — Mini Cooper (1969)

```
STYLE-3D
Subject: 1960s British small car, round headlights, red paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/fiat500.png` — Fiat 500 (1968)

```
STYLE-3D
Subject: 1960s Italian small car, rounded body, beige paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/fiat124.png` — Fiat 124 Spider (1970)

```
STYLE-3D
Subject: 1970s Italian roadster, long hood, red paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/alfa_gtv.png` — Alfa Romeo GTV6 (1983)

```
STYLE-3D
Subject: 1980s Italian coupe, wedge body, silver paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```


## США

### `assets/cars/mustang65.png` — Ford Mustang 1965 (1965)

```
STYLE-3D
Subject: 1960s American muscle coupe, fastback, red paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/mustang69.png` — Ford Mustang 1969 (1969)

```
STYLE-3D
Subject: late 1960s American muscle coupe, fastback, blue paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/mustang05.png` — Ford Mustang GT 2005 (2005)

```
STYLE-3D
Subject: 2000s American muscle coupe, retro styling, grey paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/camaro69.png` — Chevrolet Camaro 1969 (1969)

```
STYLE-3D
Subject: late 1960s American muscle coupe, orange paint with black stripes
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/camaro93.png` — Chevrolet Camaro Z28 (1993)

```
STYLE-3D
Subject: 1990s American muscle coupe, wedge body, red paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/camaro10.png` — Chevrolet Camaro SS 2010 (2010)

```
STYLE-3D
Subject: 2010s American muscle coupe, aggressive body, yellow paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/corvette_c3.png` — Chevrolet Corvette C3 (1972)

```
STYLE-3D
Subject: 1970s American sports coupe, long hood, silver paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/corvette_c5.png` — Chevrolet Corvette C5 (2000)

```
STYLE-3D
Subject: 2000s American sports coupe, rounded body, red paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/charger69.png` — Dodge Charger 1969 (1969)

```
STYLE-3D
Subject: late 1960s American muscle sedan, long body, black paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/challenger.png` — Dodge Challenger 2010 (2010)

```
STYLE-3D
Subject: 2010s American muscle coupe, retro body, orange paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/viper.png` — Dodge Viper (1995)

```
STYLE-3D
Subject: 1990s American supercar, long hood, red paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/firebird.png` — Pontiac Firebird (1979)

```
STYLE-3D
Subject: 1970s American muscle coupe, black paint with gold bird graphic
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/impala67.png` — Chevrolet Impala 1967 (1967)

```
STYLE-3D
Subject: 1960s American full-size sedan, long body, green paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/cherokee.png` — Jeep Cherokee XJ (1990)

```
STYLE-3D
Subject: 1990s American boxy SUV, white paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/ram.png` — Dodge Ram 1500 (1995)

```
STYLE-3D
Subject: 1990s American pickup truck, big grille, black paint
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```

### `assets/cars/deLorean.png` — DMC DeLorean (1981)

```
STYLE-3D
Subject: 1980s American sports coupe, stainless steel body, gullwing doors
Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,
        wheels straight, full car in frame with 8% margin.
Isolated on pure white background, no ground shadow, no floor reflection,
no text, no license plate, no brand logos, no people.
Output 1600x1200 PNG.
```


## Порядок работы

1. Сначала `e36` (эталон) — если стиль нравится, дальше по нему.
2. Партия 1: СССР/РФ — 14 машин.
3. Партия 2: Япония — 37 машин.
4. Партия 3: Европа — 40 машин.
5. Партия 4: США — 15 машин.
6. После каждой партии проверять: ракурс, масштаб, отсутствие фона.

## Чек-лист партии

- [ ] Все машины 3/4 спереди слева, как e36
- [ ] Одинаковая посадка камеры и высота
- [ ] Нет белого прямоугольника вокруг (фон вырезан или прозрачный)
- [ ] Нет текста, номеров, логотипов
- [ ] Нет тени на земле
- [ ] Силуэт совпадает с описанием (двери, крыша, решётка)
- [ ] Размер 1600×1200
