/* РАЗБОРКА — данные: модели, слоты, детали, совместимость.
   Не зависит от UI и сервера — можно грузить и в node. */
(function (root) {
  'use strict';

  const MODELS = [
    { id:'2107', brand:'ВАЗ', name:'2107', year:1988, tier:'start', diff:1, platform:'ru',
      power:72,  accel:'17.0', value:42000,  geo:{len:.78, roof:.62, roofPos:.30, roofLen:.40},
      slots:['Кузов','Двигатель','КПП','Подвеска','Колёса'] },

    { id:'2110', brand:'ВАЗ', name:'2110', year:2001, tier:'start', diff:1, platform:'ru',
      power:92,  accel:'12.8', value:180000, geo:{len:.84, roof:.60, roofPos:.28, roofLen:.44},
      slots:['Кузов','Двигатель','КПП','Подвеска','Колёса'] },

    { id:'civic', brand:'Honda', name:'Civic EK', year:1998, tier:'start', diff:2, platform:'jp',
      power:160, accel:'8.9',  value:320000, geo:{len:.80, roof:.58, roofPos:.26, roofLen:.46},
      slots:['Кузов','Двигатель','КПП','Подвеска','Колёса','Салон'] },

    { id:'e36', brand:'BMW', name:'M3 E36', year:1995, tier:'mid', diff:2, platform:'de',
      power:286, accel:'6.0',  value:900000, geo:{len:.86, roof:.54, roofPos:.30, roofLen:.38},
      slots:['Кузов','Двигатель','КПП','Подвеска','Колёса','Салон'] },

    { id:'e46', brand:'BMW', name:'330i E46', year:2002, tier:'mid', diff:2, platform:'de',
      power:231, accel:'6.5',  value:780000, geo:{len:.88, roof:.55, roofPos:.30, roofLen:.40},
      slots:['Кузов','Двигатель','КПП','Подвеска','Колёса','Салон'] },

    { id:'s14', brand:'Nissan', name:'Silvia S14', year:1997, tier:'mid', diff:3, platform:'jp',
      power:220, accel:'6.8',  value:1200000, geo:{len:.84, roof:.50, roofPos:.34, roofLen:.34},
      slots:['Кузов','Двигатель','КПП','Подвеска','Колёса','Салон','Электрика'] },

    { id:'evo', brand:'Mitsubishi', name:'Lancer Evo VIII', year:2003, tier:'mid', diff:3, platform:'jp',
      power:280, accel:'4.9',  value:1900000, geo:{len:.86, roof:.52, roofPos:.28, roofLen:.40},
      slots:['Кузов','Двигатель','КПП','Подвеска','Колёса','Салон','Электрика'] },

    { id:'mustang', brand:'Ford', name:'Mustang GT', year:2010, tier:'mid', diff:3, platform:'us',
      power:315, accel:'5.4',  value:1600000, geo:{len:.92, roof:.52, roofPos:.32, roofLen:.36},
      slots:['Кузов','Двигатель','КПП','Подвеска','Колёса','Салон','Электрика'] },

    { id:'supra', brand:'Toyota', name:'Supra A80', year:1994, tier:'dream', diff:4, platform:'jp',
      power:330, accel:'4.6',  value:3500000, geo:{len:.88, roof:.48, roofPos:.32, roofLen:.34},
      slots:['Кузов','Двигатель','КПП','Подвеска','Колёса','Салон','Электрика','Оптика'] },

    { id:'r34', brand:'Nissan', name:'Skyline R34', year:1999, tier:'dream', diff:4, platform:'jp',
      power:280, accel:'4.9',  value:4200000, geo:{len:.88, roof:.50, roofPos:.30, roofLen:.36},
      slots:['Кузов','Двигатель','КПП','Подвеска','Колёса','Салон','Электрика','Оптика'] },

    { id:'m3e92', brand:'BMW', name:'M3 E92', year:2008, tier:'dream', diff:4, platform:'de',
      power:420, accel:'4.8',  value:2900000, geo:{len:.90, roof:.50, roofPos:.32, roofLen:.36},
      slots:['Кузов','Двигатель','КПП','Подвеска','Колёса','Салон','Электрика','Оптика'] },

    { id:'p911', brand:'Porsche', name:'911 (930)', year:1986, tier:'dream', diff:5, platform:'de',
      power:300, accel:'5.2',  value:6800000, geo:{len:.82, roof:.46, roofPos:.40, roofLen:.28},
      slots:['Кузов','Двигатель','КПП','Подвеска','Колёса','Салон','Электрика','Оптика','Тормоза'] },

    /* ── вторая волна ─────────────────────────────────── */
    { id:'2106', brand:'ВАЗ', name:'2106', year:1979, tier:'start', diff:1, platform:'ru',
      power:75, accel:'17.5', value:38000, geo:{len:.78, roof:.63, roofPos:.29, roofLen:.42},
      slots:['Кузов','Двигатель','КПП','Подвеска','Колёса'] },

    { id:'moskvich', brand:'Москвич', name:'412', year:1976, tier:'start', diff:1, platform:'ru',
      power:75, accel:'18.0', value:45000, geo:{len:.78, roof:.61, roofPos:.31, roofLen:.40},
      slots:['Кузов','Двигатель','КПП','Подвеска','Колёса'] },

    { id:'volga', brand:'ГАЗ', name:'24 Волга', year:1985, tier:'mid', diff:2, platform:'ru',
      power:95, accel:'15.0', value:260000, geo:{len:.94, roof:.58, roofPos:.30, roofLen:.46},
      slots:['Кузов','Двигатель','КПП','Подвеска','Колёса','Тормоза'] },

    { id:'integra', brand:'Honda', name:'Integra DC2', year:1995, tier:'mid', diff:2, platform:'jp',
      power:190, accel:'7.2', value:950000, geo:{len:.84, roof:.54, roofPos:.28, roofLen:.40},
      slots:['Кузов','Двигатель','КПП','Подвеска','Колёса','Салон','Выхлоп'] },

    { id:'mark2', brand:'Toyota', name:'Mark II JZX100', year:1996, tier:'mid', diff:3, platform:'jp',
      power:220, accel:'6.9', value:1400000, geo:{len:.90, roof:.53, roofPos:.31, roofLen:.40},
      slots:['Кузов','Двигатель','КПП','Подвеска','Колёса','Салон','Электрика','Выхлоп'] },

    { id:'wrx', brand:'Subaru', name:'Impreza WRX', year:2002, tier:'mid', diff:3, platform:'jp',
      power:265, accel:'5.1', value:1750000, geo:{len:.86, roof:.53, roofPos:.27, roofLen:.42},
      slots:['Кузов','Двигатель','КПП','Подвеска','Колёса','Салон','Радиатор'] },

    { id:'rx7', brand:'Mazda', name:'RX-7 FD', year:1993, tier:'dream', diff:4, platform:'jp',
      power:265, accel:'4.9', value:3800000, geo:{len:.86, roof:.46, roofPos:.34, roofLen:.32},
      slots:['Кузов','Двигатель','КПП','Подвеска','Колёса','Салон','Электрика','Оптика'] },

    { id:'s13', brand:'Nissan', name:'180SX', year:1991, tier:'mid', diff:3, platform:'jp',
      power:205, accel:'7.0', value:1100000, geo:{len:.85, roof:.50, roofPos:.33, roofLen:.34},
      slots:['Кузов','Двигатель','КПП','Подвеска','Колёса','Салон'] },

    { id:'audi80', brand:'Audi', name:'80 B4', year:1992, tier:'start', diff:2, platform:'de',
      power:115, accel:'10.8', value:420000, geo:{len:.88, roof:.56, roofPos:.30, roofLen:.44},
      slots:['Кузов','Двигатель','КПП','Подвеска','Колёса','Рулевое'] },

    { id:'golf2', brand:'VW', name:'Golf Mk2', year:1990, tier:'start', diff:2, platform:'de',
      power:90, accel:'11.5', value:350000, geo:{len:.80, roof:.57, roofPos:.27, roofLen:.46},
      slots:['Кузов','Двигатель','КПП','Подвеска','Колёса'] },

    { id:'w124', brand:'Mercedes', name:'W124', year:1990, tier:'mid', diff:3, platform:'de',
      power:180, accel:'8.4', value:1200000, geo:{len:.92, roof:.55, roofPos:.30, roofLen:.44},
      slots:['Кузов','Двигатель','КПП','Подвеска','Колёса','Салон','Рулевое'] },

    { id:'e30', brand:'BMW', name:'325i E30', year:1988, tier:'mid', diff:2, platform:'de',
      power:170, accel:'7.9', value:1050000, geo:{len:.84, roof:.54, roofPos:.31, roofLen:.38},
      slots:['Кузов','Двигатель','КПП','Подвеска','Колёса','Салон'] },
  ];

  /* вторая сотня машин подключается отдельным файлом */
  if (!root.RAZBORKA_CARS100 && typeof require === 'function') {
    try { require('./cars100.js'); } catch (e) { /* ignore */ }
  }
  if (root.RAZBORKA_CARS100 && root.RAZBORKA_CARS100.models) {
    root.RAZBORKA_CARS100.models.forEach(m => MODELS.push(m));
  }

  /* премиум-пакет */
  if (!root.RAZBORKA_PREMIUM && typeof require === 'function') {
    try { require('./premium30.js'); } catch (e) { /* ignore */ }
  }
  if (root.RAZBORKA_PREMIUM && root.RAZBORKA_PREMIUM.models) {
    root.RAZBORKA_PREMIUM.models.forEach(m => MODELS.push(m));
  }

  /* четвёртая волна: 400 машин */
  if (!root.RAZBORKA_CARS400 && typeof require === 'function') {
    try { require('./cars400.js'); } catch (e) { /* ignore */ }
  }
  if (root.RAZBORKA_CARS400 && root.RAZBORKA_CARS400.models) {
    const seenId = new Set(MODELS.map(m => m.id));
    const seenKey = new Set(MODELS.map(m => (m.brand + '|' + m.name + '|' + (m.years || [m.year, m.year]).join('-')).toLowerCase()));
    const candidates = [];
    root.RAZBORKA_CARS400.models.forEach(m => {
      const k = (m.brand + '|' + m.name + '|' + (m.years || [m.year, m.year]).join('-')).toLowerCase();
      if (seenId.has(m.id) || seenKey.has(k)) return;
      seenId.add(m.id);
      seenKey.add(k);
      candidates.push(m);
    });
    // ровно 400 новых: сначала все современные (2010+), затем классика
    const modern = candidates.filter(m => (m.years || [m.year])[0] >= 2010);
    const classic = candidates.filter(m => (m.years || [m.year])[0] < 2010);
    const picked = modern.concat(classic).slice(0, 400);
    picked.forEach(m => MODELS.push(m));
  }

  /* в игру попадают только модели с готовым PNG (art.js) */
  if (!root.RAZBORKA_ART && typeof require === 'function') {
    try { require('./art.js'); } catch (e) { /* ignore */ }
  }
  if (root.RAZBORKA_ART && Array.isArray(root.RAZBORKA_ART.ids)) {
    const have = new Set(root.RAZBORKA_ART.ids);
    for (let i = MODELS.length - 1; i >= 0; i--) {
      if (!have.has(MODELS[i].id)) MODELS.splice(i, 1);
    }
  }

  /* ── нормализация каталога ───────────────────────── */
  const BODY_HINT = {
    e36:'coupe', e46:'sedan', m3e92:'coupe', e30:'coupe', civic:'hatch',
    s14:'coupe', s13:'coupe', supra:'coupe', r34:'coupe', rx7:'coupe',
    evo:'sedan', mustang:'coupe', p911:'coupe', integra:'coupe',
    mark2:'sedan', wrx:'sedan', golf2:'hatch', w124:'sedan', audi80:'sedan',
    '2107':'sedan', '2110':'sedan', '2106':'sedan', moskvich:'sedan', volga:'sedan',
    niva:'suv', uaz: 'suv', cherokee:'suv',
  };

  function bodyEnum(text) {
    const s = String(text || '').toLowerCase();
    if (s.includes('pickup')) return 'pickup';
    if (s.includes('van')) return 'van';
    if (s.includes('roadster')) return 'roadster';
    if (s.includes('hatchback')) return 'hatch';
    if (s.includes('wagon')) return 'wagon';
    if (s.includes('suv') || s.includes('off-road')) return 'suv';
    if (s.includes('hypercar') || s.includes('supercar')) return 'hyper';
    if (s.includes('coupe')) return 'coupe';
    if (s.includes('sedan')) return 'sedan';
    return 'other';
  }

  MODELS.forEach(m => {
    if (typeof m.body === 'string' && m.body.length > 18) {
      m.body_desc = m.body;
      m.body = bodyEnum(m.body);
    }
    if (!m.body) m.body = BODY_HINT[m.id] || 'other';
    if (!m.generation) m.generation = 'base';
    if (!m.years) m.years = [m.year, m.year];
    if (!m.markets) m.markets = ['global'];
    if (!m.source) m.source = 'internal catalog';
    m.asset = 'assets/cars/' + m.id + '.png';
  });

  const SLOT_KEYS = {
    'Кузов':'kuzov', 'Двигатель':'engine', 'КПП':'gearbox', 'Подвеска':'suspension',
    'Колёса':'wheels', 'Салон':'interior', 'Электрика':'electrics', 'Оптика':'optics',
    'Тормоза':'brakes', 'Выхлоп':'exhaust', 'Радиатор':'radiator', 'Рулевое':'steering',
  };

  const SLOT_INFO = {
    kuzov:      { name:'Кузов',      weight: 1.35, part:'кузов' },
    engine:     { name:'Двигатель',  weight: 1.60, part:'двигатель' },
    gearbox:    { name:'КПП',        weight: 1.05, part:'КПП' },
    suspension: { name:'Подвеска',   weight: 0.85, part:'подвеска' },
    wheels:     { name:'Колёса',     weight: 0.70, part:'диски с резиной' },
    interior:   { name:'Салон',      weight: 0.65, part:'салон' },
    electrics:  { name:'Электрика',  weight: 0.75, part:'коса проводов' },
    optics:     { name:'Оптика',     weight: 0.55, part:'фара' },
    brakes:     { name:'Тормоза',    weight: 0.80, part:'тормозные диски' },
    exhaust:    { name:'Выхлоп',     weight: 0.75, part:'выпускная система' },
    radiator:   { name:'Радиатор',   weight: 0.60, part:'радиатор' },
    steering:   { name:'Рулевое',    weight: 0.70, part:'рулевая рейка' },
  };

  const PLATFORM_NAME = { ru:'СССР/РФ', jp:'Япония', de:'Германия', us:'США', all:'Универсал', premium:'Премиум' };

  /* Детали: ключ = платформа + слот, качество 1 (рабочая) / 2 (идеал).
     Часть деталей универсальна (колёса, салон, электрика). */
  const PART_FLAVOUR = {
    ru: { engine:'карбюраторный мотор', gearbox:'4-ступенчатая КПП', kuzov:'штампованный кузов',
          suspension:'балка', wheels:'штамповка R13', interior:'дерматин', electrics:'проводка 12В', optics:'фара ФГ-140' },
    jp: { engine:'турбомотор 2.0', gearbox:'5-ступенчатая КПП', kuzov:'кузов с заводской сваркой',
          suspension:'стойки с занижением', wheels:'литьё R16', interior:'ковши', electrics:'коса под свап', optics:'ксенон' },
    de: { engine:'рядная шестёрка', gearbox:'6-ступенчатая КПП', kuzov:'кузов с заводской сваркой',
          suspension:'винтовая подвеска', wheels:'литьё R17', interior:'рекаро', electrics:'CAN-проводка', optics:'линза' },
    us: { engine:'V8', gearbox:'автомат', kuzov:'кузов фастбэк',
          suspension:'мост', wheels:'хром R18', interior:'кожа', electrics:'проводка 12В', optics:'квадратная фара' },
    all:{ wheels:'кованые диски R15', interior:'салон с разборки', electrics:'универсальная коса' },
    premium: { engine:'оригинальный мотор', gearbox:'оригинальная КПП', kuzov:'оригинальный кузов',
               suspension:'оригинальная пневмоподвеска', wheels:'оригинальное литьё R21',
               interior:'оригинальный кожаный салон', electrics:'оригинальная проводка',
               optics:'оригинальная матричная фара', brakes:'оригинальные карбон-керамические тормоза',
               exhaust:'оригинальный выпуск', radiator:'оригинальный радиатор', steering:'оригинальная рейка' },
  };

  const PART_NAMES_PREFIX = {
    ru:'Союз', jp:'Япония', de:'Германия', us:'США', all:'Универсал', premium:'Оригинал',
    cn:'Китай', kr:'Корея',
  };

  const PLATFORM_MULT = { ru: 1, jp: 1.1, de: 1.2, us: 1.1, all: 0.8, premium: 25, cn: 1, kr: 1.05 };

  const PARTS = {};
  const PART_LIST = [];

  function addPart(platform, slotKey, quality) {
    const info = SLOT_INFO[slotKey];
    const flavour = (PART_FLAVOUR[platform] && PART_FLAVOUR[platform][slotKey]) || info.part;
    const qName = quality === 2 ? 'идеал' : 'рабочая';
    const id = `${slotKey}_${platform}_${quality}`;
    const value = Math.round(12000 * info.weight * (PLATFORM_MULT[platform] || 1) * (quality === 2 ? 1.5 : 1));
    const def = {
      id, slot: slotKey, slotName: info.name, platform, quality,
      name: `${PART_NAMES_PREFIX[platform]}: ${flavour} (${qName})`,
      short: flavour, value,
      rarity: quality === 2 ? 'rare' : 'common',
    };
    PARTS[id] = def;
    PART_LIST.push(def);
  }

  ['ru','jp','de','us','premium','cn','kr'].forEach(p => {
    Object.keys(SLOT_INFO).forEach(s => {
      // у платформы есть не все слоты: салон/электрика/оптика местами универсальны
      if ((s === 'interior' || s === 'electrics' || s === 'optics') && !['de','premium','cn','kr'].includes(p)) return;
      addPart(p, s, 1);
      addPart(p, s, 2);
    });
  });

  ['wheels','interior','electrics'].forEach(s => {
    addPart('all', s, 1);
    addPart('all', s, 2);
  });

  /* Уникальные редкие детали под конкретные модели */
  const UNIQUE_PARTS = [
    { id:'s54_m3', slot:'engine', platform:'de', models:['e46','m3e92'], quality:2,
      name:'BMW S54: мотор M3 (идеал)', short:'S54', value:420000, rarity:'unique' },
    { id:'rb26_r34', slot:'engine', platform:'jp', models:['r34'], quality:2,
      name:'Nissan RB26DETT (идеал)', short:'RB26', value:520000, rarity:'unique' },
    { id:'2jz_supra', slot:'engine', platform:'jp', models:['supra'], quality:2,
      name:'Toyota 2JZ-GTE (идеал)', short:'2JZ', value:480000, rarity:'unique' },
    { id:'mtech_e36', slot:'kuzov', platform:'de', models:['e36'], quality:2,
      name:'Кузов M-Technik E36 (идеал)', short:'M-Technik', value:260000, rarity:'unique' },
    { id:'brembo_de', slot:'brakes', platform:'de', quality:2,
      name:'Brembo: тормоза (идеал)', short:'Brembo', value:180000, rarity:'unique' },
    { id:'recaro_all', slot:'interior', platform:'all', quality:2,
      name:'Recaro: ковши (идеал)', short:'Recaro', value:140000, rarity:'unique' },
  ];

  UNIQUE_PARTS.forEach(def => {
    PARTS[def.id] = Object.assign({ slotName: SLOT_INFO[def.slot].name }, def);
    PART_LIST.push(PARTS[def.id]);
  });

  function modelById(id) { return MODELS.find(m => m.id === id); }
  function partById(id) { return PARTS[id]; }

  function fits(def, model) {
    if (!def || !model) return false;
    if (def.models) return def.models.includes(model.id);
    if (def.platform === 'all') return true;
    return def.platform === model.platform;
  }

  function slotKeyForModel(model, slotName) { return SLOT_KEYS[slotName] || null; }

  function requiredSlots(model) {
    return model.slots.map(name => {
      const key = SLOT_KEYS[name];
      return { key, name, info: SLOT_INFO[key] };
    });
  }

  function carValue(modelId, condition, parts) {
    const m = modelById(modelId);
    if (!m) return 0;
    let v = m.value * (0.35 + 0.65 * (condition || 0) / 100);
    Object.keys(parts || {}).forEach(k => {
      const d = partById(parts[k] && parts[k].defId ? parts[k].defId : parts[k]);
      if (d) v += d.value * 0.55;
    });
    return Math.round(v);
  }

  const API = { MODELS, SLOT_KEYS, SLOT_INFO, PLATFORM_NAME, PARTS, PART_LIST,
                modelById, partById, fits, requiredSlots, carValue };

  root.RazborkaData = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);

