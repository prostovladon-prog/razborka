/* РАЗБОРКА — интерфейс поверх игрового сервера */
(function () {
  'use strict';

  const D = window.RazborkaData;
  const S = window.RazborkaServer.createServer({ testFixtures: false });
  const $ = (s, r = document) => r.querySelector(s);
  const fmt = (n) => new Intl.NumberFormat('ru-RU').format(Math.round(n || 0));

  const SAVE = 'razborka_v3';
  let me = 'u1';

  /* Telegram: полный экран, безопасные отступы */
  (function telegram() {
    const tg = window.Telegram && window.Telegram.WebApp;
    if (!tg || tg.platform === 'unknown') return;
    try {
      tg.ready();
      tg.expand();

      const canFullscreen = typeof tg.isVersionAtLeast !== 'function' || tg.isVersionAtLeast('8.0');
      if (tg.requestFullscreen && !tg.isFullscreen && canFullscreen) {
        try { tg.requestFullscreen(); } catch (e) { /* ignore */ }
      }
      if (tg.disableVerticalSwipes) tg.disableVerticalSwipes();
      if (tg.setHeaderColor) tg.setHeaderColor('#0b0c0e');
      if (tg.setBackgroundColor) tg.setBackgroundColor('#0b0c0e');
      if (tg.setBottomBarColor) tg.setBottomBarColor('#0b0c0e');

      const applyInsets = () => {
        const top = ((tg.contentSafeAreaInset && tg.contentSafeAreaInset.top) || 0) +
                    ((tg.safeAreaInset && tg.safeAreaInset.top) || 0);
        const bottom = ((tg.contentSafeAreaInset && tg.contentSafeAreaInset.bottom) || 0) +
                       ((tg.safeAreaInset && tg.safeAreaInset.bottom) || 0);
        document.documentElement.style.setProperty('--tg-top', top + 'px');
        document.documentElement.style.setProperty('--tg-bottom', bottom + 'px');
      };
      applyInsets();
      if (tg.onEvent) {
        tg.onEvent('viewportChanged', applyInsets);
        tg.onEvent('fullscreenChanged', applyInsets);
      }
    } catch (e) { /* ignore */ }
  })();

  const ui = {
    tab: 'delivery',
    filter: 'all',
    q: '',
    limit: 24,
    hotOnly: false,
    era: 'all',
    body: 'all',
    market: 'all',
    priceMax: 0,
    onlyAvailable: false,
    marketTab: 'lots',
    lotFilter: { model: null, max: null, cond: null },
    partSlot: null,
    activeCar: null,
  };

  /* ── загрузка ─────────────────────────────────────── */
  (function boot() {
    try {
      const raw = localStorage.getItem(SAVE);
      if (raw) {
        const st = JSON.parse(raw);
        if (st.db) S.importState(st);
      }
    } catch (e) { /* ignore */ }
    if (!S.user(me)) S.seed();
  })();

  const save = () => {
    if (remote) return;
    try { localStorage.setItem(SAVE, JSON.stringify(Object.assign({ me }, S.exportState()))); }
    catch (e) { /* ignore */ }
  };

  const initData = window.Telegram?.WebApp?.initData;
  let remote = null;
  let remoteClock = 0;
  let pending = false;
  const snap = () => remote?.player || S.snapshot(me);
  const now = () => remote ? remote.player.now + Date.now() - remoteClock : S.now();
  const prefs = () => remote?.player || S.user(me);
  const lotsFor = (filter = {}) => remote ? remote.lots.filter(lot =>
    (!filter.modelId || lot.model.id === filter.modelId) &&
    (!filter.max || lot.startPrice <= filter.max) &&
    (!filter.minCondition || lot.condition >= filter.minCondition)) : S.lots(filter);

  async function requestGame(action, value) {
    const response = await fetch('/api/game', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'tma ' + initData },
      body: JSON.stringify({ action, value, initData }),
      signal: AbortSignal.timeout(5000),
    });
    if (response.status === 404) throw new Error('На сервере нужна новая версия игры');
    const data = await response.json();
    if (response.status === 401) {
      const reasons = {
        expired: 'Сессия истекла. Закрой игру и запусти её из бота',
        signature: 'Подпись Telegram не подтверждена. Проверьте настройки бота на сервере',
        config: 'На сервере не настроен бот',
        missing: 'Сервер не получил данные входа Telegram',
      };
      throw new Error(reasons[data.code] || 'Не удалось подтвердить вход через Telegram');
    }
    if (!response.ok) throw new Error(data.error || 'Сервер временно недоступен');
    if (['market','visit','invoice','findShowroom'].includes(action)) return data;
    remote = data.view;
    remoteClock = Date.now();
    me = remote.player.userId;
    if (action === 'setNickname' || action === 'session') {
      try {
        localStorage.setItem('razborka_profile:' + me, JSON.stringify({
          name: remote.player.name, nicknameSet: remote.player.nicknameSet,
        }));
      } catch { /* storage may be disabled */ }
    }
    return data;
  }

  async function play(method, value) {
    if (!remote) {
      if (['setNickname', 'finishTutorial', 'markNotificationsRead'].includes(method)) {
        return S[method](me, value);
      }
      return S[method](value);
    }
    if (pending) throw new Error('Пожалуйста, дождись ответа сервера');
    pending = true;
    try { return (await requestGame(method, value)).result; }
    finally { pending = false; }
  }
  const escapeText = value => String(value).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[c]);

  /* ── утилиты ──────────────────────────────────────── */
  function timeLeft(ts) {
    const ms = ts - now();
    if (ms <= 0) return 'завершены';
    const s = Math.floor(ms / 1000);
    const m = Math.floor(s / 60);
    const h = Math.floor(m / 60);
    if (h > 0) return `${h} ч ${m % 60} мин`;
    if (m > 0) return `${m} мин ${s % 60} с`;
    return `${s} с`;
  }

  const TIER = {
    start: { label: 'СТАРТ' },
    mid: { label: 'СРЕДНЯЯ' },
    dream: { label: 'МЕЧТА' },
    premium: { label: 'ПРЕМИУМ' },
  };

  const SLOT_ID = D.SLOT_KEYS;

  function partIcon(slotKey) {
    const src = window.RAZBORKA ? RAZBORKA.part(slotKey) : '';
    return `<span class="part"><b>${(D.SLOT_INFO[slotKey] || {}).name ? D.SLOT_INFO[slotKey].name[0] : '•'}</b>` +
           `<img src="${src}" alt="" loading="lazy" onerror="this.remove()"></span>`;
  }

  const illustrated = new Set(window.RAZBORKA_ART?.ids || []);
  const thumbUrl = id => `assets/cars/thumbs/${id}.webp`;

  const rarityNames = ['Обычная','Необычная','Редкая','Эпическая','Легендарная','Эксклюзивная','Коллекционная'];
  function rarityLevel(m) {
    return ['bmw_m1','lambo_countach','p911','ferrari_308'].includes(m.id) ? 6 :
      [220000,750000,2500000,6000000,25000000].filter(price => m.value >= price).length;
  }
  function rarity(m) {
    const level = rarityLevel(m);
    return `<span class="rarity r${level}">${rarityNames[level]}</span>`;
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function updateLight() {
    const h = new Date().getHours();
    document.body.dataset.light = h < 6 || h >= 21 ? 'night' : h < 8 || h >= 18 ? 'dusk' : 'day';
  }
  updateLight();
  setInterval(updateLight, 60000);
  document.addEventListener('visibilitychange', updateLight);
  function workshop(cars, display = remote?.shop?.display) {
    const exhibit = display?.cars.find(c=>c.key===display.featured);
    const car = (exhibit && (cars.find(c=>c.id===exhibit.key) || {modelId:exhibit.model})) || cars.find(c => c.status === 'built') || cars.find(c => c.status === 'garage');
    const engine = car?.status === 'built' && !/^(tesla_|plaid|taycan|nissan_leaf|kia_ev6)/.test(car.modelId);
    return `<div class="workshop finish-${exhibit?.edition?exhibit.model:'base'} scene-${display?.garage || 'base'}">
      <div class="gate"><i></i></div><div class="lamp"></div>
      ${car ? carArt(car.modelId, 'display-car') : ''}
      ${exhibit?.plate ? plateTag(exhibit.plate) : ''}
      ${exhibit?.edition ? `<span class="edition-label">${exhibit.edition}${exhibit.serial ? ' №'+exhibit.serial : ''}</span>` : ''}
      ${engine ? '<i class="exhaust"></i>' : ''}
      ${Array.from({length:10}, (_,i)=>`<i class="dust" style="left:${(i*37+7)%100}%;top:${(i*23+17)%94}%;animation-delay:-${i*1.7}s"></i>`).join('')}
    </div>`;
  }

  function carArt(modelId, cls = '', eager = false) {
    const model = D.modelById(modelId);
    if (!model || !illustrated.has(model.id)) return '';
    const detail = cls === 'big' || cls === 'hero' || cls === 'display-car';
    return `<div class="car-art ${cls}">
      <img class="car-photo" src="${thumbUrl(model.id)}" alt="" decoding="async"
           data-full="assets/cars/${model.id}.png"
           ${eager || detail ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"'}>
      ${detail ? `<i aria-hidden="true" class="paint-light" style="--cutout:url('${thumbUrl(model.id)}')"></i>` : ''}
    </div>`;
  }

  document.addEventListener('error', event => {
    const image = event.target;
    if (!image.matches?.('.car-photo')) return;
    if (image.getAttribute('src') === image.dataset.full) image.remove();
    else image.src = image.dataset.full;
  }, true);

  const dots = (n) => '●'.repeat(n) + '<i>○</i>'.repeat(5 - n);

  /* ── шит и тост ───────────────────────────────────── */
  let liveLot = null;
  function sheet(html) {
    liveLot = null;
    $('#sheetBody').innerHTML = html;
    $('#sheet').classList.add('open');
    $('#sheet').setAttribute('aria-hidden', 'false');
  }
  function closeSheet() {
    liveLot = null;
    if (typeof stopStripAnim === 'function') stopStripAnim();
    $('#sheet').classList.remove('open');
    $('#sheet').setAttribute('aria-hidden', 'true');
  }

  let toastTimer;
  function toast(msg) {
    let el = $('#toast');
    if (!el) { el = document.createElement('div'); el.id = 'toast'; document.body.appendChild(el); }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function errToast(e) {
    toast(e && e.message ? e.message : 'Что-то пошло не так');
  }

  /* ── шапка ────────────────────────────────────────── */
  let lastBalance, countFrame;
  function showBalance(amount) {
    const label = $('#money'), previous = lastBalance;
    if (previous === amount) return;
    lastBalance = amount;
    cancelAnimationFrame(countFrame);
    if (!(amount > previous) || reduced.matches || document.hidden) {
      label.textContent = fmt(amount);
      return;
    }
    const start = performance.now();
    const step = t => {
      const k = Math.min(1, Math.max(0,(t-start)/680));
      label.textContent = fmt(amount - (amount-previous)*(1-k)**3);
      if (k < 1) countFrame = requestAnimationFrame(step);
    };
    countFrame = requestAnimationFrame(step);
    label.animate([{color:'#81f5af',textShadow:'0 0 10px #62df98'}, {color:'inherit'}],950);
  }
  function reward(button, value) {
    if (!value || reduced.matches || document.hidden) return;
    const r = button.getBoundingClientRect();
    const node = document.createElement('div');
    node.className = 'cash-float';
    node.textContent = '+' + fmt(value) + ' ₽';
    document.body.append(node);
    const x = Math.max(8,Math.min(innerWidth-node.offsetWidth-8,r.left+(r.width-node.offsetWidth)/2));
    node.style.left = x+'px';
    node.style.top = Math.max(95,r.top-22)+'px';
    node.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,offset:.2},{opacity:1,offset:.72},{opacity:0,transform:'translateY(-60px)'}],1200).onfinish=()=>node.remove();
  }
  function toolsAt(target, strong) {
    if (feedback.sound && audio?.state === 'running') {
      const noise = audio.createBuffer(1,Math.floor(audio.sampleRate*.23),audio.sampleRate);
      const samples = noise.getChannelData(0);
      for (let i=0;i<samples.length;i++) {
        const t=i/audio.sampleRate;
        samples[i]=(Math.random()-.5)*.32*(Math.exp(-42*t)+(strong && t>.08 ? .6*Math.exp(-38*(t-.08)):0));
      }
      const src=audio.createBufferSource(), metal=audio.createBiquadFilter();
      metal.type='bandpass'; metal.frequency.value=strong ? 2300 : 1250;
      src.buffer=noise; src.connect(metal); metal.connect(audio.destination); src.start();
    }
    if (!strong || reduced.matches || !target) return;
    const rect=target.getBoundingClientRect();
    for (let i=0;i<13;i++) {
      const el=document.createElement('i');
      el.className='spark';
      el.style.left=(rect.left+rect.width*.45)+'px';
      el.style.top=(rect.top+rect.height*.6)+'px';
      document.body.append(el);
      const x=Math.random()*140-70, y=20+Math.random()*55;
      el.animate([{transform:'translate(0,0)'},{transform:`translate(${x*.5}px,-${y}px)`,offset:.42},{transform:`translate(${x}px,25px)`,opacity:0}],400+Math.random()*350).onfinish=()=>el.remove();
    }
  }
  function refreshHeader() {
    const s = snap();
    showBalance(s.balance);
    const n = s.notifications.filter(x => !x.read).length;
    const b = $('#bellCount');
    b.hidden = n === 0;
    b.textContent = n > 9 ? '9+' : String(n);
    $('#money').title = s.reserved ? `Зарезервировано: ${fmt(s.reserved)} ₽` : '';
  }

  /* ── роутинг ──────────────────────────────────────── */
  function go(tab) {
    ui.tab = tab;
    document.body.dataset.tab = tab;
    document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tab));
    render();
    $('#view').scrollTop = 0;
  }

  function render() {
    refreshHeader();
    if (ui.tab === 'delivery') renderDelivery();
    else if (ui.tab === 'catalog') renderCatalog();
    else if (ui.tab === 'project') renderProject();
    else if (ui.tab === 'garage') renderGarage();
    else if (ui.tab === 'market') renderMarket();
    else if (ui.tab === 'top') renderTop();
  }

  /* ── каталог ──────────────────────────────────────── */
  function renderCatalog() {
    const s = snap();
    const owned = new Set(s.cars.map(c => c.modelId));
    const available = new Set(lotsFor({}).map(l => l.model.id));
    s.cars.forEach(c => available.add(c.modelId));

    const q = (ui.q || '').trim().toLowerCase();
    const eraOk = (m) => {
      const y = (m.years && m.years[0]) || m.year;
      if (ui.era === 'all') return true;
      if (ui.era === 'pre') return y < 1980;
      if (ui.era === '80') return y >= 1980 && y < 1990;
      if (ui.era === '90') return y >= 1990 && y < 2000;
      if (ui.era === '00') return y >= 2000 && y < 2010;
      if (ui.era === 'modern') return y >= 2010;
      return true;
    };

    const hot = new Set((s.rotation && s.rotation.hot) || []);

    const filtered = D.MODELS.filter(m =>
      (ui.filter === 'all' || m.tier === ui.filter) &&
      (!q || (m.brand + ' ' + m.name + ' ' + (m.generation || '')).toLowerCase().includes(q)) &&
      eraOk(m) &&
      (ui.body === 'all' || m.body === ui.body) &&
      (ui.market === 'all' || (m.markets || []).includes(ui.market) || (m.markets || []).includes('global')) &&
      (!ui.rarity || rarityNames[rarityLevel(m)] === ui.rarity) &&
      (!ui.priceMax || m.value <= ui.priceMax) &&
      (!ui.onlyAvailable || available.has(m.id)) &&
      (!ui.hotOnly || hot.has(m.id)));

    const list = filtered.slice(0, ui.limit);

    $('#view').innerHTML = `
      <section class="catalog">
        <button class="mini back" data-goto="delivery">‹ Привоз</button>
        <h1>Выбери, что собираешь</h1>
        <p class="sub">Модель — твоя цель. Дальше следи за лотами и собирай детали.</p>

        <input class="search" id="search" type="search" placeholder="Марка, модель, код кузова или год" value="${ui.q}">

        <div class="filters">
          ${chip('all', 'Все')}
          ${chip('start', 'На старт')}
          ${chip('mid', 'Средние')}
          ${chip('dream', 'Мечта')}
          ${chip('premium', 'Премиум')}
          <button class="chip ${ui.hotOnly ? 'on' : ''}" data-hot="1">Привоз недели</button>
        </div>

        <div class="filter-row">
          <select class="select" id="fEra">
            <option value="all">Любая эпоха</option>
            <option value="pre" ${ui.era === 'pre' ? 'selected' : ''}>до 1980</option>
            <option value="80" ${ui.era === '80' ? 'selected' : ''}>1980-е</option>
            <option value="90" ${ui.era === '90' ? 'selected' : ''}>1990-е</option>
            <option value="00" ${ui.era === '00' ? 'selected' : ''}>2000-е</option>
            <option value="modern" ${ui.era === 'modern' ? 'selected' : ''}>2010+</option>
          </select>
          <select class="select" id="fBody">
            <option value="all">Любой кузов</option>
            <option value="sedan" ${ui.body === 'sedan' ? 'selected' : ''}>Седан</option>
            <option value="coupe" ${ui.body === 'coupe' ? 'selected' : ''}>Купе</option>
            <option value="hatch" ${ui.body === 'hatch' ? 'selected' : ''}>Хэтчбек</option>
            <option value="suv" ${ui.body === 'suv' ? 'selected' : ''}>SUV</option>
            <option value="wagon" ${ui.body === 'wagon' ? 'selected' : ''}>Универсал</option>
            <option value="hyper" ${ui.body === 'hyper' ? 'selected' : ''}>Гиперкар</option>
          </select>
          <select class="select" id="fMarket">
            <option value="all">Любой рынок</option>
            <option value="ru" ${ui.market === 'ru' ? 'selected' : ''}>РФ</option>
            <option value="eu" ${ui.market === 'eu' ? 'selected' : ''}>Европа</option>
            <option value="us" ${ui.market === 'us' ? 'selected' : ''}>США</option>
            <option value="jp" ${ui.market === 'jp' ? 'selected' : ''}>Япония</option>
          </select>
          <select class="select" id="fRarity" aria-label="Редкость">
            <option value="">Любая редкость</option>
            ${rarityNames.map(n => `<option ${ui.rarity === n ? 'selected' : ''}>${n}</option>`).join('')}
          </select>
          <select class="select" id="fPrice">
            <option value="0">Любая цена</option>
            <option value="300000" ${ui.priceMax === 300000 ? 'selected' : ''}>до 300 тыс.</option>
            <option value="1500000" ${ui.priceMax === 1500000 ? 'selected' : ''}>до 1.5 млн</option>
            <option value="10000000" ${ui.priceMax === 10000000 ? 'selected' : ''}>до 10 млн</option>
          </select>
        </div>

        <label class="toggle">
          <input type="checkbox" id="fAvail" ${ui.onlyAvailable ? 'checked' : ''}>
          <span>Только доступные сейчас</span>
        </label>

        <p class="hint left">Найдено ${filtered.length} из ${D.MODELS.length}</p>

        <div class="grid">
          ${list.map((m, i) => card(m, owned.has(m.id), available.has(m.id), hot.has(m.id), i < 6)).join('')}
        </div>

        ${filtered.length > list.length ? `<button class="cta ghost" data-more="1">
          Показать ещё ${Math.min(24, filtered.length - list.length)}
        </button>` : `<p class="hint">Лотов на рынке: ${lotsFor({}).length} · ставки в игровой валюте</p>`}
      </section>`;
  }

  const chip = (id, label) =>
    `<button class="chip ${ui.filter === id ? 'on' : ''}" data-filter="${id}">${label}</button>`;

  function card(m, isOwned, isAvailable, isHot, eager) {
    return `<button class="car-card tier-${m.tier}" data-model="${m.id}">
      ${isHot ? '<span class="card-hot">НЕДЕЛЯ</span>' : ''}
      ${isAvailable ? '' : '<span class="card-flag">ЖДЁМ ЛОТ</span>'}
      ${carArt(m.id, '', eager)}
      <div class="car-info">
        <span class="tier">${TIER[m.tier].label}${isOwned ? ' · В ГАРАЖЕ' : ''}</span>
        <div class="car-name">${m.brand} ${m.name}</div>
        <div class="car-meta">${m.slots.length} деталей · ${(m.years || [m.year])[0]}${(m.years && m.years[1] !== m.years[0]) ? '–' + m.years[1] : ''}</div>
        ${rarity(m)} <div class="diff">${dots(m.diff)}</div>
      </div>
    </button>`;
  }

  function openModel(id) {
    const m = D.modelById(id);
    const s = snap();
    const mine = s.cars.find(c => c.modelId === id);
    const lots = lotsFor({ modelId: id });
    const watching = s.watch.includes(id);
    const years = m.years || [m.year, m.year];

    sheet(`
      ${carArt(id, 'big')}
      <div class="sheet-head">
        <span class="tier">${TIER[m.tier].label}</span> ${rarity(m)}
        <h2>${m.brand} ${m.name}</h2>
        <p class="year">${m.generation !== 'base' ? `Поколение ${m.generation} · ` : ''}${years[0]}–${years[1]} · ${D.PLATFORM_NAME[m.platform] || m.platform}</p>
      </div>

      <div class="specs">
        <div><b>${m.power}</b><span>л.с.</span></div>
        <div><b>${m.accel}</b><span>0–100</span></div>
        <div><b>${fmt(m.value)} ₽</b><span>оценка</span></div>
      </div>

      <div class="passport">
        <span class="pill">${bodyName(m.body)}</span>
        <span class="pill">${(m.markets || ['global']).map(mk => marketName(mk)).join(' · ')}</span>
        ${m.limited ? `<span class="pill">серия ${m.limited}</span>` : ''}
        ${m.originalOnly ? `<span class="pill">только оригинал</span>` : ''}
      </div>

      ${!lots.length && !mine ? `<p class="fine left">Лоты этой модели пока не выпускаются — запись есть, продаж нет.</p>` : ''}

      <div class="slots-preview">${m.slots.map(x => `<span class="pill">${x}</span>`).join('')}</div>

      <div class="row2" style="margin-top:14px">
        <button class="cta" data-lots="${m.id}">Лоты · ${lots.length}</button>
        <button class="cta ghost" data-watch="${m.id}"><img class="ic-inline" src="assets/ui/icon-watchlist.png" alt="" onerror="this.remove()">${watching ? 'В желаемом' : 'В желаемое'}</button>
      </div>

      ${mine ? `<button class="cta ghost" data-open-car="${mine.id}">Открыть мой экземпляр</button>` : ''}
      ${!s.starterTaken && m.value <= 500000 ? `<button class="cta" data-starter="${m.id}">Взять стартовый заказ</button>` : ''}
    `);
  }

  const bodyName = (b) => ({
    sedan: 'Седан', coupe: 'Купе', hatch: 'Хэтчбек', wagon: 'Универсал',
    suv: 'SUV', pickup: 'Пикап', van: 'Фургон', roadster: 'Родстер',
    hyper: 'Гиперкар', other: 'Другое',
  }[b] || 'Другое');

  const marketName = (mk) => ({
    global: 'Все рынки', eu: 'Европа', us: 'США', jp: 'Япония', ru: 'РФ', cn: 'Китай', kr: 'Корея',
  }[mk] || mk);

  function starterSheet(modelId) {
    const m = D.modelById(modelId);
    let slot = null;
    const draw = () => {
      $('#sheetBody').innerHTML = `
        <div class="sheet-head">
          <span class="tier">СТАРТОВЫЙ ЗАКАЗ</span>
          <h2>${m.brand} ${m.name}</h2>
          <p class="year">Дед отдаёт машину. Одну деталь ставим сразу — выбери слот.</p>
        </div>
        <div class="kit">
          ${D.requiredSlots(m).map(s => `
            <button class="kit-slot ${slot === s.key ? 'on' : ''}" data-slotpick="${s.key}">
              <span class="kit-ic">${partIcon(s.key)}</span>${s.name}
            </button>`).join('')}
        </div>
        <button class="cta" data-claim="${modelId}" ${slot ? '' : 'disabled'}>
          ${slot ? 'Забрать машину' : 'Выбери слот'}
        </button>
        <p class="fine">Стартовый заказ даётся один раз. Дальше — рынок и торги.</p>`;
    };
    sheet('');
    draw();

    $('#sheetBody').onclick = async (e) => {
      const p = e.target.closest('[data-slotpick]');
      if (p) { slot = p.dataset.slotpick; draw(); return; }
      const c = e.target.closest('[data-claim]');
      if (c && slot) {
        try {
          const res = await play('claimStarter', { userId: me, modelId, slotKey: slot, key: `st:${me}:${modelId}` });
          save(); closeSheet();
          ui.activeCar = res.car.id;
          go('project');
          toast('Стартовый заказ получен');
        } catch (err) { errToast(err); }
      }
    };
  }

  /* ── привоз ───────────────────────────────────────── */
  function mechanic(line, interactive = false) {
    const tag = interactive ? 'button' : 'div';
    return `<${tag} class="mechanic" ${interactive ? 'type="button" data-advice' : ''}>
      <img src="assets/ui/mikhalych.webp" width="56" height="56" alt="">
      <span><strong>Михалыч · механик</strong><span class="advice" aria-live="polite">${escapeText(line)}</span></span>
      ${interactive ? '<span class="next-tip">Ещё ›</span>' : ''}
    </${tag}>`;
  }

  function garageTips(s, dream) {
    const tips = [];
    if (!s.deliveries.length) tips.push('Площадка пустая. Вызовем донора?');
    else if (!s.deliveries.some(d => d.canAfford)) {
      tips.push(s.scrap ? 'На выкуп пока не хватает. Жми «Лом», сдадим остатки.' : 'На выкуп пока не хватает. Загляни в гараж — что продадим?');
    }
    if (dream) tips.push(`${dream.brand} ${dream.name}? Уважаю! Сверь детали с проектом перед выкупом.`);
    else tips.push('Сначала выбери мечту. Будем знать, за какими деталями охотиться.');
    tips.push('Под вопросами — состояние деталей. Осмотр покажет, что уцелело.',
      'На разборе лови момент. Попадёшь в зону — заберёшь деталь.',
      'Не спеши сдавать всё в лом. Лишние детали можно выставить на рынок.');
    return tips;
  }

  let adviceIndex = 0;
  function renderDelivery() {
    if (!remote) S.refreshDeliveries(me, 3);
    const s = snap();
    adviceIndex = 0;
    const dream = s.watch[0] ? D.modelById(s.watch[0]) : null;

    $('#view').innerHTML = `
      <section class="delivery">
        <h1 class="page">Привоз</h1>
        ${mechanic(garageTips(s, dream)[0], true)}
        ${remote ? `<button class="crew-entry" data-crew><img src="assets/ui/badge-gift.png" width="30" height="30" alt="">
          <span>Задания и бригада</span><b>${s.invite.channel.claimed ? 'Пригласить' : '+'+fmt(s.invite.channel.reward)+' ₽'} ›</b></button>` : ''}

        <div class="delivery-top">
          <button class="dream-chip" data-goto="catalog">
            ${dream ? `Мечта: ${dream.brand} ${dream.name}` : 'Выбрать мечту'} ›
          </button>
          <button class="scrap-chip" data-scrap="1">Лом ${s.scrap} ›</button>
        </div>

        <div class="delivery-list">
          ${s.deliveries.length ? s.deliveries.map(deliveryCard).join('') : `
            <div class="empty-media">
              <img src="assets/ui/empty-delivery.png" alt="" onerror="this.remove()">
              <b>Привоз пуст</b>
              <p>Вызови донора — и разбирай, пока есть деньги.</p>
            </div>`}
        </div>

        <button class="cta ghost" data-call="1">Вызвать донора · 5 000 ₽</button>
      </section>`;
  }

  const DL_STATE = { good: 'целое', worn: 'уставшее', broken: 'битое' };

  function deliveryCard(d) {
    return `<article class="delivery-card">
      ${carArt(d.model.id, 'dl-art', true)}
      <div class="dc-body">
        <div class="lot-top">
          ${rarity(d.model)}
          <span class="lot-time">состояние ${d.condition}%</span>
        </div>
        <div class="lot-name">${d.model.brand} ${d.model.name}</div>
        <div class="slot-states">
          ${d.slots.map(x => `<span class="st st-${x.state}" title="${x.partName || 'неизвестно'}">${x.state === 'unknown' ? '?' : x.name}</span>`).join('')}
        </div>
        ${d.inspected ? '' : `<button class="mini inspect" data-inspect="${d.id}">Осмотр · ${fmt(d.inspectCost)} ₽</button>`}
        <div class="dc-foot">
          <div class="lot-price"><b>${fmt(d.price)} ₽</b><span>выкуп и разбор</span></div>
          <button class="mini gold" data-strip="${d.id}" ${d.canAfford ? '' : 'disabled'}>
            ${d.canAfford ? 'Разобрать' : 'нет денег'}
          </button>
        </div>
      </div>
    </article>`;
  }

  let stripRaf = null;
  function stopStripAnim() {
    if (stripRaf) { cancelAnimationFrame(stripRaf); stripRaf = null; }
  }

  function startStrip(id) {
    const d = snap().deliveries.find(x => x.id === id);
    if (!d) { toast('Биток уже разобран'); return; }

    const total = d.slots.length;
    const need = Math.ceil(total * 0.6);
    let hits = 0, round = 0, pos = 10, dir = 1, zone = 40, zoneW = 30;

    const draw = () => {
      $('#sheetBody').innerHTML = `
        <div class="strip-head">
          <span class="tier">РАЗБОР · ${d.model.brand} ${d.model.name}</span>
          <h2>Удар ${round + 1} из ${total}</h2>
          <p class="year">Попаданий: ${hits} · нужно ${need} · выкуп ${fmt(d.price)} ₽</p>
        </div>
        <div class="strip-track">
          <div class="strip-zone" style="left:${zone}%;width:${zoneW}%"></div>
          <div class="strip-cursor" id="stripCursor" style="left:${pos}%"></div>
        </div>
        <button class="cta" id="strikeBtn">Бить</button>
        <p class="fine">Останови маркер в золотой зоне — детали выйдут идеальными.</p>
      `;
      $('#strikeBtn').onclick = strike;
      animate();
    };

    const animate = () => {
      stopStripAnim();
      let last = performance.now();
      const loop = (t) => {
        const dt = Math.min(48, t - last); last = t;
        pos += dir * dt * 0.07;
        if (pos >= 100) { pos = 100; dir = -1; }
        if (pos <= 0) { pos = 0; dir = 1; }
        const c = $('#stripCursor');
        if (c) c.style.left = pos + '%';
        stripRaf = requestAnimationFrame(loop);
      };
      stripRaf = requestAnimationFrame(loop);
    };

    const strike = () => {
      const hit = pos >= zone && pos <= zone + zoneW;
      if (hit) hits++;
      round++;
      stopStripAnim();
      const tr = $('.strip-track');
      toolsAt(tr, hit);
      if (tr) tr.classList.add(hit ? 'hit' : 'miss');

      if (round >= total) {
        setTimeout(() => finish(hits), 240);
      } else {
        setTimeout(() => {
          zone = 6 + Math.random() * 56;
          zoneW = 26 + Math.random() * 10;
          draw();
        }, 240);
      }
    };

    const finish = async (h) => {
      stopStripAnim();
      try {
        const res = await play('stripCar', { userId: me, deliveryId: id, hits: h, key: `strip:${me}:${id}` });
        save();
        stripResult(d, res, total);
      } catch (e) {
        closeSheet(); errToast(e); render();
      }
    };

    sheet('');
    draw();
  }

  function stripResult(d, res, total) {
    sheet(`
      <div class="strip-head">
        <span class="tier">РАЗБОР ГОТОВ</span>
        <h2>${d.model.brand} ${d.model.name}</h2>
        <p class="year">Попаданий ${res.hits} из ${total} · лом ${res.scrap} · заплачено ${fmt(res.paid)} ₽</p>
      </div>

      ${mechanic(res.parts.some(p => p.quality === 2) ? 'Глянь, есть деталь в идеале! Такую я бы приберёг.' :
        res.parts.length ? 'Руки на месте! Сверим добычу с проектом?' : 'Эх, один лом. Сдадим его в гараже.')}
      ${res.parts.length ? `<div class="inv-list">
        ${res.parts.map(p => `<div class="inv-row">
          <span class="slot-ic">${partIcon(p.slot)}</span>
          <div class="slot-txt"><b>${p.name}</b>
          <small>${p.slotName} · ${p.quality === 2 ? 'идеал' : 'рабочая'} · ${fmt(p.value)} ₽</small></div>
        </div>`).join('')}
      </div>` : '<p class="muted">Живых деталей не осталось — только лом.</p>'}

      ${res.scrap ? `<p class="fine">Лом: +${res.scrap}. Сдать можно в гараже.</p>` : ''}

      <button class="cta" data-act-go="project">В проект</button>
      <button class="cta ghost" data-act-go="garage">В гараж</button>
    `);
  }

  /* ── проект ───────────────────────────────────────── */
  function renderProject() {
    const s = snap();
    const cars = s.cars.filter(c => c.status === 'garage' || c.status === 'built');
    if (!cars.length) {
      $('#view').innerHTML = `
        <section class="empty">
          <h2>Проекта пока нет</h2>
          <p>Возьми стартовый заказ или выиграй лот — и в гараже появится первый экземпляр.</p>
          <button class="cta" data-goto="catalog">Выбрать мечту</button>
        </section>`;
      return;
    }

    if (!ui.activeCar || !cars.some(c => c.id === ui.activeCar)) ui.activeCar = cars[0].id;
    const car = cars.find(c => c.id === ui.activeCar);
    const model = D.modelById(car.modelId);
    const fitsInv = s.parts.filter(p => p.status === 'inventory' && D.fits(D.partById(p.defId), model));
    const freeSlots = car.slots.filter(x => !x.partId);

    $('#view').innerHTML = `
      <section class="project tier-${model.tier}">
        ${cars.length > 1 ? `<div class="filters car-picker">
          ${cars.map(c => `<button class="chip ${c.id === car.id ? 'on' : ''}" data-car="${c.id}">
            ${D.modelById(c.modelId).name}</button>`).join('')}
        </div>` : ''}

        ${carArt(car.modelId, 'hero')}
        <div class="p-head">
          <span class="tier">${TIER[model.tier].label}</span> ${rarity(model)}
          <h2>${model.brand} ${model.name}</h2>
          <p class="year">${model.year} · собрано ${car.filled} из ${car.total} · состояние ${car.condition}%</p>
        </div>

        <div class="bar"><i style="width:${car.progress}%"></i></div>
        <div class="bar-label"><span>${car.progress}% сборки</span><span>${car.status === 'built' ? 'проект завершён' : `осталось ${car.total - car.filled}`}</span></div>

        ${car.serviceDue ? `<div class="result warn">
          Сервис просрочен · ${fmt(car.serviceCost)} ₽
          <button class="mini gold" data-service="${car.id}">Оплатить</button>
        </div>` : ''}

        <div class="slot-list">
          ${car.slots.map(sl => `
            <div class="slot ${sl.partId ? 'done' : ''}">
              <span class="slot-ic">${sl.partId
                ? `<img class="slot-check" src="assets/ui/icon-check.png" alt="" onerror="this.replaceWith('✔')">`
                : partIcon(sl.key)}</span>
              <div class="slot-txt">
                <b>${sl.name}</b>
                <small>${sl.partId ? `${sl.partName} · ${sl.quality === 2 ? 'идеал' : 'рабочая'}` : 'свободно'}</small>
              </div>
              ${sl.partId ? '' : `<button class="mini" data-find="${sl.key}">Найти ›</button>`}
            </div>`).join('')}
        </div>

        ${freeSlots.length && fitsInv.length ? `
          <h3 class="sect">Подходит из инвентаря</h3>
          <div class="inv-list">
            ${fitsInv.map(p => `
              <div class="inv-row">
                <span class="slot-ic">${partIcon(p.slot)}</span>
                <div class="slot-txt"><b>${p.name}</b><small>${p.slotName} · ${fmt(p.value)} ₽</small></div>
                <button class="mini gold" data-install="${p.id}" data-slot="${p.slot}">Поставить</button>
              </div>`).join('')}
          </div>` : ''}

        <button class="cta" data-find-first="${freeSlots.length ? freeSlots[0].key : ''}">
          ${freeSlots.length ? 'Найти деталь' : 'Купить тюнинг'}
        </button>
        <div class="row2">
          <button class="cta ghost" data-goto="garage">В гараж</button>
          <button class="cta ghost" data-goto="market">На рынок</button>
        </div>
      </section>`;
  }

  function confirmInstall(partId, slotKey) {
    const s = snap();
    const p = s.parts.find(x => x.id === partId);
    const car = s.cars.find(c => c.id === ui.activeCar);
    if (!p || !car) return;
    const model = D.modelById(car.modelId);
    const slotName = D.SLOT_INFO[slotKey].name;

    openConfirm('Установить деталь?',
      `${p.name}<br>на ${model.brand} ${model.name}, слот «${slotName}».`,
      'Установить', async () => {
        try {
          await play('installPart', { userId: me, carId: car.id, slotKey, partId, key: `inst:${car.id}:${slotKey}:${partId}` });
          save(); closeSheet(); render(); toolsAt($('.hero'), true); toast('Деталь установлена');
        } catch (e) { errToast(e); }
      });
  }

  /* ── гараж ────────────────────────────────────────── */
  function crewPanel(invite) {
    if (!remote) return '<div class="ref-card">Открой игру в Telegram, чтобы получать награды за друзей и подписку.</div>';
    const {channel, rewards, milestones, count, pending, friends} = invite;
    const total = milestones.reduce((sum,m) => sum+m.amount, 10*rewards.reward);
    return `<section id="crew">
      <h3 class="sect">Задания</h3>
      <div class="ref-card channel-task">
        <div class="crew-head"><strong>Канал игры</strong><b>+${fmt(channel.reward)} ₽</b></div>
        <p class="ref-line">${channel.claimed ? '✓ Награда за подписку получена' : 'Подпишись на канал, вернись в игру и проверь подписку. Бонус выдаётся один раз.'}</p>
        <div class="crew-actions"><button class="mini" data-channel>Открыть канал</button>
          ${channel.claimed ? '' : '<button class="mini gold" data-subscribe>Проверить</button>'}</div>
      </div>
      <h3 class="sect">Моя бригада · ${count}</h3>
      <div class="ref-card crew-card">
        ${invite.awaitingBuild ? `<p class="welcome-task">Собери первую машину и получи +${fmt(rewards.welcome)} ₽ по приглашению.</p>` : ''}
        <div class="crew-total">${fmt(total)} ₽</div>
        <strong>За первые 10 активных друзей</strong>
        <p class="ref-line">Друг впервые заходит по твоей ссылке и собирает первую машину. Тебе +${fmt(rewards.reward)} ₽, ему +${fmt(rewards.welcome)} ₽. Бонусы за этапы входят в общую сумму.</p>
        <div class="crew-track">${Array.from({length:10},(_,i)=>`<i class="${i<count?'done':''}"></i>`).join('')}</div>
        ${milestones.map(m=>`<div class="crew-step ${m.done?'done':''}"><span>${m.done?'✓ ':''}${m.count} ${m.count===3?'друга':'друзей'}${m.count===10?' · Бригадир':''}</span><b>+${fmt(m.amount)} ₽</b></div>`).join('')}
        <p class="ref-line">Сейчас +${Math.round(invite.bonus*100)}% к продажам. Каждый активный друг даёт +2%, максимум +20%.</p>
        <div class="crew-actions"><button class="mini gold" data-share>Пригласить</button><button class="mini" data-copy-invite>Копировать ссылку</button></div>
        ${pending.length ? `<p class="ref-line">Ждём сборку (${pending.length}): ${pending.slice(0,10).map(f=>escapeText(f.name)).join(', ')}</p>` : ''}
        ${friends.length ? `<div class="ref-friends">${friends.slice(-10).map(f=>`<span class="pill">${escapeText(f.name)}</span>`).join('')}</div>` : ''}
      </div></section>`;
  }

  function renderGarage() {
    const s = snap();
    const orders = s.orders;
    const myListings = s.listings;

    $('#view').innerHTML = `
      <section class="garage">
        <h1 class="page">Гараж ${vipTag(remote?.shop?.display)}</h1>
        ${workshop(s.cars)}
        ${remote?.shop ? `<div class="salon-links"><button data-salon>★ Автосалон</button><button data-showroom>Моя витрина ›</button></div>` : ''}

        <div class="stat-grid">
          <div><b>${s.cars.length}</b><span>машин</span></div>
          <div><b>${s.stats.built}</b><span>собрано</span></div>
          <div><b>${s.stats.won}</b><span>выиграно</span></div>
        </div>

        <div class="order-row scrap-row">
          <div class="slot-txt"><b>Лом · ${s.scrap}</b><small>1 500 ₽ за единицу, сдаётся системe</small></div>
          <button class="mini gold" data-scrap="1" ${s.scrap ? '' : 'disabled'}>Сдать</button>
        </div>

        ${crewPanel(s.invite)}

        <h3 class="sect">Машины</h3>
        ${s.cars.length ? s.cars.map(c => `
          <button class="car-row" data-open-car="${c.id}">
            ${carArt(c.modelId, 'thumb')}
            <div class="slot-txt">
              <b>${c.model.brand} ${c.model.name}</b>
              ${rarity(D.modelById(c.modelId))}
              <small>${c.status === 'built' ? 'собран' : c.status === 'auction' ? 'на торгах' : c.status === 'exchange' ? 'в обмене' : 'в работе'} · ${c.filled}/${c.total} · ${fmt(c.value)} ₽</small>
              <div class="bar sm"><i style="width:${c.progress}%"></i></div>
            </div>
          </button>`).join('') : '<p class="muted">Пусто. Начни со стартового заказа в каталоге.</p>'}

        <h3 class="sect">Детали · ${s.parts.length}</h3>
        ${s.parts.length ? `<div class="inv-grid">
          ${s.parts.map(p => `
            <div class="part-card">
              <span class="slot-ic">${partIcon(p.slot)}</span>
              <div class="part-name">${p.name}</div>
              <div class="part-sub">${p.slotName} · ${p.quality === 2 ? 'идеал' : 'рабочая'}</div>
              <div class="part-val">${fmt(p.value)} ₽</div>
              <div class="part-actions">
                <button class="mini" data-buyback="${p.id}">Продать</button>
                <button class="mini gold" data-listpart="${p.id}">На рынок</button>
              </div>
              ${p.status !== 'inventory' ? `<div class="part-lock">${p.status === 'listed' ? 'на продаже' : 'занята'}</div>` : ''}
            </div>`).join('')}
        </div>` : '<p class="muted">Деталей нет. Смотри рынок.</p>'}

        <h3 class="sect">Заказы гаража</h3>
        ${orders.map(o => {
          const has = s.parts.some(p => p.status === 'inventory' && D.partById(p.defId).slot === o.slot);
          return `<div class="order-row">
            <div class="slot-txt">
              <b>${o.title}</b>
              <small>${o.status === 'done' ? 'выполнен' : `нужна деталь: ${D.SLOT_INFO[o.slot].name}`} · награда ${fmt(o.reward)} ₽</small>
            </div>
            ${o.status === 'done' ? '' : `<button class="mini gold" data-order="${o.id}" ${has ? '' : 'disabled'}>${has ? 'Сдать' : 'нет детали'}</button>`}
          </div>`;
        }).join('')}

        ${myListings.length ? `<h3 class="sect">Мои объявления</h3>
          ${myListings.map(l => `<div class="order-row">
            <div class="slot-txt"><b>${D.partById((remote?.parts.find(p => p.partId === l.partId) || S.getPart(l.partId) || {}).defId)?.name || "Деталь"}</b>
            <small>${fmt(l.price)} ₽ · ${l.status === 'open' ? 'продаётся' : 'продано'}</small></div>
          </div>`).join('')}` : ''}

        ${s.lots.length ? `<h3 class="sect">Мои лоты</h3>
          ${s.lots.map(l => `<div class="order-row">
            <div class="slot-txt"><b>${l.model.brand} ${l.model.name}</b>
            <small>${l.status === 'open' ? `на торгах · текущая ${fmt(l.current || l.startPrice)} ₽` : l.status === 'closed' ? `продан за ${fmt(l.finalPrice)} ₽` : 'завершён'}</small></div>
          </div>`).join('')}` : ''}
      </section>`;
  }

  function openCar(carId) {
    const s = snap();
    const c = s.cars.find(x => x.id === carId);
    if (!c) return;
    const active = c.status === 'garage' || c.status === 'built';
    const stateName = c.status === 'built' ? 'собран'
      : c.status === 'auction' ? 'на торгах'
      : c.status === 'exchange' ? 'в обмене' : 'в работе';

    sheet(`
      ${carArt(c.modelId, 'big')}
      <div class="sheet-head">
        <span class="tier">${stateName.toUpperCase()}</span>
        <h2>${c.model.brand} ${c.model.name}</h2>
        <p class="year">${c.filled}/${c.total} · состояние ${c.condition}% · оценка ${fmt(c.value)} ₽</p>
      </div>

      <div class="passport">
        <span class="pill">${c.passport.generation !== 'base' ? 'Поколение ' + c.passport.generation : 'Поколение base'}</span>
        <span class="pill">${c.passport.years[0]}–${c.passport.years[1]}</span>
        <span class="pill">${bodyName(c.passport.body)}</span>
        ${c.edition ? `<span class="pill">№${c.edition} из ${c.limit}</span>` : ''}
      </div>

      ${c.serviceDue ? `<div class="result warn">Сервис просрочен — работы и продажа заблокированы</div>` : ''}

      ${active ? `
        <button class="cta" data-open-project="${c.id}">Открыть проект</button>
        ${c.serviceCost ? `<button class="cta ghost" data-service="${c.id}">Сервис · ${fmt(c.serviceCost)} ₽</button>` : ''}
        <button class="cta ghost" data-listcar="${c.id}">Выставить на торги</button>
      ` : `<p class="fine">Пока экземпляр участвует в сделке, его нельзя разбирать или менять.</p>`}
    `);
  }

  function openListCarSheet(carId) {
    const s = snap();
    const c = s.cars.find(x => x.id === carId);
    if (!c) return;
    const commission = snap().config.commission;
    const start = Math.max(1000, Math.round(c.value * 0.6 / 1000) * 1000);

    sheet(`
      <div class="sheet-head">
        <span class="tier">ТОРГИ</span>
        <h2>${c.model.brand} ${c.model.name}</h2>
        <p class="year">Старт, шаг и время задаёт сервер. Комиссия ${Math.round(commission * 100)}% с продажи.</p>
      </div>

      <label class="lbl">Стартовая цена, ₽</label>
      <input class="field" id="lotPrice" type="number" inputmode="numeric" value="${start}" min="1000" step="1000">

      <label class="lbl">Шаг ставки, ₽</label>
      <input class="field" id="lotStep" type="number" inputmode="numeric" value="5000" min="500" step="500">

      <label class="lbl">Длительность, минут</label>
      <input class="field" id="lotMins" type="number" inputmode="numeric" value="30" min="1" max="1440">

      <p class="fine" id="feeLine"></p>
      <button class="cta" id="lotGo">Выставить на торги</button>
    `);

    const priceEl = $('#lotPrice'), stepEl = $('#lotStep'), minsEl = $('#lotMins');
    const fee = () => {
      const p = Math.max(0, Math.round(Number(priceEl.value) || 0));
      const f = Math.round(p * commission);
      $('#feeLine').textContent = `При продаже за ${fmt(p)} ₽ комиссия ${fmt(f)} ₽, на счёт ${fmt(p - f)} ₽.`;
    };
    priceEl.addEventListener('input', fee);
    fee();

    $('#lotGo').onclick = async () => {
      try {
        await play('listCar', {
          userId: me, carId,
          price: Number(priceEl.value), step: Number(stepEl.value), minutes: Number(minsEl.value),
          key: `lc:${me}:${carId}:${Date.now()}`,
        });
        save(); closeSheet();
        ui.marketTab = 'lots';
        go('market');
        toast('Лот выставлен');
      } catch (e) { errToast(e); }
    };
  }

  /* ── рынок ────────────────────────────────────────── */
  function renderMarket() {
    const tabs = `
      <div class="seg">
        ${segBtn('lots', 'Лоты', 'icon-auction.png')}
        ${segBtn('parts', 'Детали', 'icon-bolt.png')}
        ${segBtn('exchange', 'Обмен', 'icon-exchange.png')}
      </div>`;

    $('#view').innerHTML = `<section class="market">
      <h1 class="page">Рынок</h1>
      ${tabs}
      <div id="marketBody"></div>
    </section>`;

    if (ui.marketTab === 'lots') renderLots();
    else if (ui.marketTab === 'parts') renderParts();
    else renderExchange();
  }

  const segBtn = (id, label, icon) =>
    `<button class="seg-btn ${ui.marketTab === id ? 'on' : ''}" data-seg="${id}">
      <img src="assets/ui/${icon}" alt="" onerror="this.remove()"><span>${label}</span>
    </button>`;

  function hostPortrait(name) {
    const portraits = { 'Вика': 'vika', 'Петрович': 'petrovich', 'Серёга': 'seryoga' };
    const file = portraits[name];
    return file ? `<img src="assets/ui/${file}.webp" width="54" height="54" alt="">` : '';
  }

  function renderLots() {
    if (!remote) { S.advance(Math.max(0,Date.now()-S.now())); S.refreshEvent(); S.refreshSystemLots(4); }
    const f = ui.lotFilter;
    const lots = lotsFor({ modelId: f.model, max: f.max, minCondition: f.cond });
    const s = snap();
    const dream = s.watch[0];
    const special = lots.find(l => l.event);

    $('#marketBody').innerHTML = `
      ${special ? `<button class="host-event" data-lot="${special.id}">
        ${hostPortrait(special.event.host)}
        <strong>${special.event.host} · ${special.event.title}</strong>
        <span>${special.event.line}</span>
        <b>${special.model.brand} ${special.model.name} › <time data-ts="${special.endsAt}">${timeLeft(special.endsAt)}</time></b>
      </button>` : ''}
      <div class="filter-row">
        <select class="select" id="fModel">
          <option value="">Все модели</option>
          ${D.MODELS.map(m => `<option value="${m.id}" ${f.model === m.id ? 'selected' : ''}>${m.brand} ${m.name}</option>`).join('')}
        </select>
        <select class="select" id="fCond">
          <option value="">Любое состояние</option>
          <option value="50" ${f.cond === 50 ? 'selected' : ''}>от 50%</option>
          <option value="70" ${f.cond === 70 ? 'selected' : ''}>от 70%</option>
        </select>
        <select class="select" id="fMax">
          <option value="">Любая цена</option>
          <option value="30000" ${f.max === 30000 ? 'selected' : ''}>до 30 000 ₽</option>
          <option value="60000" ${f.max === 60000 ? 'selected' : ''}>до 60 000 ₽</option>
          <option value="120000" ${f.max === 120000 ? 'selected' : ''}>до 120 000 ₽</option>
        </select>
      </div>

      ${dream ? `<p class="hint left">Подборка по мечте: ${D.modelById(dream).brand} ${D.modelById(dream).name}</p>` : ''}

      <div class="lot-list">
        ${lots.length ? lots.map((lot, i) => lotCard(lot, i < 6)).join('') : `
          <div class="empty-media">
            <img src="assets/ui/empty-auction.png" alt="" onerror="this.remove()">
            <b>Подходящих лотов нет</b>
            <p>Смени фильтр или добавь модель в желаемое — сообщим, когда появится экземпляр.</p>
          </div>`}
      </div>`;
  }

  function lotCard(l, eager) {
    const m = l.model;
    const partsCount = l.spec && l.spec.slots
      ? (l.spec.filled != null ? l.spec.filled : l.spec.slots.length)
      : 0;
    return `<button class="lot-card" data-lot="${l.id}">
      ${carArt(m.id, 'lot-art', eager)}
      <div class="lot-body">
        <div class="lot-top">
          <span class="badge ${l.isSystem ? 'sys' : 'user'}">${l.isSystem ? 'РАЗБОРКА' : 'ИГРОК'}</span>
          <span class="lot-time" data-ts="${l.endsAt}">${timeLeft(l.endsAt)}</span>
        </div>
        <div class="lot-name">${m.brand} ${m.name}</div>
        <div>${rarity(m)} <small>· Ставок: ${l.bidsCount}</small></div><div class="lot-meta">Состояние ${l.condition}% · ${partsCount ? `${partsCount} дет.` : 'пустая комплектация'}</div>
        <div class="lot-price">
          <b>${fmt(l.current || l.startPrice)} ₽</b>
          <span>${l.current ? 'ставка' : 'старт'} · шаг ${fmt(l.step)}</span>
        </div>
      </div>
    </button>`;
  }

  function openLot(lotId, fresh) {
    const s = snap();
    const record = S.db.lots[lotId];
    const l = fresh || (remote ? remote.lots.find(lot => lot.id === lotId) : record && S.lotView(record, me));
    if (!l) { toast("Лот уже закрыт"); return; }
    const m = l.model;
    const parts = ((l.spec && l.spec.slots) || []).filter(p => p.partName);
    const closed = l.status !== 'open' || now() >= l.endsAt;
    const iWin = l.winnerId === me;
    const leader = l.leaderId === me;

    let statusHtml = '';
    if (l.status === 'closed' || l.status === 'expired') {
      statusHtml = `<div class="result ${iWin ? 'ok' : ''}">
        ${iWin ? 'Выиграл · машина в гараже' : l.winnerId ? 'Лот завершён · выиграл другой игрок' : 'Лот завершён без ставок'}
      </div>`;
    } else if (leader) {
      statusHtml = `<div class="result ok">
        <img class="ic-inline" src="assets/ui/icon-reserved.png" alt="" onerror="this.remove()">
        Вы лидируете · зарезервировано ${fmt(l.reservedForMe)} ₽
      </div>`;
    } else if (l.myBids.length) {
      statusHtml = `<div class="result warn">Вашу ставку перебили</div>`;
    } else if (closed) {
      statusHtml = `<div class="result">Торги завершены</div>`;
    }

    const min = l.minBid;
    sheet(`
      ${carArt(m.id, 'big')}
      <div class="sheet-head">
        <div class="lot-top">
          <span class="badge ${l.isSystem ? 'sys' : 'user'}">${l.isSystem ? 'РАЗБОРКА' : 'ПРОДАВЕЦ: '  + escapeText(l.sellerName)}</span>
          <span class="lot-time" data-ts="${l.endsAt}">${timeLeft(l.endsAt)}</span>
        </div>
        <h2>${m.brand} ${m.name}</h2>
        ${rarity(m)}
        <p class="year">${l.leaderName ? 'Лидер: ' + escapeText(l.leaderName) + ' · ' : ''}${m.year} · состояние ${l.condition}% · Ставок: ${l.bidsCount}</p>
      </div>

      ${parts.length ? `<div class="installed">
        <span class="lbl">В комплектации</span>
        ${parts.map(p => `<span class="pill">${p.partName || p.name || 'деталь'}</span>`).join('')}
      </div>` : `<p class="fine left">Пустая комплектация — придётся искать всё самому.</p>`}

      <div class="bid-grid">
        <div><b>${fmt(l.current || l.startPrice)} ₽</b><span>${l.current ? 'текущая' : 'старт'}</span></div>
        <div><b>${fmt(l.step)} ₽</b><span>шаг</span></div>
        <div><b data-ts="${l.endsAt}">${timeLeft(l.endsAt)}</b><span>до конца</span></div>
      </div>

      ${statusHtml}

      ${!closed && l.sellerId !== me ? `
        <div class="bid-box">
          <label class="lbl">Ваша ставка</label>
          <div class="bid-input">
            <input id="bidAmount" type="number" inputmode="numeric" value="${min}" min="${min}" step="${l.step}">
            <button class="mini" data-quick="1">+шаг</button>
          </div>
          <button class="cta" id="bidBtn" ${leader ? 'disabled' : ''}>
            ${leader ? 'Вы уже лидируете' : `Поставить ${fmt(min)} ₽`}
          </button>
          <p class="fine">Резерв списывается только при победе. Ставку можно перебить — деньги вернутся.</p>
        </div>` : ''}

      ${closed && !iWin ? `<button class="cta ghost" data-lots-model="${m.id}">Другие экземпляры</button>` : ''}
      ${iWin ? `<button class="cta" data-goto="garage">В гараж</button>` : ''}
    `);

    liveLot = closed ? null : l;
    const input = $('#bidAmount');
    if (input) {
      input.addEventListener('input', () => {
        const v = Math.round(Number(input.value) || 0);
        $('#bidBtn').disabled = leader || v < min;
        if (v < min) { $('#bidBtn').textContent = 'Минимум ' + fmt(min) + ' ₽'; return; }
        $('#bidBtn').textContent = `Поставить ${fmt(v)} ₽`;
      });
    }

    const quick = $('[data-quick]');
    if (quick) quick.onclick = () => {
      const v = Math.max(min,Math.round(Number(input.value) || min) + l.step);
      input.value = v;
      $('#bidBtn').disabled = leader;
      $('#bidBtn').textContent = `Поставить ${fmt(v)} ₽`;
    };

    const btn = $('#bidBtn');
    if (btn && !leader) btn.onclick = async () => {
      const amount = Math.round(Number(input.value) || 0);
      btn.disabled = true;
      try {
        await play('placeBid', { userId: me, lotId: l.id, amount, key: `bid:${me}:${l.id}:${amount}:${Date.now()}` });
        save();
        toast('Ставка принята');
        render();
        openLot(l.id);
      } catch (e) {
        btn.disabled = false;
        errToast(e);
      }
    };
  }

  function renderParts() {
    const offset = $('#marketBody .filters')?.scrollLeft || 0;
    const s = snap();
    const model = ui.activeCar ? (s.cars.find(c => c.id === ui.activeCar) || {}).modelId : null;
    const m = model ? D.modelById(model) : null;
    const list = remote ? remote.parts.filter(p => !ui.partSlot || p.slot === ui.partSlot) : S.partListings({ slot: ui.partSlot });

    $('#marketBody').innerHTML = `
      <button aria-pressed="${!!ui.playerTrade}" class="chip ${ui.playerTrade ? 'on' : ''}" data-player-trade>Только игроки</button>
      <div class="filters">
        <button class="chip ${!ui.partSlot ? 'on' : ''}" data-slot-filter="">Все</button>
        ${Object.keys(D.SLOT_INFO).map(k =>
          `<button class="chip ${ui.partSlot === k ? 'on' : ''}" data-slot-filter="${k}">${D.SLOT_INFO[k].name}</button>`).join('')}
      </div>

      ${m ? `<p class="hint left">Подбираем для ${m.brand} ${m.name}</p>` : ''}

      <div class="lot-list">
        ${ui.playerTrade && !list.some(p => !p.isSystem) ? '<p class="fine">В этой категории пока нет предложений игроков.</p>' : ''}
        ${list.filter(p => !ui.playerTrade || !p.isSystem).sort((a,b)=>a.price-b.price).map(p => {
          const fits = m ? D.fits(D.partById(p.defId), m) : null;
          return `<div class="part-row">
            <span class="slot-ic">${partIcon(p.slot)}</span>
            <div class="slot-txt">
              <b>${p.name.replace(/\s*\((рабочая|идеал)\)$/i, '')}</b>
              <small>${p.slotName} · ${p.quality === 2 ? 'идеал' : 'рабочая'} · ${p.isSystem ? 'Разборка' : escapeText(p.sellerName)}</small>
              ${fits === false ? `<small class="bad">не подходит для ${m.name}</small>` : ''}
            </div>
            <div class="part-buy">
              <b>${fmt(p.price)} ₽</b>
              <button class="mini gold" data-buy="${p.id}" ${p.sellerId === me ? 'disabled' : ''}>${p.sellerId === me ? 'Твой лот' : 'Купить'}</button>
            </div>
          </div>`;
        }).join('')}
      </div>`;
    $('#marketBody .filters').scrollLeft = offset;
  }

  function renderExchange() {
    const s = snap();
    const incoming = s.offers.filter(o => o.incoming && o.status === 'pending');
    const outgoing = s.offers.filter(o => o.mine);
    const done = s.offers.filter(o => !o.incoming && !o.mine);

    const row = (o) => `<button class="offer-row" data-offer="${o.id}">
      <div class="slot-txt">
        <b>${o.incoming ? `От ${escapeText(o.fromName)}` : `Для ${escapeText(o.toName)}`}</b>
        <small>Отдаю ${o.give.cars.length + o.give.parts.length} + ${fmt(o.give.money)} ₽ · получаю ${o.want.cars.length + o.want.parts.length} + ${fmt(o.want.money)} ₽</small>
      </div>
      <span class="status ${o.status}">${statusName(o.status)}</span>
    </button>`;

    $('#marketBody').innerHTML = `
      <div class="ex-head">
        <div class="slot-txt"><b>Прямой обмен</b><small>Машины, детали и деньги — одной сделкой</small></div>
        <button class="mini gold" id="newOffer">Создать</button>
      </div>

      ${incoming.length ? `<h3 class="sect">Входящие</h3>${incoming.map(row).join('')}` : ''}
      ${outgoing.length ? `<h3 class="sect">Мои предложения</h3>${outgoing.map(row).join('')}` : ''}
      ${done.length ? `<h3 class="sect">История</h3>${done.map(row).join('')}` : ''}
      ${!incoming.length && !outgoing.length && !done.length ? `
        <div class="empty-media">
          <img src="assets/ui/empty-exchange.png" alt="" onerror="this.remove()">
          <b>Пока нет предложений</b>
          <p>Создай обмен: выбери, что отдаёшь и что хочешь получить.</p>
        </div>` : ''}
    `;

    const nb = $('#newOffer');
    if (nb) nb.onclick = () => openExchangeBuilder();
  }

  const statusName = (s) => ({
    pending: 'ждёт ответа', accepted: 'выполнен', declined: 'отклонён',
    cancelled: 'отменён', countered: 'встречное', expired: 'истёк',
  }[s] || s);

  function plural(n, one, few, many) {
    const m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few;
    return many;
  }

  function openOffer(offerId) {
    const s = snap();
    const o = s.offers.find(x => x.id === offerId);
    if (!o) return;

    const side = (title, arr) => `
      <div class="ex-side">
        <div class="ex-title">${title}</div>
        ${arr.cars.map(c => `<div class="ex-item">${carArt(c.modelId, 'micro')}
          <div class="slot-txt"><b>${c.model.brand} ${c.model.name}</b>
          <small>${c.filled}/${c.total} · ${c.condition}% · ${fmt(c.value)} ₽</small></div></div>`).join('')}
        ${arr.parts.map(p => `<div class="ex-item">
          <span class="slot-ic">${partIcon(p.slot)}</span>
          <div class="slot-txt"><b>${p.name}</b><small>${p.slotName} · ${fmt(p.value)} ₽</small></div></div>`).join('')}
        ${arr.money ? `<div class="ex-item"><span class="slot-ic">₽</span>
          <div class="slot-txt"><b>${fmt(arr.money)} ₽</b><small>игровая валюта</small></div></div>` : ''}
        ${!arr.cars.length && !arr.parts.length && !arr.money ? '<p class="muted">Ничего</p>' : ''}
        <div class="ex-sum">Итого: ${fmt(arr.total)} ₽</div>
      </div>`;

    sheet(`
      <div class="sheet-head">
        <span class="tier">ОБМЕН · ${statusName(o.status)}</span>
        <h2>${escapeText(o.incoming ? o.fromName : o.toName)}</h2>
        <p class="year">версия ${o.version} · до ${new Date(o.expiresAt).toLocaleString('ru-RU', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })}</p>
      </div>
      ${side('Отдаю', o.give)}
      ${side('Получаю', o.want)}

      ${o.incoming && o.status === 'pending' ? `
        <div class="row2">
          <button class="cta" data-accept="${o.id}">Принять</button>
          <button class="cta ghost" data-decline="${o.id}">Отклонить</button>
        </div>` : ''}
    `);
  }

  function openExchangeBuilder() {
    sheet(`
      <div class="sheet-head">
        <span class="tier">ОБМЕН</span>
        <h2>Прямой обмен</h2>
        <p class="year">Обмен идёт между игроками через сервер. Сейчас доступны рынок, лоты и продажа деталей.</p>
      </div>
      <button class="cta" data-close="1">Понятно</button>
    `);
  }

  /* ── топ ──────────────────────────────────────────── */
  const salonTabs = {plate:'Номера',vip:'VIP',garage:'Гаражи',car:'Авто'};
  const plateTag = name => `<span class="reg-tag">${name.split(' ')[0]}<small>${name.split(' ')[1]}</small></span>`;
  const vipTag = d => d?.title ? `<span class="vip-tag vip-${d.vip}">${d.title}</span>` : '';
  function productArt(p) {
    if (p.type === 'plate') return plateTag(p.name);
    if (p.type === 'vip') return vipTag({title:p.name,vip:p.sku});
    if (p.type === 'garage') return `<img class="room-shot" src="assets/bg/${p.sku}.webp" alt="">`;
    return carArt(p.sku,'thumb',true);
  }
  function itemInfo(p) {
    if (p.type === 'plate') return 'Один на сервер. Переносится между твоими машинами на витрине.';
    if (p.type === 'garage') return 'Постоянный интерьер твоего гаража и публичной витрины.';
    if (p.type === 'vip') return 'Знак и цвет имени в профиле, рейтинге и гараже. ' +
      (p.days ? '30 дней, без автопродления.' : 'Бессрочно.');
    return 'Выставочная машина. Без продажи, обмена и разбора.' + (p.limit ? ' Тираж 100 штук.' : '');
  }
  function salon(type='car') {
    const {items,ready}=remote.shop;
    sheet(`<div class="salon-head"><h2>Автосалон</h2><button data-close>Закрыть</button></div>
      <div class="salon-tabs">${Object.entries(salonTabs).map(([k,n])=>
        `<button class="${type===k?'chosen':''}" data-salon="${k}">${n}</button>`).join('')}</div>
      <p class="salon-info">За Telegram Stars · без преимуществ в торгах</p>
      ${!ready?'<p class="fine">Оплата пока недоступна. Можно посмотреть коллекцию.</p>':''}
      ${items.filter(p=>p.type===type).map(p=>`<button class="salon-item" data-item="${p.sku}">
        <span class="salon-art finish-${p.sku}">${productArt(p)}</span>
        <span><strong>${p.name}</strong><small>${p.until?'До '+new Date(p.until).toLocaleDateString('ru-RU'):p.days?'30 дней':p.limit?'Серия · 100 шт.':p.type==='plate'?'Единственный экземпляр':'Бессрочно'}</small>
        <b>${p.owned?'В коллекции ›':p.unavailable?'Занято':fmt(p.price)+' ★'}</b></span></button>`).join('')}
      ${type==='garage'?'<button class="cta ghost" data-equip="standard">Вернуть обычный гараж</button>':''}
      <button class="cta ghost" data-showroom>Моя витрина</button>`);
    $('#sheetBody').scrollTop=0;
  }
  function itemDetails(sku) {
    const p=remote.shop.items.find(item=>item.sku===sku);
    const cars=remote.shop.display.cars;
    const plate=p.type==='plate';
    sheet(`<div class="salon-head"><button data-salon="${p.type}">‹ Назад</button><button data-close>Закрыть</button></div>
      <div class="salon-preview finish-${sku}">${productArt(p)}</div>
      <h2>${p.name}</h2><p class="salon-info">${itemInfo(p)}</p>
      ${p.owned ? (plate ? cars.map(c=>`<button class="cta ghost" data-equip="${sku}" data-mount="${c.key}">${c.edition || D.modelById(c.model).name} · ${c.plate || 'Установить'}</button>`).join('') +
        (cars.length?'<button class="cta ghost" data-equip="'+sku+'">Снять номер</button>':'<p>Сначала получи машину.</p>') :
        `<button class="cta" data-equip="${sku}">Выбрать</button>`) :
        `<p class="fine">Покупка привязана к аккаунту. Перепродажа недоступна. Помощь и возвраты — /paysupport в боте.</p>
        <button class="cta" data-invoice="${sku}" ${p.unavailable || !remote.shop.ready?'disabled':''}>${p.unavailable?'Занято':remote.shop.ready?'Купить за '+fmt(p.price)+' ★':'Оплата недоступна'}</button>`}
    `);
    $('#sheetBody').scrollTop=0;
  }
  function showroom(d, own) {
    sheet(`<div class="salon-head"><h2 class="vip-${d.vip}">${escapeText(d.name)}</h2><button data-close>Закрыть</button></div>
      ${vipTag(d)}${workshop([],d)}
      <h3>Витрина · ${d.cars.length}</h3>
      ${d.cars.map(c=>`<div class="car-row"><div class="finish-${c.edition?c.model:'base'}">${carArt(c.model,'thumb')}</div>
        <div class="slot-txt"><b>${c.edition || D.modelById(c.model).brand+' '+D.modelById(c.model).name}</b>
        ${c.plate?plateTag(c.plate):''}${c.serial?'<small>Экземпляр №'+c.serial+'</small>':''}
        ${own?`<button class="mini gold" data-equip="feature" data-mount="${c.key}">${d.featured===c.key?'На обложке':'На обложку'}</button>`:''}</div></div>`).join('') || '<p>В гараже пока нет машин.</p>'}
      ${own?'<button class="cta" data-salon>Автосалон</button>':''}`);
    $('#sheetBody').scrollTop=0;
  }
  async function purchase(sku,button) {
    const tg=window.Telegram?.WebApp;
    if (!tg?.openInvoice) return toast('Открой игру в приложении Telegram');
    button.disabled=true;
    try {
      const invoice=await requestGame('invoice',sku);
      if (!button.isConnected) return;
      tg.openInvoice(invoice.url,async status=>{
        button.disabled=false;
        if (!['paid','pending'].includes(status)) return toast(status==='cancelled'?'Оплата отменена':'Оплата не прошла');
        for (let i=0;i<6;i++) {
          await new Promise(resolve=>setTimeout(resolve,1000));
          if (pending) continue;
          pending=true;
          try {
            await requestGame('state');
            if (remote.shop.items.some(p=>p.sku===sku && p.owned)) {
              render();
              if (button.isConnected && $('#sheet').classList.contains('open')) itemDetails(sku);
              toast('Покупка в коллекции');
              return;
            }
          } catch { /* wait for the bot to confirm */ }
          finally { pending=false; }
        }
        toast('Ждём подтверждение Telegram. Проверь витрину чуть позже.');
      });
    } catch(e) { button.disabled=false; errToast(e); }
  }

  function renderTop() {
    const s = snap();
    const rows = remote?.leaders || S.leaderboard();
    $('#view').innerHTML = `
      <section class="top-screen">
        <h1 class="page">Топ</h1>
        <p class="sub">Рейтинг по собранным проектам и выигранным лотам.</p>
        ${remote?.shop ? `<div class="bid-input"><input id="garageSearch" maxlength="32" aria-label="Ник игрока" placeholder="Ник игрока"><button class="mini gold" data-find-room>В гараж</button></div>
          <p class="fine">Нажми на игрока, чтобы посмотреть его гараж.</p>` : ''}
        <div class="lead-list">
          ${rows.map((r, i) => `<button type="button" style="width:100%;text-align:left" ${remote?.shop ? `data-visit="${r.id}"` : ''} class="lead-row ${r.id === me ? 'me' : ''}">
            <span class="place">${i + 1}</span>
            <div class="slot-txt"><b class="vip-${r.vip}">${escapeText(r.name)} ${vipTag(r)}${r.id === me ? ' · вы' : ''}</b>
            <small>собрано ${r.built} · выиграно ${r.won} · обменов ${r.trades}</small></div>
            <span class="lead-score">${r.built * 10 + r.won * 5 + r.trades * 3}</span>
          </button>`).join('')}
        </div>

        <div class="stat-grid">
          <div><b>${s.stats.built}</b><span>собрано</span></div>
          <div><b>${s.stats.won}</b><span>лотов</span></div>
          <div><b>${s.stats.trades}</b><span>обменов</span></div>
        </div>
      </section>`;
  }

  /* ── уведомления ──────────────────────────────────── */
  async function openNotifications() {
    const s = snap();
    const list = s.notifications.slice().reverse();
    const groups = {};
    list.forEach(n => { (groups[n.type] = groups[n.type] || []).push(n); });

    const action = (n) => {
      if (n.type === 'won') return `<button class="mini gold" data-act-go="garage">В гараж</button>`;
      if (n.type === 'outbid' || n.type === 'lost') return `<button class="mini" data-act-lots="1">Другие лоты</button>`;
      if (n.type === 'offer') return `<button class="mini gold" data-act-go="market">Открыть</button>`;
      return '';
    };

    sheet(`
      <div class="sheet-head"><h2>Уведомления</h2>
      <p class="year">${list.length} ${plural(list.length, 'событие', 'события', 'событий')} · история хранится в приложении</p></div>
      ${list.length ? Object.keys(groups).map(k => `
        <div class="notif-group">
          <div class="notif-type">${typeName(k)} · ${groups[k].length}</div>
          ${groups[k].map(n => `<div class="notif">
            <div class="notif-body"><b>${escapeText(n.title)}</b><small>${escapeText(n.text)}</small></div>
            ${action(n)}
          </div>`).join('')}
        </div>`).join('') : '<p class="muted">Пока тихо. Ставки и обмены появятся здесь.</p>'}
    `);

    try { await play('markNotificationsRead'); } catch (error) { errToast(error); }
    save();
    refreshHeader();
  }

  const typeName = (t) => ({
    won: 'Выигранные лоты', outbid: 'Перебитые ставки', lost: 'Завершённые лоты',
    offer: 'Обмен', offer_declined: 'Обмен', trade_done: 'Обмен', order: 'Заказы',
    starter: 'Старт', part: 'Рынок', built: 'Проекты', sold: 'Продажи', leading: 'Ставки',
    watch: 'Желаемое', listed: 'Продажи',
  }[t] || 'События');

    /* ── подтверждение ────────────────────────────────── */
  function openConfirm(title, text, okLabel, onOk) {
    sheet(`
      <div class="sheet-head"><h2>${title}</h2><p class="year">${text}</p></div>
      <button class="cta" id="okBtn">${okLabel}</button>
      <button class="cta ghost" data-close="1">Отмена</button>
    `);
    $('#okBtn').onclick = onOk;
  }

  /* ── события ──────────────────────────────────────── */
  // Keep one-finger scrolling, including inside sheets and dialogs.
  const captureTouch = { capture: true, passive: false };
  for (const type of ['gesturestart', 'gesturechange']) {
    document.addEventListener(type, e => e.preventDefault(), captureTouch);
  }
  document.addEventListener('touchmove', e => {
    if (e.touches.length > 1 && e.cancelable) e.preventDefault();
  }, captureTouch);
  document.addEventListener('wheel', e => {
    if (e.ctrlKey && e.cancelable) e.preventDefault();
  }, captureTouch);

  const feedback = { sound: true, haptic: true, music: true };
  for (const key of Object.keys(feedback)) {
    try { feedback[key] = localStorage.getItem('razborka:' + key) !== 'off'; } catch {}
  }
  // J.S. Bach, WTC I (1722), BWV 846, bars 1–11, electronic adaptation.
  const music = new Audio();
  music.preload = 'none';
  music.loop = true;
  music.src = 'assets/audio/bwv846.mp3';
  let activated = false;
  function syncMusic() {
    if (!feedback.music || document.hidden || window.Telegram?.WebApp?.isActive === false) {
      music.pause();
    } else if (activated && music.paused) {
      music.play().catch(() => { /* Retry on the next user gesture. */ });
    }
  }
  document.addEventListener('visibilitychange', syncMusic);
  window.addEventListener('pagehide', () => music.pause());
  window.addEventListener('pageshow', syncMusic);
  window.Telegram?.WebApp?.onEvent?.('deactivated', () => music.pause());
  window.Telegram?.WebApp?.onEvent?.('activated', syncMusic);
  document.addEventListener('click', e => {
    if (e.isTrusted) { activated = true; syncMusic(); }
  }, true);
  let audio, clickBuffer;
  function playClick() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    audio ||= new Context();
    if (audio.state !== 'running') audio.resume().catch(() => {});
    if (!clickBuffer) {
      // Short damped mechanical click, generated once on the first tap.
      clickBuffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * .045), audio.sampleRate);
      const samples = clickBuffer.getChannelData(0);
      let smooth = 0;
      for (let i = 0; i < samples.length; i++) {
        const t = i / audio.sampleRate;
        smooth += .32 * (Math.random() * 2 - 1 - smooth);
        samples[i] = .34 * smooth * Math.min(1, t * 2200) * Math.exp(-145 * t);
      }
    }
    const source = audio.createBufferSource();
    source.buffer = clickBuffer;
    source.connect(audio.destination);
    source.start();
  }
  function vibrateTap() {
    const tg = window.Telegram?.WebApp;
    if (tg?.HapticFeedback && tg.isVersionAtLeast?.('6.1')) {
      tg.HapticFeedback.impactOccurred('light');
    } else navigator.vibrate?.(10);
  }
  document.addEventListener('click', e => {
    const button = e.target.closest('button, [role="button"], input[type="checkbox"], select');
    if (!button || button.matches(':disabled, [aria-disabled="true"]')) return;
    const key = button.dataset.feedback;
    if (Object.hasOwn(feedback, key)) {
      feedback[key] = !feedback[key];
      if (key === 'music') syncMusic();
      button.setAttribute('aria-pressed', String(feedback[key]));
      try { localStorage.setItem('razborka:' + key, feedback[key] ? 'on' : 'off'); } catch {}
    }
    if (!e.isTrusted) return;
    if (feedback.sound) { try { playClick(); } catch {} }
    if (feedback.haptic) { try { vibrateTap(); } catch {} }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const icon = button.querySelector('.ic');
    if (icon) icon.animate?.([{transform:'scale(.86)'},{transform:'translateY(-3px) scale(1.12)'},{transform:'none'}], 260);
    if (button.matches('.tab:not(.active)')) {
      $('#view').animate?.([{opacity:.72, transform:'translateY(5px)'},{opacity:1, transform:'none'}], {duration:190,easing:'ease-out'});
    }
  }, true);

  document.addEventListener('click', async (e) => {
    const t = e.target;
    const action = t.closest('[data-salon],[data-showroom],[data-item],[data-equip],[data-invoice],[data-visit],[data-find-room]');
    if (action && remote?.shop) {
      const a=action.dataset;
      clearTimeout(toastTimer); $('#toast')?.classList.remove('show');
      try {
        if ('salon' in a) salon(a.salon || 'car');
        else if ('showroom' in a) showroom(remote.shop.display,true);
        else if (a.item) itemDetails(a.item);
        else if (a.invoice) await purchase(a.invoice,action);
        else if ('findRoom' in a) showroom((await requestGame('findShowroom',$('#garageSearch').value)).display,false);
        else if (a.visit) showroom((await requestGame('visit',a.visit)).display,a.visit===me);
        else if (a.equip) {
          await play('equip',{sku:a.equip,car:a.mount});
          render(); showroom(remote.shop.display,true);
        }
      } catch (error) { errToast(error); }
      return;
    }

    const tab = t.closest('.tab');
    if (tab) { go(tab.dataset.tab); return; }

    const f = t.closest('[data-filter]');
    if (f) { ui.filter = f.dataset.filter; ui.limit = 24; renderCatalog(); return; }

    const hotBtn = t.closest('[data-hot]');
    if (hotBtn) { ui.hotOnly = !ui.hotOnly; ui.limit = 24; renderCatalog(); return; }

    const more = t.closest('[data-more]');
    if (more) { ui.limit += 24; renderCatalog(); return; }

    const mdl = t.closest('[data-model]');
    if (mdl) { openModel(mdl.dataset.model); return; }

    const gl = t.closest('[data-goto]');
    if (gl) { closeSheet(); go(gl.dataset.goto); return; }

    const ag = t.closest('[data-act-go]');
    if (ag) { closeSheet(); go(ag.dataset.actGo); return; }

    const al = t.closest('[data-act-lots]');
    if (al) { ui.marketTab = 'lots'; closeSheet(); go('market'); return; }

    const lotsBtn = t.closest('[data-lots]');
    if (lotsBtn) {
      ui.marketTab = 'lots';
      ui.lotFilter.model = lotsBtn.dataset.lots;
      closeSheet(); go('market'); return;
    }

    const lotsModel = t.closest('[data-lots-model]');
    if (lotsModel) {
      ui.marketTab = 'lots';
      ui.lotFilter.model = lotsModel.dataset.lotsModel;
      closeSheet(); go('market'); return;
    }

    const w = t.closest('[data-watch]');
    if (w) {
      const modelId = w.dataset.watch;
      try { await play('watch', { userId: me, modelId, key: 'watch:' + Date.now() }); }
      catch (error) { errToast(error); return; }
      save();
      openModel(modelId);
      toast('Список желаемого обновлён');
      return;
    }

    const st = t.closest('[data-starter]');
    if (st) { starterSheet(st.dataset.starter); return; }

    const strip = t.closest('[data-strip]');
    if (strip) { startStrip(strip.dataset.strip); return; }

    const advice = t.closest('[data-advice]');
    if (advice) {
      const s = snap();
      const tips = garageTips(s, s.watch[0] && D.modelById(s.watch[0]));
      adviceIndex = (adviceIndex + 1) % tips.length;
      advice.querySelector('.advice').textContent = tips[adviceIndex];
      return;
    }

    const insp = t.closest('[data-inspect]');
    if (insp) {
      try {
        await play('inspect', { userId: me, deliveryId: insp.dataset.inspect, key: `ins:${me}:${insp.dataset.inspect}` });
        save(); render();
        toolsAt(null,false);
        const car = snap().deliveries.find(d => String(d.id) === insp.dataset.inspect);
        const good = car?.slots.find(slot => slot.state === 'good');
        const line = good ? '«' + good.name + '» — в отличном состоянии. Присмотрись!' : 'Осмотр закончил. Сверь состояние деталей с ценой выкупа.';
        const tip = $('.delivery .advice');
        if (tip) tip.textContent = line;
        if (!tip || tip.getBoundingClientRect().bottom < 60) toast('Михалыч: ' + line);
      } catch (e) { errToast(e); }
      return;
    }

    const srv = t.closest('[data-service]');
    if (srv) {
      try {
        await play('payService', { userId: me, carId: srv.dataset.service, key: `srv:${me}:${srv.dataset.service}:${Date.now()}` });
        save(); render(); toast('Сервис оплачен');
      } catch (e) { errToast(e); }
      return;
    }

    const call = t.closest('[data-call]');
    if (call) {
      try {
        await play('callDelivery', { userId: me, key: `call:${me}:${Date.now()}` });
        save(); render(); toast('Донор вызван');
      } catch (e) { errToast(e); }
      return;
    }

    const scrap = t.closest('[data-scrap]');
    if (scrap) {
      try {
        const r = await play('sellScrap', { userId: me, key: `scrap:${me}:${Date.now()}` });
        reward(scrap, r.price); save(); render(); toast(`Сдано ${r.amount} · +${fmt(r.price)} ₽`);
      } catch (e) { errToast(e); }
      return;
    }

    if (t.closest('[data-crew]')) {
      go('garage');
      $('#crew')?.scrollIntoView({block:'start'});
      return;
    }
    if (t.closest('[data-channel]')) {
      const link = 'https://t.me/Razborkaappchanel';
      const tg = window.Telegram?.WebApp;
      if (tg?.openTelegramLink) tg.openTelegramLink(link);
      else window.open(link,'_blank','noopener');
      return;
    }
    const checkSub = t.closest('[data-subscribe]');
    if (checkSub && remote) {
      checkSub.disabled = true;
      checkSub.textContent = 'Проверяем…';
      try {
        const result = await play('claimSubscription');
        if (checkSub.isConnected) reward(checkSub,result.reward);
        render();
        toast('Подписка подтверждена · +' + fmt(result.reward) + ' ₽');
      } catch (error) { errToast(error); }
      finally { checkSub.disabled = false; checkSub.textContent = 'Проверить'; }
      return;
    }
    if (t.closest('[data-copy-invite]') && remote) {
      const link = snap().invite.link;
      try { await navigator.clipboard.writeText(link); toast('Ссылка скопирована'); }
      catch { sheet(`<h2>Твоя ссылка</h2><div class="bid-input"><input readonly value="${escapeText(link)}"></div><button class="cta" data-close="1">Закрыть</button>`); $('#sheetBody input').select(); }
      return;
    }

    const share = t.closest('[data-share]');
    if (share) {
      const s = snap();
      const link = s.invite.link;
      const text = `🔧 Вступай в мою бригаду в «Разборке»! Начни игру по этой ссылке и собери первую машину. Тебе +${fmt(s.invite.rewards.welcome)} ₽, мне +${fmt(s.invite.rewards.reward)} ₽.`;
      try {
        const tg = window.Telegram && window.Telegram.WebApp;
        if (tg && tg.openTelegramLink) {
          tg.openTelegramLink('https://t.me/share/url?url=' + encodeURIComponent(link) +
            '&text=' + encodeURIComponent(text));
        } else if (navigator.clipboard) {
          await navigator.clipboard.writeText(text + ' ' + link);
          toast('Приглашение скопировано');
        } else {
          toast(link);
        }
      } catch (e) { toast(link); }
      return;
    }

    const oc = t.closest('[data-open-car]');
    if (oc) { openCar(oc.dataset.openCar); return; }

    const op = t.closest('[data-open-project]');
    if (op) { ui.activeCar = op.dataset.openProject; closeSheet(); go('project'); return; }

    const lc = t.closest('[data-listcar]');
    if (lc) { openListCarSheet(lc.dataset.listcar); return; }

    const car = t.closest('[data-car]');
    if (car) { ui.activeCar = car.dataset.car; renderProject(); return; }

    const find = t.closest('[data-find]');
    if (find) {
      ui.marketTab = 'parts';
      ui.partSlot = find.dataset.find;
      go('market'); return;
    }

    const findFirst = t.closest('[data-find-first]');
    if (findFirst) {
      ui.marketTab = 'parts';
      ui.partSlot = findFirst.dataset.findFirst || null;
      go('market'); return;
    }

    const inst = t.closest('[data-install]');
    if (inst) { confirmInstall(inst.dataset.install, inst.dataset.slot); return; }

    const seg = t.closest('[data-seg]');
    if (seg) { ui.marketTab = seg.dataset.seg; renderMarket(); return; }

    const sf = t.closest('[data-slot-filter]');
    if (sf) { ui.partSlot = sf.dataset.slotFilter || null; renderParts(); return; }

    if (t.closest('[data-player-trade]')) { ui.playerTrade = !ui.playerTrade; renderParts(); return; }
    const lot = t.closest('[data-lot]');
    if (lot) { openLot(lot.dataset.lot); return; }

    const buy = t.closest('[data-buy]');
    if (buy) {
      try {
        await play('buyPart', { userId: me, listingId: buy.dataset.buy, key: `buy:${me}:${buy.dataset.buy}` });
        save(); render(); toast('Деталь куплена');
      } catch (err) { errToast(err); }
      return;
    }

    const bb = t.closest('[data-buyback]');
    if (bb) {
      try {
        const r = await play('buyback', { userId: me, partId: bb.dataset.buyback, key: `bb:${me}:${bb.dataset.buyback}` });
        reward(bb, r.price); save(); render(); toast(`Продано за ${fmt(r.price)} ₽`);
      } catch (err) { errToast(err); }
      return;
    }

    const lp = t.closest('[data-listpart]');
    if (lp) {
      const s = snap();
      const p = s.parts.find(x => x.id === lp.dataset.listpart);
      if (p) {
        sheet(`<h2>${escapeText(p.name)}</h2><p>Оценка · ${fmt(p.value)} ₽</p>
          <label class="lbl" for="askPrice">Цена продажи, ₽</label>
          <div class="bid-input"><input id="askPrice" type="number" min="1" inputmode="numeric" value="${Math.round(p.value*.8)}"></div>
          <button class="cta" id="postPart">Выставить на рынок</button>
          <button class="cta ghost" data-close="1">Отмена</button>`);
        $('#postPart').onclick = async event => {
          const price = Number($('#askPrice').value);
          if (!Number.isSafeInteger(price) || price <= 0) return toast('Укажи целую цену больше нуля');
          const button = event.currentTarget;
          button.disabled = true;
          try {
            await play('listPart', { userId: me, partId: p.id, price, key: `lp:${me}:${p.id}:${Date.now()}` });
            save(); if (button.isConnected) closeSheet(); render(); toast(`Выставлено за ${fmt(price)} ₽`);
          } catch (error) { button.disabled = false; errToast(error); }
        };
      }
      return;
    }

    const ord = t.closest('[data-order]');
    if (ord) {
      try {
        const r = await play('completeOrder', { userId: me, orderId: ord.dataset.order, key: `ord:${me}:${ord.dataset.order}` });
        reward(ord, r.reward); save(); render(); toast(`+${fmt(r.reward)} ₽`);
      } catch (err) { errToast(err); }
      return;
    }

    const offerBtn = t.closest('[data-offer]');
    if (offerBtn) { openOffer(offerBtn.dataset.offer); return; }

    const acc = t.closest('[data-accept]');
    if (acc) {
      try {
        await play('respondExchange', { userId: me, offerId: acc.dataset.accept, action: 'accept', key: `acc:${acc.dataset.accept}:${me}` });
        save(); closeSheet(); render(); toast('Обмен завершён');
      } catch (err) { errToast(err); }
      return;
    }

    const dec = t.closest('[data-decline]');
    if (dec) {
      try {
        await play('respondExchange', { userId: me, offerId: dec.dataset.decline, action: 'decline', key: `dec:${dec.dataset.decline}:${me}` });
        save(); closeSheet(); render(); toast('Предложение отклонено');
      } catch (err) { errToast(err); }
      return;
    }

    const closeBtn = t.closest('[data-close]');
    if (closeBtn) { closeSheet(); return; }

    if (t.closest('#sheet') && !t.closest('.sheet-body')) closeSheet();
  });

  $('#tabs').addEventListener('click', (e) => {
    const b = e.target.closest('.tab');
    if (b) go(b.dataset.tab);
  });

  $('#bell').onclick = openNotifications;
  const nicknameDialog = $('#nicknameDialog');
  let changingNickname = false;
  function askNickname(change = false) {
    changingNickname = change;
    $('#nicknameTitle').textContent = change ? 'Сменить ник?' : 'Как тебя звать?';
    $('#nicknameInput').value = change ? snap().name : '';
    $('#nicknameError').textContent = change ? 'После первого выбора ник можно сменить один раз.' : '';
    $('#cancelNickname').hidden = !change;
    nicknameDialog.showModal();
  }
  nicknameDialog.addEventListener('cancel', e => { if (!changingNickname) e.preventDefault(); });
  $('#cancelNickname').onclick = () => nicknameDialog.close();
  $('#nicknameForm').onsubmit = async e => {
    e.preventDefault();
    try {
      await play('setNickname', $('#nicknameInput').value);
      nicknameDialog.close();
      save();
      render();
      if (!changingNickname && !prefs().tutorialDone) showTutorial(0);
    } catch (error) {
      $('#nicknameError').textContent = error.message;
    }
  };
  $('#profileBtn').onclick = () => {
    sheet(`<div class="sheet-head"><span class="tier">ПРОФИЛЬ</span>
      <h2 class="vip-${remote?.shop?.display.vip}">${escapeText(snap().name)} ${vipTag(remote?.shop?.display)}</h2></div>
      <div class="feedback-settings">
        <button data-feedback="sound" aria-pressed="${feedback.sound}">Звук</button>
        <button data-feedback="haptic" aria-pressed="${feedback.haptic}">Вибрация</button>
        <button data-feedback="music" aria-pressed="${feedback.music}">Музыка</button>
      </div>
      ${remote?.shop ? '<button class="cta" data-salon>★ Автосалон</button>' : ''}
      <button id="renameProfile" class="cta ghost" ${prefs().nicknameChanges ? 'disabled' : ''}>Сменить ник</button>
      <button id="replayTutorial" class="cta">Пройти обучение</button>
      <button class="cta ghost" data-close="1">Закрыть</button>`);
    $('#renameProfile').onclick = () => { closeSheet(); askNickname(true); };
    $('#replayTutorial').onclick = () => { closeSheet(); showTutorial(0); };
  };

  const tutorialSteps = [
    ['Ты держишь разборку', 'Покупай доноров, восстанавливай машины и продавай детали. Начнём с твоей первой цели.'],
    ['Выбери мечту', 'Открой карточку машины и добавь её в список желаемого. Стартовый заказ даст первый проект.', 'catalog', '.car-card'],
    ['Проверь биток', 'В «Привозе» открой лот и нажми «Осмотреть», чтобы узнать, какие детали в нём остались.', 'delivery', '.delivery-list'],
    ['Разбери донора', 'Выбери разбор. Нажимай, когда указатель попадает в выделенную зону, и забирай детали.', 'delivery', '.delivery-list'],
    ['Поставь деталь', 'В «Проекте» выбери свободный слот и найди в инвентаре совместимый узел.', 'project', '.project'],
    ['Заработай на рынке', 'На рынке ищи недостающие детали, а лишнее выставляй на продажу из гаража.', 'market', '.market'],
    ['Собери бригаду', 'В гараже открой «Бригаду» и отправь другу ссылку. Награды откроются после его первой сборки.', 'garage', '.crew-card'],
    ['Дальше сам', 'Цель, донор, детали, сборка. Обучение можно повторить из профиля.'],
  ];
  let tutorialStep = 0;
  function positionTutorial() {
    if ($('#tutorial').hidden) return;
    const target = document.querySelector(tutorialSteps[tutorialStep][3] || '.tab.active');
    const rect = target?.getBoundingClientRect();
    const spot = $('#tutorialSpot');
    spot.hidden = !rect || rect.bottom <= 0 || rect.top >= innerHeight;
    if (!spot.hidden) {
      spot.style.left = Math.max(0, rect.left - 3) + 'px';
      spot.style.top = Math.max(0, rect.top - 3) + 'px';
      spot.style.width = Math.min(innerWidth, rect.width + 6) + 'px';
      spot.style.height = Math.min(180, rect.height + 6, innerHeight - Math.max(0, rect.top)) + 'px';
    }
  }
  function showTutorial(index) {
    tutorialStep = index;
    const [title, description, tab, selector] = tutorialSteps[index];
    if (tab) go(tab);
    $('#tutorial').hidden = false;
    $('#tutorialTitle').textContent = title;
    $('#tutorialText').textContent = description;
    $('#tutorialProgress').textContent = `${index + 1} / ${tutorialSteps.length}`;
    $('#tutorialNext').textContent = index === tutorialSteps.length - 1 ? 'В гараж' : 'Дальше';
    if (selector) document.querySelector(selector)?.scrollIntoView({ block: 'start' });
    positionTutorial();
  }
  async function finishTutorial() {
    $('#tutorial').hidden = true;
    try { await play('finishTutorial'); save(); } catch (error) { errToast(error); }
  }
  $('#tutorialNext').onclick = () => {
    if (tutorialStep + 1 < tutorialSteps.length) showTutorial(tutorialStep + 1);
    else { finishTutorial(); go('garage'); }
  };
  $('#tutorialSkip').onclick = finishTutorial;
  window.addEventListener('resize', positionTutorial);
  window.addEventListener('scroll', positionTutorial, { passive: true });

  document.addEventListener('input', (e) => {
    if (e.target.id !== 'search') return;
    ui.q = e.target.value;
    ui.limit = 24;
    const caret = e.target.selectionStart;
    renderCatalog();
    const el = $('#search');
    if (el) {
      el.focus();
      try { el.setSelectionRange(caret, caret); } catch (err) { /* ignore */ }
    }
  });

  document.addEventListener('change', (e) => {
    if (e.target.id === 'fEra') { ui.era = e.target.value; ui.limit = 24; renderCatalog(); }
    if (e.target.id === 'fBody') { ui.body = e.target.value; ui.limit = 24; renderCatalog(); }
    if (e.target.id === 'fMarket') { ui.market = e.target.value; ui.limit = 24; renderCatalog(); }
    if (e.target.id === 'fRarity') { ui.rarity = e.target.value; ui.limit = 24; renderCatalog(); }
    if (e.target.id === 'fPrice') { ui.priceMax = Number(e.target.value) || 0; ui.limit = 24; renderCatalog(); }
    if (e.target.id === 'fAvail') { ui.onlyAvailable = e.target.checked; ui.limit = 24; renderCatalog(); }
    if (e.target.id === 'fModel') { ui.lotFilter.model = e.target.value || null; renderLots(); }
    if (e.target.id === 'fCond') { ui.lotFilter.cond = Number(e.target.value) || null; renderLots(); }
    if (e.target.id === 'fMax') { ui.lotFilter.max = Number(e.target.value) || null; renderLots(); }
  });

  /* ── таймеры ──────────────────────────────────────── */
  setInterval(() => {
    document.querySelectorAll('[data-ts]').forEach(el => {
      el.textContent = timeLeft(Number(el.dataset.ts));
    });
    if (remote) return;
    S.advance(Math.max(0, Date.now()-S.now()));
    if (S.refreshEvent()) { save(); if (ui.tab === 'market' && ui.marketTab === 'lots') renderLots(); }
    const due = Object.values(S.db.lots).some(l => l.status === 'open' && l.endsAt <= S.now());
    if (due) {
      const closed = S.closeDueLots();
      if (closed.length) {
        if (liveLot && S.db.lots[liveLot.id].status !== 'open') openLot(liveLot.id);
        save(); render();
        if (closed.some(c => c.winnerId === me)) toast('Машина в гараже');
      }
    }
  }, 1000);

  /* ── загрузка ─────────────────────────────────────── */
  async function startBoot() {
    const boot = $('#boot');
    const bar = $('#bootBar');
    const pct = $('#bootPct');
    let session;
    if (initData) {
      try { session = await requestGame('session'); }
      catch (error) {
        const reason = error.name === 'Error' ? error.message : 'Не удалось подключиться к игре';
        toast(reason + '. Включён локальный режим без наград бригады.');
      }
    }
    document.body.dataset.tab = ui.tab;
    render();
    const first = [...document.querySelectorAll('#view .car-photo[loading="eager"]')];
    const catalog = D.MODELS.slice(0, 6).filter(m => illustrated.has(m.id)).map(m => {
      const img = new Image();
      img.src = thumbUrl(m.id);
      return img;
    });
    const images = [...first, ...catalog];
    let done = 0;
    let timeout;
    await Promise.race([
      Promise.allSettled(images.map(img => img.decode().finally(() => {
        const progress = Math.round(++done / images.length * 100);
        if (bar) bar.style.width = progress + '%';
        if (pct) pct.textContent = progress + '%';
      }))),
      new Promise(resolve => { timeout = setTimeout(resolve, 3500); }),
    ]);
    clearTimeout(timeout);
    boot?.classList.add('hide');
    if (session?.inviteError) toast(session.inviteError);
    save();
    if (!prefs().nicknameSet) askNickname();
    else if (!prefs().tutorialDone) showTutorial(0);
  }

  setInterval(async () => {
    if (!remote || pending || document.hidden || $('#sheet').classList.contains('open') ||
        document.activeElement?.matches('input, select, textarea')) return;
    pending = true;
    try { await requestGame('state'); render(); } catch { /* next polling interval retries */ }
    finally { pending = false; }
  }, 15000);

  // Read-only refresh never locks an incoming bid or replaces a typed amount.
  let readingMarket = false;
  setInterval(async () => {
    if (!remote || pending || readingMarket || document.hidden || (ui.tab !== 'market' && !liveLot)) return;
    if (!liveLot && ($('#sheet').classList.contains('open') || ui.marketTab === 'exchange' ||
        document.activeElement?.matches('input,select'))) return;
    const before = remote, previous = liveLot;
    readingMarket = true;
    try {
      const data = await requestGame('market', {id: previous?.id, revision: previous ? previous.marketRevision : before.marketRevision});
      if (data.unchanged) return;
      if (remote !== before || pending || liveLot !== previous) return;
      if (previous) {
        const l = data.lot;
        previous.marketRevision = data.marketRevision;
        if (!l || (l.bidsCount === previous.bidsCount && l.status === previous.status && l.endsAt === previous.endsAt)) return;
        const field = $('#bidAmount');
        const focused = field === document.activeElement;
        const typed = field && (field === document.activeElement || field.value !== field.defaultValue);
        const scroll = $('#sheetBody').scrollTop;
        l.marketRevision = data.marketRevision;
        openLot(l.id, l);
        const next = $('#bidAmount');
        if (typed && next) {
          next.value = field.value;
          next.dispatchEvent(new Event('input'));
          if (focused) next.focus({preventScroll:true});
        }
        $('#sheetBody').scrollTop = scroll;
        if (l.status !== 'open') {
          pending = true;
          try { await requestGame('state'); render(); }
          finally { pending = false; }
        }
        else if (previous.leaderId === me) toast('Твою ставку перебили');
      } else if (ui.tab === 'market' && !$('#sheet').classList.contains('open')) {
        remote.marketRevision = data.marketRevision;
        const changed = JSON.stringify([remote.lots,remote.parts]) !== JSON.stringify([data.lots,data.parts]);
        if (changed && data.lots && data.parts) {
          remote.lots = data.lots; remote.parts = data.parts;
          if (ui.marketTab === 'lots') renderLots();
          if (ui.marketTab === 'parts') renderParts();
        }
      }
    } catch { /* next refresh retries */ }
    finally { readingMarket = false; }
  }, 3000);

  startBoot();
})();
