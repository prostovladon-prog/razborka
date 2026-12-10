/* РАЗБОРКА — 30 современных премиальных моделей.
   Поля: id, brand, name, generation, y0, y1, markets, body, platform,
         power, accel, value (₽), limited, serviceWeek (₽), desc, source */
(function (root) {
  'use strict';

  const RAW = [
    /* люкс-седаны */
    ['bmw7g70','BMW','7 Series', 'G70', 2022, 2026, ['eu','us','ru','cn'], 'sedan', 375, '5.2', 12000000, null, 350000,
      'modern German luxury sedan, huge vertical kidney grille, slim split headlights, long body, black paint'],
    ['benz_s_w223','Mercedes-Benz','S-Class', 'W223', 2020, 2026, ['eu','us','ru','cn'], 'sedan', 435, '4.9', 11000000, null, 340000,
      'modern German luxury sedan, smooth rounded body, slim headlights, large chrome grille, black paint'],
    ['maybach_s680','Maybach','S680', 'Z223', 2021, 2026, ['eu','ru','cn'], 'sedan', 612, '4.5', 18000000, null, 480000,
      'modern ultra-luxury sedan, two-tone black and silver paint, chrome pillars, long wheelbase'],
    ['audi_a8_d5','Audi','A8', 'D5', 2017, 2026, ['eu','ru','cn'], 'sedan', 340, '5.7', 9000000, null, 300000,
      'modern German luxury sedan, wide single-frame grille, sharp LED headlights, silver paint'],
    ['bentley_flying','Bentley','Flying Spur', 'III', 2019, 2026, ['eu','us','ru','cn'], 'sedan', 635, '3.8', 22000000, null, 600000,
      'modern British luxury sedan, large chrome mesh grille, round headlights, long body, dark green paint'],
    ['rolls_ghost','Rolls-Royce','Ghost', 'II', 2020, 2026, ['eu','us','ru','cn'], 'sedan', 571, '4.8', 28000000, 200, 700000,
      'modern British ultra-luxury sedan, tall chrome grille, rectangular headlights, long hood, white paint'],
    ['lexus_ls500','Lexus','LS500', 'XF50', 2017, 2026, ['us','jp','ru','cn'], 'sedan', 421, '5.0', 8000000, null, 260000,
      'modern Japanese luxury sedan, large spindle grille, sharp headlights, black paint'],
    ['genesis_g90','Genesis','G90', 'II', 2022, 2026, ['us','kr','ru'], 'sedan', 380, '5.2', 7000000, null, 240000,
      'modern Korean luxury sedan, wide crest grille, two-line headlights, dark blue paint'],

    /* премиум-SUV */
    ['rolls_cullinan','Rolls-Royce','Cullinan', 'I', 2018, 2026, ['eu','us','ru','cn'], 'suv', 571, '5.2', 32000000, 150, 800000,
      'modern British luxury SUV, tall boxy body, chrome grille, suicide doors, white paint'],
    ['bentley_bentayga','Bentley','Bentayga', 'I', 2020, 2026, ['eu','us','ru','cn'], 'suv', 550, '4.5', 20000000, null, 560000,
      'modern British luxury SUV, large mesh grille, round headlights, muscular body, dark grey paint'],
    ['rr_l460','Land Rover','Range Rover', 'L460', 2021, 2026, ['eu','us','ru','cn'], 'suv', 530, '4.6', 14000000, null, 380000,
      'modern British luxury SUV, floating roof, flush door handles, clean surfaces, black paint'],
    ['g63','Mercedes-Benz','G63', 'W463', 2018, 2026, ['eu','us','ru','cn'], 'suv', 585, '4.5', 16000000, null, 420000,
      'modern boxy luxury off-road SUV, flat sides, round headlights, exposed hinges, black paint'],
    ['bmw_x7','BMW','X7', 'G07', 2018, 2026, ['eu','us','ru','cn'], 'suv', 530, '4.7', 11000000, null, 330000,
      'modern large German SUV, tall kidney grille, slim headlights, boxy body, white paint'],
    ['urus','Lamborghini','Urus', 'I', 2017, 2026, ['eu','us','ru','cn'], 'suv', 650, '3.6', 24000000, null, 620000,
      'modern Italian super SUV, angular body, sharp headlights, low roofline, yellow paint'],
    ['escalade','Cadillac','Escalade', 'V', 2020, 2026, ['us','ru'], 'suv', 420, '5.9', 12000000, null, 320000,
      'modern American full-size luxury SUV, huge boxy body, vertical LED lights, chrome grille, black paint'],
    ['lx600','Lexus','LX600', 'J310', 2021, 2026, ['us','jp','ru'], 'suv', 415, '6.0', 11000000, null, 310000,
      'modern Japanese luxury SUV, large spindle grille, boxy body, white paint'],

    /* гиперкары */
    ['chiron','Bugatti','Chiron', 'I', 2016, 2022, ['eu','us'], 'hyper', 1500, '2.4', 380000000, 100, 900000,
      'modern hypercar, wide low body, horseshoe grille, two-tone blue and black paint'],
    ['jesko','Koenigsegg','Jesko', 'I', 2019, 2026, ['eu','us'], 'hyper', 1600, '2.5', 300000000, 125, 850000,
      'modern hypercar, extreme aero, large rear wing, low wedge body, white paint'],
    ['huayra','Pagani','Huayra', 'I', 2012, 2018, ['eu','us'], 'hyper', 730, '3.2', 250000000, 100, 800000,
      'modern Italian hypercar, curved body, quad exhaust, gullwing doors, silver paint'],
    ['sf90','Ferrari','SF90', 'F173', 2019, 2026, ['eu','us','cn'], 'hyper', 1000, '2.5', 90000000, null, 700000,
      'modern Italian hybrid supercar, low nose, sharp headlights, red paint'],
    ['revuelto','Lamborghini','Revuelto', 'I', 2023, 2026, ['eu','us','cn'], 'hyper', 1015, '2.5', 85000000, null, 680000,
      'modern Italian hybrid supercar, angular wedge body, Y-shaped lights, green paint'],
    ['mclaren_765','McLaren','765LT', 'I', 2020, 2023, ['eu','us'], 'hyper', 765, '2.8', 55000000, 150, 600000,
      'modern British supercar, low wide body, large rear wing, orange paint'],
    ['gt3rs','Porsche','911 GT3 RS', '992', 2022, 2026, ['eu','us','ru'], 'sport', 525, '3.2', 40000000, null, 500000,
      'modern German track sports car, huge swan-neck wing, vents on fenders, white paint with accents'],
    ['valkyrie','Aston Martin','Valkyrie', 'I', 2021, 2024, ['eu','us'], 'hyper', 1160, '2.5', 200000000, 150, 880000,
      'modern British hypercar, extreme aerodynamic body, low cockpit, silver paint'],

    /* спорт и электро */
    ['plaid','Tesla','Model S Plaid', 'I', 2021, 2026, ['us','eu','ru','cn'], 'ev', 1020, '2.1', 12000000, null, 200000,
      'modern electric sedan, smooth closed front, slim lights, white paint'],
    ['taycan','Porsche','Taycan Turbo S', 'J1', 2019, 2026, ['eu','us','ru','cn'], 'ev', 761, '2.8', 15000000, null, 260000,
      'modern electric sports sedan, low nose, four-point lights, blue paint'],
    ['m5g90','BMW','M5', 'G90', 2024, 2026, ['eu','us','ru'], 'sedan', 727, '3.5', 14000000, null, 360000,
      'modern German super sedan, wide arches, quad exhaust, dark grey paint'],
    ['rs6','Audi','RS6', 'C8', 2019, 2026, ['eu','us','ru'], 'wagon', 600, '3.6', 12000000, null, 340000,
      'modern German performance wagon, wide arches, big wheels, grey paint'],
    ['amg_gt','Mercedes-Benz','AMG GT', 'C190', 2014, 2026, ['eu','us','ru'], 'sport', 585, '3.2', 18000000, null, 450000,
      'modern German sports coupe, long hood, wide rear, silver paint'],
    ['gtr_r35','Nissan','GT-R', 'R35', 2007, 2024, ['jp','us','eu','ru'], 'sport', 570, '2.9', 12000000, null, 300000,
      'modern Japanese supercar coupe, angular body, quad round taillights, silver paint'],
  ];

  const MODELS = RAW.map(r => {
    const [id, brand, name, generation, y0, y1, markets, body, power, accel, value, limited, service, desc] = r;
    return {
      id, brand, name, generation, years: [y0, y1], markets: markets.slice(),
      body, platform: 'premium', tier: 'premium',
      power, accel, value, limited, serviceWeek: service,
      originalOnly: true,
      diff: 5,
      geo: { len: .90, roof: .50, roofPos: .31, roofLen: .38 },
      slots: ['Кузов', 'Двигатель', 'КПП', 'Подвеска', 'Колёса', 'Салон', 'Электрика', 'Оптика'],
      body_desc: desc,
      source: 'catalog v1: production years, generation and market availability (internal reference)',
    };
  });

  root.RAZBORKA_PREMIUM = { models: MODELS, raw: RAW };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.RAZBORKA_PREMIUM;
})(typeof window !== 'undefined' ? window : globalThis);
