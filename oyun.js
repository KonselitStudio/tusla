// Oyunlar: balon, yagmur, canavar, yaris. Her biri aynı puan, seri ve can düzenini kullanır.
(function () {
  const low = (s) => s.toLocaleLowerCase('tr');
  const rand = (n) => Math.floor(Math.random() * n);
  const pick = (list) => list[rand(list.length)];
  const clean = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const letters = (w, n) => `<b>${clean(w.slice(0, n))}</b>${clean(w.slice(n))}`;

  const INFO = {
    balon: ['Balon Avı', 'Balonların üstündeki harfe bas ve kaçmadan patlat. Üç balon kaçarsa oyun biter.'],
    yagmur: ['Kelime Yağmuru', 'Kelimeler şehre düşmeden yaz. İlk harfi yazınca o kelimeye kilitlenirsin, Backspace kilidi açar.'],
    canavar: ['Canavar Savaşı', 'Süre bitmeden kelimeyi yaz ve canavara vur. Geç kalırsan o sana vurur.'],
    yaris: ['Kelime Yarışı', 'Metni yazdıkça araban ilerler. Hatasız ve ritimli yaz, rakiplerini geç.']
  };

  const HEART = '<svg viewBox="0 0 24 22"><path d="M12 21S1.5 14.5 1.5 7.5C1.5 4 4 1.5 7 1.5c2.2 0 4 1.2 5 3 1-1.8 2.8-3 5-3 3 0 5.5 2.5 5.5 6C22.5 14.5 12 21 12 21z"/></svg>';
  const SKYLINE = '<svg class="city" viewBox="0 0 1200 90" preserveAspectRatio="none"><path d="M0 90V52h60V30h50v22h44V18h62v40h40V40h70v18h30V8h56v50h64V34h54v24h50V22h70v36h44V44h60v14h36V12h58v46h52V36h66v22h42V26h64v32h48V40h80v50z"/></svg>';
  const MONSTER = `<svg class="beast" viewBox="0 0 200 200"><g class="body">
    <path d="M46 62 30 22l34 20zM154 62l16-40-34 20z" class="horn"/>
    <path d="M100 32c46 0 66 34 66 78 0 42-22 70-66 70s-66-28-66-70c0-44 20-78 66-78z"/>
    <path d="M62 178v14h26v-14M112 178v14h26v-14" class="horn"/>
    <circle cx="76" cy="88" r="16" class="eye"/><circle cx="124" cy="88" r="16" class="eye"/><circle cx="79" cy="91" r="7" class="dot"/><circle cx="121" cy="91" r="7" class="dot"/>
    <path d="M64 130q36 26 72 0l-6 16q-30 16-60 0z" class="mouth"/><path d="M78 137l6 10 6-7M110 140l6 7 6-10" class="tooth"/>
  </g></svg>`;
  const car = (c) => `<svg viewBox="0 0 92 40"><path d="M6 26c0-6 4-8 12-9l12-10c3-2 6-3 10-3h16c5 0 8 1 12 5l8 8c8 1 12 3 12 9v4H6z" fill="${c}"/><path d="M33 16l8-7h10v7zM55 9h4c3 0 5 1 7 3l4 4H55z" fill="#dff0ff"/><circle cx="24" cy="31" r="8"/><circle cx="68" cy="31" r="8"/><circle cx="24" cy="31" r="3" fill="#aab"/><circle cx="68" cy="31" r="3" fill="#aab"/></svg>`;

  // ctx: { goal, beep(ok), done(result) }
  function start(root, game, ctx) {
    const [name, how] = INFO[game.type];
    const cps = Math.max(8, ctx.goal) * 5 / 60;
    const S = { score: 0, combo: 0, best: 0, lives: 3, hit: 0, miss: 0, time: 0, progress: 0, keys: {} };
    let on = false, over = false, frame = 0, prev = 0;

    root.innerHTML = `<div class="game ${game.type}">
      <div class="hud"><span class="lives">${game.type === 'yaris' ? '' : HEART.repeat(3)}</span><div class="track"><i></i></div><span class="combo"></span><b class="points">0</b></div>
      <div class="arena"></div>
      <div class="cover"><h1>${name}</h1><p>${how}</p><button class="primary">Başla <small>Boşluk</small></button></div></div>`;
    const $ = (s) => root.querySelector(s);
    const arena = $('.arena');
    const box = root.firstElementChild;

    const again = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
    const mult = () => Math.min(4, 1 + Math.floor(S.combo / 10));
    function hud() {
      $('.points').textContent = S.score;
      $('.combo').textContent = S.combo > 2 ? `${S.combo} seri${mult() > 1 ? ' ×' + mult() : ''}` : '';
      $('.track i').style.width = Math.min(1, S.progress) * 100 + '%';
      root.querySelectorAll('.lives svg').forEach((h, i) => h.classList.toggle('lost', i >= S.lives));
    }
    function note(c, ok) {
      const k = S.keys[low(c)] ||= { n: 0, e: 0 };
      if (ok) k.n++; else k.e++;
    }
    function good(c, n = 10) {
      S.hit++;
      S.combo++;
      S.best = Math.max(S.best, S.combo);
      S.score += n * mult();
      note(c, true);
      ctx.beep(true);
    }
    function wrong(c) {
      S.miss++;
      S.combo = 0;
      if (c) note(c, false);
      ctx.beep(false);
      again($('.points'), 'bad-shake');
      hud();
    }
    function hurt() {
      S.lives--;
      S.combo = 0;
      ctx.beep(false);
      again(box, 'hurt');
      hud();
      if (S.lives <= 0) finish(false);
    }
    function float(text, x, y) {
      const f = document.createElement('span');
      f.className = 'float';
      f.textContent = text;
      f.style.left = x + 'px';
      f.style.top = y + 'px';
      f.onanimationend = () => f.remove();
      arena.append(f);
    }
    function finish(won) {
      if (over) return;
      over = true;
      cancelAnimationFrame(frame);
      const tries = S.hit + S.miss;
      const acc = tries ? Math.floor(S.hit / tries * 100) : 0;
      timer = setTimeout(() => ctx.done({ ...S, won, acc, time: S.time / 1000 }), 900);
    }
    let timer = 0;

    const G = { balon, yagmur, canavar, yaris }[game.type]();

    function loop(now) {
      if (over) return;
      // Sekme arkada kalırsa oyun sıçramasın.
      const dt = Math.min(50, now - prev);
      prev = now;
      S.time += dt;
      G.tick(dt / 1000);
      frame = requestAnimationFrame(loop);
    }
    function begin() {
      if (on) return;
      on = true;
      $('.cover').remove();
      G.begin?.();
      hud();
      prev = performance.now();
      frame = requestAnimationFrame(loop);
    }
    $('.cover button').onclick = begin;
    hud();

    // ---------- Balon Avı ----------
    function balon() {
      const TOTAL = 40;
      const list = [];
      const COLORS = ['#ef6b6b', '#f2a33a', '#4fb286', '#4d8df0', '#a06be0'];
      let made = 0, solved = 0, wait = 0, lane = 0;
      arena.insertAdjacentHTML('beforeend', '<i class="cloud c1"></i><i class="cloud c2"></i><i class="cloud c3"></i>');
      function add() {
        const el = document.createElement('div');
        const used = list.map((b) => b.ch);
        const free = [...game.chars].filter((c) => !used.includes(c));
        const ch = pick(free.length ? free : [...game.chars]);
        lane = (lane + 2 + rand(4)) % 8;
        el.className = 'balloon';
        el.style.setProperty('--c', pick(COLORS));
        el.innerHTML = `<span>${clean(ch)}</span>`;
        arena.append(el);
        list.push({ el, ch, x: 8 + lane * 12, y: 0, sway: Math.random() * 6 });
        made++;
      }
      return {
        tick(dt) {
          const ramp = 1 + made / TOTAL * 0.6;
          wait -= dt;
          if (made < TOTAL && (wait <= 0 || !list.length)) { add(); wait = 1 / (cps * 0.45 * ramp); }
          for (const b of [...list]) {
            b.y += dt / 7.5 * ramp;
            b.el.style.left = b.x + Math.sin(b.y * 9 + b.sway) * 1.2 + '%';
            b.el.style.transform = `translateY(${-b.y * (arena.clientHeight + 120)}px)`;
            if (b.y >= 1) {
              b.el.remove();
              list.splice(list.indexOf(b), 1);
              note(b.ch, false);
              solved++;
              hurt();
              if (over) return;
            }
          }
          S.progress = solved / TOTAL;
          if (solved >= TOTAL) finish(true);
        },
        key(c) {
          const b = list.filter((x) => low(x.ch) === low(c)).sort((p, q) => q.y - p.y)[0];
          if (!b) return wrong();
          good(b.ch, 25);
          list.splice(list.indexOf(b), 1);
          solved++;
          b.el.classList.add('pop');
          float('+' + 25 * mult(), b.el.offsetLeft + 20, arena.clientHeight - b.y * (arena.clientHeight + 120));
          setTimeout(() => b.el.remove(), 250);
          hud();
        }
      };
    }

    // ---------- Kelime Yağmuru ----------
    function yagmur() {
      const TOTAL = 22;
      const list = [];
      let made = 0, solved = 0, wait = 0, aim = null, lane = 0;
      arena.insertAdjacentHTML('beforeend', `${SKYLINE}<div class="ship"></div><i class="beam"></i>`);
      function add() {
        let word = pick(game.words);
        // Aynı harfle başlayan iki kelime aynı anda düşmesin.
        for (let i = 0; i < 20 && list.some((m) => low(m.word[0]) === low(word[0])); i++) word = pick(game.words);
        const el = document.createElement('div');
        el.className = 'meteor';
        el.innerHTML = letters(word, 0);
        lane = (lane + 1 + rand(3)) % 5;
        el.style.left = 6 + lane * 18 + '%';
        arena.append(el);
        list.push({ el, word, n: 0, y: 0 });
        made++;
        wait = (word.length + 1.5) / (cps * 0.8 * (1 + made / TOTAL * 0.5));
      }
      const drop = (m) => { list.splice(list.indexOf(m), 1); if (aim === m) aim = null; solved++; };
      function shoot(m) {
        const beam = $('.beam');
        const x0 = arena.clientWidth / 2, y0 = arena.clientHeight - 50;
        const x = m.el.offsetLeft + m.el.offsetWidth / 2, y = m.y * (arena.clientHeight - 90) + 16;
        beam.style.height = Math.hypot(x - x0, y - y0) + 'px';
        beam.style.transform = `rotate(${Math.atan2(x - x0, y0 - y)}rad)`;
        $('.ship').style.transform = `rotate(${Math.atan2(x - x0, y0 - y)}rad)`;
        again(beam, 'fire');
        return [x, y];
      }
      return {
        tick(dt) {
          wait -= dt;
          if (made < TOTAL && (wait <= 0 || !list.length)) add();
          for (const m of [...list]) {
            m.y += dt / Math.max(6, 11 - made * 0.15);
            m.el.style.transform = `translateY(${m.y * (arena.clientHeight - 90)}px)`;
            if (m.y >= 1) {
              m.el.remove();
              drop(m);
              note(m.word[m.n], false);
              hurt();
              if (over) return;
            }
          }
          S.progress = solved / TOTAL;
          if (solved >= TOTAL) finish(true);
        },
        key(c) {
          if (!aim) {
            aim = list.filter((m) => low(m.word[0]) === low(c)).sort((p, q) => q.y - p.y)[0];
            if (!aim) return wrong();
            aim.el.classList.add('aim');
          }
          if (low(aim.word[aim.n]) !== low(c)) return wrong(aim.word[aim.n]);
          good(c);
          aim.n++;
          aim.el.innerHTML = letters(aim.word, aim.n);
          const [x, y] = shoot(aim);
          if (aim.n === aim.word.length) {
            const { el, word } = aim;
            S.score += word.length * 10 * mult();
            float('+' + word.length * 10 * mult(), x, y);
            el.classList.add('boom');
            setTimeout(() => el.remove(), 250);
            drop(aim);
          }
          hud();
        },
        back() {
          if (!aim) return;
          aim.n = 0;
          aim.el.innerHTML = letters(aim.word, 0);
          aim.el.classList.remove('aim');
          aim = null;
        }
      };
    }

    // ---------- Canavar Savaşı ----------
    function canavar() {
      const TOTAL = 18;
      let left = TOTAL, word = '', n = 0, limit = 1, t = 0;
      arena.innerHTML = `<div class="hp"><i></i></div>${MONSTER}<div class="fight"></div><div class="fuse"><i></i></div>`;
      function next() {
        let w = word;
        while (w === word) w = pick(game.words);
        word = w;
        n = 0;
        limit = t = Math.max(2.4, (word.length + 1) / (cps * 0.6) + 1.2) * (1 - (TOTAL - left) * 0.012);
        $('.fight').innerHTML = letters(word, 0);
      }
      next();
      return {
        begin() { t = limit; },
        tick(dt) {
          t -= dt;
          $('.fuse i').style.width = Math.max(0, t / limit) * 100 + '%';
          $('.fuse').classList.toggle('hot', t < limit * 0.3);
          if (t > 0) return;
          again($('.beast'), 'attack');
          note(word[n], false);
          next();
          hurt();
        },
        key(c) {
          if (low(word[n]) !== low(c)) return wrong(word[n]);
          good(c);
          n++;
          $('.fight').innerHTML = letters(word, n);
          if (n === word.length) {
            // Kalan süre ek puan verir.
            const bonus = Math.round(word.length * 10 * (1 + t / limit)) * mult();
            S.score += bonus;
            left--;
            S.progress = 1 - left / TOTAL;
            $('.hp i').style.width = left / TOTAL * 100 + '%';
            again($('.beast'), left ? 'struck' : 'dead');
            float('+' + bonus, arena.clientWidth / 2 + 70, arena.clientHeight * 0.3);
            if (left) next(); else { $('.fight').textContent = 'Kazandın!'; hud(); return finish(true); }
          }
          hud();
        }
      };
    }

    // ---------- Kelime Yarışı ----------
    function yaris() {
      const text = game.text;
      const bots = [{ v: ctx.goal * 0.65, x: 0 }, { v: ctx.goal * 0.95, x: 0 }];
      let n = 0, me = 0, place = 0;
      arena.innerHTML = `<div class="road">${[['#f2a33a', 'Tavşan'], ['#1273d6', 'Sen'], ['#4fb286', 'Kaplan']].map(([c, who], i) => `<div class="lane"><small>${who}</small><div class="car" data-i="${i}">${car(c)}</div></div>`).join('')}</div><div class="speech"></div>`;
      const cars = [...root.querySelectorAll('.car')];
      const draw = () => { $('.speech').innerHTML = `<b>${clean(text.slice(0, n))}</b><u>${clean(text[n] || '')}</u>${clean(text.slice(n + 1))}`; };
      draw();
      return {
        tick(dt) {
          bots.forEach((b, i) => {
            if (b.x < 1) {
              b.x = Math.min(1, b.x + b.v * 5 / 60 * dt / text.length * (1 + 0.35 * Math.sin(S.time / 900 + i * 2)));
              if (b.x === 1) place++;
            }
          });
          me += (n / text.length - me) * Math.min(1, dt * 8);
          [bots[0].x, me, bots[1].x].forEach((x, i) => { cars[i].style.left = `calc(${x} * (100% - 92px))`; });
          S.progress = n / text.length;
        },
        key(c) {
          if (text[n] !== c && low(text[n]) !== c) return wrong(text[n]);
          good(c);
          n++;
          draw();
          if (n === text.length) {
            S.place = place + 1;
            S.progress = 1;
            cars[1].style.left = 'calc(100% - 92px)';
            $('.speech').textContent = S.place === 1 ? 'Birinci oldun!' : S.place + '. oldun';
            hud();
            return finish(S.place < 3);
          }
          hud();
        }
      };
    }

    return {
      key(e) {
        if (!on) {
          if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) begin(); }
          return;
        }
        if (e.key === 'Backspace') { e.preventDefault(); return G.back?.(); }
        if (e.key.length !== 1 || ((e.ctrlKey || e.altKey || e.metaKey) && !e.getModifierState('AltGraph'))) return;
        e.preventDefault();
        if (!e.repeat && !over) G.key(e.key);
      },
      stop() { over = true; cancelAnimationFrame(frame); clearTimeout(timer); }
    };
  }

  window.Oyunlar = { start, INFO };
})();
