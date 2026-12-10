/* РАЗБОРКА — 100 дополнительных машин.
   Один источник: из этого файла собираются модели игры и промпты PROMPTS_V4.md.
   Формат: [id, brand, name, year, platform, hp, accel, valueK, body] */
(function (root) {
  'use strict';

  const RAW = [
    /* ── СССР / РФ ───────────────────────────────────── */
    ['2101','ВАЗ','2101',1974,'ru',62,'19.0',30,'boxy Soviet sedan, round headlights, chrome grille, faded blue paint'],
    ['2103','ВАЗ','2103',1976,'ru',70,'18.0',33,'boxy Soviet sedan, chrome bumpers, beige paint'],
    ['2105','ВАЗ','2105',1980,'ru',70,'18.5',35,'boxy Soviet sedan, rectangular headlights, white paint'],
    ['2108','ВАЗ','2108',1986,'ru',65,'15.5',50,'Soviet hatchback, angular body, red paint'],
    ['2109','ВАЗ','2109',1987,'ru',72,'16.0',60,'five-door Soviet hatchback, angular body, dark red paint'],
    ['2114','ВАЗ','2114',2003,'ru',81,'14.0',150,'compact Russian hatchback, rounded nose, silver paint'],
    ['2115','ВАЗ','2115',2005,'ru',81,'13.5',180,'compact Russian sedan, rounded body, blue paint'],
    ['moskvich2140','Москвич','2140',1982,'ru',75,'18.0',40,'boxy Soviet sedan, chrome grille, green paint'],
    ['volga2410','ГАЗ','2410',1985,'ru',100,'14.0',240,'large Soviet sedan, long body, chrome grille, black paint'],
    ['gaz3102','ГАЗ','3102',1982,'ru',105,'13.5',260,'large Soviet sedan, rectangular headlights, dark grey paint'],
    ['uaz469','УАЗ','469',1972,'ru',75,'25.0',180,'Soviet off-road SUV, flat panels, canvas top, olive paint'],
    ['niva','ВАЗ','Нива 2121',1977,'ru',80,'19.0',220,'small Soviet SUV, boxy body, round headlights, white paint'],
    ['priora','Лада','Приора',2007,'ru',98,'12.0',260,'modern Russian sedan, rounded body, silver paint'],
    ['granta','Лада','Гранта',2011,'ru',87,'12.5',240,'compact Russian sedan, simple body, white paint'],

    /* ── Япония ──────────────────────────────────────── */
    ['ae86','Toyota','Corolla AE86',1983,'jp',130,'9.0',700,'1980s Japanese compact coupe, boxy pop-up headlights, white and black paint'],
    ['supra3','Toyota','Supra MK3',1987,'jp',200,'7.5',900,'1980s Japanese sports coupe, long nose, white paint'],
    ['celica','Toyota','Celica GT-Four',1992,'jp',225,'6.5',1100,'1990s Japanese rally coupe, round lights, red paint'],
    ['mr2','Toyota','MR2 SW20',1990,'jp',200,'6.8',900,'1990s Japanese mid-engine coupe, wedge shape, black paint'],
    ['chaser','Toyota','Chaser JZX100',1998,'jp',280,'6.0',1300,'1990s Japanese sedan, boxy body, white paint'],
    ['mark90','Toyota','Mark II JZX90',1994,'jp',220,'6.8',1000,'1990s Japanese sedan, boxy body, silver paint'],
    ['crown95','Toyota','Crown',1995,'jp',220,'7.5',900,'1990s Japanese sedan, long body, dark green paint'],
    ['hilux','Toyota','Hilux',1990,'jp',120,'15.0',700,'1990s Japanese pickup truck, boxy body, white paint'],
    ['s13n','Nissan','Silvia S13',1989,'jp',205,'7.0',1000,'1990s Japanese coupe, pop-up headlights, white paint'],
    ['s15','Nissan','Silvia S15',1999,'jp',250,'5.8',2200,'late 1990s Japanese sports coupe, smooth body, silver paint'],
    ['r32','Nissan','Skyline R32',1989,'jp',280,'5.6',2600,'late 1980s Japanese sports coupe, boxy body, gunmetal paint'],
    ['r33','Nissan','Skyline R33',1995,'jp',280,'5.4',2800,'1990s Japanese sports coupe, rounded body, white paint'],
    ['z350','Nissan','350Z',2003,'jp',280,'5.9',1800,'2000s Japanese sports coupe, smooth body, orange paint'],
    ['laurel','Nissan','Laurel C33',1990,'jp',205,'7.2',800,'1990s Japanese sedan, boxy body, dark blue paint'],
    ['civic_eg','Honda','Civic EG',1992,'jp',125,'8.5',350,'1990s Japanese hatchback, rounded body, red paint'],
    ['integra_dc5','Honda','Integra DC5',2001,'jp',220,'6.5',1100,'2000s Japanese coupe, sharp headlights, white paint'],
    ['s2000','Honda','S2000',1999,'jp',240,'5.5',2100,'late 1990s Japanese roadster, long hood, red paint'],
    ['nsx','Honda','NSX',1990,'jp',274,'5.2',4200,'1990s Japanese supercar, wedge body, red paint'],
    ['prelude','Honda','Prelude',1996,'jp',200,'7.0',800,'1990s Japanese coupe, sleek body, silver paint'],
    ['integra_r','Honda','Integra Type R',1997,'jp',200,'6.3',1600,'1990s Japanese coupe, white paint, red accents'],
    ['evo5','Mitsubishi','Lancer Evo V',1998,'jp',280,'4.9',1800,'1990s Japanese rally sedan, big rear wing, white paint'],
    ['evo9','Mitsubishi','Lancer Evo IX',2005,'jp',291,'4.4',2500,'2000s Japanese rally sedan, aggressive nose, grey paint'],
    ['evo10','Mitsubishi','Lancer Evo X',2008,'jp',295,'4.9',2200,'2000s Japanese rally sedan, sharp nose, black paint'],
    ['eclipse','Mitsubishi','Eclipse',1995,'jp',210,'6.8',800,'1990s Japanese coupe, rounded body, green paint'],
    ['gto','Mitsubishi','3000GT',1991,'jp',300,'5.6',1500,'1990s Japanese sports coupe, wide body, red paint'],
    ['impreza22b','Subaru','Impreza 22B',1998,'jp',280,'4.7',3800,'1990s Japanese rally coupe, wide arches, blue paint'],
    ['legacy','Subaru','Legacy GT',1998,'jp',260,'5.5',900,'1990s Japanese sedan, rear wing, white paint'],
    ['rx7fc','Mazda','RX-7 FC',1986,'jp',150,'7.5',900,'1980s Japanese coupe, pop-up headlights, white paint'],
    ['mx5','Mazda','MX-5 NA',1989,'jp',115,'8.8',800,'1980s Japanese roadster, round headlights, red paint'],
    ['rx8','Mazda','RX-8',2003,'jp',231,'6.4',1100,'2000s Japanese coupe, four doors, blue paint'],
    ['cappuccino','Suzuki','Cappuccino',1993,'jp',64,'11.0',400,'tiny Japanese roadster, boxy body, red paint'],
    ['gt86','Toyota','GT86',2012,'jp',200,'7.0',1600,'2010s Japanese coupe, low nose, white paint'],
    ['mr2aw','Toyota','MR2 AW11',1985,'jp',120,'8.0',600,'1980s Japanese wedge coupe, pop-up headlights, silver paint'],
    ['celica_st','Toyota','Celica ST185',1990,'jp',200,'7.0',800,'1990s Japanese rally coupe, round lights, white paint'],
    ['crown_ath','Toyota','Crown Athlete',2005,'jp',280,'6.5',1200,'2000s Japanese sedan, sharp body, black paint'],
    ['s14kouki','Nissan','Silvia S14 Kouki',1998,'jp',220,'6.7',1200,'late 1990s Japanese coupe, angled headlights, white paint'],

    /* ── Германия / Европа ───────────────────────────── */
    ['golf1','VW','Golf Mk1',1976,'de',70,'12.5',250,'1980s German hatchback, boxy body, green paint'],
    ['jetta','VW','Jetta Mk2',1985,'de',90,'11.0',300,'1980s German sedan, boxy body, white paint'],
    ['passat','VW','Passat B3',1990,'de',115,'10.5',350,'1990s German sedan, wedge nose, silver paint'],
    ['scirocco1','VW','Scirocco Mk1',1977,'de',110,'9.8',380,'1970s German coupe, wedge body, orange paint'],
    ['scirocco2','VW','Scirocco Mk2',1985,'de',110,'9.5',350,'1980s German coupe, wedge body, red paint'],
    ['golf3','VW','Golf Mk3 GTI',1994,'de',150,'9.0',400,'1990s German hatchback, rounded body, black paint'],
    ['e21','BMW','320i E21',1979,'de',125,'10.0',500,'1970s German sedan, boxy body, quad headlights, silver paint'],
    ['e30_318','BMW','318i E30',1985,'de',115,'10.5',700,'1980s German sedan, boxy body, quad headlights, white paint'],
    ['e34','BMW','535i E34',1990,'de',218,'7.5',900,'1980s German sedan, boxy body, dark grey paint'],
    ['e39','BMW','528i E39',1998,'de',193,'8.0',1100,'1990s German sedan, smooth body, silver paint'],
    ['e39m5','BMW','M5 E39',1999,'de',400,'5.3',2400,'1990s German super sedan, quad exhaust, blue paint'],
    ['e36_328','BMW','328i E36',1996,'de',193,'7.0',700,'1990s German sedan, boxy body, black paint'],
    ['w201','Mercedes','190E',1984,'de',122,'10.0',700,'1980s German sedan, boxy body, grey paint'],
    ['w123','Mercedes','W123',1979,'de',90,'14.0',500,'1970s German sedan, chrome bumpers, beige paint'],
    ['w202','Mercedes','C180 W202',1995,'de',122,'11.0',450,'1990s German sedan, rounded body, silver paint'],
    ['w210','Mercedes','E320 W210',1997,'de',220,'8.0',800,'1990s German sedan, twin headlights, dark blue paint'],
    ['w140','Mercedes','S600 W140',1994,'de',394,'6.5',2000,'1990s German luxury sedan, long body, black paint'],
    ['w124_500','Mercedes','500E W124',1992,'de',326,'5.9',2600,'1990s German super sedan, wide arches, black paint'],
    ['audi100','Audi','100 C3',1985,'de',136,'9.5',450,'1980s German sedan, wedge body, silver paint'],
    ['a4','Audi','A4 B5',1997,'de',150,'9.0',600,'1990s German sedan, rounded body, black paint'],
    ['a3','Audi','A3 8L',1997,'de',125,'10.5',350,'1990s German hatchback, rounded body, blue paint'],
    ['quattro','Audi','Quattro',1983,'de',200,'7.0',3200,'1980s German coupe, boxy wide arches, white paint'],
    ['tt','Audi','TT',1999,'de',180,'7.5',900,'late 1990s German coupe, rounded body, silver paint'],
    ['p964','Porsche','911 964',1990,'de',250,'5.5',4500,'1990s German sports car, round headlights, red paint'],
    ['p993','Porsche','911 993',1995,'de',285,'5.0',5200,'1990s German sports car, wide rear, black paint'],
    ['p996','Porsche','911 996',2001,'de',300,'5.1',3000,'2000s German sports car, oval headlights, silver paint'],
    ['p944','Porsche','944',1985,'de',163,'7.8',1200,'1980s German coupe, pop-up headlights, red paint'],
    ['kadett','Opel','Kadett E',1986,'de',75,'12.0',220,'1980s German hatchback, boxy body, white paint'],
    ['manta','Opel','Manta B',1980,'de',90,'12.0',300,'1970s German coupe, long hood, orange paint'],
    ['omega','Opel','Omega',1994,'de',170,'9.0',450,'1990s German sedan, long body, grey paint'],
    ['escort','Ford','Escort Mk2',1977,'de',90,'11.0',400,'1970s European coupe, boxy body, yellow paint'],

    /* ── США ─────────────────────────────────────────── */
    ['mustang65','Ford','Mustang 1965',1965,'us',200,'7.5',2200,'1960s American muscle coupe, fastback, red paint'],
    ['mustang69','Ford','Mustang 1969',1969,'us',290,'6.5',2600,'late 1960s American muscle coupe, fastback, blue paint'],
    ['mustang05','Ford','Mustang GT 2005',2005,'us',300,'5.5',1400,'2000s American muscle coupe, retro styling, grey paint'],
    ['camaro69','Chevrolet','Camaro 1969',1969,'us',300,'6.3',2500,'late 1960s American muscle coupe, orange paint with black stripes'],
    ['camaro93','Chevrolet','Camaro Z28',1993,'us',275,'5.7',900,'1990s American muscle coupe, wedge body, red paint'],
    ['camaro10','Chevrolet','Camaro SS 2010',2010,'us',400,'4.9',1900,'2010s American muscle coupe, aggressive body, yellow paint'],
    ['corvette_c3','Chevrolet','Corvette C3',1972,'us',300,'6.8',3000,'1970s American sports coupe, long hood, silver paint'],
    ['corvette_c5','Chevrolet','Corvette C5',2000,'us',345,'4.7',2200,'2000s American sports coupe, rounded body, red paint'],
    ['charger69','Dodge','Charger 1969',1969,'us',375,'5.9',2600,'late 1960s American muscle sedan, long body, black paint'],
    ['challenger','Dodge','Challenger 2010',2010,'us',380,'5.0',2000,'2010s American muscle coupe, retro body, orange paint'],
    ['viper','Dodge','Viper',1995,'us',400,'4.5',3500,'1990s American supercar, long hood, red paint'],
    ['firebird','Pontiac','Firebird',1979,'us',200,'7.0',900,'1970s American muscle coupe, black paint with gold bird graphic'],
    ['impala67','Chevrolet','Impala 1967',1967,'us',250,'8.0',1800,'1960s American full-size sedan, long body, green paint'],
    ['cherokee','Jeep','Cherokee XJ',1990,'us',130,'14.0',600,'1990s American boxy SUV, white paint'],
    ['ram','Dodge','Ram 1500',1995,'us',220,'10.0',900,'1990s American pickup truck, big grille, black paint'],

    /* ── ещё немного для 100 ─────────────────────────── */
    ['bmw_m1','BMW','M1',1978,'de',277,'5.6',8000,'1970s German mid-engine supercar, wedge body, white paint'],
    ['lotus_esprit','Lotus','Esprit',1987,'de',215,'5.8',2200,'1980s British wedge supercar, low body, white paint'],
    ['ferrari_308','Ferrari','308 GTB',1977,'de',240,'6.5',6500,'1970s Italian sports coupe, pop-up lights, red paint'],
    ['lambo_countach','Lamborghini','Countach',1985,'de',375,'5.0',12000,'1980s Italian supercar, wedge body, white paint'],
    ['deLorean','DMC','DeLorean',1981,'us',130,'10.5',2500,'1980s American sports coupe, stainless steel body, gullwing doors'],
    ['vw_bus','VW','T2 Bus',1972,'de',60,'25.0',900,'1970s German van, two-tone paint, round headlights'],
    ['mini','Mini','Cooper',1969,'de',70,'12.0',700,'1960s British small car, round headlights, red paint'],
    ['fiat500','Fiat','500',1968,'de',30,'30.0',400,'1960s Italian small car, rounded body, beige paint'],
    ['fiat124','Fiat','124 Spider',1970,'de',110,'11.0',900,'1970s Italian roadster, long hood, red paint'],
    ['alfa_gtv','Alfa Romeo','GTV6',1983,'de',160,'9.0',1100,'1980s Italian coupe, wedge body, silver paint'],
  ];

  function hash(s) {
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
    return Math.abs(h);
  }

  function slotsFor(tier, i) {
    const base = ['Кузов', 'Двигатель', 'КПП', 'Подвеска', 'Колёса'];
    if (tier === 'start') return i % 4 === 0 ? base.concat(['Салон']) : base;
    const mid = base.concat(['Салон']);
    if (tier === 'mid') {
      return i % 3 === 0 ? mid.concat(['Электрика', 'Тормоза']) : mid.concat(['Электрика']);
    }
    const dream = mid.concat(['Электрика', 'Оптика']);
    return dream.concat(['Выхлоп', 'Радиатор', 'Рулевое'].slice(0, 1 + (i % 3)));
  }

  const MODELS = RAW.map((r, i) => {
    const [id, brand, name, year, platform, power, accel, valueK, body] = r;
    const value = valueK * 1000;
    const tier = value < 250000 ? 'start' : value < 1500000 ? 'mid' : 'dream';
    const h = hash(id);
    const diff = tier === 'start' ? 1 + (value > 120000 ? 1 : 0)
      : tier === 'mid' ? 2 + (value > 800000 ? 1 : 0)
        : 4 + (value > 3000000 ? 1 : 0);

    return {
      id, brand, name, year, platform, power, accel, value, tier, diff,
      geo: {
        len: 0.78 + (h % 18) / 100,
        roof: 0.46 + ((h >> 3) % 16) / 100,
        roofPos: 0.27 + ((h >> 5) % 13) / 100,
        roofLen: 0.32 + ((h >> 7) % 14) / 100,
      },
      slots: slotsFor(tier, i),
      body: body,
    };
  });

  root.RAZBORKA_CARS100 = { models: MODELS, raw: RAW };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.RAZBORKA_CARS100;
})(typeof window !== 'undefined' ? window : globalThis);
