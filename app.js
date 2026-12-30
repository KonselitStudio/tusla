(function () {
  const { units, lessons, weakLesson } = window.Dersler;
  const { Klavye: K, Oyunlar, Cizim, Olcum } = window;
  const esc = K.esc;
  const $ = (s, el = document) => el.querySelector(s);
  const view = $('#view');
  const STORE = 'tusla-v1';

  // ---------- Kayıt ----------
  const DEFAULTS = { goal: 30, hands: true, hand: 'both', keyboard: true, sound: true, voice: false, stop: false, dark: false, auto: true, film: 'emel' };
  const EMPTY = { results: {}, attempts: {}, keys: {}, days: {}, badges: {}, combo: 0, seconds: 0, last: 0 };
  let db = { ...structuredClone(EMPTY), settings: {} };
  try { db = { ...db, ...JSON.parse(localStorage.getItem(STORE) || '{}') }; } catch { /* bozuk kayıt: sıfırdan başla */ }
  db.settings = { ...DEFAULTS, ...db.settings };
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(db)); } catch { /* kayıt kapalı */ } };
  const applyTheme = () => {
    document.documentElement.dataset.theme = db.settings.dark ? 'dark' : 'light';
    K.setHand(db.settings.hand);
  };

  const starsHtml = (n) => `<span class="stars" aria-label="${n} yıldız">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? 'full' : ''}">★</i>`).join('')}</span>`;

  function starCount(acc, wpm, g) {
    if (acc >= 97 && wpm >= g) return 5;
    if (acc >= 94 && wpm >= g * 0.8) return 4;
    if (acc >= 90 && wpm >= g * 0.6) return 3;
    if (acc >= 80) return 2;
    return 1;
  }

  function weakKeys() {
    return Object.entries(db.keys)
      .filter(([c, k]) => c !== ' ' && k.n >= 8 && k.e > 0)
      .map(([c, k]) => ({ c, rate: k.e / k.n, n: k.n }))
      .sort((a, b) => b.rate - a.rate);
  }

  let session = null;
  let timers = [];
  let onKey = null;
  let stopGame = null;
  let stopAuto = null;
  let moving = false; // geçiş animasyonu ekranı kaplarken tuşlar yutulur
  // screen: map | info | intro | box | text | game | win; sayfa düzenini ve üst çubuğu belirler.
  const show = (html, screen = 'map') => {
    if (screen === 'map') leave();
    timers.forEach(clearTimeout);
    timers = [];
    stopGame?.();
    stopGame = null;
    stopAuto?.();
    onKey = null;
    session = null;
    window.speechSynthesis?.cancel();
    view.innerHTML = html;
    $('#tools').innerHTML = '';
    $('#totals').innerHTML = '';
    closePanel();
    hint('');
    document.body.dataset.screen = screen;
    window.scrollTo(0, 0);
  };

  // ---------- Oyunlaştırma ----------
  const doneOf = (l) => db.results[l.key];
  const goalOf = (l) => Math.max(8, Math.round(db.settings.goal * (l.pace || 1)));
  // Eski kayıtlarda puan yoktu; yıldızdan hesaplanır. Oyun puanı toplamda en çok 2000 sayılır.
  const pointsOf = (r) => Math.min(2000, r.score ?? r.stars * 400);
  const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const RANKS = ['Çaylak', 'Çırak', 'Meraklı', 'Kalfa', 'Hızlı Parmak', 'Usta', 'Söz Ustası', 'Klavye Şövalyesi', 'Fırtına', 'Efsane'];

  function streak() {
    const d = new Date();
    if (!db.days[dayKey(d)]) d.setDate(d.getDate() - 1);
    let n = 0;
    while (db.days[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function totals() {
    const done = lessons.filter(doneOf);
    const score = done.reduce((s, l) => s + pointsOf(doneOf(l)), 0);
    // n. seviye için toplam 1500·n·(n−1) puan gerekir.
    let level = 1;
    while (score >= 1500 * level * (level + 1)) level++;
    const from = 1500 * level * (level - 1), to = 1500 * level * (level + 1);
    return { done: done.length, score, level, rank: RANKS[Math.min(level, RANKS.length) - 1], part: (score - from) / (to - from), left: to - score,
      stars: done.reduce((s, l) => s + (l.check ? 0 : doneOf(l).stars), 0), days: streak() };
  }
  // Günlük hedef: günde 3 ders. Seri için bir ders yeter.
  const DAILY = 3;
  const today = () => db.days[dayKey(new Date())] || 0;
  const dailyHtml = (fresh) => {
    const n = today();
    return `<span class="daily" role="img" aria-label="Bugünkü hedef: ${Math.min(n, DAILY)}/${DAILY} ders">${Array.from({ length: DAILY }, (_, i) => `<i class="${i < n ? 'full' : ''} ${fresh && i === n - 1 ? 'fresh' : ''}"></i>`).join('')}</span>`;
  };
  // Bitmesine az kalan en yakın ödül.
  function nearPrize(next) {
    const u = units.find((x) => x.lessons.includes(next));
    const left = u ? u.lessons.filter((l) => !doneOf(l)).length : 0;
    const t = totals();
    if (left && left <= 4) return `🏅 ${u.title} rozetine ${left} ders kaldı`;
    if (t.left <= 3000) return `⬆️ ${t.level + 1}. seviyeye ${t.left.toLocaleString('tr')} puan kaldı`;
    if (t.days < 3) return `📅 Üç gün üst üste rozetine ${3 - t.days} gün kaldı`;
    return left ? `🏅 ${u.title} rozetine ${left} ders kaldı` : `🔥 ${t.days} gün seri`;
  }
  const HOOKS = { balon: 'Harfi vur, balonu patlat', yagmur: 'Kelimeler yere düşmeden yakala', canavar: 'Canavar yaklaşıyor, hızlı ol', yaris: 'Tavşan ve Kaplan seni bekliyor' };
  function hook(l) {
    if (l.game) return HOOKS[l.game];
    if (l.timed) return 'Bir dakikada kaç kelime yazarsın?';
    if (l.info) return 'Kısa bir mola, küçük bir püf noktası';
    if (l.personal) return 'Zorlandığın harflerden sana özel';
    const keys = l.pages.filter((p) => p.key).length;
    return keys ? (keys > 1 ? keys + ' yeni tuş açılıyor' : 'Yeni bir tuş açılıyor') : 'Öğrendiklerini parmaklarına yerleştir';
  }

  const BADGES = [
    ['ilk', '🌱', 'İlk adım', 'İlk dersini bitir', (t) => t.done >= 1],
    ['yildiz', '⭐', 'Beş yıldız', 'Bir dersten beş yıldız al', () => lessons.some((l) => !l.check && doneOf(l)?.stars === 5)],
    ['hatasiz', '🎯', 'Keskin nişancı', 'Bir yazı dersini hatasız bitir', () => lessons.some((l) => !l.check && !l.game && doneOf(l)?.acc === 100)],
    ['balon', '🎈', 'Balon avcısı', 'Balon Avı’ndan beş yıldız al', () => lessons.some((l) => l.game === 'balon' && doneOf(l)?.stars === 5)],
    ['yagmur', '☔', 'Şemsiye', 'Kelime Yağmuru’ndan beş yıldız al', () => lessons.some((l) => l.game === 'yagmur' && doneOf(l)?.stars === 5)],
    ['canavar', '👾', 'Canavar terbiyecisi', 'Canavar Savaşı’ndan beş yıldız al', () => lessons.some((l) => l.game === 'canavar' && doneOf(l)?.stars === 5)],
    ['yaris', '🏁', 'Birinci', 'Bir yarışta birinci ol', () => lessons.some((l) => l.game === 'yaris' && doneOf(l)?.stars >= 4)],
    ['seri30', '🔥', 'Durdurulamaz', 'Oyunda 30’luk seri yap', () => (db.combo || 0) >= 30],
    ['gun3', '📅', 'Üç gün üst üste', 'Üç gün art arda çalış', (t) => t.days >= 3],
    ['gun7', '🗓️', 'Bir hafta', 'Yedi gün art arda çalış', (t) => t.days >= 7],
    ['hiz30', '🚗', '30 kelime/dk', 'Bir yazı dersinde 30 kelime/dk’ya ulaş', () => lessons.some((l) => !l.check && !l.game && doneOf(l)?.wpm >= 30)],
    ['hiz50', '🚀', '50 kelime/dk', 'Bir yazı dersinde 50 kelime/dk’ya ulaş', () => lessons.some((l) => !l.check && !l.game && doneOf(l)?.wpm >= 50)],
    ['yildiz100', '🌟', 'Yıldız tarlası', 'Toplam 100 yıldız topla', (t) => t.stars >= 100],
    ...units.map((u, i) => ['bolum' + i, '🏅', u.title, 'Bölümün bütün derslerini bitir', () => u.lessons.every(doneOf)])
  ];

  // Dersin sonucunu kaydeder; yeni rozetleri ve seviye atlamayı döndürür.
  function record(lesson, now, keys, combo = 0) {
    const before = totals().level;
    let tries = [now];
    if (lesson.key) {
      const id = lesson.key;
      const old = db.results[id];
      db.results[id] = { stars: Math.max(now.stars, old?.stars || 0), wpm: Math.max(now.wpm, old?.wpm || 0), acc: Math.max(now.acc, old?.acc || 0), score: Math.max(now.score, old ? old.score ?? old.stars * 400 : 0), tries: (old?.tries || 0) + 1 };
      db.last = id;
      // Son 8 deneme saklanır; tuş kaydı yer kapladığı için yalnızca son 3'ünde. Kişisel derste metin değiştiğinden yalnızca sonuncusunda.
      if (!lesson.info) tries = db.attempts[id] = [now, ...(db.attempts[id] || [])].slice(0, 8).map((a, i) => (i < (lesson.personal ? 1 : 3) ? a : { ...a, log: undefined }));
    }
    for (const [c, v] of Object.entries(keys)) {
      const k = db.keys[c] ||= { n: 0, e: 0 };
      k.n += v.n;
      k.e += v.e;
      // Eski hatalar zamanla silinsin, liste güncel kalsın.
      if (k.n > 200) { k.n /= 2; k.e /= 2; }
    }
    db.seconds += now.time;
    db.combo = Math.max(db.combo || 0, combo);
    const day = dayKey(new Date());
    db.days[day] = (db.days[day] || 0) + 1;
    const t = totals();
    const badges = BADGES.filter(([id, , , , test]) => !db.badges[id] && test(t));
    badges.forEach(([id]) => { db.badges[id] = now.t; });
    save();
    return { tries, badges, level: t.level > before ? t : null };
  }

  // ---------- Kullanım ölçümü (izin verilirse, bkz. analiz.js) ----------
  let started = null; // başlamış ama bitmemiş ders
  const about = (l) => ({
    ders: typeof l.id === 'number' ? l.id : 0, ders_adi: l.title, bolum: units.find((u) => u.lessons.includes(l))?.title || 'Kişisel',
    tur: l.game ? 'oyun: ' + l.game : l.info ? 'anlatım' : l.timed ? 'süreli' : l.key && !l.personal ? 'yazı' : 'kişisel'
  });
  const spent = () => Math.round((Date.now() - started.t) / 1000);
  function leave(extra) {
    if (!started) return;
    Olcum.olay('ders_birakildi', { ...about(started.l), gecen_sn: spent(), ...extra });
    started = null;
  }
  function opened() {
    const t = totals();
    Olcum.olay('uygulama_acildi', { biten_ders: t.done, seviye: t.level, seri: t.days, bugun_ders: today(), ekran: innerWidth < 760 ? 'dar' : 'geniş', yeni: t.done === 0 });
  }
  window.addEventListener('olcum-acildi', opened);
  window.addEventListener('pagehide', () => leave({ sekme_kapandi: true }));

  // ---------- Sıradaki derse geçiş ----------
  // Tuş kapakları ekranı kaplar, dersin adı görünür, kapaklar kalkınca ders hazırdır.
  function travel(l, go, note = '') {
    if (moving) return;
    stopAuto?.();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return go();
    moving = true;
    chime();
    const o = document.createElement('div');
    o.className = 'travel';
    o.innerHTML = `${[...'tuşlatuşla'].map((c, i) => `<i style="--i:${i}"><b>${c}</b></i>`).join('')}
      <div class="ticket">${Cizim.card(l.art, l.letters)}<small>${typeof l.id === 'number' ? l.id + '. ders' : ''}</small><h2>${esc(l.title)}</h2><p>${note || hook(l)}</p></div>`;
    document.body.append(o);
    setTimeout(() => {
      moving = false;
      try { go(); } finally {
        o.classList.add('out');
        setTimeout(() => o.remove(), 800);
      }
    }, 1350);
  }

  // Geri sayım halkası dolunca go çalışır. Kullanıcı başka bir şeyle ilgilenirse durur.
  const RING = '<svg class="ring" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21"/><circle class="run" cx="24" cy="24" r="21" pathLength="100"/><path d="M20 16l12 8-12 8z"/></svg>';
  function autoGo(el, seconds, go, wait = 0) {
    stopAuto?.();
    if (!db.settings.auto || document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const off = new AbortController();
    const on = (target, type, fn) => target.addEventListener(type, fn, { signal: off.signal, passive: true });
    el.style.setProperty('--wait', wait + 's');
    el.style.setProperty('--run', seconds + 's');
    el.classList.add('counting');
    const timer = setTimeout(() => { stopAuto?.(); go('sayac'); }, (wait + seconds) * 1000);
    stopAuto = () => {
      stopAuto = null;
      clearTimeout(timer);
      off.abort();
      el.classList.remove('counting');
    };
    // Düğmeye ya da Enter'a basmak vazgeçmek değildir, onu geçişin kendisi kaydeder.
    const stop = (e) => {
      if (!stopAuto) return;
      stopAuto();
      if (!e.target.closest?.('.nextup') && !['Enter', 'f', 'j', ' '].includes(e.key)) Olcum.olay('sayac_durduruldu', { neden: e.type });
    };
    on(window, 'wheel', stop);
    on(window, 'touchmove', stop);
    on(document, 'pointerdown', stop);
    // Dersin son harfinden taşan tuşlar sayımı durdurmasın.
    const born = performance.now();
    on(document, 'keydown', (e) => { if (performance.now() - born > 1200) stop(e); });
    on(document, 'visibilitychange', stop);
  }

  // ---------- Ders haritası ----------
  const LOCK = '<svg class="lock" viewBox="0 0 16 18" aria-hidden="true"><path d="M4 8V5a4 4 0 0 1 8 0v3h.5A1.5 1.5 0 0 1 14 9.5v6a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 15.5v-6A1.5 1.5 0 0 1 3.5 8zm1.8 0h4.400V5a2.2 2.2 0 0 0-4.400 0z"/></svg>';
  function nextLesson() {
    const at = lessons.findIndex((l) => l.key === String(db.last));
    return lessons.slice(at + 1).find((l) => !doneOf(l)) || lessons.find((l) => !doneOf(l)) || lessons.find((l) => doneOf(l).stars < 5) || lessons[0];
  }
  // Bitirilen en ileri dersin bir sonrasına kadar her şey açıktır.
  const reach = () => lessons.reduce((m, l) => (doneOf(l) ? l.id : m), 0) + 1;

  function map() {
    const t = totals();
    const next = nextLesson();
    const open = reach();
    const weak = weakKeys().slice(0, 4);
    const tile = (l) => {
      const r = doneOf(l);
      const locked = l.id > open;
      const mark = !r ? '' : l.check ? `<span class="pill">${CHECK}</span>` : `<span class="row" aria-hidden="true">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= r.stars ? 'got' : ''}">${STAR}</i>`).join('')}</span>`;
      const state = locked ? 'kilitli' : r ? (l.check ? 'tamamlandı' : r.stars + ' yıldız') : 'açık';
      return `<button class="tile ${locked ? 'locked' : ''} ${l === next ? 'next' : ''}" data-id="${l.id}" title="${esc(l.title)}" aria-label="${l.id}. ders: ${esc(l.title)}, ${state}">
        <span class="num">${String(l.id).padStart(2, '0')}</span>${locked ? LOCK : ''}${Cizim.card(l.art, l.letters)}${mark}<span class="name">${esc(l.title)}</span></button>`;
    };
    show(`${Cizim.LAND}
      <section class="top">
        <div class="hero"><svg class="pin" viewBox="0 0 120 110" aria-hidden="true"><path class="sheet1" d="M10 40l66-22 34 44-66 28z"/><path class="grid1" d="M26 35l34 48M43 29l34 47M60 23l34 45M18 51l66-24M27 63l66-25M36 76l66-26"/><path class="mark" d="M62 8c11 0 18 8 18 17 0 12-18 28-18 28S44 37 44 25c0-9 7-17 18-17z"/><circle cx="62" cy="25" r="6" fill="#fff"/></svg>
          <div><h2>${db.last ? 'Kaldığın yerden devam et' : 'Hadi başlayalım'}</h2><p>${esc(next.title)}</p><button class="round" id="go">${next.id}. derse git</button></div></div>
        <div class="hero rank"><b class="lv">${t.level}</b><div><h2>${t.rank}</h2><div class="bar"><i style="width:${t.part * 100}%"></i></div><p>${t.level + 1}. seviyeye ${t.left.toLocaleString('tr')} puan</p>
          <p class="fire">${!t.days ? 'Bugün bir ders bitir, seriyi başlat' : today() ? `🔥 ${t.days} gün seri` : `🔥 ${t.days} günlük serin sürüyor, bugün bir ders yeter`}</p><p class="goal">Bugün ${dailyHtml()} ${Math.min(today(), DAILY)}/${DAILY}</p></div></div>
        ${weak.length ? `<div class="hero"><div><h2>Zayıf harflerin</h2><p>${weak.map((w) => `<kbd>${esc(w.c)}</kbd>`).join(' ')}</p><button class="round" id="weak">Bunları çalış</button></div></div>` : ''}
      </section>
      ${units.map((u, i) => {
        const n = u.lessons.filter(doneOf).length;
        return `<section class="unit" id="unit-${i}"><h2>${u.title}</h2><p>${u.note} <span>· Hedef ${goalOf(u.lessons[0])} kelime/dk · ${n}/${u.lessons.length}</span></p><div class="grid">${u.lessons.map(tile).join('')}</div></section>`;
      }).join('')}
      <div class="rail" aria-label="Bölümler">${units.map((u, i) => `<button data-unit="${i}" title="${u.title}" aria-label="${u.title}" style="flex-grow:${u.lessons.length}"></button>`).join('')}</div>`);
    $('#crumb').textContent = '';
    $('#totals').innerHTML = `<span title="Yıldız">☆ <b>${t.stars}</b> Yıldız</span><span title="Puan">♛ <b>${t.score.toLocaleString('tr')}</b> Puan</span><span title="Bitirilen ders">↗ <b>%${Math.floor(t.done / lessons.length * 100)}</b> İlerleme</span>`;
    $('#go').onclick = () => travel(next, () => play(next));
    if (weak.length) $('#weak').onclick = () => play(weakLesson(weak.map((w) => w.c)));
    view.querySelectorAll('.tile').forEach((b) => {
      const l = lessons[b.dataset.id - 1];
      b.onclick = () => (l.id > open ? locked(l, next) : play(l));
    });
    const rail = [...view.querySelectorAll('.rail button')];
    rail.forEach((b) => { b.onclick = () => $('#unit-' + b.dataset.unit).scrollIntoView({ behavior: 'smooth' }); });
    markRail();
    // Dersten dönünce harita kalınan kartta açılır.
    if (db.last) $('.tile.next')?.scrollIntoView({ block: 'center' });
  }
  function markRail() {
    const rail = [...view.querySelectorAll('.rail button')];
    if (!rail.length) return;
    let at = 0;
    units.forEach((u, i) => { if ($('#unit-' + i).getBoundingClientRect().top < innerHeight / 2) at = i; });
    rail.forEach((b, i) => b.classList.toggle('now', i === at));
  }

  function locked(l, next) {
    const d = $('#lock');
    d.innerHTML = `<form method="dialog"><h2>${l.id}. ders kilitli</h2><p>Önceki dersleri bitirince açılır. Bu tuşları zaten biliyorsan buradan da başlayabilirsin; bitirince öncekiler de açılır.</p>
      <div class="actions"><button value="yine">Yine de başla</button><button class="primary" value="sira" autofocus>${next.id}. derse git</button></div></form>`;
    d.querySelectorAll('button').forEach((b) => {
      b.onclick = (e) => { e.preventDefault(); d.close(); play(b.value === 'yine' ? l : next); };
    });
    d.showModal();
  }

  // ---------- Ders planı ----------
  const ROW = 7;
  // Kutu alıştırması yedişerli satırlara bölünür; kelimeler mümkünse bölünmez.
  function boxRows(text) {
    const rows = [''];
    for (const w of text.split(/(?<= )/)) {
      const word = w.trimEnd();
      if (rows.at(-1).length + word.length > ROW && rows.at(-1)) rows.push('');
      for (let i = 0; i < word.length; i += ROW) {
        if (i) rows.push('');
        rows[rows.length - 1] += word.slice(i, i + ROW);
      }
      if (w !== word && rows.at(-1).length < ROW) rows[rows.length - 1] += ' ';
    }
    return rows.map((r) => r.trimEnd()).filter(Boolean);
  }

  // Bir ders sırayla: tuş tanıtımı, kutularla alıştırma, düz yazı. Olmayan bölüm atlanır.
  function plan(lesson) {
    const p = lesson.pages;
    const intro = p.filter((x) => x.key).map((x) => x.key);
    const box = p.filter((x) => x.box).flatMap((x) => boxRows(x.text));
    const text = p.filter((x) => !x.key && !x.box).map((x) => x.text).join(' ');
    return [
      intro.length && { mode: 'intro', rows: intro },
      box.length && { mode: 'box', rows: box },
      text && { mode: 'text', rows: [text] }
    ].filter(Boolean);
  }

  // ---------- Ders ekranı ----------
  const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12.8l4.2 4.2 9-9.4"/></svg>';
  const keyName = (c) => (c === ' ' ? 'boşluk' : esc(c));

  const PALM = '<path d="M8 13.6V6.3a1.3 1.3 0 0 1 2.6 0V11M10.6 11V4.4a1.3 1.3 0 0 1 2.6 0V11M13.2 11V5.4a1.3 1.3 0 0 1 2.6 0v6M15.8 11.4V8a1.3 1.3 0 0 1 2.6 0v7c0 3.8-2.4 6.2-5.6 6.2-2.7 0-4.3-1.3-5.4-3.3l-2.6-4.4c-.7-1.3 1-2.3 1.9-1.1L8 13.6"/>';
  const ICONS = {
    pause: '<path d="M8.5 5.5v13M15.5 5.5v13"/>',
    again: '<path d="M19 12a7 7 0 1 1-2.4-5.3"/><path d="M19.5 4v4.2h-4.2"/>',
    keyboard: '<path d="M12 8V6.4c0-1.6 3.4-.4 3.4-2.4"/><rect x="2.5" y="8" width="19" height="12" rx="2"/><path d="M6 11.4h.01M9 11.4h.01M12 11.4h.01M15 11.4h.01M18 11.4h.01M6 14.1h.01M9 14.1h.01M12 14.1h.01M15 14.1h.01M18 14.1h.01M7.5 17h9"/>',
    hands: PALM,
    sound: '<path d="M3.5 9.8v4.4h3.2l4.3 3.6V6.2L6.7 9.8z"/><path class="wave" d="M14.5 9.2a4 4 0 0 1 0 5.6M17.1 6.8a7.4 7.4 0 0 1 0 10.4"/>',
    dark: '<path d="M19.5 14.2A8 8 0 0 1 9.8 4.5a8 8 0 1 0 9.7 9.7z"/>',
    settings: '<path d="M10.2 3.6h3.6l1.7 2.6 3.1.2 1.8 3.1-1.4 2.5 1.4 2.5-1.8 3.1-3.1.2-1.7 2.6h-3.6l-1.7-2.6-3.1-.2-1.8-3.1L5 12 3.6 9.5l1.8-3.1 3.1-.2z"/><circle cx="12" cy="12" r="2.9"/>'
  };
  const icon = (id) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[id]}</svg>`;
  const NAMES = { pause: 'Duraklat', again: 'Baştan başla (Tab)', keyboard: 'Klavye', hands: 'Eller', sound: 'Ses', dark: 'Koyu tema', settings: 'Yazma ayarları' };

  // Üstteki düğmelerin altında açılan paneller
  const flip = (k, name) => `<div class="line"><span id="name-${k}">${name}</span><button class="switch" role="switch" data-set="${k}" aria-labelledby="name-${k}" aria-checked="${db.settings[k]}"></button></div>`;
  const HANDS = { both: 'İki el', left: 'Sol el', right: 'Sağ el' };
  const palm = (left) => `<svg viewBox="0 0 24 24" aria-hidden="true"><g ${left ? 'transform="matrix(-1 0 0 1 24 0)"' : ''}>${PALM}</g></svg>`;
  const PANELS = {
    keyboard: () => flip('keyboard', 'Klavye') + `<div class="line"><span>Klavye düzeni</span><div class="layout">${icon('keyboard')} Türkçe Q</div></div>`,
    hands: () => `<div class="hand-list" role="radiogroup" aria-label="El seçimi">${Object.keys(HANDS).map((h) => `<button role="radio" data-hand="${h}" aria-checked="${db.settings.hands && db.settings.hand === h}"><span>${h === 'right' ? '' : palm(true)}${h === 'left' ? '' : palm(false)}</span>${HANDS[h]}</button>`).join('')}</div>
      ${db.settings.hand === 'both' ? '' : '<p><a href="ms-settings:easeofaccess-keyboard" title="Windows ayarlarını açar">Yapışkan Tuşlar</a> açık olsun (Shift’e 5 kez bas).</p>'}`,
    sound: () => flip('sound', 'Klavye sesi') + flip('voice', 'Sesli okuma'),
    settings: () => flip('stop', 'Hatada bekle')
  };
  let panelId = null;
  function closePanel() {
    panelId = null;
    $('#panel').hidden = true;
    document.querySelectorAll('.tool[aria-expanded]').forEach((t) => t.setAttribute('aria-expanded', false));
  }

  function tools(s, mode) {
    const c = db.settings;
    const ids = Object.keys(ICONS).filter((id) => mode === 'game' ? id === 'again' || id === 'sound' : mode === 'text' || (id !== 'pause' && id !== 'dark'));
    $('#tools').innerHTML = ids.map((id) => `<button class="tool" data-tool="${id}" title="${NAMES[id]}" aria-label="${NAMES[id]}" ${PANELS[id] ? 'aria-haspopup="true" aria-expanded="false"' : ''}>${icon(id)}</button>`).join('');
    const refresh = () => {
      $('.lesson')?.classList.toggle('nokb', !c.keyboard);
      $('.lesson')?.classList.toggle('nohands', !c.hands);
      $('[data-tool=sound]').classList.toggle('mute', !c.sound && !c.voice);
      $('[data-tool=dark]')?.setAttribute('aria-pressed', c.dark);
      if (panelId) $('#panel').innerHTML = PANELS[panelId]();
    };
    $('#tools').onclick = (e) => {
      const id = e.target.closest('.tool')?.dataset.tool;
      if (!id) return;
      if (id === 'again') return play(s.lesson);
      if (id === 'pause') { closePanel(); return pause(s, !s.paused); }
      if (PANELS[id]) {
        const open = panelId !== id;
        closePanel();
        if (!open) return;
        panelId = id;
        s.prev = 0;
        e.target.closest('.tool').setAttribute('aria-expanded', true);
        $('#panel').hidden = false;
      } else {
        c.dark = !c.dark;
        save();
        applyTheme();
      }
      refresh();
    };
    $('#panel').onclick = (e) => {
      const b = e.target.closest('[data-set], [data-hand]');
      if (!b) return;
      if (b.dataset.set) c[b.dataset.set] = !c[b.dataset.set];
      else { c.hand = b.dataset.hand; c.hands = true; }
      if (!c.voice) window.speechSynthesis?.cancel();
      save();
      applyTheme();
      refresh();
      // El değişince cümle ve çizim yerinde yenilenir, ders baştan başlamaz.
      if (b.dataset.hand && $('.kb')) {
        if (s.mode === 'intro') $('#say b').textContent = fingerText(s.chars[0]);
        K.show($('.kb'), s.chars[Math.min(s.pos, s.chars.length - 1)]);
      }
    };
    refresh();
  }

  // "sol işaret parmağınla", "sağ başparmağınla"
  function fingerText(c) {
    const name = K.fingerName(K.byChar[c].key);
    return name.endsWith('başparmak') ? name.replace('başparmak', 'başparmağınla') : name + ' parmağınla';
  }

  function play(lesson) {
    leave();
    started = { l: lesson, t: Date.now() };
    Olcum.olay('ders_basladi', about(lesson));
    if (lesson.game) return playGame(lesson);
    if (lesson.info) return playInfo(lesson);
    if (lesson.personal) {
      const weak = weakKeys().slice(0, 4).map((w) => w.c);
      lesson = { ...lesson, pages: weakLesson(weak.length ? weak : ['ş', 'ğ', 'ü', 'ö']).pages };
    }
    openPart({ lesson, goal: goalOf(lesson), parts: plan(lesson), part: 0, row: 0, active: 0, prev: 0, total: 0, wrong: 0, good: 0, keys: {}, log: [] });
  }

  const crumb = (lesson) => { $('#crumb').textContent = (typeof lesson.id === 'number' ? lesson.id + '. ' : '') + lesson.title; };

  // ---------- Oyun dersi ----------
  function playGame(lesson) {
    show('<div class="lesson"></div>', 'game');
    crumb(lesson);
    tools({ lesson }, 'game');
    const words = lesson.pages[0].text.split(' ');
    let text = '';
    for (const w of shuffled(words)) { if (text.length > 130) break; text += (text ? ' ' : '') + w; }
    const goal = goalOf(lesson);
    const g = Oyunlar.start($('.lesson'), { type: lesson.game, chars: lesson.chars, words, text }, {
      goal,
      beep,
      done(r) {
        const stars = lesson.game === 'yaris'
          ? (r.place === 1 ? (r.acc >= 95 ? 5 : 4) : r.place === 2 ? 3 : 2)
          : !r.won ? (r.progress >= 0.6 ? 2 : 1) : r.lives === 3 && r.acc >= 95 ? 5 : r.lives >= 2 && r.acc >= 85 ? 4 : 3;
        const now = { t: Date.now(), wpm: Math.round(r.hit / 5 / (Math.max(r.time, 1) / 60)), acc: r.acc, stars, score: r.score, time: Math.round(r.time) };
        const text = stars === 5 ? 'Mükemmel oyun! Sıradaki derse geçebilirsin.'
          : lesson.game === 'yaris' ? (r.place === 1 ? 'Birinci oldun! Beş yıldız için en az %95 doğruluk gerekiyor.' : `${r.place}. oldun. Beş yıldız için birinci ol ve en az %95 doğruluk tuttur.`)
            : r.won ? 'Kazandın! Beş yıldız için hiç can kaybetme ve en az %95 doğruluk tuttur.' : 'Bu sefer olmadı. Bir daha dene, yavaş ve doğru bas.';
        win({ lesson, goal, parts: [], keys: r.keys }, now, record(lesson, now, r.keys, r.best), 'game', { text, best: r.best });
      }
    });
    stopGame = g.stop;
    onKey = (e) => {
      if (e.key === 'Tab') { e.preventDefault(); return play(lesson); }
      g.key(e);
    };
  }
  const shuffled = (list) => list.map((w) => [Math.random(), w]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);

  // ---------- Bilgi dersi ----------
  // Tanıtım videosu: her ses için ayrı dosya (tanitim-<ses>.mp4)
  const FILMS = [['Türkçe', 'tr', [['emel', 'Emel'], ['ahmet', 'Ahmet']]], ['English', 'en', [['ava', 'Ava'], ['andrew', 'Andrew']]]];
  const filmHtml = () => `<div class="filmbox"><video class="film" controls playsinline preload="metadata"></video><div class="turn" id="turn" hidden></div></div>
    <div class="voices" role="group" aria-label="Video dili ve sesi">${FILMS.map(([name, lang, list]) => `<span lang="${lang}">${name}</span>${list.map(([id, label]) => `<button data-film="${id}">${label}</button>`).join('')}`).join('')}</div>`;
  function loadFilm(start, next) {
    const film = $('.film');
    const turn = $('#turn');
    const lang = (id) => FILMS.find((f) => f[2].some((v) => v[0] === id))?.[1];
    const pick = (id) => {
      // Aynı dildeki iki sesin zamanlaması ortak; ses değişince kaldığı yerden sürer.
      const at = film.dataset.lang === lang(id) && !film.ended ? film.currentTime : 0;
      film.dataset.lang = lang(id);
      film.poster = lang(id) === 'en' ? 'tanitim-en.jpg' : 'tanitim.jpg';
      film.src = `tanitim-${id}.mp4`;
      film.currentTime = at;
      document.querySelectorAll('[data-film]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.film === id));
      film.play().catch(() => {}); // tarayıcı izin vermezse oynat düğmesi durur
    };
    film.muted = !db.settings.sound;
    film.onended = () => {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      const en = film.dataset.lang === 'en';
      turn.innerHTML = `<h2>${en ? 'Your turn!' : 'Sıra sende!'}</h2><div class="caps"><kbd>f</kbd><kbd>j</kbd></div>
        <p>${en ? 'Press <b>F</b> or <b>J</b> to begin' : 'Başlamak için <b>F</b> ya da <b>J</b> tuşuna bas'}</p>
        <button class="nextup" id="start">${RING}<span><small>${en ? 'First lesson' : 'İlk dersin'}</small><b>${esc(next.title)}</b></span></button>
        <button class="quiet" id="rewatch">↻ ${en ? 'Watch again' : 'Tekrar izle'}</button>`;
      turn.hidden = false;
      Olcum.olay('video_bitti', { ses: db.settings.film });
      $('#start').onclick = () => start('dugme');
      $('#rewatch').onclick = () => { film.currentTime = 0; film.play(); };
      autoGo($('#start'), 8, start, 0.8);
    };
    film.onplay = () => { turn.hidden = true; stopAuto?.(); };
    // Videonun nerede bırakıldığı çeyreklerden okunur.
    let quarter = 0;
    film.ontimeupdate = () => {
      const q = Math.floor(film.currentTime / film.duration * 4) || 0;
      if (film.currentTime > 0 && !film.seeking && q === quarter && q < 4) {
        Olcum.olay(q ? 'video_ilerledi' : 'video_basladi', { ses: db.settings.film, ...(q ? { yuzde: q * 25 } : {}) });
        quarter++;
      }
    };
    document.querySelectorAll('[data-film]').forEach((b) => { b.onclick = () => { db.settings.film = b.dataset.film; save(); Olcum.olay('video_sesi_secildi', { ses: b.dataset.film }); pick(b.dataset.film); b.blur(); }; });
    pick(lang(db.settings.film) ? db.settings.film : 'emel');
  }

  function playInfo(lesson) {
    let at = 0;
    show(`<div class="lesson"><div class="page" id="page"></div><footer class="bottom"><button id="prev">← Önceki</button><div class="track"><i></i></div><button class="dark-btn" id="go-on">Devam et →</button></footer></div>`, 'info');
    crumb(lesson);
    const draw = () => {
      const [art, title, text] = lesson.info[at];
      $('#page').innerHTML = `<h1>${title}</h1><p>${text}</p>${art === 'video' ? filmHtml() : Cizim.scene(art) || `<div class="board">${K.markup('')}</div>`}`;
      const svg = $('.kb');
      if (svg) K.show(svg, { bump: 'f', shift: 'A' }[art]);
      stopAuto?.();
      if (art === 'video') loadFilm(start, lessons[lesson.id]);
      $('#prev').disabled = at === 0;
      $('.track i').style.width = (at + 1) / lesson.info.length * 100 + '%';
    };
    const done = () => ({ t: Date.now(), wpm: 0, acc: 0, stars: 5, score: 500, time: 0 });
    // Tanıtım videosu bu dersin sayfalarını da anlatır; bitince ders tamamlanır ve ilk tuşlara geçilir.
    const start = (how) => {
      if (moving) return;
      const now = done();
      const { badges, level } = record(lesson, now, {});
      Olcum.olay('ders_bitti', { ...about(lesson), gecen_sn: started ? spent() : 0, deneme: doneOf(lesson).tries, video_ile: true });
      started = null;
      prized(badges, level);
      Olcum.olay('sonraki_derse_gecti', { yol: how, onceki_ders: lesson.id });
      const next = lessons[lesson.id];
      travel(next, () => play(next), badges.length ? `${badges[0][1]} ${badges[0][2]} rozetini kazandın!` : '');
    };
    const go = () => {
      if (++at < lesson.info.length) return draw();
      const now = done();
      win({ lesson, goal: 0, parts: [], keys: {} }, now, record(lesson, now, {}), 'info', { text: 'Bunu öğrendin. Sıradaki derse geçebilirsin.' });
    };
    $('#prev').onclick = () => { at--; draw(); };
    $('#go-on').onclick = go;
    onKey = (e) => {
      if ($('#turn')?.hidden === false && ['f', 'j', 'enter', ' '].includes(e.key.toLowerCase())) {
        e.preventDefault();
        if (!e.repeat) start('tus');
        return;
      }
      if (e.key !== 'Enter' && e.key !== ' ') return;
      if (e.target.dataset?.film || (e.key === ' ' && e.target.tagName === 'VIDEO')) return; // ses düğmesi ve video kendi tuşunu işler
      e.preventDefault();
      if (!e.repeat) go();
    };
    draw();
  }

  function openPart(s) {
    const part = s.parts[s.part];
    const all = part.rows.join('');
    const { mode } = part;
    const board = `<div class="board">${K.markup(all, mode === 'text')}</div>`;
    const bottom = (inner) => `<footer class="bottom">${inner[0]}<div class="track"><i></i></div>${inner[1]}</footer>`;
    show({
      intro: () => `<div class="lesson"><div class="say" id="say"></div>${board}${bottom(['<button id="prev">← Önceki</button>', '<button id="skip">Geç →</button>'])}</div>`,
      box: () => `<div class="lesson"><div class="boxes" id="text"></div>${board}${bottom(['', ''])}</div>`,
      text: () => `<div class="lesson"><div class="ribbon" id="ribbon">YAZMAYA<br>BAŞLA</div>
        <div class="paper"><div class="lines"><div id="text"></div></div><div class="thin"><i></i></div><button class="paused" id="paused" hidden>Duraklatıldı. Devam etmek için bir tuşa bas.</button></div>
        <div class="desk">${board}<dl class="live" id="live" hidden><dt class="clock">Kalan</dt><dd class="clock"><b id="left"></b> sn</dd><dt>Hız</dt><dd><b id="wpm">0</b> kel/dk</dd><dt>Doğruluk</dt><dd><b id="acc">100</b>%</dd></dl></div></div>`
    }[mode](), mode);
    session = s;
    s.mode = mode;
    s.row = 0;
    s.prev = 0;
    s.turn = null;
    s.paused = false;
    s.typed = 0;
    s.size = [...all].length;
    s.left = mode === 'text' && s.lesson.timed ? s.lesson.timed * 1000 : 0;
    s.ticking = false;
    crumb(s.lesson);
    tools(s, mode);
    onKey = typeKey;
    if (mode === 'intro') {
      $('#prev').onclick = () => { s.turn = null; s.row--; loadRow(s); };
      $('#skip').onclick = () => { s.turn = null; nextRow(s); };
    }
    if (mode === 'text') $('#paused').onclick = () => pause(s, false);
    if (s.left) { $('.lesson').classList.add('timed'); $('#live').hidden = false; $('#left').textContent = s.lesson.timed; }
    loadRow(s);
  }

  function renderText(el, text) {
    // Kelimeler satır ortasından bölünmesin; boşluk önceki kelimeye bağlı kalsın.
    el.innerHTML = text.split(/(?<= )/).map((w) => `<span class="word">${[...w].map((c) => `<span class="ch">${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join('')}</span>`).join('');
    return [...el.querySelectorAll('.ch')];
  }

  function loadRow(s) {
    const text = s.parts[s.part].rows[s.row];
    s.chars = [...text];
    s.state = s.chars.map(() => '');
    s.missed = s.chars.map(() => false);
    s.pos = 0;
    if (s.mode === 'intro') {
      $('#say').innerHTML = `<small>YENİ TUŞ</small><p><span class="chip">${keyName(text)}</span> tuşuna <b>${fingerText(text)}</b> bas.</p>`;
      $('#prev').disabled = s.row === 0;
      s.els = [];
    } else s.els = renderText($('#text'), text);
    cursor(s);
    speak(s);
  }

  function nextRow(s) {
    s.row++;
    if (s.row < s.parts[s.part].rows.length) return loadRow(s);
    if (s.part + 1 >= s.parts.length) return finish(s);
    if (s.mode === 'intro') return bravo(s);
    s.part++;
    openPart(s);
  }

  // Tuş tanıtımı bitti: kısa kutlama ve sıradaki tuşlar
  function bravo(s) {
    const keys = s.parts[s.part].rows;
    $('.track i').style.width = '100%';
    $('.board').remove();
    $('#say').outerHTML = `<div class="bravo"><div class="badge">${CHECK}</div><h1>AFERİN!</h1><p>Şimdi bunları çalışacağız</p><div class="next-keys">${keys.map((c) => `<span class="${c === ' ' ? 'wide' : ''}">${keyName(c)}</span>`).join('')}</div></div>`;
    const go = () => { s.part++; openPart(s); };
    $('#skip').outerHTML = '<button class="dark-btn" id="go-on">Devam et →</button>';
    $('#go-on').onclick = go;
    $('#prev').onclick = () => openPart(s);
    $('#prev').disabled = false;
    onKey = (e) => {
      if (e.key === 'Tab') { e.preventDefault(); play(s.lesson); }
      if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) go(); }
    };
  }

  function hint(html) { const h = $('#hint'); h.innerHTML = html; h.classList.toggle('open', !!html); }

  function cursor(s) {
    s.els.forEach((e, i) => { e.className = 'ch ' + s.state[i] + (i === s.pos ? ' cur' : ''); });
    const done = s.mode === 'intro' ? s.row + (s.pos ? 1 : 0) : s.typed + s.pos;
    if (!s.left) $('.track i, .thin i').style.width = done / s.size * 100 + '%';
    if (s.mode === 'text' && s.els[s.pos]) {
      // Yazılan satır hep ilk iki satırda kalsın.
      const line = s.els[s.pos].closest('.word').offsetTop;
      const height = s.els[0].closest('.word').offsetHeight;
      $('#text').style.transform = `translateY(${-Math.max(0, line - height)}px)`;
    }
    const svg = $('.kb');
    if (svg && s.pos < s.chars.length) K.show(svg, s.chars[s.pos]);
  }

  // Süreli derste ilk tuşla başlayan geri sayım; duraklatınca durur.
  function countdown(s) {
    s.ticking = true;
    let last = performance.now();
    const tick = () => {
      if (session !== s) return;
      const now = performance.now();
      if (!s.paused) { s.left -= now - last; s.active += now - last; }
      last = now;
      $('#left').textContent = Math.max(0, Math.ceil(s.left / 1000));
      $('.thin i').style.width = Math.min(1, 1 - s.left / s.lesson.timed / 1000) * 100 + '%';
      if (s.left > 0) { timers.push(setTimeout(tick, 100)); return; }
      tally(s, s.pos);
      finish(s);
    };
    timers.push(setTimeout(tick, 100));
  }

  // Yazılan ilk n harfi doğruluk ve tuş istatistiğine ekler.
  function tally(s, n) {
    s.chars.slice(0, n).forEach((c, i) => {
      const v = s.keys[c.toLocaleLowerCase('tr')] ||= { n: 0, e: 0 };
      v.n++;
      s.total++;
      if (s.missed[i]) { v.e++; s.wrong++; }
      if (s.state[i] !== 'bad') s.good++;
    });
  }

  function live(s) {
    if (s.pos < 5) return;
    $('#live').hidden = false;
    const wrong = s.missed.filter(Boolean).length;
    $('#wpm').textContent = Math.round(s.state.filter((x) => x && x !== 'bad').length / 5 / (Math.max(s.active, 1000) / 60000));
    $('#acc').textContent = Math.floor((1 - wrong / s.pos) * 100);
  }

  // Hatasız ve hedef hızda yazılan kelimenin üstünde hızı görünür.
  function praise(s, gap) {
    const end = s.pos - 1;
    if (end === s.wordStart || s.wordStart === undefined || s.pos === 1) { s.wordStart = end; s.wordTime = 0; } else s.wordTime += gap;
    const last = s.chars[s.pos] === ' ' || s.pos === s.chars.length;
    if (s.chars[end] === ' ') { s.wordStart = undefined; return; }
    if (!last) return;
    const n = end - s.wordStart;
    const wpm = Math.round(n / 5 / (s.wordTime / 60000));
    if (n >= 3 && wpm >= s.goal && !s.missed.slice(s.wordStart, s.pos).some(Boolean)) s.els[end].closest('.word').dataset.wpm = wpm;
  }

  function pause(s, on) {
    s.paused = on;
    s.prev = 0;
    $('#paused').hidden = !on;
    $('[data-tool=pause]').setAttribute('aria-pressed', on);
  }

  function speak(s) {
    if (!db.settings.voice || !window.speechSynthesis) return;
    if (s.pos && s.chars[s.pos - 1] !== ' ') return;
    const word = s.chars.slice(s.pos).join('').split(' ')[0];
    if (!word) return;
    const u = new SpeechSynthesisUtterance(word);
    u.lang = 'tr-TR';
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  }

  let audio;
  function beep(ok) {
    if (!db.settings.sound) return;
    audio ||= new AudioContext();
    const o = audio.createOscillator();
    const g = audio.createGain();
    const t = audio.currentTime;
    o.type = ok ? 'triangle' : 'square';
    o.frequency.value = ok ? 520 : 150;
    g.gain.setValueAtTime(ok ? 0.05 : 0.04, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + (ok ? 0.05 : 0.13));
    o.connect(g).connect(audio.destination);
    o.start(t);
    o.stop(t + 0.15);
  }

  // Geçişte yükselen üç nota
  function chime() {
    if (!db.settings.sound) return;
    audio ||= new AudioContext();
    [523, 659, 784].forEach((f, i) => {
      const o = audio.createOscillator();
      const g = audio.createGain();
      const t = audio.currentTime + i * 0.09;
      o.type = 'triangle';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.05, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      o.connect(g).connect(audio.destination);
      o.start(t);
      o.stop(t + 0.3);
    });
  }

  function typeKey(e) {
    const s = session;
    if (e.key === 'Tab') { e.preventDefault(); return play(s.lesson); }
    if (e.key === 'Backspace') {
      e.preventDefault();
      if (s.mode === 'text' && s.pos > 0 && !s.turn && !s.paused) {
        s.pos--;
        s.state[s.pos] = '';
        s.log.push([200, s.part, s.row, s.pos, '']);
        s.wordStart = undefined;
        cursor(s);
      }
      return;
    }
    const altgr = e.getModifierState('AltGraph');
    if (e.key.length !== 1 || ((e.ctrlKey || e.altKey || e.metaKey) && !altgr)) return;
    e.preventDefault();
    if (e.repeat) return;
    if (s.paused) return pause(s, false);
    // Yeni tuşa basıldıysa bekleyen satır geçişini hemen yap.
    if (s.turn) { s.turn(); if (session !== s || onKey !== typeKey) return; }

    // Uzun molalar ve sayfa geçişleri süreye eklenmez.
    const gap = s.prev ? Math.min(e.timeStamp - s.prev, 3000) : 0;
    s.prev = e.timeStamp;
    if (s.left && !s.ticking) countdown(s);
    if (s.mode !== 'intro' && !s.left) s.active += gap;

    const want = s.chars[s.pos];
    const ok = e.key === want;
    beep(ok);
    const svg = $('.kb');
    K.press(svg, e.code, ok);

    if (!ok) {
      const place = K.byChar[want];
      const samePlace = place && place.key.code === e.code && place.shift === e.shiftKey;
      if (e.getModifierState('CapsLock')) hint('Caps Lock açık görünüyor.');
      else if (samePlace) hint(`Doğru yere bastın ama bilgisayar “${esc(e.key)}” gönderdi. Windows klavye düzenini <b>Türkçe Q</b> yap (Win + Boşluk).`);
      s.missed[s.pos] = true;
      if (s.mode === 'intro') return;
      if (s.mode === 'box' || db.settings.stop) {
        // Kutu, doğrusu yazılana kadar basılan yanlış harfi kırmızı gösterir.
        s.log.push([Math.round(gap), s.part, s.row, s.pos, 'miss']);
        wrongBox(s.els[s.pos], s.mode === 'box' ? e.key : want, want);
        return;
      }
    } else hint('');

    s.state[s.pos] = ok ? (s.missed[s.pos] ? 'fixed' : 'ok') : 'bad';
    if (s.mode !== 'intro') s.log.push([Math.round(gap), s.part, s.row, s.pos, s.state[s.pos]]);
    if (s.els[s.pos]) wrongBox(s.els[s.pos], null, want);
    s.pos++;
    cursor(s);
    if (s.mode === 'text') { $('#ribbon').classList.add('gone'); praise(s, gap); live(s); }
    if (s.pos < s.chars.length) { speak(s); return; }

    // Satır bitti
    if (s.mode === 'intro') $('.chip').classList.add('done');
    else {
      s.typed += s.chars.length;
      tally(s, s.chars.length);
    }
    // Son onay da görünsün diye kısa bir bekleme.
    const timer = setTimeout(() => s.turn?.(), 320);
    timers.push(timer);
    s.turn = () => { clearTimeout(timer); s.turn = null; nextRow(s); };
  }

  function wrongBox(el, typed, want) {
    const text = (c) => (c === ' ' ? '\u00a0' : c);
    clearTimeout(el.timer);
    el.classList.remove('wrong');
    el.textContent = text(want);
    if (typed === null) return;
    void el.offsetWidth;
    el.classList.add('wrong');
    el.textContent = text(typed);
    el.timer = setTimeout(() => { el.classList.remove('wrong'); el.textContent = text(want); }, 650);
  }

  // ---------- Sonuç ----------
  function finish(s) {
    const { lesson, goal } = s;
    const written = s.parts.some((p) => p.mode === 'text');
    const wpm = Math.round(s.good / 5 / (Math.max(s.active, 1000) / 60000));
    const acc = s.total ? Math.floor((s.total - s.wrong) / s.total * 100) : 0;
    // Kutu alıştırmasında hız istenmez, yıldızı yalnızca doğruluk belirler.
    const stars = starCount(acc, written ? wpm : goal, goal);
    const speedPart = written ? Math.min(1, wpm / goal) : 1;
    const score = Math.round(1000 * speedPart + 1000 * Math.min(1, Math.max(0, (acc - 60) / 37)));
    const now = { t: Date.now(), wpm, acc, stars, score, time: Math.round(s.active / 1000), log: s.log };
    win(s, now, record(lesson, now, s.keys), written ? 'text' : 'check');
  }

  const STAR = '<svg viewBox="0 0 100 96" aria-hidden="true"><path d="M50 5c3 0 5 2 6 4l11 23 25 4c6 1 8 7 4 11L78 65l4 25c1 6-4 9-9 7L50 85 27 97c-5 2-10-1-9-7l4-25L4 47c-4-4-2-10 4-11l25-4L44 9c1-2 3-4 6-4z"/></svg>';
  const burst = (n) => `<div class="burst" aria-hidden="true">${Array.from({ length: n }, (_, i) => {
    const a = i / n * 6.28 + Math.random() * 0.5;
    const r = 130 + Math.random() * 130;
    return `<i style="--x:${(Math.cos(a) * r).toFixed(0)}px;--y:${(Math.sin(a) * r).toFixed(0)}px;--s:${(12 + Math.random() * 26).toFixed(0)}px">${STAR}</i>`;
  }).join('')}</div>`;

  function prized(badges, level) {
    badges.forEach(([id, , name]) => Olcum.olay('rozet_kazanildi', { rozet: id, rozet_adi: name }));
    if (level) Olcum.olay('seviye_atlandi', { seviye: level.level });
    if (today() === DAILY) Olcum.olay('gunluk_hedef_tamam', { seri: streak() });
  }

  // kind: text | check | game | info
  function win(s, now, { tries, badges, level }, kind, extra = {}) {
    const { lesson, goal } = s;
    const starred = kind === 'text' || kind === 'game';
    if (started) {
      const old = started;
      Olcum.olay('ders_bitti', { ...about(old.l), gecen_sn: spent(), deneme: doneOf(lesson)?.tries || 1, ...(kind === 'info' ? {} : { yildiz: now.stars, dogruluk: now.acc, hiz: now.wpm, sure_sn: now.time, hedef_hiz: goal,
        zor_harfler: Object.entries(s.keys).filter(([, v]) => v.e).sort((a, b) => b[1].e - a[1].e).slice(0, 3).map(([c]) => c) }) });
      started = null;
    }
    prized(badges, level);
    const after = lessons[lesson.id] || nextLesson();
    const next = after === lesson ? null : after;
    const n = today();
    const reached = n === DAILY; // günlük hedef tam bu derste doldu
    const weakTry = starred && now.stars < 3; // önce tekrar önerilir
    const text = extra.text || (now.stars === 5 ? (now.acc === 100 ? 'Hiç hata yapmadın. Sıradaki derse geçebilirsin.' : 'Harika iş! Sıradaki derse geçebilirsin.')
      : now.acc < 97 ? `Doğruluğun %${now.acc}. Beş yıldız için en az %97 gerekiyor, biraz yavaşla.`
        : `Doğruluğun çok iyi. Beş yıldız için ${goal} kelime/dk hıza ulaş.`);
    const prizes = [...(level ? [['', '⬆️', level.level + '. seviye', level.rank]] : []), ...badges].map(([, icon, name, note]) => `<div class="prize"><i>${icon}</i><span><b>${name}</b>${note}</span></div>`).join('');
    const card = (name, n, unit, good) => `<div class="card"><span>${name}${good ? CHECK : ''}</span><p><b data-count="${n}">0</b> ${unit}</p></div>`;
    const missed = Object.entries(s.keys).filter(([, v]) => v.e).sort((a, b) => b[1].e - a[1].e).slice(0, 6);
    const old = $('.lesson');
    const top = window.scrollY;
    show(`<section class="win">
      ${starred ? `<div class="arc" role="img" aria-label="5 yıldızdan ${now.stars}">${[1, 2, 3, 4, 5].map((i) => `<span class="${i <= now.stars ? 'got' : ''}" style="--i:${i}">${STAR}</span>`).join('')}${burst(now.stars * 4)}</div>
        <small>Puan</small><div class="score" data-count="${now.score}">0</div><p>${text}</p>
        <div class="cards">${card('Süre', now.time, 'sn')}${kind === 'game' ? card('En iyi seri', extra.best, 'tuş', extra.best >= 30) : card('Hız', now.wpm, 'kel/dk', now.wpm >= goal)}${card('Doğruluk', now.acc, '%', now.acc >= (kind === 'game' ? 95 : 97))}</div>
        ${kind === 'text' ? `<p class="needs">Beş yıldız için: en az %97 doğruluk, ${goal} kelime/dk</p>` : ''}`
    : `<div class="badge big-ok">${CHECK}${burst(10)}</div><h1>${now.stars > 2 ? 'Aferin!' : 'Bitirdin!'}</h1><p>${text}</p>`}
      ${prizes ? `<div class="prizes">${prizes}</div>` : ''}
      <div class="today ${reached ? 'reached' : ''}">${dailyHtml(true)}<span>${reached ? `<b>Bugünkü hedef tamam!</b> Yarın bir ders daha, serin ${streak() + 1} gün olsun.` : n < DAILY ? `Bugünkü hedefe <b>${DAILY - n} ders</b> kaldı` : `Bugün <b>${n} ders</b> bitirdin`}${reached ? '' : ` · 🔥 ${streak()} gün`}</span></div>
      <div class="actions"><button id="again" class="${weakTry ? 'light' : ''}" title="Tab">↻ Yeniden dene</button>${next ? `<button class="nextup" id="next" title="Enter">${Cizim.card(next.art, next.letters)}<span><small>Sıradaki · ${next.id}. ders</small><b>${esc(next.title)}</b><em>${hook(next)}</em></span>${RING}</button>` : '<button class="light" id="next" title="Enter">Haritaya dön →</button>'}</div>
      ${next ? `<p class="near">${nearPrize(next)}</p><p class="hold">Birazdan başlıyor. Beklemesi için herhangi bir yere tıkla.</p>` : ''}
      ${kind === 'info' ? '</section>' : `<button class="down" id="down" aria-label="Rapora in"><svg viewBox="0 0 24 24"><path d="M6 9.5l6 6 6-6"/></svg></button>
    </section>
    <section class="report" id="report">
      <button class="pdf" id="pdf">↓ PDF indir</button>
      ${now.log ? `<div class="sheet"><header><h2>Tekrar oynatma</h2><button id="replay">▶ Oynat</button></header><div class="playback" id="playback"></div>
        ${missed.length ? `<p class="missed">Zorlandıkların: ${missed.map(([c]) => `<kbd>${keyName(c)}</kbd>`).join(' ')}</p>` : ''}</div>` : ''}
      <div class="pair"><div class="sheet"><h2>Hız <small>kelime/dk</small></h2>${chart(tries, 'wpm')}</div><div class="sheet"><h2>Doğruluk <small>%</small></h2>${chart(tries, 'acc')}</div></div>
      <div class="sheet"><h2>Önceki denemeler</h2><div class="scroll"><table><tr><th>Zaman</th><th>Puan</th><th>Süre</th><th>Başarı</th><th>Yıldız</th><th></th></tr>
        ${tries.map((a, i) => `<tr><td>${when(a.t, true)}</td><td>${a.score} puan</td><td>${Math.floor(a.time / 60)} dk ${String(a.time % 60).padStart(2, '0')} sn</td><td>%${a.acc} · ${a.wpm} kel/dk</td><td>${starsHtml(a.stars)}</td><td>${a.log ? `<button class="mini" data-try="${i}" aria-label="Bu denemeyi oynat">▶</button>` : ''}</td></tr>`).join('')}</table></div></div>
    </section>`}`, 'win');
    crumb(lesson);

    // Koyu ekran, biten dersin üzerinde daire olarak açılır.
    old.classList.add('ghost');
    old.style.marginTop = -top + 'px';
    view.prepend(old);
    setTimeout(() => old.remove(), 750);
    count();

    const rows = s.parts.flatMap((p, i) => (p.mode === 'intro' ? [] : p.rows.map((r, j) => ({ at: i + '-' + j, r }))));
    const playback = (log, moving) => {
      timers.forEach(clearTimeout);
      timers = [];
      const el = $('#playback');
      // Süreli derste metnin yalnızca yazılan kadarı gösterilir.
      const end = lesson.timed ? Math.max(0, ...log.map((x) => x[3])) + 1 : Infinity;
      const els = renderText(el, rows.map((x) => x.r.slice(0, end)).join(' '));
      const start = {};
      let n = 0;
      for (const x of rows) { start[x.at] = n; n += [...x.r].length + 1; }
      const put = ([, part, row, pos, state]) => {
        const ch = els[start[part + '-' + row] + pos];
        if (ch) ch.className = 'ch ' + (state === 'miss' ? 'bad' : state);
      };
      if (!moving) return log.forEach(put);
      let i = 0;
      const step = () => {
        put(log[i++]);
        if (i < log.length) timers.push(setTimeout(step, Math.max(log[i][0], 30)));
      };
      if (log.length) step();
    };
    if (now.log) {
      playback(now.log);
      $('#replay').onclick = () => playback(now.log, true);
    }
    view.querySelectorAll('[data-try]').forEach((b) => {
      b.onclick = () => { $('#report').scrollIntoView({ behavior: 'smooth' }); playback(tries[b.dataset.try].log, true); };
    });
    if (kind !== 'info') {
      $('#down').onclick = () => $('#report').scrollIntoView({ behavior: 'smooth' });
      $('#pdf').onclick = () => window.print();
    }
    const go = (how) => {
      if (moving) return;
      Olcum.olay('sonraki_derse_gecti', { yol: how, onceki_ders: about(lesson).ders });
      return next ? travel(next, () => play(next)) : map();
    };
    $('#next').onclick = () => go('dugme');
    // Az yıldızda ve günlük hedef dolduğunda karar kullanıcıya bırakılır, geri sayım başlamaz.
    if (next && !weakTry && !reached) autoGo($('#next'), 8, go, starred ? 2.5 : 1.2);
    $('#again').onclick = () => play(lesson);
    const opened = performance.now();
    onKey = (e) => {
      if (e.key === 'Tab') { e.preventDefault(); play(lesson); }
      // Son harften taşan tuşlar sonucu kapatmasın.
      if (e.key === 'Enter') { e.preventDefault(); if (performance.now() - opened > 700) go('enter'); }
    };
  }

  // Sonuç sayıları sıfırdan yukarı sayar.
  function count() {
    const els = [...view.querySelectorAll('[data-count]')];
    const t0 = performance.now();
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tick = () => {
      const p = still ? 1 : Math.min(1, (performance.now() - t0 - 300) / 1500);
      els.forEach((e) => { e.textContent = Math.round(e.dataset.count * (1 - (1 - Math.max(0, p)) ** 3)); });
      if (p < 1 && els[0]?.isConnected) requestAnimationFrame(tick);
    };
    tick();
  }

  const when = (t, day) => new Date(t).toLocaleString('tr', { ...(day ? { day: '2-digit', month: '2-digit', year: 'numeric' } : {}), hour: '2-digit', minute: '2-digit' });

  // Denemeler eskiden yeniye: hız sütun, doğruluk çizgi. Değerler tabloda da var.
  function chart(tries, k) {
    const list = [...tries].reverse();
    const W = 420, H = 210, L = 38, B = 180, T = 22;
    const max = k === 'acc' ? 100 : Math.max(20, Math.ceil(Math.max(...list.map((a) => a[k])) / 20) * 20);
    const y = (v) => B - (B - T) * v / max;
    const step = (W - L - 10) / list.length;
    const x = (i) => L + step * (i + 0.5);
    const grid = [0, 0.25, 0.5, 0.75, 1].map((q) => `<line x1="${L}" x2="${W - 10}" y1="${y(q * max)}" y2="${y(q * max)}"/><text x="${L - 8}" y="${y(q * max) + 4}" text-anchor="end">${q * max}</text>`).join('');
    const w = Math.min(34, step * 0.6);
    const marks = list.map((a, i) => {
      const h = B - y(a[k]);
      const r = Math.min(4, h);
      const mark = k === 'acc' ? `<circle cx="${x(i)}" cy="${y(a[k])}" r="4.5"/>`
        : `<path d="M${x(i) - w / 2} ${B}v${r - h}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - r}z"/>`;
      return `<g class="mark ${i === list.length - 1 ? 'last' : ''}"><rect x="${x(i) - step / 2}" y="0" width="${step}" height="${B}"/>${mark}<text class="value" x="${x(i)}" y="${y(a[k]) - 9}" text-anchor="middle">${a[k]}</text></g>${i % Math.ceil(list.length / 5) ? '' : `<text x="${x(i)}" y="${B + 20}" text-anchor="middle">${when(a.t)}</text>`}`;
    }).join('');
    const line = k === 'acc' ? `<polyline points="${list.map((a, i) => x(i) + ',' + y(a[k])).join(' ')}"/>` : '';
    return `<svg class="chart ${k}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${k === 'acc' ? 'Denemelere göre doğruluk' : 'Denemelere göre hız'}"><g class="grid-lines">${grid}</g>${line}${marks}</svg>`;
  }

  // ---------- İstatistik ----------
  function stats() {
    const rs = Object.values(db.results);
    const weak = weakKeys();
    show(`<section class="stats"><h1>İstatistik</h1>
      <div class="numbers"><div><b>${rs.length}</b>ders bitti</div><div><b>${Math.max(0, ...rs.map((r) => r.wpm))}</b>en iyi kelime/dk</div><div><b>${Math.round(db.seconds / 60)}</b>dakika çalışma</div><div><b>${streak()}</b>gün seri</div></div>
      <h2>Rozetler <small>${Object.keys(db.badges).length}/${BADGES.length}</small></h2>
      <div class="badges">${BADGES.map(([id, icon, name, note]) => `<div class="${db.badges[id] ? 'have' : ''}"><i>${icon}</i><b>${name}</b><small>${note}</small></div>`).join('')}</div>
      <h2>Harflere göre hata oranı</h2>
      ${weak.length ? `<table><tr><th>Tuş</th><th>Parmak</th><th>Hata</th></tr>${weak.slice(0, 15).map((w) => `<tr><td><kbd>${esc(w.c)}</kbd></td><td>${K.byChar[w.c] ? K.fingerName(K.byChar[w.c].key) : ''}</td><td>%${(w.rate * 100).toFixed(0)}</td></tr>`).join('')}</table><div class="actions"><button class="primary" id="train">En zayıf 4 harfi çalış</button></div>`
        : '<p>Henüz yeterli veri yok. Birkaç ders bitirince en çok zorlandığın harfler burada görünecek.</p>'}</section>`);
    $('#crumb').textContent = '';
    if (weak.length) $('#train').onclick = () => play(weakLesson(weak.slice(0, 4).map((w) => w.c)));
  }

  // ---------- Ayarlar ----------
  function settings() {
    const d = $('#settings');
    const c = db.settings;
    const box = (k, t) => `<label><input type="checkbox" name="${k}" ${c[k] ? 'checked' : ''}> ${t}</label>`;
    d.innerHTML = `<form method="dialog"><h2>Ayarlar</h2>
      <label>Hedef hız <input type="number" name="goal" min="5" max="150" value="${c.goal}"> kelime/dk <small>(kolay bölümlerde daha düşük, Seviye 3’te daha yüksek)</small></label>
      ${box('keyboard', 'Klavyeyi göster')}${box('hands', 'Elleri göster')}${box('stop', 'Yanlış tuşta bekle, ilerleme')}${box('sound', 'Tuş sesi')}${box('voice', 'Kelimeleri sesli oku')}${box('dark', 'Koyu tema')}${box('auto', 'Sıradaki derse kendiliğinden geç')}
      ${Olcum.hazir ? `<label><input type="checkbox" name="olcum" ${Olcum.izin ? 'checked' : ''}> Kullanım verisi paylaş <button type="button" class="link" id="olcum-bilgi">Ayrıntılar</button></label>` : ''}
      <div class="actions"><button type="button" id="wipe">İlerlemeyi sil</button><button class="primary">Tamam</button></div></form>`;
    if (Olcum.hazir) $('#olcum-bilgi').onclick = Olcum.ayrinti;
    $('#wipe').onclick = () => {
      if (!confirm('Bütün yıldızlar ve istatistikler silinsin mi?')) return;
      db = { ...structuredClone(EMPTY), settings: db.settings };
      save();
      d.close();
      map();
    };
    d.onclose = () => {
      const f = $('form', d);
      for (const k of ['keyboard', 'hands', 'stop', 'sound', 'voice', 'dark', 'auto']) c[k] = f.elements[k].checked;
      if (Olcum.hazir && f.elements.olcum.checked !== Olcum.izin) { Olcum.izinVer(f.elements.olcum.checked); $('.olcum')?.remove(); }
      c.goal = Math.min(150, Math.max(5, +f.elements.goal.value || DEFAULTS.goal));
      save();
      applyTheme();
      document.activeElement?.blur();
      if (session) play(session.lesson);
    };
    d.showModal();
  }

  document.addEventListener('keydown', (e) => {
    if (moving) return e.preventDefault();
    if ($('dialog[open]')) return;
    if (panelId) {
      closePanel();
      if (e.key === 'Escape') return;
    }
    if (e.key === 'Escape') return map();
    if (onKey) onKey(e);
  });
  $('#home').onclick = map;
  $('#back').onclick = map;
  $('#nav-stats').onclick = stats;
  $('#nav-settings').onclick = settings;
  // Üst düğmeye tıklayınca odak orada kalıp boşluk tuşunu yakalamasın.
  document.addEventListener('click', (e) => e.target.closest('button')?.blur());
  document.addEventListener('pointerdown', (e) => { if (panelId && !e.target.closest('#panel, .tool')) closePanel(); });

  window.addEventListener('scroll', markRail, { passive: true });

  applyTheme();
  map();
  opened();
  Olcum.sor();
})();
