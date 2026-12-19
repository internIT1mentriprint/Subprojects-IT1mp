const PAPER = {w: 330.2, h: 482.6}, M = 8, $ = s => document.querySelector(s);
    /* Customer price per 13x19 sheet, from stickercustomerpricesheettable.xlsx.
       TIERS = the highest sheet count each column entry covers (1..20 sheets, then 21-50, 51-70 ... 801 and above).
       Each group: [plain, with laminate] in RM per sheet. */
    const TIERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 50, 70, 80, 90, 100, 200, 300, 400, 500, 600, 700, 800, Infinity];
    const SHEET = {
      MIRRORKOTE: [[12.1, 10.78, 9.68, 8.58, 7.48, 6.38, 6.16, 5.94, 5.72, 5.5, 5.17, 5.06, 4.95, 4.84, 4.73, 4.62, 4.51, 4.4, 4.29, 4.18, 4.07, 3.96, 3.85, 3.74, 3.63, 3.52, 3.41, 3.3, 3.19, 3.08, 2.97, 2.86, 2.75],
                   [16.5, 15.18, 14.08, 12.87, 11.66, 10.45, 10.12, 9.79, 9.46, 9.13, 8.69, 8.47, 8.25, 8.03, 7.81, 7.59, 7.37, 7.15, 6.93, 6.71, 6.49, 6.27, 6.05, 5.83, 5.61, 5.39, 5.17, 4.95, 4.73, 4.51, 4.29, 4.07, 3.85]],
      WPP:        [[13.2, 11.875, 10.78, 9.68, 8.78, 7.48, 7.26, 7.04, 6.82, 6.6, 6.27, 6.16, 6.05, 5.94, 5.83, 5.72, 5.61, 5.5, 5.39, 5.28, 5.17, 5.06, 4.95, 4.84, 4.73, 4.68, 4.51, 4.4, 4.29, 4.18, 4.07, 3.96, 3.84],
                   [17.6, 16.28, 15.18, 13.97, 12.76, 11.55, 11.22, 10.89, 10.56, 10.23, 9.79, 9.57, 9.35, 9.13, 8.91, 8.69, 8.47, 8.25, 8.03, 7.81, 7.59, 7.37, 7.15, 6.93, 6.71, 6.49, 6.27, 6.05, 5.83, 5.61, 5.39, 5.17, 4.95]],
      /* the sheet has no laminate column for silver, a blank at 3 sheets and stops at 401-500:
         3 sheets = midpoint of 2 and 4, 501+ = the 401-500 price, laminate = silver + the WPP laminate difference */
      SILVER:     [[19.8, 17.82, 16.17, 14.52, 13.17, 11.22, 10.89, 10.56, 10.23, 9.9, 9.42, 9.24, 9.09, 8.91, 8.76, 8.58, 8.43, 8.25, 8.1, 7.92, 7.77, 7.59, 7.44, 7.26, 7.11, 6.93, 6.78, 6.6, 6.45, 6.45, 6.45, 6.45, 6.45]]
    };
    /* which per-sheet column each material uses. Since v3.1 the per-sheet table is only used for
       Silver / Gold (stand-in price) and for the laminate add-on (laminated rate - plain rate) */
    const GROUP = {MIRRORKOTE: 'MIRRORKOTE', SYNTHETIC: 'WPP', TRANSPARENT: 'WPP', SILVER: 'SILVER', GOLD: 'SILVER', CRAFT: 'WPP'};
    /* Silver and Gold are never laminated */
    const NOLAM = {SILVER: 1, GOLD: 1};
    /* Selling price (HARGA JUAL, RM) by size and quantity, from HARGA BARU STICKER.xlsx.
       WPP = White PP sheet, used for Synthetic and Transparent (and Craft, as before).
       Each row: [width cm, height cm, price at each QTYS step]. */
    const QTYS = [100, 300, 500, 1000, 2000, 3000];
    const PRICES = {
      MIRRORKOTE: [[3, 3, 36, 40, 42, 52, 66, 82], [4, 4, 48, 54, 60, 74, 106, 130], [5, 5, 48, 58, 66, 86, 135, 189], [6, 6, 50, 64, 80, 110, 185, 239],
        [7, 7, 56, 72, 92, 138, 255, 369], [8, 8, 60, 92, 120, 205, 389, 559], [9, 9, 60, 95, 125, 209, 395, 575], [10, 10, 64, 102, 136, 249, 479, 699],
        [4, 6, 50, 58, 66, 86, 124, 169], [5, 7, 52, 64, 74, 106, 179, 249], [5, 8, 54, 70, 86, 126, 225, 355], [6, 8, 56, 58, 98, 150, 279, 415]],
      WPP: [[3, 3, 48, 56, 60, 76, 104, 134], [4, 4, 52, 62, 74, 100, 189, 225], [5, 5, 52, 70, 86, 124, 225, 315], [6, 6, 56, 82, 110, 179, 325, 439],
        [7, 7, 66, 98, 134, 239, 469, 695], [8, 8, 74, 134, 199, 375, 725, 1069], [9, 9, 74, 134, 198, 379, 735, 1099], [10, 10, 82, 154, 239, 459, 889, 1329],
        [4, 6, 54, 70, 86, 124, 215, 315], [5, 7, 58, 82, 102, 165, 315, 459], [5, 8, 62, 94, 124, 225, 415, 619], [6, 8, 66, 108, 146, 279, 515, 759]]
    };
    const PTAB = {MIRRORKOTE: 'MIRRORKOTE', SYNTHETIC: 'WPP', TRANSPARENT: 'WPP', CRAFT: 'WPP'};
    /* price of one sheet row at any quantity: straight line between the quantity steps,
       below 100 pcs = the 100 pcs price, above 3000 pcs = continues at the 2000 -> 3000 rate */
    const atQty = (p, q) => {
      if (q <= QTYS[0]) return p[0];
      const n = QTYS.length - 1; let i = QTYS.findIndex(x => q <= x); if (i < 0) i = n;
      return p[i - 1] + (q - QTYS[i - 1]) * (p[i] - p[i - 1]) / (QTYS[i] - QTYS[i - 1]);
    };
    /* base price for a w x h cm sticker: a size in the sheet (either way round) uses its own row;
       any other size sits between the two square sizes around its area (e.g. 5.5 x 5.5 cm is between 5x5 and 6x6).
       Smaller than 3x3 = the 3x3 price; larger than 10x10 continues at the 9x9 -> 10x10 rate. */
    function tablePrice(tab, w, h, q) {
      const rows = PRICES[tab], ex = rows.find(r => (Math.abs(r[0] - w) < 1e-6 && Math.abs(r[1] - h) < 1e-6) || (Math.abs(r[0] - h) < 1e-6 && Math.abs(r[1] - w) < 1e-6));
      if (ex) return atQty(ex.slice(2), q);
      const sq = rows.filter(r => r[0] === r[1]).map(r => [r[0] * r[1], atQty(r.slice(2), q)]), A = w * h, n = sq.length - 1;
      if (A <= sq[0][0]) return sq[0][1];
      let i = sq.findIndex(s => A <= s[0]); if (i < 0) i = n;
      return sq[i - 1][1] + (A - sq[i - 1][0]) * (sq[i][1] - sq[i - 1][1]) / (sq[i][0] - sq[i - 1][0]);
    }
    const MATS = {MIRRORKOTE: ['MirrorKote', 'linear-gradient(135deg,#fff,#e4e7ec)'], SYNTHETIC: ['Synthetic/Transparent', 'linear-gradient(135deg,#eef4fb,#cdd8e6)'], TRANSPARENT: ['Transparent White Ink', 'conic-gradient(#ccc 25%,#fff 0 50%,#ccc 0 75%,#fff 0) 0 0/10px 10px'], GOLD: ['Gold', 'linear-gradient(135deg,#fff1b0,#d4a72c,#f2d675)'], SILVER: ['Silver', 'linear-gradient(135deg,#f4f5f7,#9aa0a8,#e9ebee)'], CRAFT: ['Craft', '#b98a5b']};
    /* materials hidden from customers for now (prices kept); remove a key to show it again */
    const HIDE_MATS = ['CRAFT'], SHOW_MATS = Object.fromEntries(Object.entries(MATS).filter(([k]) => !HIDE_MATS.includes(k)));
    const LAMS = {none: null, gloss: 'Gloss', matte: 'Matte'}, CUTS = {kiss: 'Kiss-cut', die: 'Die-cut'}, lamName = k => LAMS[k] || t('noLam');
    const DIEP = .5, DESP = 30, MINQ = 10, MINMM = 10;
    const TIMES = {normal: 0, next: .3, urgent: .5};
    /* logistics is one choice per order (shared by all variations); postage fee is not priced yet */
    const SHIPS = ['pickup', 'post'];
    let ship = 'pickup';
    const SV = d => `<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" class="mx-auto mb-1">${d}</svg>`;
    const SHAPES = [['square', SV('<rect x="4" y="4" width="16" height="16"/>')], ['round', SV('<circle cx="12" cy="12" r="8"/>')], ['oval', SV('<ellipse cx="12" cy="12" rx="9" ry="6"/>')], ['custom', SV('<path d="M12 3c3 0 3 3 6 3s3 4 1 6-1 5-4 6-4 3-6 2-4-2-4-5 0-4-1-6 2-6 8-6z"/>')]];
    const PANELS = [['main', ['colour', 'pattern', 'wording', 'logo']], ['bg', ['bgc', 'bgp']], ['border', ['bdc', 'bds']], ['extras', ['qr']]];
    let V = [], uid = 0;
    const mk = () => ({id: ++uid, shape: 'square', w: 50, h: 50, uw: 'mm', uh: 'mm', dia: 50, ud: 'mm', mat: 'MIRRORKOTE', lam: 'none', cut: 'kiss', time: 'normal', qty: 1000, design: 'upload', img: null, file: '', d: {}});
    const cur = n => 'RM ' + Number(n || 0).toLocaleString('en-MY', {minimumFractionDigits: 2, maximumFractionDigits: 2});
    const mm = (v, u) => {v = Number(v) || 0; return u === 'cm' ? v * 10 : u === 'in' ? v * 25.4 : v};
    /* Round stickers are sized by diameter; every other shape by width x height */
    const dims = v => v.shape === 'round' ? [mm(v.dia, v.ud), mm(v.dia, v.ud)] : [mm(v.w, v.uw), mm(v.h, v.uh)];
    /* size exactly as the customer typed it, in their own units: "Diameter 5.5 cm", "2 x 3 in", "50 mm x 2 in" */
    const num = x => +(Number(x) || 0).toFixed(3);
    const sizeTxt = (v, x = '×') => v.shape === 'round' ? `${t('dia')} ${num(v.dia)} ${v.ud}` : v.uw === v.uh ? `${num(v.w)} ${x} ${num(v.h)} ${v.uw}` : `${num(v.w)} ${v.uw} ${x} ${num(v.h)} ${v.uh}`;
    const btn = (k, v, inner, cls = '') => `<button type="button" data-k="${k}" data-v="${v}" class="opt p-3 ${cls}">${inner}</button>`;
    const sec = (n, t, body) => `<section class="card p-5"><h3 class="font-bold text-lg flex items-center gap-3"><span class="num">${n}</span>${t}</h3>${body}</section>`;
    
    function varHTML(v) {
      const g = (k, o, cols, fn) => `<div class="mt-4 grid ${cols} gap-3">${Object.entries(o).map(([a, b]) => btn(k, a, fn(b, a))).join('')}</div>`;
      const un = (i, val) => `<select data-i="${i}" class="fld" style="width:88px" aria-label="${t('unit')}">${['mm', 'cm', 'in'].map(u => `<option ${val === u ? 'selected' : ''}>${u}</option>`).join('')}</select>`;
      const fld = k => {const f = t('fields')[k]; return k === 'logo' ? `<label class="text-sm font-medium">${f[0]}<input data-logo type="file" accept="image/*" class="block mt-1 text-sm w-full"><span class="lnames block text-xs text-mute mt-1"></span></label>` : `<label class="text-sm font-medium">${f[0]}<input data-f="${k}" placeholder="${f[1]}" class="fld mt-1"></label>`};
      return `<div class="var rounded-2xl border-2 border-line p-3 space-y-4" data-vid="${v.id}">
  <div class="vhead flex items-center justify-between px-1"><h2 class="font-extrabold text-xl vtitle"></h2><button type="button" data-rm class="rm text-sm font-semibold px-3 py-1 rounded-lg border border-line bg-card" style="color:var(--acc)">${t('remove')}</button></div>
  <p class="verr text-sm font-medium rounded-xl p-3 hidden" style="background:var(--accsoft)"></p>
  ${sec(1, t('material'), g('mat', SHOW_MATS, 'grid-cols-2 sm:grid-cols-3', (m, k) => `<div class="sw" style="background:${m[1]}"></div><span class="text-sm font-semibold">${m[0]}</span>${t('matDesc')[k].map(x => `<span class="block text-xs text-mute">${x}</span>`).join('')}`))}
  ${sec(2, t('shape'), `<div class="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">${SHAPES.map(s => btn('shape', s[0], s[1] + `<span class="text-sm font-medium block">${t('shapes')[s[0]]}</span>${s[0] === 'custom' ? `<span class="block text-xs text-mute">${t('followShape')}</span>` : ''}`)).join('')}</div><p class="chint hidden text-sm text-mute mt-3">${t('customHint')}</p>`)}
  ${sec(3, t('size'), `<div class="rbox mt-4 sm:w-1/2"><label class="text-sm font-medium">${t('dia')}<div class="flex gap-2 mt-1"><input data-i="dia" type="number" inputmode="decimal" min="0" step="any" value="${v.dia}" class="fld">${un('ud', v.ud)}</div></label><p class="text-xs text-mute mt-1">${t('diaHelp')}</p></div><div class="whbox mt-4 grid sm:grid-cols-2 gap-4"><div><label class="text-sm font-medium">${t('width')}<div class="flex gap-2 mt-1"><input data-i="w" type="number" inputmode="decimal" min="0" step="any" value="${v.w}" class="fld">${un('uw', v.uw)}</div></label></div><div><label class="text-sm font-medium">${t('height')}<div class="flex gap-2 mt-1"><input data-i="h" type="number" inputmode="decimal" min="0" step="any" value="${v.h}" class="fld">${un('uh', v.uh)}</div></label></div></div><p class="minhint text-sm font-medium mt-3 rounded-lg px-3 py-2" style="background:var(--bg)"></p>`)}
  ${sec(4, t('quantity'), `<div class="mt-4 flex items-center gap-3"><div class="flex"><button type="button" data-q="-1" class="opt rounded-r-none px-4 text-xl" aria-label="${t('decrease')}">−</button><input data-i="qty" type="number" inputmode="numeric" min="${MINQ}" step="1" value="${v.qty}" class="fld text-center font-semibold" style="width:110px;border-radius:0" aria-label="${t('quantity')}"><button type="button" data-q="1" class="opt rounded-l-none px-4 text-xl" aria-label="${t('increase')}">+</button></div><span class="text-mute">${t('pieces')}</span></div><p class="text-xs text-mute mt-2">${t('minQty')(MINQ)}</p>`)}
  ${sec(5, t('laminate'), g('lam', LAMS, 'grid-cols-3', (l, k) => `<span class="text-sm font-semibold block py-1">${lamName(k)}</span>`) + `<p class="text-xs text-mute mt-2">${t('lamDesc')}</p><p class="lamna hidden text-sm font-medium mt-2 rounded-lg px-3 py-2" style="background:var(--bg)">${t('lamNA')}</p>`)}
  ${sec(6, t('cutting'), g('cut', CUTS, 'grid-cols-2', (c, k) => `<span class="font-semibold text-sm block">${c}</span><span class="text-xs text-mute">${t('cutSub')[k]}</span>`))}
  ${sec(7, t('time'), g('time', TIMES, 'sm:grid-cols-3', (x, k) => `<span class="font-semibold block">${t('times')[k][0]}</span>${t('times')[k][1] ? `<span class="text-xs text-mute">${t('times')[k][1]}</span>` : ''}`) + `<p class="text-xs text-mute mt-2">${t('timenote')}</p>`)}
  ${sec(8, t('logistics'), `<div class="mt-4 grid grid-cols-2 gap-3">${SHIPS.map(k => btn('ship', k, `<span class="font-semibold text-sm block">${t('ships')[k][0]}</span><span class="block text-xs text-mute leading-snug">${t('ships')[k][1]}</span>`)).join('')}</div><p class="shipnote hidden text-sm font-medium mt-3 rounded-lg px-3 py-2" style="background:var(--bg)">${t('shipNote')}</p>`)}
  ${sec(9, t('designSec'), `<div class="mt-4 grid sm:grid-cols-2 gap-3">${btn('design', 'upload', `<span class="font-semibold">${t('upload')}</span><span class="block text-xs text-mute">${t('uploadSub')}</span>`, 'py-4')}${btn('design', 'hire', `<span class="font-semibold">${t('hire')}</span><span class="block text-xs text-mute">${t('hireSub')}</span>`, 'py-4')}</div>
    <div class="up mt-4"><label class="drop block p-6 text-center cursor-pointer"><input data-file type="file" accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf" class="sr-only"><span class="block font-semibold">${t('drop')}</span><span class="block text-sm text-mute mt-1">${t('dropSub')}</span><span class="fname block text-sm font-semibold mt-2" style="color:var(--acc)"></span></label><p class="ferr text-sm mt-2" style="color:var(--acc)"></p><p class="text-xs text-mute mt-2">${t('upNote')}</p></div>
    <div class="hire mt-4" hidden><div class="flex items-end justify-between gap-3"><div><p class="font-bold">${t('describe')} <span class="text-mute font-normal">${t('optional')}</span></p><p class="text-sm text-mute">${t('clickPart')}</p></div><button type="button" class="expand opt px-3 py-2 text-sm shrink-0">${t('expand')}</button></div>
    <div class="mt-3 space-y-2">${PANELS.map((p, i) => `<details class="opt text-left" ${i ? '' : 'open'}><summary class="p-3 flex justify-between font-semibold">${t('panels')[p[0]]}<svg class="chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg></summary><div class="p-3 pt-0 grid sm:grid-cols-2 gap-3">${p[1].map(fld).join('')}<label class="text-sm font-medium sm:col-span-2">${t('notes')}<textarea data-f="n${i}" rows="2" placeholder="${t('notesPh')}" class="fld mt-1"></textarea></label></div></details>`).join('')}</div>
    <div class="opt mt-2 p-3 text-left"><p class="font-semibold">${t('refs')} <span class="text-mute font-normal">${t('optional')}</span></p><input data-refs type="file" multiple accept="image/*,.pdf" class="mt-2 text-sm w-full"><span class="rnames block text-xs text-mute mt-1"></span></div></div>`)}</div>`;
    }
    /* 'Sticker 1, 2…' labels only appear when the customer has more than one variation */
    function renumber() {const many = V.length > 1; document.querySelectorAll('.var').forEach((el, i) => {el.querySelector('.vhead').hidden = !many; el.querySelector('.vtitle').textContent = t('sticker') + ' ' + (i + 1); el.querySelector('.rm').classList.toggle('hidden', i === 0)})}
    function renderRight() {
      $('#pvs').innerHTML = V.map((v, i) => `<div data-pvid="${v.id}" class="${i ? 'mt-4 pt-4 border-t border-line' : 'mt-2'}">${V.length > 1 ? `<p class="text-sm font-bold mb-1">${t('sticker')} ${i + 1}</p>` : ''}<canvas width="380" height="380" class="w-full rounded-xl border border-line" role="img" aria-label="${t('sticker')} ${i + 1}"></canvas><p class="cap text-center text-sm text-mute mt-1"></p></div>`).join('');
    }
    function addVar(first) {const v = mk(); V.push(v); $('#vars').insertAdjacentHTML('beforeend', varHTML(v)); renderRight(); renumber(); update(); if (!first) document.querySelector(`.var[data-vid="${v.id}"]`).scrollIntoView({behavior: 'smooth', block: 'start'})}

    const rate = (m, n, lam) => SHEET[GROUP[m]][lam ? 1 : 0][TIERS.findIndex(t => n <= t)];
    const fit = (W, H, w, h, g) => {const c = Math.max(0, Math.floor((W + g) / (w + g))), r = Math.max(0, Math.floor((H + g) / (h + g))); return {count: c * r, cols: c, rows: r}};
    function layout(v) {
      const [sw, sh] = dims(v), qty = Math.max(0, Math.floor(Number(v.qty) || 0)), gap = v.cut === 'die' ? 5 : 1, pw = PAPER.w - 2 * M, ph = PAPER.h - 2 * M;
      if (sw <= 0 || sh <= 0) return {err: t(v.shape === 'round' ? 'errRadius' : 'errWH'), qty, sw, sh};
      if (sw < MINMM || sh < MINMM) return {err: t(v.shape === 'round' ? 'errMinRound' : 'errMin'), qty, sw, sh};
      const a = fit(pw, ph, sw, sh, gap), b = fit(pw, ph, sh, sw, gap), rot = b.count > a.count, f = rot ? b : a, w = rot ? sh : sw, h = rot ? sw : sh;
      if (!f.count) return {err: t('errLarge'), qty, sw, sh};
      const L = {qty, sw, sh, f, w, h, gap, rot};
      if (qty < MINQ) return {...L, err: t('errQty')(MINQ)};
      const need = Math.ceil(qty / f.count); return {...L, need, extra: need * f.count - qty};
    }
    function price(v, L) {
      const r = rate(v.mat, L.need), tab = PTAB[v.mat], print = tab ? +tablePrice(tab, L.sw / 10, L.sh / 10, L.qty).toFixed(2) : r * L.need,
        lam = v.lam === 'none' || NOLAM[v.mat] ? 0 : (rate(v.mat, L.need, 1) - r) * L.need, die = v.cut === 'die' ? DIEP * L.need : 0, des = v.design === 'hire' ? DESP : 0, sub = print + lam + die + des, rush = sub * TIMES[v.time];
      return {print, lam, die, des, rush, total: sub + rush};
    }
    /* sticker rendering */
    const mkc = (w, h) => {const k = document.createElement('canvas'); k.width = w; k.height = h; return k};
    function shapePath(c, x, y, w, h, s) {
      c.beginPath();
      if (s === 'round') c.arc(x + w / 2, y + h / 2, Math.min(w, h) / 2, 0, 7);
      else if (s === 'oval') c.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, 7);
      else if (s === 'custom') c.rect(x, y, w, h);
      else c.rect(x, y, w, h)
    }
    function dil(src, r, col) {const o = mkc(src.width, src.height), c = o.getContext('2d'); for (let i = 0; i < 24; i++) {const a = i * Math.PI / 12; c.drawImage(src, Math.cos(a) * r, Math.sin(a) * r)} c.drawImage(src, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, o.width, o.height); return o}
    /* default preview art: the Menteri Printing logo on white */
    const LOGO = new Image(); LOGO.onload = () => V.length && update(); LOGO.src = 'img/logo-stacked.png';
    function defArt(c, w, h) {
      c.fillStyle = '#fff'; c.fillRect(0, 0, w, h);
      if (!LOGO.complete || !LOGO.naturalWidth) return;
      const r = Math.min(w * .76 / LOGO.naturalWidth, h * .76 / LOGO.naturalHeight), lw = LOGO.naturalWidth * r, lh = LOGO.naturalHeight * r;
      c.drawImage(LOGO, (w - lw) / 2, (h - lh) / 2, lw, lh);
    }
    function buildSticker(L, v, LS = 420) {
      const sw = L.sw > 0 ? L.sw : 50, sh = L.sh > 0 ? L.sh : 50, cw = Math.round(sw >= sh ? LS : LS * sw / sh), ch = Math.round(sh >= sw ? LS : LS * sh / sw);
      const die = v.cut === 'die', b = die ? Math.max(8, LS * .03) : 2, x = b, y = b, w = cw - 2 * b, h = ch - 2 * b, m = v.mat, useImg = v.design === 'upload' && v.img;
      const art = mkc(cw, ch), a = art.getContext('2d');
      if (useImg) {const r = (v.shape === 'custom' ? Math.min : Math.max)(w / v.img.width, h / v.img.height); a.save(); if (v.shape !== 'custom') {a.beginPath(); a.rect(x, y, w, h); a.clip()} a.drawImage(v.img, x + (w - v.img.width * r) / 2, y + (h - v.img.height * r) / 2, v.img.width * r, v.img.height * r); a.restore()}
      else {a.save(); a.translate(x, y); a.beginPath(); a.rect(0, 0, w, h); a.clip(); defArt(a, w, h, v); a.restore()}
      const sil = mkc(cw, ch), s = sil.getContext('2d');
      if (v.shape === 'custom' && useImg) {s.drawImage(art, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = '#fff'; s.fillRect(0, 0, cw, ch)}
      else {s.fillStyle = '#fff'; shapePath(s, x, y, w, h, v.shape); s.fill()}
      const lay = mkc(cw, ch), c = lay.getContext('2d');
      if (m === 'SILVER' || m === 'GOLD') {const g = c.createLinearGradient(0, 0, cw, ch); (m === 'GOLD' ? ['#fff1b0', '#d4a72c', '#f8e08e', '#b88a1e', '#f2d675'] : ['#f4f5f7', '#aeb3ba', '#e9ebee', '#9aa0a8', '#d9dce0']).forEach((q, i, z) => g.addColorStop(i / (z.length - 1), q)); c.fillStyle = g}
      else if (m === 'CRAFT') c.fillStyle = '#b98a5b';
      else if (m === 'TRANSPARENT') {const p = mkc(28, 28), q = p.getContext('2d'); q.fillStyle = '#fff'; q.fillRect(0, 0, 28, 28); q.fillStyle = '#d8dbe1'; q.fillRect(0, 0, 14, 14); q.fillRect(14, 14, 14, 14); c.fillStyle = c.createPattern(p, 'repeat')}
      else c.fillStyle = m === 'SYNTHETIC' ? '#f6f8fb' : '#fff';
      c.fillRect(0, 0, cw, ch);
      if (m === 'SILVER' || m === 'GOLD' || m === 'CRAFT') c.globalCompositeOperation = 'multiply';
      if (m === 'TRANSPARENT') c.globalAlpha = .9;
      c.drawImage(art, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      if (v.lam === 'gloss') {const g = c.createLinearGradient(0, 0, cw, ch);[[0, .6], [.3, 0], [.5, .2], [.65, 0]].forEach(q => g.addColorStop(q[0], `rgba(255,255,255,${q[1]})`)); c.fillStyle = g; c.fillRect(0, 0, cw, ch)}
      if (v.lam === 'matte') {c.fillStyle = 'rgba(120,120,120,.14)'; c.fillRect(0, 0, cw, ch)}
      c.globalCompositeOperation = 'destination-in'; c.drawImage(sil, 0, 0);
      const out = mkc(cw, ch), o = out.getContext('2d');
      if (die) {o.drawImage(dil(sil, b + 1.5, 'rgba(0,0,0,.3)'), 0, 0); o.drawImage(dil(sil, b, '#fff'), 0, 0)} else o.drawImage(dil(sil, 1.3, 'rgba(0,0,0,.3)'), 0, 0);
      o.drawImage(lay, 0, 0); return out
    }
    function pvTo(c, k) {
      const x = c.getContext('2d'), W = c.width, s = W / 380; x.clearRect(0, 0, W, W);
      const g = x.createLinearGradient(0, 0, W, W); g.addColorStop(0, '#f4f5f8'); g.addColorStop(1, '#e3e6ec'); x.fillStyle = g; x.fillRect(0, 0, W, W);
      const r = Math.min(300 * s / k.width, 300 * s / k.height), w = k.width * r, h = k.height * r; x.save(); x.shadowColor = 'rgba(0,0,0,.3)'; x.shadowBlur = 22 * s; x.shadowOffsetY = 8 * s; x.drawImage(k, (W - w) / 2, (W - h) / 2, w, h); x.restore()
    }
    function drawPv(L, k, v) {
      const box = document.querySelector(`[data-pvid="${v.id}"]`); pvTo(box.querySelector('canvas'), k);
      box.querySelector('.cap').textContent = L.sw > 0 ? sizeTxt(v) : t('enterSize')
    }
    function sheetTo(c, L, k) {
      const x = c.getContext('2d'), W = c.width, H = c.height, sc = W / PAPER.w;
      x.clearRect(0, 0, W, H); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.strokeStyle = '#cfd4de'; x.lineWidth = Math.max(1, W / 300); x.setLineDash([4 * W / 300, 3 * W / 300]); x.strokeRect(M * sc, M * sc, (PAPER.w - 2 * M) * sc, (PAPER.h - 2 * M) * sc); x.setLineDash([]);
      if (!L.f || !L.f.count) return false;
      const {f, w, h, gap, rot} = L;
      for (let r = 0; r < f.rows; r++)for (let q = 0; q < f.cols; q++) {
        const px = (M + q * (w + gap)) * sc, py = (M + r * (h + gap)) * sc;
        if (rot) {x.save(); x.translate(px + w * sc / 2, py + h * sc / 2); x.rotate(Math.PI / 2); x.drawImage(k, -h * sc / 2, -w * sc / 2, h * sc, w * sc); x.restore()} else x.drawImage(k, px, py, w * sc, h * sc)
      }
      return true
    }
    /* estimate */
    const row = (a, b, s) => `<div class="flex justify-between gap-3 py-1.5 ${s ? 'font-bold' : ''}"><dt class="${s ? '' : 'text-mute'}">${a}</dt><dd class="text-right">${b}</dd></div>`;
    function estimate(tot, qty, bad) {
      let h = '';
      V.forEach((v, i) => {
        const L = v._L, hd = V.length > 1 ? `<p class="font-bold">${t('sticker')} ${i + 1}${L.need > 0 ? ' · ' + cur(v._P.total) : ''}</p>` : '';
        if (!(L.need > 0)) {h += `<div class="py-3">${hd}<p class="text-sm mt-1" style="color:var(--acc)">${L.err}</p></div>`; return }
        const P = v._P;
        h += `<div class="py-3">${hd}<dl class="text-sm">` + row(t('matType'), MATS[v.mat][0]) + row(t('size'), sizeTxt(v)) + row(t('quantity'), L.qty.toLocaleString() + ' ' + t('pcs')) + row(t('completion'), t('days')[v.time]) + '</dl></div>'
      });
      if (V.some(v => v._L.need > 0)) h += `<div class="py-3"><dl class="text-sm">${row(t('logistics'), t('shipTxt')[ship])}</dl></div>`;
      $('#rows').innerHTML = h; $('#total').textContent = cur(tot);
            const m = $('#msg'); m.classList.toggle('hidden', !bad.length); m.textContent = bad.length ? (V.length > 1 ? t('fixMsg')(bad.join(', ')) : t('fixOne')) : '';
      $('#order').disabled = $('#morder').disabled = !!bad.length; $('#orderhint').textContent = bad.length ? t('orderHint') : '';
      $('#mtotal').textContent = cur(tot);
    }
    function paint() {
      document.querySelectorAll('.var').forEach(el => {
        const v = V.find(x => x.id == el.dataset.vid); if (!v) return;
        el.querySelectorAll('[data-k]').forEach(b => {const on = String(b.dataset.k === 'ship' ? ship : v[b.dataset.k]) === b.dataset.v; b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on)});
        const nl = !!NOLAM[v.mat]; el.querySelectorAll('[data-k="lam"]:not([data-v="none"])').forEach(b => b.disabled = nl); el.querySelector('.lamna').classList.toggle('hidden', !nl); el.querySelector('.shipnote').classList.toggle('hidden', ship !== 'post');
        el.querySelector('.up').hidden = v.design !== 'upload'; el.querySelector('.hire').hidden = v.design !== 'hire'; el.querySelector('.chint').classList.toggle('hidden', v.shape !== 'custom');
        const rd = v.shape === 'round'; el.querySelector('.rbox').hidden = !rd; el.querySelector('.whbox').hidden = rd;
        el.querySelector('.minhint').textContent = t(rd ? 'minRound' : 'minRect')
      })
    }
    function update() {
      paint(); let tot = 0, qty = 0, bad = [];
      V.forEach((v, i) => {
        const L = v._L = layout(v), k = buildSticker(L, v); drawPv(L, k, v);
        const e = document.querySelector(`.var[data-vid="${v.id}"] .verr`); e.textContent = L.err || ''; e.classList.toggle('hidden', !L.err);
        if (L.need > 0) {v._P = price(v, L); tot += v._P.total; qty += L.qty} else bad.push(i + 1)
      });
      estimate(tot, qty, bad)
    }
    /* events */
    const vOf = el => {const p = el.closest && el.closest('[data-vid]'); return p && V.find(v => v.id == p.dataset.vid)};
    document.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.lang) return setLang(b.dataset.lang);
      if (b.id === 'theme') return toggleTheme();
      if (b.id === 'add') return addVar();
      if (b.id === 'close') return $('#ov').classList.replace('flex', 'hidden');
      if (b.id === 'order' || b.id === 'morder') return openOrder();
      if (b.id === 'mtot') return $('#est').scrollIntoView({behavior: 'smooth', block: 'start'});
      if (b.id === 'share') return shareFiles();
      if (b.id === 'dl') return downloadAll();
      if (b.id === 'copy') return navigator.clipboard.writeText($('#sum').textContent).then(() => {b.textContent = t('copied'); setTimeout(() => b.textContent = t('copy'), 1500)});
      const v = vOf(b); if (!v) return;
      if (b.dataset.k === 'ship') {ship = b.dataset.v; update()}
      else if (b.dataset.k) {v[b.dataset.k] = b.dataset.v; if (NOLAM[v.mat]) v.lam = 'none'; update()}
      else if (b.dataset.q) {v.qty = Math.max(MINQ, (Number(v.qty) || 0) + Number(b.dataset.q)); b.closest('section').querySelector('[data-i=qty]').value = v.qty; update()}
      else if ('rm' in b.dataset) {document.querySelector(`.var[data-vid="${v.id}"]`).remove(); V = V.filter(x => x !== v); renderRight(); renumber(); update()}
      else if (b.classList.contains('expand')) {const ds = [...b.closest('.hire').querySelectorAll('details')], all = ds.every(d => d.open); ds.forEach(d => d.open = !all); b.textContent = t(all ? 'expand' : 'collapse')}
    });
    ['input', 'change'].forEach(ev => document.addEventListener(ev, e => {
      const el = e.target, v = vOf(el); if (!v) return;
      if (el.dataset.i) {v[el.dataset.i] = el.value; update()} else if (el.dataset.f) {v.d[el.dataset.f] = el.value; update()}
      else if (ev === 'change' && 'file' in el.dataset) loadFile(v, el.files[0], el.closest('.var'))
      else if (ev === 'change' && 'logo' in el.dataset) {v.logo = el.files[0] || null; showPicked(el.closest('.var'), v)}
      else if (ev === 'change' && 'refs' in el.dataset) {v.refs = [...el.files]; showPicked(el.closest('.var'), v)}
    }));
    function loadFile(v, f, el) {
      const er = el.querySelector('.ferr'); er.textContent = ''; if (!f) return;
      if (f.size > 10 * 1048576) {er.textContent = t('fileBig'); return }
      if (!/^image\/(jpeg|png)$/.test(f.type) && f.type !== 'application/pdf') {er.textContent = t('fileType'); return }
      v.file = f.name; v.fileObj = f; v.img = null; el.querySelector('.fname').textContent = f.name;
      if (f.type !== 'application/pdf') {const r = new FileReader(); r.onload = () => {const i = new Image(); i.onload = () => {v.img = i; update()}; i.src = r.result}; r.readAsDataURL(f)}
      update()
    }
    document.addEventListener('dragover', e => {const d = e.target.closest('.drop'); if (d) {e.preventDefault(); d.classList.add('over')} });
    document.addEventListener('dragleave', e => {const d = e.target.closest('.drop'); if (d) d.classList.remove('over')});
    document.addEventListener('drop', e => {const d = e.target.closest('.drop'); if (!d) return; e.preventDefault(); d.classList.remove('over'); const v = vOf(d); if (v) loadFile(v, e.dataTransfer.files[0], d.closest('.var'))});
    /* order via WhatsApp */
    const WA = '60196366181', esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
    const briefLabel = k => {const n = /^n(\d)$/.exec(k), p = n ? PANELS[n[1]] : PANELS.find(q => q[1].includes(k)); return p ? t('panels')[p[0]] + ' – ' + (n ? t('notesLabel') : t('fields')[k][0].toLowerCase()) : k};
    const toBlob = c => new Promise(r => c.toBlob(r, 'image/png'));
    const safe = n => n.replace(/[^\w.\-]+/g, '_');
    let OF = [];
    /* lossless PDF packing: WhatsApp sends PDFs as documents, so images inside are never recompressed */
    const CAN_PDF = 'CompressionStream' in window, enc = new TextEncoder();
    const asPdf = (n, f) => CAN_PDF && f.type.startsWith('image/') ? n.replace(/\.[^.]*$/, '') + '.pdf' : n;
    const deflate = async u8 => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
    async function rawIm(c) {
      const W = c.width, H = c.height, d = c.getContext('2d').getImageData(0, 0, W, H).data, n = W * H, rgb = new Uint8Array(n * 3), a = new Uint8Array(n); let opaque = true;
      for (let i = 0; i < n; i++) {rgb[i * 3] = d[i * 4]; rgb[i * 3 + 1] = d[i * 4 + 1]; rgb[i * 3 + 2] = d[i * 4 + 2]; a[i] = d[i * 4 + 3]; if (a[i] < 255) opaque = false}
      return {w: W, h: H, cs: 'DeviceRGB', filter: 'FlateDecode', data: await deflate(rgb), smask: opaque ? null : await deflate(a)};
    }
    function jpegInfo(u) {
      let i = 2;
      while (i + 9 < u.length) {
        if (u[i] !== 0xFF) {i++; continue}
        const m = u[i + 1]; if (m === 0xFF) {i++; continue} if (m === 0xD8 || m === 0x01 || (m >= 0xD0 && m <= 0xD7)) {i += 2; continue}
        if (m >= 0xC0 && m <= 0xCF && ![0xC4, 0xC8, 0xCC].includes(m)) return {h: u[i + 5] << 8 | u[i + 6], w: u[i + 7] << 8 | u[i + 8], n: u[i + 9]};
        i += 2 + (u[i + 2] << 8 | u[i + 3]);
      }
      return null;
    }
    async function decode(f) {
      try {return await createImageBitmap(f)} catch (e) {
        const u = URL.createObjectURL(f), i = new Image(); i.src = u; await i.decode(); URL.revokeObjectURL(u); return i;
      }
    }
    async function imgPdf(f) {
      let im = null; const b = await decode(f), bw = b.naturalWidth || b.width, bh = b.naturalHeight || b.height;
      if (f.type === 'image/jpeg') {
        /* JPEG: embed the original bytes untouched (unless EXIF rotation changes its shape) */
        const u = new Uint8Array(await f.arrayBuffer()), j = jpegInfo(u);
        if (j && j.w === bw && j.h === bh && [1, 3, 4].includes(j.n)) im = {w: j.w, h: j.h, cs: ['DeviceGray', , , 'DeviceRGB', 'DeviceCMYK'][j.n], filter: 'DCTDecode', data: u, inv: j.n === 4 && new TextDecoder('latin1').decode(u.subarray(0, 65536)).includes('Adobe')};
      }
      if (!im) {const c = mkc(bw, bh); c.getContext('2d').drawImage(b, 0, 0); im = await rawIm(c)}
      const s = 842 / Math.max(im.w, im.h);
      return pdfDoc([{pw: +(im.w * s).toFixed(2), ph: +(im.h * s).toFixed(2), im}]);
    }
    function pdfDoc(pages) {
      const O = [null, null], add = p => O.push(p), kids = [];
      const stream = (dict, data) => [`<< ${dict} /Length ${data.length} >>\nstream\n`, data, '\nendstream'];
      for (const pg of pages) {
        const im = pg.im, base = `/Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /BitsPerComponent 8`;
        const sm = im.smask ? ` /SMask ${add(stream(base + ' /ColorSpace /DeviceGray /Filter /FlateDecode', im.smask))} 0 R` : '';
        const xi = add(stream(`${base} /ColorSpace /${im.cs} /Filter /${im.filter}${im.inv ? ' /Decode [1 0 1 0 1 0 1 0]' : ''}${sm}`, im.data));
        const ci = add(stream('', enc.encode(`q ${pg.pw} 0 0 ${pg.ph} 0 0 cm /Im0 Do Q`)));
        kids.push(add([`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pg.pw} ${pg.ph}] /Resources << /XObject << /Im0 ${xi} 0 R >> >> /Contents ${ci} 0 R >>`]));
      }
      O[0] = ['<< /Type /Catalog /Pages 2 0 R >>']; O[1] = [`<< /Type /Pages /Kids [${kids.map(k => k + ' 0 R').join(' ')}] /Count ${kids.length} >>`];
      const out = [], offs = []; let pos = 0;
      const put = x => {const b = typeof x === 'string' ? enc.encode(x) : x; out.push(b); pos += b.length};
      put('%PDF-1.4\n');
      O.forEach((p, i) => {offs.push(pos); put(`${i + 1} 0 obj\n`); p.forEach(put); put('\nendobj\n')});
      const xref = pos;
      put(`xref\n0 ${O.length + 1}\n0000000000 65535 f \n${offs.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${O.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
      return new Blob(out, {type: 'application/pdf'});
    }
    function orderFiles() {
      const out = [];
      V.forEach((v, i) => {
        const n = i + 1;
        const ext = CAN_PDF ? 'pdf' : 'png';
        out.push({name: `sticker-${n}-preview.${ext}`, v, kind: 'pv'}, {name: `sticker-${n}-on-sheet.${ext}`, v, kind: 'sheet'});
        if (v.design === 'upload' && v.fileObj) out.push({name: asPdf(`sticker-${n}-design-${safe(v.fileObj.name)}`, v.fileObj), src: v.fileObj});
        if (v.design === 'hire') {
          if (v.logo) out.push({name: asPdf(`sticker-${n}-logo-${safe(v.logo.name)}`, v.logo), src: v.logo});
          (v.refs || []).forEach(f => out.push({name: asPdf(`sticker-${n}-reference-${safe(f.name)}`, f), src: f}));
        }
      });
      return out;
    }
    function orderText() {
      const m = t('m'), money = n => cur(n).replace(' ', '');
      let tot = 0; const o = [m.qhead(V.length === 1 ? MATS[V[0].mat][0] : ''), 'Menteri Printing'];
      V.forEach((v, i) => {
        const L = v._L; tot += v._P.total;
        o.push('');
        if (V.length > 1) o.push(`*${t('sticker')} ${i + 1}*`);
        o.push(`${m.material}: Sticker ${MATS[v.mat][0]}`, `${m.size}: ${sizeTxt(v, 'x')}`, `${m.quantity}: ${L.qty} pcs`, `${m.finishing}: ${lamName(v.lam)}`, `${m.cutShape}: ${t('shapes')[v.shape]}, ${CUTS[v.cut]}`, `${m.done}: ${t("times")[v.time][0]}`, `${m.design}: ${v.design === 'hire' ? m.hire : m.own}`);
        if (v.design === 'hire') {
          Object.entries(v.d).filter(([, x]) => x && x.trim()).forEach(([k, x]) => o.push(`   - ${briefLabel(k)}: ${x.trim()}`));
          if (v.logo) o.push(`   - ${m.logo}: ${v.logo.name}`);
          if ((v.refs || []).length) o.push(`   - ${m.refs}: ${v.refs.map(f => f.name).join(', ')}`);
        }
      });
      o.push('', `${m.logistics}: ${t('shipTxt')[ship]}`, '', m.total(money(tot)));
      return o.join('\n');
    }
    async function openOrder() {
      if (V.some(v => !(v._L.need > 0))) return;
      OF.forEach(f => [f.url, f.thumb].forEach(u => u && URL.revokeObjectURL(u)));
      const files = orderFiles(), msg = orderText();
      $('#sum').textContent = msg; $('#wa').href = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
      $('#files').innerHTML = `<p class="col-span-3 text-sm text-mute">${t('preparing')}</p>`; $('#share').hidden = true; $('#dl').disabled = true; $('#sharehint').textContent = '';
      $('#ov').classList.replace('hidden', 'flex');
      for (const f of files) {
        if (f.src) {
          const img = f.src.type.startsWith('image/');
          f.thumb = img ? URL.createObjectURL(f.src) : null;
          f.file = CAN_PDF && img ? new File([await imgPdf(f.src)], f.name, {type: 'application/pdf'}) : new File([f.src], f.name, {type: f.src.type});
          continue
        }
        const pv = f.kind === 'pv', k = buildSticker(f.v._L, f.v, 1200), c = pv ? mkc(1080, 1080) : mkc(2400, Math.round(2400 * PAPER.h / PAPER.w));
        pv ? pvTo(c, k) : sheetTo(c, f.v._L, k);
        const png = await toBlob(c); f.thumb = URL.createObjectURL(png);
        /* preview page 7.5 in square; sheet page is the real 13 x 19 in */
        f.file = CAN_PDF ? new File([pdfDoc([{pw: pv ? 540 : 936, ph: pv ? 540 : +(936 * PAPER.h / PAPER.w).toFixed(2), im: await rawIm(c)}])], f.name, {type: 'application/pdf'}) : new File([png], f.name, {type: 'image/png'});
      }
      files.forEach(f => f.url = URL.createObjectURL(f.file)); OF = files;
      $('#files').innerHTML = files.map(f => `<a class="tile" href="${f.url}" download="${esc(f.name)}" title="${t('download')} ${esc(f.name)}">${f.thumb ? `<img src="${f.thumb}" alt="">` : '<div class="ph">PDF</div>'}<span>${esc(f.name)}</span></a>`).join('');
      const all = files.map(f => f.file), canShare = !!(navigator.canShare && navigator.canShare({files: all}));
      $('#share').hidden = !canShare; $('#dl').disabled = false;
      $('#sharehint').textContent = t(canShare ? 'hintShare' : 'hintDl') + t(CAN_PDF ? 'hintPdf' : 'hintNoPdf');
    }
    function shareFiles() {
      if (!OF.length) return;
      navigator.share({files: OF.map(f => f.file), title: t('m').shareTitle, text: t('m').shareText}).catch(e => {if (e.name !== 'AbortError') $('#sharehint').textContent = t('shareFail')});
    }
    function downloadAll() {OF.forEach((f, i) => setTimeout(() => {const a = document.createElement('a'); a.href = f.url; a.download = f.name; document.body.appendChild(a); a.click(); a.remove()}, i * 300))}
    document.addEventListener('keydown', e => {if (e.key === 'Escape' && $('#ov').classList.contains('flex')) $('#ov').classList.replace('flex', 'hidden')});
    /* language */
    function showPicked(el, v) {
      const n = (a, f) => a.length ? `${t('selected')} ${a.map(x => x.name).join(', ')}` : '';
      el.querySelector('.lnames').textContent = n(v.logo ? [v.logo] : []); el.querySelector('.rnames').textContent = n(v.refs || []);
    }
    function applyStatic() {
      document.documentElement.lang = LANG; document.title = t('docTitle');
      document.querySelectorAll('[data-t]').forEach(el => el.textContent = t(el.dataset.t));
      $('#langs').setAttribute('aria-label', t('langLabel'));
      document.querySelectorAll('[data-lang]').forEach(b => {const on = b.dataset.lang === LANG; b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on)});
      paintTheme();
    }
    function setLang(l) {
      if (l === LANG) return; LANG = l; try {localStorage.setItem('lang', l)} catch (e) {}
      if ($('#ov').classList.contains('flex')) $('#ov').classList.replace('flex', 'hidden');
      /* rebuild every variation in the new language, keeping what the customer entered */
      $('#vars').innerHTML = V.map(varHTML).join('');
      document.querySelectorAll('.var').forEach(el => {
        const v = vOf(el); el.querySelectorAll('[data-f]').forEach(i => i.value = v.d[i.dataset.f] || '');
        el.querySelector('.fname').textContent = v.file || ''; showPicked(el, v);
      });
      applyStatic(); renderRight(); renumber(); update();
    }
    /* theme: follows the device until the customer picks one */
    const isDark = () => (document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark';
    function paintTheme() {
      const d = isDark(), b = $('#theme');
      b.innerHTML = d ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>' : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
      b.setAttribute('aria-label', t(d ? 'toLight' : 'toDark')); b.title = b.getAttribute('aria-label');
    }
    function toggleTheme() {
      const th = isDark() ? 'light' : 'dark'; document.documentElement.dataset.theme = th;
      try {localStorage.setItem('theme', th)} catch (e) {}
      paintTheme();
    }
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', paintTheme);
    /* phones: the bottom bar slides away once the full Order section at the bottom of the page is on screen */
    if ('IntersectionObserver' in window) new IntersectionObserver(es => $('#mbar').classList.toggle('off', es[0].isIntersecting)).observe($('#ordersec'));
    applyStatic();
    addVar(true); document.fonts && document.fonts.ready.then(update);