// Türkçe Q klavye ve el çizimi (SVG). Birim: 1 tuş = 60 px.
(function () {
  const U = 60;
  const FINGERS = ['sol serçe', 'sol yüzük', 'sol orta', 'sol işaret', 'sağ işaret', 'sağ orta', 'sağ yüzük', 'sağ serçe', 'başparmak'];
  const row = (y, x, list) => list.map((k, i) => ({ code: k[0], base: k[1], shift: k[2], f: k[3], x: x + i, y, w: 1 }));
  const L = (code, c, f) => [code, c, c.toLocaleUpperCase('tr'), f];

  const KEYS = [
    ...row(0, 0, [['Backquote', '"', 'é', 0], ['Digit1', '1', '!', 0], ['Digit2', '2', '\'', 1], ['Digit3', '3', '^', 2], ['Digit4', '4', '+', 3], ['Digit5', '5', '%', 3], ['Digit6', '6', '&', 4], ['Digit7', '7', '/', 4], ['Digit8', '8', '(', 5], ['Digit9', '9', ')', 6], ['Digit0', '0', '=', 7], ['Minus', '*', '?', 7], ['Equal', '-', '_', 7]]),
    ...row(1, 1.5, [L('KeyQ', 'q', 0), L('KeyW', 'w', 1), L('KeyE', 'e', 2), L('KeyR', 'r', 3), L('KeyT', 't', 3), L('KeyY', 'y', 4), L('KeyU', 'u', 4), L('KeyI', 'ı', 5), L('KeyO', 'o', 6), L('KeyP', 'p', 7), L('BracketLeft', 'ğ', 7), L('BracketRight', 'ü', 7)]),
    ...row(2, 1.75, [L('KeyA', 'a', 0), L('KeyS', 's', 1), L('KeyD', 'd', 2), L('KeyF', 'f', 3), L('KeyG', 'g', 3), L('KeyH', 'h', 4), L('KeyJ', 'j', 4), L('KeyK', 'k', 5), L('KeyL', 'l', 6), L('Semicolon', 'ş', 7), L('Quote', 'i', 7), ['Backslash', ',', ';', 7]]),
    ...row(3, 1.25, [['IntlBackslash', '<', '>', 0], L('KeyZ', 'z', 0), L('KeyX', 'x', 1), L('KeyC', 'c', 2), L('KeyV', 'v', 3), L('KeyB', 'b', 3), L('KeyN', 'n', 4), L('KeyM', 'm', 4), L('Comma', 'ö', 5), L('Period', 'ç', 6), ['Slash', '.', ':', 7]]),
    { code: 'Space', base: ' ', f: 8, x: 3.75, y: 4, w: 6.25 }
  ];
  const EXTRA = [
    { code: 'Backspace', label: '← Sil', x: 13, y: 0, w: 2 },
    { code: 'Tab', label: 'Tab', x: 0, y: 1, w: 1.5 },
    { code: 'Enter', label: 'Enter', x: 13.5, y: 1, w: 1.5 },
    { code: 'CapsLock', label: 'Caps', x: 0, y: 2, w: 1.75 },
    { code: 'Enter2', label: '', x: 13.75, y: 2, w: 1.25 },
    { code: 'ShiftLeft', label: 'Shift', x: 0, y: 3, w: 1.25, f: 0 },
    { code: 'ShiftRight', label: 'Shift', x: 12.25, y: 3, w: 2.75, f: 7 }
  ];
  // Yalnızca yazı derslerindeki tam klavyede görünen alt sıra
  const BOTTOM = [['Ctrl', 0, 1.25], ['Win', 1.25, 1.25], ['Alt', 2.5, 1.25], ['AltGr', 10, 1.25], ['Fn', 11.25, 1.25], ['Menü', 12.5, 1.25], ['Ctrl', 13.75, 1.25]]
    .map(([label, x, w], i) => ({ code: 'Bottom' + i, label, x, y: 4, w }));

  const byChar = {};
  const byCode = {};
  for (const k of KEYS) {
    byCode[k.code] = k;
    byChar[k.base] = { key: k, shift: false };
    if (k.shift && !byChar[k.shift]) byChar[k.shift] = { key: k, shift: true };
  }

  const HOME = ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon'];
  // El seçimi: both | left | right. Tek elde işaret ve serçe F ile J'ye oturur, el bütün tuşlara gider.
  let hand = 'both';
  const setHand = (h) => { hand = h; };
  KEYS.forEach((k) => {
    const same = KEYS.filter((o) => o.y === k.y);
    k.col = same.indexOf(k) - (k.y === 0 || k.y === 3 ? 1 : 0);
  });
  function fingerOf(k) {
    if (hand === 'both' || k.f === 8) return k.f;
    return hand === 'left' ? Math.min(3, Math.max(0, k.col - 3)) : Math.min(7, Math.max(4, k.col + 1));
  }
  function fingerName(k) {
    const f = fingerOf(k);
    return f === 8 ? (hand === 'left' ? 'sol' : 'sağ') + ' başparmak' : FINGERS[f];
  }

  // El çizimi referans resimden izlendi; noktalar SVG pikselidir (1 tuş = 60 px).
  const pts = (s) => s.split(' ').map((p) => p.split(',').map(Number));
  // Her parmak: kök -> uç -> kök. Serçelerin dış kenarı bileğe kadar iner.
  const LINES = [
    '58,950 58,620 58,540 58,496 58,469 60,438 60,381 63,365 76,324 81,300 88,261 97,227 103,193 108,171 113,159 119,153 123,144 133,140 143,144 151,154 156,162',
    '101,311 107,300 110,284 111,261 114,232 121,210 139,185 156,164 170,150 183,141 197,133 211,137 219,151 218,167 212,180 201,194 188,227 177,268 168,309',
    '168,309 180,271 191,221 202,194 224,173 227,156 237,140 244,132 254,132 268,136 273,146 280,158 281,177 275,198 267,219 253,263 246,305 240,325',
    '240,325 250,305 259,268 272,232 288,201 292,172 297,151 306,139 318,136 331,141 341,154 346,175 346,198 342,219 340,242 335,274 324,323 318,357 314,415 320,426',
    '478,289 471,255 471,229 473,175 477,148 486,131 502,126 519,132 529,146 531,164 529,210 541,245 554,330',
    '554,330 544,250 535,188 531,141 539,127 555,121 572,126 581,138 587,159 602,190 614,242 617,284 625,311',
    '625,311 616,279 610,227 598,188 589,156 594,134 611,126 628,134 647,158 670,210 676,248 679,304',
    '648,159 654,143 667,136 681,141 698,168 710,206 721,249 725,318 732,355 737,422 737,459 738,496 738,540 738,620 738,950'
  ].map(pts);
  // Serçenin yüzük parmağı arkasında kalan iç kenarı; yalnızca ikisi ayrılınca görünür.
  const INNER = { 0: pts('156,162 139,185 121,210 114,232 111,261 110,284 107,300 101,311'), 7: pts('648,159 670,210 676,248 679,304') };
  const THUMBS = [
    pts('335,274 336,289 342,296 358,327 361,347 358,407 360,454 354,468 330,496 300,530 289,565 285,605 284,660 284,950'),
    pts('482,451 483,433 487,416 484,347 479,302 471,272 459,253 435,243 419,249 429,284 429,308 424,334 430,358 442,399 445,446 465,477 480,496 508,535 519,565 523,605 524,660 524,950')
  ];
  const PALMS = [
    [...LINES[0].slice(0, 10), ...pts('101,311 168,309 240,325'), ...THUMBS[0]],
    [...THUMBS[1].slice(4), ...LINES[7].slice(7).reverse(), ...pts('679,304 625,311 554,330')]
  ];
  // Dolgunun avuçla boşluksuz birleşmesi için kökün altına inen nokta
  const ROOT = { 1: [135, 380], 2: [204, 380], 4: [515, 380], 5: [590, 380], 6: [652, 380] };
  const NAILS = { 4: pts('487,147 494,152 504,153 517,151 519,143'), 8: pts('427,250 437,261 439,276 435,282') };
  // Tek el çizimleri: serçe (sol) ya da işaret (sağ) D'ye uzanmışken izlendi, diğerleri G H J üstünde.
  // wide: D'ye uzanan parmak; evi F olduğu için çizime göre bir tuş sağda durur.
  const SOLO = {
    left: { wide: 0, home: { 0: 'KeyF', 1: 'KeyG', 2: 'KeyH', 3: 'KeyJ' }, ...{
      lines: {
        0: pts('228,314 230,256 235,217 240,165 245,134 251,125 263,124 276,134 282,152 280,225 284,267 283,308'),
        1: pts('283,308 289,277 295,230 299,199 309,180 355,137 371,124 383,120 397,126 409,140 391,157 380,178 361,208 355,238 347,269 349,292'),
        2: pts('349,292 359,262 369,220 380,178 391,157 409,140 429,126 446,117 457,121 468,135 466,152 454,173 441,212 431,256 424,293 428,300'),
        3: pts('428,300 440,277 457,228 473,190 479,160 488,138 507,127 521,134 527,157 527,204 522,241 509,282 499,327 488,382 491,418')
      },
      thumb: pts('491,418 505,393 519,377 519,350 526,317 541,280 559,267 578,268 579,288 576,324 582,369'),
      rest: [pts('228,314 222,350 219,416 211,470 210,504 214,553 214,603 214,950'), pts('582,369 574,397 558,442 544,491 530,512 507,530 483,553 458,589 449,633 447,693 447,950')],
      palm: pts('214,950 214,603 214,553 210,504 211,470 219,416 222,350 228,314 283,308 349,292 428,300 491,418 491,418 505,393 519,377 519,350 526,317 541,280 559,267 578,268 579,288 576,324 582,369 574,397 558,442 544,491 530,512 507,530 483,553 458,589 449,633 447,693 447,950'),
      nail: pts('268,131 264,148 249,155'), thumbNail: pts('570,273 561,293 562,309 569,323'),
      root: { 0: [254, 361], 1: [317, 348], 2: [387, 348], 3: [447, 400] }
    } },
    right: { wide: 4, home: { 4: 'KeyF', 5: 'KeyG', 6: 'KeyH', 7: 'KeyJ' }, ...{
      lines: {
        4: pts('261,344 250,315 238,284 229,252 227,232 229,193 232,159 240,136 255,127 272,134 281,149 285,172 286,203 294,237 310,268 323,288 331,294 338,293'),
        5: pts('338,293 342,273 342,250 338,200 346,169 358,144 381,133 396,140 402,155 401,182 403,206 406,266 410,300 414,305'),
        6: pts('414,305 422,289 427,260 428,211 422,174 417,149 422,134 438,128 453,135 462,154 474,178 484,208 487,237 481,325'),
        7: pts('481,325 487,237 484,208 474,177 477,160 486,144 499,141 511,145 514,156 520,226 526,273 527,323')
      },
      thumb: pts('237,286 220,269 203,264 186,269 190,287 203,315 207,367'),
      rest: [pts('527,323 533,388 538,482 535,553 535,603 535,950'), pts('207,367 220,422 233,485 279,553 304,589 313,633 315,693 315,950'), pts('261,344 268,388 271,418 269,425')],
      palm: pts('237,286 220,269 203,264 186,269 190,287 203,315 207,367 220,422 233,485 279,553 304,589 313,633 315,693 315,950 535,950 535,603 535,553 538,482 533,388 527,323 481,325 414,305 338,293 261,344'),
      nail: pts('242,144 242,157 247,162 262,159 266,148'), thumbNail: pts('204,283 212,301 208,310'),
      root: { 4: [305, 367], 5: [373, 341], 6: [446, 354], 7: [503, 367] }
    } }
  };
  const mid = (k) => [(k.x + k.w / 2) * U, (k.y + 0.5) * U];

  // Noktalardan geçen yumuşak eğri (Catmull-Rom -> Bézier)
  function curve(p) {
    const n = (v) => v.toFixed(1);
    let d = `M${n(p[0][0])} ${n(p[0][1])}`;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
      d += `C${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (e[0] - b[0]) / 6)} ${n(c[1] - (e[1] - b[1]) / 6)} ${n(c[0])} ${n(c[1])}`;
    }
    return d;
  }
  const poly = (p) => 'M' + p.map((q) => q.join(' ')).join('L') + 'Z';

  // Uç hedefle birlikte kayar, kök yerinde kalır, arası yumuşakça esner.
  const bendBy = (d) => ([x, y]) => {
    const t = Math.min(1, Math.max(0, (300 - y) / 125));
    const w = (t + t * t * (3 - 2 * t)) / 2;
    return [x + d[0] * w, y + d[1] * w];
  };

  // Seçili el(ler)in boş çizimi; parmakların şeklini show() verir.
  function drawHands() {
    const drawHand = (h) => {
      const ids = h ? [7, 6, 5, 4] : [0, 1, 2, 3];
      return {
        fill: `<g class="hand${h}"><path d="${poly(PALMS[h])}"/>${ids.map((i) => `<path class="fill" data-f="${i}"/>`).join('')}</g>`,
        line: `<g class="hand${h}">${ids.map((i) => finger(i, INNER[i], NAILS[i])).join('')}<g class="thumb"><path d="${curve(THUMBS[h])}"/>${h ? `<path class="nail" d="${curve(NAILS[8])}"/>` : ''}</g></g>`
      };
    };
    const finger = (i, inner, nail) => `<g class="finger" data-f="${i}"><path class="edge"/>${inner ? '<path class="inner"/>' : ''}${nail ? '<path class="nail"/>' : ''}</g>`;
    const one = SOLO[hand];
    if (one) {
      const h = hand === 'left' ? 0 : 1;
      const ids = Object.keys(one.lines);
      return `<g class="skin"><g class="hand${h}"><path d="${curve(one.palm)}Z"/>${ids.map((i) => `<path class="fill" data-f="${i}"/>`).join('')}</g></g>
        <g class="ink"><g class="hand${h}">${one.rest.map((p) => `<path d="${curve(p)}"/>`).join('')}<g class="thumb"><path d="${curve(one.thumb)}"/><path class="nail" d="${curve(one.thumbNail)}"/></g>${ids.map((i) => finger(i, false, +i === one.wide)).join('')}</g></g>`;
    }
    const left = drawHand(0), right = drawHand(1);
    return `<g class="skin">${left.fill}${right.fill}</g><g class="ink">${left.line}${right.line}</g>`;
  }

  // full: bütün etiketlerle ince klavye; değilse çerçeveli, sadece temel sıra ve dersin tuşları yazılı.
  function markup(text, full) {
    const used = new Set(full ? [...EXTRA, ...BOTTOM, ...KEYS].map((k) => k.code) : KEYS.filter((k) => k.y === 2).map((k) => k.code));
    for (const c of text) {
      const hit = byChar[c];
      if (!hit) continue;
      used.add(hit.key.code);
      if (hit.shift) used.add(hit.key.f < 4 ? 'ShiftRight' : 'ShiftLeft');
    }
    const cap = (k) => {
      const letter = k.shift && k.base.toLocaleUpperCase('tr') === k.shift;
      const inner = !used.has(k.code) ? '' : k.label !== undefined
        ? `<text class="small" x="${(k.x + 0.14) * U}" y="${(k.y + 0.8) * U}">${k.label}</text>`
        : letter
          ? `<text x="${(k.x + 0.5) * U}" y="${(k.y + 0.62) * U}" text-anchor="middle">${k.base}</text>`
          : k.base === ' ' ? ''
            : `<text class="sym" x="${(k.x + 0.5) * U}" y="${(k.y + 0.38) * U}" text-anchor="middle">${esc(k.shift)}</text><text class="sym" x="${(k.x + 0.5) * U}" y="${(k.y + 0.78) * U}" text-anchor="middle">${esc(k.base)}</text>`;
      const bump = k.code === 'KeyF' || k.code === 'KeyJ' ? `<rect class="bump" x="${(k.x + 0.36) * U}" y="${(k.y + 0.8) * U}" width="${0.28 * U}" height="3" rx="1.5"/>` : '';
      return `<g class="key" data-code="${k.code}"><rect x="${k.x * U + 1.5}" y="${k.y * U + 1.5}" width="${k.w * U - 3}" height="${U - 3}" rx="4"/>${inner}${bump}</g>`;
    };
    return `<svg class="kb ${full ? 'full' : 'framed'}" viewBox="-20 -20 940 900" role="img" aria-label="Türkçe Q klavye ve parmak konumları">
      ${full ? '' : '<rect class="frame" x="-19" y="-19" width="938" height="338" rx="14"/>'}
      ${[...EXTRA, ...(full ? BOTTOM : []), ...KEYS].map(cap).join('')}
      <g class="rings"><circle r="62"/><circle r="44"/></g>
      <g class="hands"></g></svg>`;
  }
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function show(svg, ch) {
    svg.querySelectorAll('.key.on').forEach((e) => e.classList.remove('on'));
    const one = SOLO[hand];
    if (svg.dataset.hand !== hand) {
      svg.dataset.hand = hand;
      svg.querySelector('.hands').innerHTML = drawHands();
    }
    const home = HOME.map((c, f) => mid(byCode[one?.home[f] || c]));
    const target = [...home];
    const active = new Set();
    const hit = byChar[ch];
    const rings = svg.querySelector('.rings');
    rings.style.display = hit ? '' : 'none';
    if (hit) {
      rings.setAttribute('transform', `translate(${(hit.key.x + hit.key.w / 2) * U} ${(hit.key.y + 0.5) * U})`);
      svg.querySelector(`[data-code="${hit.key.code}"]`).classList.add('on');
      const f = fingerOf(hit.key);
      active.add(f);
      if (f < 8) target[f] = mid(hit.key);
      if (hit.shift) {
        const right = hand === 'both' ? hit.key.f < 4 : hand === 'right';
        const code = right ? 'ShiftRight' : 'ShiftLeft';
        svg.querySelector(`[data-code="${code}"]`).classList.add('on');
        // Tek elde Shift ayrı basılır (yapışkan tuşlar); el harfe gider.
        if (hand === 'both') {
          active.add(right ? 7 : 0);
          target[right ? 7 : 0] = right ? [762, 210] : [42, 210];
        }
      }
    }
    const put = (el, d) => { el.setAttribute('d', d); el.style.setProperty('d', `path("${d}")`); };
    // Uzak tuşta el de hedefe doğru kayar, parmak aşırı uzamaz.
    const move = [[0, 0], [0, 0]];
    active.forEach((f) => {
      if (f > 7) return;
      const d = [target[f][0] - home[f][0], target[f][1] - home[f][1]];
      // Yana ve aşağı az, yukarı daha çok uzanır; kalan yolu el alır.
      // Tek elde kenardaki parmak bir tuş yana, el kıpırdamadan yetişir.
      const side = one ? 62 : 32;
      const reach = [Math.max(-side, Math.min(side, d[0])), Math.max(-75, Math.min(one ? 34 : 22, d[1]))];
      move[+(f > 3)] = [d[0] - reach[0], d[1] - reach[1]];
    });
    // Açık duran sağ başparmak boşluk tuşunun üstüne gelsin.
    if (hand === 'right' && active.has(8)) move[1] = [48, 0];
    move.forEach((m, i) => svg.querySelectorAll('.hand' + i).forEach((g) => { g.style.transform = `translate(${m[0]}px, ${m[1]}px)`; }));
    Object.entries(one ? one.lines : LINES).forEach(([id, line]) => {
      const f = +id;
      const m = move[+(f > 3)];
      const d = active.has(f) ? [target[f][0] - home[f][0] - m[0], target[f][1] - home[f][1] - m[1]] : [0, 0];
      if (one && f === one.wide) d[0] += U;
      const bend = bendBy(d);
      const finger = svg.querySelector(`.finger[data-f="${f}"]`);
      const edge = line.map(bend);
      const inner = !one && INNER[f] && INNER[f].map(bend);
      const nail = one ? f === one.wide && one.nail : NAILS[f];
      const root = one ? one.root[f] : ROOT[f];
      put(finger.querySelector('.edge'), curve(edge));
      if (inner) {
        put(finger.querySelector('.inner'), curve(inner));
        finger.classList.toggle('apart', active.has(f) || active.has(f ? 6 : 1));
      }
      if (nail) put(finger.querySelector('.nail'), curve(nail.map(bend)));
      const body = root ? [...edge, root] : f === 0 ? [...edge, ...inner] : f === 7 ? [...inner.reverse(), ...edge] : edge;
      put(svg.querySelector(`.fill[data-f="${f}"]`), curve(body) + 'Z');
      finger.classList.toggle('on', active.has(f));
    });
    svg.querySelectorAll('.thumb').forEach((t, i) => t.classList.toggle('on', active.has(8) && (one || i === 1)));
  }

  // Basılan tuş kısa süre yanar: doğruysa yeşil, yanlışsa kırmızı.
  function press(svg, code, ok) {
    const key = svg.querySelector(`.key[data-code="${code}"]`);
    if (!key) return;
    const name = ok ? 'hit' : 'miss';
    key.classList.remove('hit', 'miss');
    key.classList.add(name);
    clearTimeout(key.timer);
    key.timer = setTimeout(() => key.classList.remove(name), ok ? 220 : 420);
  }

  window.Klavye = { markup, show, press, byChar, byCode, setHand, fingerName, esc };
})();
