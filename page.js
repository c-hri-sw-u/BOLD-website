{
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], { GRADES, draw, smooth, beside, ready } = Crayon;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement, MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
  const css = (name, el = root) => { const e = document.createElement('i'); e.style.color = `var(${name})`; el.append(e); const c = getComputedStyle(e).color; e.remove(); return c; };
  let ink, soft, page, plant, faint, dark;
  const colours = () => { [ink, soft, page, plant, faint] = ['--ink', '--soft', '--page', '--plant', '--faint'].map((n) => css(n)); dark = page === 'rgb(0, 0, 0)'; root.classList.toggle('isdark', dark); };
  colours();
  const days = DATA.days.map(([date, gym, min, go]) => ({ date, gym, min, go: go.split(' ').filter(Boolean).map((g) => ({ v: +g[0], how: g[1] })) })), byDate = new Map(days.map((d) => [d.date, d]));
  const key = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, LAST = new Date(2026, 11, 25);
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  // Runs `step` with 0 to 1 over `ms`, once `el` is in sight; without motion it is drawn whole at once
  const play = (el, ms, step) => {
    step(1); if (calm) return; let on = false;
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting || on) return; on = true; io.disconnect(); const t0 = performance.now(), go = (t) => { const k = Math.min(1, (t - t0) / ms); step(k); if (k < 1) requestAnimationFrame(go); }; requestAnimationFrame(go); }, { threshold: 0.25 });
    io.observe(el);
  };
  const out = (t) => 1 - (1 - Math.max(0, Math.min(1, t))) ** 3;

  // ---------- first screen: today's column is the visitor's ----------
  const mine = [{ v: 3, how: 's', at: -1e9 }], canvas = $('#days'), number = $('#number'); let cheer = 0, begun = 0, painting = false;
  const twoWeeks = () => { const n = innerWidth < 760 ? 7 : 14; return Array.from({ length: n }, (_, i) => { const back = n - 1 - i, now = new Date(), d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - back), was = new Date(2026, 11, 25 - back); return { d, back, go: back ? byDate.get(key(was))?.go || [] : mine }; }); };
  function hero(now) {
    const all = twoWeeks(), small = innerWidth < 760;
    draw(canvas, (w, W, H) => {
      const c = w.c, foot = H - 62, gut = parseFloat(getComputedStyle($('.tap')).paddingLeft), left = gut + (small ? 22 : 34), step = (W - left - gut - (small ? 14 : 34)) / all.length, tall = foot - (small ? 26 : 34), rise = (v) => tall * (0.2 + v * 0.8 / 6), fat = small ? 5.6 : 8.6, R = small ? 12.5 : 19;
      c.font = '600 15px Instrument'; c.textBaseline = 'middle';
      all.forEach(({ d, back, go }, i) => {
        const x = left + step * (i + 0.5), today = !back, some = today ? go.slice(-9) : [...go].sort((a, b) => b.v - a.v || (a.how === 'n') - (b.how === 'n')).slice(0, small ? 3 : 4).sort((a, b) => a.v - b.v);
        w.next = Crayon.shake(d.getDate() + 5);
        if (!some.length) w.line([[x - 13, foot - 3], [x, foot - 5], [x + 13, foot - 3 + w.next()]], faint, 4);
        some.forEach((g, n) => {
          const from = today ? g.at : begun + i * 70 + n * 60, k = calm ? 1 : out((now - from) / 620); if (k <= 0) return;
          const m = n - (some.length - 1) / 2, spread = small ? 5 : 8, lx = x + m * spread * 0.8, ex = lx + m * spread * (some.length > 5 ? 1.1 : 1.8), up = rise(g.v), colour = GRADES[g.v];
          w.line([[lx, foot], [lx + m * 2 + w.next(2), foot - up * 0.35], [ex - m * 4 + w.next(4), foot - up * 0.7], [ex, foot - up + R]], colour, fat, k);
          if (k > 0.8) { const z = R * Math.min(1, (k - 0.8) * 6); if (g.how === 'n') w.cross(ex, foot - up, z * 0.52, ink, fat * 0.7); else if (g.how === 'f') w.bolt(ex, foot - up, z, colour, fat * 0.8); else w.star(ex, foot - up, z, colour, fat * 0.8); }
        });
        const more = go.length - some.length;
        if (today) { const jump = now - cheer < 900, s = small ? 0.62 : 1; w.climber(jump ? 'top' : 'stand', 'leftFoot', x + (small ? 15 : 34), foot - (jump ? Math.abs(Math.sin((now - cheer) / 900 * Math.PI * 2)) * 14 : 0), s, ink, page); }
      });
    }, { seed: 3, gaps: small ? 1 : 1.35 });
    // Words go over the wax, without gaps
    const c = canvas.getContext('2d'), z = canvas.width / canvas.clientWidth, W = canvas.clientWidth, H = canvas.clientHeight, foot = H - 62, gut = parseFloat(getComputedStyle($('.tap')).paddingLeft), left = gut + (small ? 22 : 34), step = (W - left - gut - (small ? 14 : 34)) / all.length, tall = foot - (small ? 26 : 34);
    c.setTransform(z, 0, 0, z, 0, 0); c.textBaseline = 'middle'; c.font = '600 15px Instrument, sans-serif'; c.textAlign = 'left'; c.fillStyle = soft;
    if (small || W > 1000) for (let v = 0; v < 7; v += 1) { const y = foot - tall * (0.2 + v * 0.8 / 6); c.fillText('V' + v, small ? gut - 6 : gut, y); }
    c.textAlign = 'center';
    all.forEach(({ d, back, go }, i) => {
      const x = left + step * (i + 0.5); if (!back) { c.fillStyle = ink; c.beginPath(); c.arc(x, foot + 21, 15, 0, 7); c.fill(); }
      c.font = '600 16px Instrument, sans-serif'; c.fillStyle = back ? (go.length ? ink : soft) : page; c.fillText(d.getDate(), x, foot + 22); c.font = '600 13px Instrument, sans-serif'; c.fillStyle = soft; c.fillText(back ? 'SMTWTFS'[d.getDay()] : 'Today', x, foot + 47);
    });
  }
  const total = () => { let n = 0; for (let b = 1; b < 14; b++) n += (byDate.get(key(new Date(2026, 11, 25 - b)))?.go.length || 0); return n + mine.length; };
  const count = () => { const n = total(); number.setAttribute('aria-label', n); draw(number, (w, W, H) => { const m = document.createElement('canvas').getContext('2d'), long = (h) => new Crayon.Wax(m, 1).word(String(n), 0, 0, h, '#000'), full = H - 6, h = full * Math.min(1, (W - 20) / long(full)), wide = long(h); w.word(String(n), innerWidth < 760 ? 2 : W - wide - 9, H - h - 3, h, ink); }, { gaps: innerWidth < 760 ? 1 : 1.6 }); };
  const run = () => { if (painting) return; painting = true; const go = (t) => { hero(t); if (t - begun < 1900 || t - cheer < 1000 || mine.some((m) => t - m.at < 800)) requestAnimationFrame(go); else { painting = false; hero(t); } }; requestAnimationFrame(go); };
  const marks = () => { $$('#grades button').forEach((b, v) => b.classList.toggle('on', mine.some((m) => m.v === v))); $('#undo').hidden = !mine.length; };
  $('#grades').innerHTML = GRADES.map((_, v) => `<button type="button" aria-label="Add a V${v}">V${v}<canvas></canvas></button>`).join('');
  $$('#grades button').forEach((b, v) => b.addEventListener('click', () => { mine.push({ v, how: 's', at: performance.now() }); cheer = performance.now() + 350; marks(); count(); run(); }));
  $('#undo').addEventListener('click', () => { mine.pop(); marks(); count(); run(); });

  // ---------- stats ----------
  let month = 11, pressed = '2026-12-25';
  const year = (k = 1) => draw($('#year'), (w, W, H) => {
    const step = W / 12, foot = H - 4, man = innerWidth < 760 ? 62 : 104, most = Math.max(...DATA.months.map((m) => m.length)), h = (foot - man - 8) / most;
    DATA.months.forEach((grades, m) => {
      const x = step * (m + 0.5), l = step * 0.4 - h * 0.33, n = Math.round(grades.length * out(k * 1.7 - m * 0.06)); w.next = Crayon.shake(m + 3);
      grades.slice(0, n).forEach((g, i) => { const y = foot - (i + 0.5) * h, s = Math.min(1.3, h * 0.11); w.poly([[x - l + w.next(2), y + w.next(s) + s], [x + w.next(), y + w.next(s)], [x + l + w.next(2), y + w.next(s) - s]], GRADES[g], h * 0.66); });
      if (m === month) w.climber('top', 'leftFoot', x - man * 0.18, foot - n * h - 1, man / 106, ink);
    });
  }, { seed: 4, gaps: innerWidth < 760 ? 1 : 1.35 });
  const tell = () => { const g = DATA.months[month], hard = Math.max(...g); $('#told').textContent = `${plural(g.length, 'climb')} in ${new Date(2026, month).toLocaleString('en', { month: 'long' })}, up to V${hard}`; $$('#months button').forEach((b, m) => b.setAttribute('aria-pressed', m === month)); };
  $('#months').innerHTML = MONTHS.map((m) => `<button type="button" aria-label="${m}"><span>${m[0]}<em>${m.slice(1)}</em></span></button>`).join('');
  $$('#months button').forEach((b, m) => b.addEventListener('click', () => { month = m; tell(); year(); }));
  $('#year').addEventListener('click', (e) => { month = Math.min(11, Math.floor(e.offsetX / $('#year').clientWidth * 12)); tell(); year(); });

  const lead = new Date(2026, 11, 1).getDay();
  $('#calendar').innerHTML = [...'SMTWTFS'].map((d) => `<i>${d}</i>`).join('') + '<span></span>'.repeat(lead) + Array.from({ length: 31 }, (_, i) => `<button type="button" data-day="${i + 1}" ${byDate.has(`2026-12-${String(i + 1).padStart(2, '0')}`) ? '' : 'disabled'}><canvas></canvas><b>${i + 1}</b></button>`).join('');
  const dayButtons = $$('#calendar button'), of = (b) => byDate.get(`2026-12-${b.dataset.day.padStart(2, '0')}`);
  const calendar = () => dayButtons.forEach((b) => { const d = of(b); if (!d) return; const sent = d.go.filter((g) => g.how !== 'n'), hard = Math.max(-1, ...sent.map((g) => g.v)); draw(b.firstChild, (w, W, H) => { if (hard >= 0) w.burst(W / 2, H / 2, Math.min(W, H) * (0.37 + hard * 0.012), GRADES[hard], 3.4, 8 + hard); else w.line([[W / 2 - 10, H / 2 + 14], [W / 2, H / 2 + 15.5], [W / 2 + 11, H / 2 + 13.5]], ink, 3.4); }, { seed: +b.dataset.day + 8 }); });
  const tellDay = () => { dayButtons.forEach((b) => b.setAttribute('aria-pressed', of(b)?.date === pressed)); const d = byDate.get(pressed), n = {}; d.go.forEach((g) => { const k = `V${g.v}${g.how === 'n' ? ' not yet' : ''}`; n[k] = (n[k] || 0) + 1; }); $('#daytold').textContent = `December ${+pressed.slice(8)}, ${d.gym}: ${Object.entries(n).map(([k, c]) => `${c}\u00a0×\u00a0${k.replaceAll(" ", "\u00a0")}`).join(', ')}`; };
  dayButtons.forEach((b) => b.addEventListener('click', () => { pressed = of(b).date; tellDay(); }));

  const sums = GRADES.map((_, v) => DATA.months.flat().filter((g) => g === v).length), top = Math.max(...sums);
  $('#mostly').textContent = `Mostly V${sums.indexOf(top)}`;
  $('#spread').innerHTML = sums.map((n, v) => `<div>V${v}<canvas aria-hidden="true"></canvas><span>${n}</span></div>`).reverse().join('');
  const spread = (k = 1) => $$('#spread canvas').forEach((c, i) => { const v = 6 - i, n = Math.ceil(sums[v] / 5), all = Math.ceil(top / 5); draw(c, (w, W, H) => { const p = Math.min(16, W / all); for (let j = 0; j < Math.round(n * out(k * 1.4 - i * 0.06)); j++) { const x = (j + 0.5) * p; w.poly([[x + 2 + w.next(), 4 + w.next()], [x + w.next(0.8), H / 2], [x - 2 + w.next(), H - 4 + w.next()]], GRADES[v], p * 0.54); } }, { seed: v + 5 }); });

  // ---------- the rope from the app's first page, with gear on it, on the way to the collection ----------
  const HANG = ['draw', 'shoes', 'tape', 'bag', 'brush', 'carabiner'], DROP = [6, 24, 48, 14, 36, 6];
  function gear(w, what, drop, c) {
    const y = drop > 10 ? drop : 0, put = (q, x, y, a, wide) => w.shape(q, x, y, a, c, wide), ring = (x, y, rx, ry, wide) => put(Array.from({ length: 13 }, (_, i) => [Math.cos(i / 6 * Math.PI) * rx, Math.sin(i / 6 * Math.PI) * ry]), x, y, 0, wide);
    const carabiner = (x, y, k, a) => { put([[0, 0], [7, 2], [9, 9], [6, 22], [0, 26], [-6, 23], [-8, 10], [-6, 2], [0, 0]].map(([p, q]) => [p * k, q * k]), x, y, a, 3.2); put([[8.5, 9], [7.5, 16], [6, 22]].map(([p, q]) => [p * k, q * k]), x, y, a, 5); };
    if (y) w.poly([[0, 0], [1, y]], c, 2);
    if (what === 'carabiner') carabiner(0, y, 1.35, 0.1);
    else if (what === 'tape') { ring(1, y + 13, 13, 13, 3.2); ring(1, y + 13, 6.5, 6.5, 2.8); }
    else if (what === 'draw') { carabiner(0, y, 0.95, 0); w.poly([[-1, y + 26], [-1, y + 52]], c, 7); carabiner(-1, y + 50, 0.95, 0.12); }
    else if (what === 'brush') { put([[-4, 0], [-5, 30], [-6, 52], [0, 56], [6, 52], [5, 30], [4, 0], [-4, 0]], 1, y, 0, 3); for (let i = 0; i < 5; i++) w.poly([[8, y + 32 + i * 5], [15, y + 32 + i * 5]], c, 2.2); }
    else if (what === 'bag') { put([[-13, 18], [-15, 34], [-12, 50], [0, 54], [12, 50], [15, 34], [13, 18]], 0, y, 0, 3.2); ring(0, y + 18, 13, 4.5, 3); put([[-12, 17], [-6, 5], [0, 0], [6, 5], [12, 17]], 0, y, 0, 2.6); put([[-14, 36], [0, 39], [14, 36]], 0, y, 0, 2.4); }
    else { put([[-5, 12], [0, 0], [7, 16]], 0, y, 0, 2.2); [[-6, 12, 0.16], [7, 17, -0.1]].forEach(([dx, dy, a]) => { put([[0, 0], [5, 3], [6, 16], [9, 28], [8, 42], [2, 50], [-4, 46], [-5, 34], [-4, 18], [-5, 4], [0, 0]], dx, y + dy, a, 3); put([[-4, 20], [1, 23], [6, 20]], dx, y + dy, a, 2.4); }); }
  }
  // It swings a little when it comes into sight, and then hangs still
  const rope = (k = 1) => draw($('#rope'), (w, W, H) => {
    const small = innerWidth < 760, z = small ? 1.15 : 1.75, n = Math.max(5, Math.round(W / (small ? 74 : 128))), step = W / n, sag = small ? 26 : 62, line = (x) => 6 + Math.sin(x / W * Math.PI) * sag + Math.abs(Math.sin(x / step * Math.PI)) * 9;
    w.stroke(Array.from({ length: n * 9 + 1 }, (_, i) => { const x = W * i / (n * 9); return [x, line(x)]; }), plant, 3.4 * z);
    for (let i = 0; i < n; i++) { const x = step * (i + 0.5), c = w.c; w.next = Crayon.shake(i + 3); c.save(); c.translate(x, line(x)); c.rotate(Math.sin(k * 15 + i * 0.9) * 0.2 * (1 - k) ** 2); c.scale(z, z); gear(w, HANG[i % 6], DROP[i % 6], plant); c.restore(); }
  }, { seed: 4, gaps: 1.35 });

  // ---------- collection ----------
  const wall = (n) => ({ wall: n }), free = (file, name, about, sign, w) => ({ file: file + '.webp', name, about, sign, free: true, w }), place = (file, name, about, sign) => ({ file: file + '.jpg', name, about, sign });
  const THINGS = [free('shoes-1', 'Anasazi Pro', 'Five Ten · Size 42', 'shoe'), wall('purple'), free('bag', 'Chalk bags', 'Since Aug 2025', 'gear', '79.5%'), place('gym-1', 'Boulder Hall', '6 routes', 'gym'), free('draw', 'Long draw', 'Since Jun 2026', 'gear'), wall('yellow'), free('shoes-3', 'Quechua', 'Size 42.5', 'shoe'), place('rocks', 'Boulder piles', 'Joshua Tree', 'peaks'), wall('orange'), free('rack', 'Quickdraws', 'Since Oct 2026', 'gear', '87.5%'), wall('moss'), free('rope', 'Rope', 'Since Jan 2025', 'gear'), wall('ruby'), free('shoes-2', 'Rock Empire', 'Size 41.5', 'shoe')];
  const SIZE = { 'bag.webp': [428, 617], 'draw.webp': [548, 192], 'gym-1.jpg': [900, 675], 'rack.webp': [499, 448], 'rocks.jpg': [492, 364], 'rope.webp': [464, 254], 'shoes-1.webp': [499, 474], 'shoes-2.webp': [493, 422], 'shoes-3.webp': [493, 338] }; // so that the page has its full height before the pictures are here
  const SIGNS = { // the app's small drawings left of a name, on a field of 24
    shoe: [[[3, 6], [4, 17], [21, 18], [21, 14.5], [13, 11.5], [10, 6.5], [7, 9], [3, 6]]], gear: [[[9, 3], [16, 4], [17, 12], [13, 21], [7, 19], [7, 9], [9, 3]], [[15.4, 9], [11.5, 16]]], peaks: [[[2, 19], [9, 6], [13.5, 14], [16, 10], [22, 19], [2, 19]]],
    gym: [[[4, 20], [4, 9], [12, 3.5], [20, 9], [20, 20], [4, 20]], [[9, 11], [9.2, 11.1]], [[14.5, 13.5], [14.6, 13.6]], [[10, 16], [10.1, 16.1]]], board: [[[5, 3], [19, 4], [19, 21], [5, 20], [5, 3]], [[9, 17], [14, 13], [10, 10], [15, 7]]] };
  const tile = (t, i) => t.wall ? (() => { const r = DATA.routes[t.wall], sent = r.tries.at(-1) === 'top'; return `<figure class="thing"><div class="pic"><div class="wall" style="--w:${Math.round(Math.min(82, 100 * r.ratio))}%;aspect-ratio:${r.ratio}" data-wall="${t.wall}"><canvas class="edge"></canvas><img alt="A climbing wall in grey with one route in colour" loading="lazy"><canvas class="low"></canvas><img class="cut" alt="" loading="lazy"><canvas class="high"></canvas></div></div><figcaption><div class="name"><canvas data-kind="board"></canvas>V${r.v}<canvas data-end="${sent ? 'star' : 'cross'}" data-v="${r.v}"></canvas></div><small>${sent ? 'Sent' : 'Not yet'} · ${MONTHS[+r.day.slice(5, 7) - 1]} ${+r.day.slice(8)}</small></figcaption></figure>`; })()
    : `<figure class="thing ${t.free ? 'free' : 'place'}"><div class="pic" style="${t.w ? `--w:${t.w}` : ''}"><img src="img/things/${t.file}" alt="${t.name}" width="${SIZE[t.file][0]}" height="${SIZE[t.file][1]}" loading="lazy"></div><figcaption><div class="name"><canvas data-kind="${t.sign}"></canvas>${t.name}</div><small>${t.about}</small></figcaption></figure>`;
  let columns = 0;
  function shelf() {
    const n = innerWidth < 760 ? 2 : innerWidth < 1100 ? 3 : 4; if (n === columns) return; columns = n;
    const cols = Array.from({ length: n }, () => []), tall = Array(n).fill(0), high = (t) => t.wall ? 0.8 * 1.0 / DATA.routes[t.wall].ratio * Math.min(0.82, DATA.routes[t.wall].ratio) + 0.35 : { 'bag.webp': 1.07, 'draw.webp': 0.26, 'rope.webp': 0.45, 'rack.webp': 0.71 }[t.file] || 0.75;
    // Four columns are laid by hand, so that they end at about the same height
    if (n === 4) [[0, 8, 4, 6], [1, 7, 12], [2, 13, 9, 11], [3, 5, 10]].forEach((c, i) => c.forEach((t) => cols[i].push(tile(THINGS[t], t))));
    else THINGS.forEach((t, i) => { const c = tall.indexOf(Math.min(...tall)); cols[c].push(tile(t, i)); tall[c] += high(t) + 0.4; });
    $('#shelf').innerHTML = cols.map((c) => `<div>${c.join('')}</div>`).join(''); signs(); walls();
  }
  const signs = () => {
    $$('#shelf [data-kind]').forEach((c) => draw(c, (w, W) => SIGNS[c.dataset.kind].forEach((l) => w.poly(l.map(([x, y]) => [x * W / 24, y * W / 24]), ink, l.length === 2 && Math.abs(l[0][0] - l[1][0]) < 1 ? 2.4 : 1.7)), { gaps: 0.6 }));
    $$('#shelf [data-end]').forEach((c) => draw(c, (w, W) => (c.dataset.end === 'star' ? w.star(W / 2, W / 2 + 1, W * 0.44, GRADES[c.dataset.v], W * 0.14) : w.cross(W / 2, W / 2, W * 0.34, ink, W * 0.14)), { seed: 3, gaps: 0.8 }));
    $$('[data-sign]').forEach((c) => draw(c, (w, W) => { const p = GRADES[3]; if (c.dataset.sign === 'star') w.star(W / 2, W / 2 + 1, 12, p, 4.4); else if (c.dataset.sign === 'cross') w.cross(W / 2, W / 2, 8, '#f3f3f1', 4.6); else w.line([[8, 28], [6, 20], [20, 13], [22, 3]], p, 5); }, { seed: 3 }));
  };
  // The way through the holds, low to high, as the app works it out
  function climb(spots, W, H, foot) {
    const all = Object.entries(spots).filter(([id]) => id !== 'floor').map(([id, [x, y]]) => ({ id, p: [x * W, y * H] })).sort((a, b) => b.p[1] - a.p[1]), low = all[0], tall = low.p[1] - all.at(-1).p[1], left = all.slice(1), order = [low], mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    while (left.length) { const last = order.at(-1).p; let best = 0, far = 1e9; left.forEach((h, i) => { if (i === 0 || left[0].p[1] - h.p[1] < tall * 0.09) { const d = Math.hypot(h.p[0] - last[0], h.p[1] - last[1]); if (d < far) { far = d; best = i; } } }); order.push(left.splice(best, 1)[0]); }
    const knots = [[low.p[0], foot], ...order.map((h, i) => i === order.length - 1 ? h.p : mix(mix(order[Math.max(0, i - 1)].p, order[i + 1].p, 0.5), h.p, 0.72))]; let q = smooth(knots, 16); const at = {}; order.forEach((h, i) => { at[h.id] = Math.min(q.length - 1, (i + 1) * 16); });
    for (let n = 0; n < 14; n++) { const was = q; q = q.map((p, i) => i && i < q.length - 1 ? mix(p, mix(was[i - 1], was[i + 1], 0.5), 0.6) : p); }
    return { line: q, at };
  }
  const walls = () => $$('[data-wall]').forEach((el) => {
    const r = DATA.routes[el.dataset.wall], [a, b] = el.querySelectorAll('img'), base = `img/walls/${el.dataset.wall}`, W = el.clientWidth, H = W / r.ratio, mode = dark ? 'dark' : 'light'; if (!W) return;
    a.src = `${base}-url-${mode}.webp`; b.src = `${base}-cut-${mode}.webp`;
    const { line, at } = climb(r.spots, W, H, (r.spots.floor?.[1] || 0.95) * H), w0 = Math.max(4, H * 0.019), R = H * 0.062, colour = GRADES[r.v], pad = [W * 0.16, H * 0.16], n = r.tries.length;
    const tries = r.tries.map((t, k) => ({ t, q: beside(t === 'top' ? line : line.slice(0, at[t] + 1), () => (k - (n - 1) / 2) * w0 * 1.45, 2) })), peak = (q) => { const p = q.at(-1); return [Math.min(W + pad[0] - R * 1.2, p[0] + H * 0.085), Math.max(-pad[1] + R * 1.2, p[1] - H * 0.125)]; };
    draw(el.querySelector('.low'), (w) => { w.c.translate(...pad); tries.forEach(({ t, q }) => { if (t === 'top') { const p = q.at(-1), e = peak(q); q = q.concat(smooth([p, [p[0] + H * 0.018, p[1] - H * 0.05], [e[0] - R * 0.45, e[1] + R * 0.95]], 8).slice(1)); } w.stroke(q, colour, w0); }); }, { seed: 5 });
    draw(el.querySelector('.high'), (w) => { w.c.translate(...pad); tries.forEach(({ t, q }) => { if (t === 'top') w.star(...peak(q), R, colour, w0); else { const p = q.at(-1); w.cross(...p, w0 * 1.25, page, w0 * 0.8 + 3.5); w.cross(...p, w0 * 1.25, ink, w0 * 0.8); } }); }, { seed: 6 });
    const cut = () => edge(el, W, H, pad); if (a.complete) cut(); a.onload = cut;
  });
  // The white edge of a sticker: everything that is on the wall, laid round in a ring and filled white
  function edge(el, W, H, pad) {
    const [under, low, high] = el.querySelectorAll('canvas'), wall = el.querySelector('img'); if (!wall.naturalWidth) return;
    const z = low.width / (W + 2 * pad[0]), r = el.parentNode.clientWidth * 0.031 * z, flat = document.createElement('canvas'), f = flat.getContext('2d'), c = under.getContext('2d');
    under.width = flat.width = low.width; under.height = flat.height = low.height;
    f.drawImage(low, 0, 0); f.drawImage(high, 0, 0); f.drawImage(wall, pad[0] * z, pad[1] * z, W * z, H * z);
    f.globalCompositeOperation = 'source-in'; f.fillStyle = '#fff'; f.fillRect(0, 0, flat.width, flat.height);
    for (const [n, k] of [[40, 1], [16, 0.5], [1, 0]]) for (let i = 0; i < n; i++) c.drawImage(flat, Math.cos(i / n * 2 * Math.PI) * r * k, Math.sin(i / n * 2 * Math.PI) * r * k);
  }

  // ---------- the wall that turns: seventeen pictures from the app's own 3D page, 23 degrees to each side ----------
  const turn = $('#turn'), shot = turn.querySelector('img'), N = 17, frames = Array.from({ length: N }, (_, i) => `img/turn/${String(i).padStart(2, '0')}.webp`); let at = 8, held = null, moved = false;
  const show = (v) => { at = Math.max(0, Math.min(N - 1, v)); const i = Math.round(at); if (shot.dataset.i !== String(i)) { shot.dataset.i = i; shot.src = frames[i]; turn.setAttribute('aria-valuenow', Math.round((i - 8) * 2.9)); } };
  show(8);
  const near = new IntersectionObserver(async ([e]) => {
    if (!e.isIntersecting) return; near.disconnect();
    await Promise.all(frames.map((f) => { const i = new Image(); i.src = f; return i.decode().catch(() => {}); }));
    if (calm) return; const t0 = performance.now(), sway = (t) => { if (moved) return; const s = (t - t0) / 1000; show(8 + Math.sin(s * 0.9) * 7 * Math.min(1, s)); if (s < 7) requestAnimationFrame(sway); }; requestAnimationFrame(sway);
  }, { rootMargin: '300px' }); near.observe(turn);
  turn.addEventListener('pointerdown', (e) => { held = { x: e.clientX, at }; moved = true; turn.classList.add('moved'); turn.setPointerCapture(e.pointerId); });
  turn.addEventListener('pointermove', (e) => { if (held) show(held.at - (e.clientX - held.x) / turn.clientWidth * 22); });
  for (const n of ['pointerup', 'pointercancel']) turn.addEventListener(n, () => { held = null; });
  turn.addEventListener('keydown', (e) => { const d = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (d) { e.preventDefault(); moved = true; turn.classList.add('moved'); show(Math.round(at) + d); } });

  // ---------- phones, the word, the flowers ----------
  // ---------- planned: Health and an assistant ----------
  // The week in crayon: days with their climbs, and one line that comes from the watch's workout and rings today
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const WEEK = [21, 22, 23, 24, 25, 26, 27], TODAY = 4;
  const checkin = (k = 1) => {
    const el = $('#checkin'), small = innerWidth < 760, words = [];
    draw(el, (w, W, H) => {
      const step = W / 7, tall = Math.min(step * 0.31, 42), row = H - (small ? 62 : 108), fat = small ? 5 : 8.5, r = Math.min(step * 0.47, 58), up = Math.min(18, step * 0.2), m = document.createElement('canvas').getContext('2d');
      WEEK.forEach((d, i) => {
        const x = step * (i + 0.5), go = byDate.get(`2026-12-${d}`)?.go, long = new Crayon.Wax(m, 1).word(String(d), 0, 0, tall, '#000');
        w.word(String(d), x - long / 2, row - tall / 2, tall, i === TODAY || go ? ink : faint);
        words.push([DAYS[i], x, row + r + (small ? 18 : 28)]);
        if (go && i !== TODAY) go.map((g) => g.v).sort().forEach((v, j) => { const y = row - r - (small ? 6 : 10) - j * Math.max(up, 10), a = step * 0.28; w.line([[x - a, y + w.next(1.5)], [x, y + w.next(1.5)], [x + a, y + w.next(1.5)]], GRADES[v], Math.min(8.5, Math.max(up, 10) * 0.5)); });
      });
      const X = step * (TODAY + 0.5), ring = Array.from({ length: 11 }, (_, i) => { const t = -Math.PI * 0.62 + i / 10 * Math.PI * 2.16, q = r * (1 + i * 0.012); return [X + Math.cos(t) * q * 1.04, row + Math.sin(t) * q]; });
      const start = small ? [[step * 1.1, 0], [step * 1.5, H * 0.09], [step * 3.1, H * 0.06], [step * 4, H * 0.2], [step * 3.9, H * 0.42]] : [[W * 0.8, 0], [W * 0.815, H * 0.1], [W * 0.76, H * 0.18], [W * 0.66, H * 0.16], [W * 0.59, H * 0.24], [W * 0.585, H * 0.38]];
      w.stroke(smooth([...start, ...ring], 16), ink, fat, out(k));
      words.push([small ? '2 h' : 'Checked in, 2 h', small ? X : X + r * 0.85, row - r * (small ? 1 : 0.86) - (small ? 14 : 0), k > 0.85 ? ink : '#0000', small ? 'left' : 'left']);
    }, { seed: 9, gaps: small ? 1 : 1.35 });
    const c = el.getContext('2d'), z = el.width / el.clientWidth, W = el.clientWidth; c.setTransform(z, 0, 0, z, 0, 0); c.font = `600 ${small ? 13 : 16}px Instrument, sans-serif`; c.textBaseline = 'middle';
    words.forEach(([t, x, y, colour, side]) => { c.fillStyle = colour || soft; c.textAlign = side || 'center'; c.fillText(t, side ? x + (small ? 2 : 8) : x, y); });
  };
  const dabs = () => $$('#grades canvas').forEach((c, v) => draw(c, (w, W, H) => w.line([[4, H / 2 + 0.8], [W / 2, H / 2], [W - 4, H / 2 - 0.8]], GRADES[v], 4.6), { seed: v + 2, gaps: 0.7 }));
  const cords = () => $$('.cord').forEach((c, i) => draw(c, (w, W, H) => w.line([[5, H * 0.55], [W * 0.28, H * 0.2], [W * 0.62, H * 0.82], [W - 5, H * 0.42]], ink, 4.6), { seed: i + 4 }));

  // Asking one's own AI: what it reads in BOLD, what it says, and what to do. Numbers are counted from data.js.
  const weeks = {}; DATA.days.forEach(([d, , , c]) => { const t = new Date(d + 'T12:00Z'); t.setUTCDate(t.getUTCDate() - (t.getUTCDay() + 6) % 7); (weeks[t.toISOString().slice(0, 10)] ??= []).push(...c.split(' ').map((g) => +g[0])); });
  const hard = (a, b) => Object.values(weeks).slice(a, b).flat().filter((g) => g > 3).length;
  const asks = [
    ['How do I finally get that V6?', 'Read your two V6 days', 'Go at it fresh. You tried it on December 12 and 14, both times on a day with six or seven climbs.',
      [['Monday', 'Five easy climbs, V1 and V2.'], ['Tuesday to Friday', 'Rest.'], ['Saturday', 'Warm up, then three good tries with long rests between them. Stop there, sent or not.']]],
    ['Am I overdoing it?', 'Read your last six weeks', 'You are close to it. Your days stayed the same, but the climbs got much harder.',
      [['Hard climbs', `${hard(-2)} at V4 or above in two weeks, against ${hard(-4, -2)} in the two before.`], ['Days', 'Three a week, five weeks in a row.'], ['Next week', 'Two days, and only one of them hard.']]],
    ['My finger hurts. How do I come back?', 'Read your usual week', 'Slowly, and not yet. If it popped, swelled up or is no better in a week, see a doctor before you climb.',
      [['Now', 'Rest until everyday things stop hurting.'], ['First week back', 'V1 on big holds, about eight climbs. That is half your usual week.'], ['After that', 'One grade more each week, as long as it stays quiet.']]],
    ['Which shoes should I buy next?', 'Read your shoes and your walls', 'A softer pair with a toe that points down. Half the routes you kept are overhangs.',
      [['Keep', 'Your Anasazi Pro for slabs. It is a flat shoe, and good at that.'], ['Size', 'Your pairs run from 41.5 to 42.5, so try them on in a shop.']]],
  ];
  const ask = (n) => {
    const [q, read, first, list] = asks[n]; $('#asked').textContent = q; $('#read').textContent = read; $('#first').textContent = first;
    $('#list').replaceChildren(...list.map(([k, v]) => { const li = document.createElement('li'), b = document.createElement('b'); b.textContent = k; li.append(b, v); return li; }));
    $$('#asks button').forEach((b, i) => b.setAttribute('aria-pressed', i === n));
  };
  $('#asks').innerHTML = asks.map(([q]) => `<button type="button">${q}</button>`).join('');
  $$('#asks button').forEach((b, i) => b.addEventListener('click', () => { ask(i); if (!calm) $('.reply').animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' }); })); ask(0);

  // ---------- the header goes along, and says where one is ----------
  const head = $('header'), places = $$('nav a').map((a) => [a, $(a.hash)]);
  const along = () => { const at = (e, y) => { const r = e.getBoundingClientRect(); return r.top <= y && r.bottom > y; }; head.classList.toggle('along', scrollY > 60 && $('.hero .icon').getBoundingClientRect().bottom < 60); head.classList.toggle('dusk', at($('#routes'), 30)); places.forEach(([a, s]) => (at(s, innerHeight * 0.4) ? a.setAttribute('aria-current', true) : a.removeAttribute('aria-current'))); };
  addEventListener('scroll', along, { passive: true }); along();

  // ---------- cards to share ----------
  $$('.fan').forEach((fan) => {
    const all = [...fan.children], put = (n) => all.forEach((c, i) => { c.dataset.at = (i - n + 3) % 3; c.setAttribute('aria-pressed', i === n); });
    all.forEach((c, i) => c.addEventListener('click', () => put(i))); put(0);
    // Three cards in one pile, dealt when they come into sight
    if (calm) return fan.classList.add('dealt'); const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); fan.classList.add('dealt'); } }, { threshold: 0.45 }); io.observe(fan);
  });
  // ---------- iPhone Duo, unfolding when it comes into sight; a press folds it and opens it again ----------
  const fold = $('#fold'); let open = 1, folding = 0;
  const bend = (to) => {
    const id = ++folding, from = open, t0 = performance.now(); fold.setAttribute('aria-pressed', to === 1); fold.setAttribute('aria-label', to ? 'iPhone Duo, open. Press to fold it' : 'iPhone Duo, closed. Press to open it');
    const go = (t) => { if (id !== folding) return; const k = calm ? 1 : Math.min(1, Math.max(0, (t - t0) / 1500)), e = k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2; fold.style.setProperty('--k', open = from + (to - from) * e); if (k < 1) requestAnimationFrame(go); }; requestAnimationFrame(go);
  };
  fold.addEventListener('click', () => bend(fold.getAttribute('aria-pressed') === 'true' ? 0 : 1));
  if (!calm) { fold.style.setProperty('--k', open = 0); const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); const id = folding; setTimeout(() => { if (id === folding) bend(1); }, 600); }, { threshold: 0.55 }); io.observe(fold); }
  $$('[data-shot]').forEach((f) => { const n = f.dataset.shot; f.innerHTML = `<img class="light" loading="lazy" src="img/shots/${n}-light.webp" alt="${f.dataset.alt}"><img class="dark" loading="lazy" src="img/shots/${n}-dark.webp" alt="${f.dataset.alt}">`; });
  const word = () => draw($('#word'), (w, W, H) => { const m = document.createElement('canvas').getContext('2d'), wide = new Crayon.Wax(m, 1).word('BOLD', 0, 0, 100, '#000'), h = Math.min(H - 10, (W - 12) / wide * 100); w.word('BOLD', (W - wide * h / 100) / 2, 5, h, ink); }, { gaps: 2.2 });
  const meadow = (k = 1) => draw($('#meadow'), (w, W, H) => { const z = 1.45, n = Math.floor(W / 48), step = W / n; for (let i = 0; i < n; i++) { const g = out(k * 1.8 - Math.abs(i - (n - 1) / 2) / n); if (g <= 0) continue; w.next = Crayon.shake(i + 11); w.c.save(); w.c.translate(step * (i + 0.5), H - 5); w.c.scale(z * (0.5 + g / 2), z * g); w.plant(0, 0, [52, 74, 40, 62, 66, 46, 80, 58][i % 8], i * 5 + Math.floor(i / 6), plant); w.c.restore(); } }, { gaps: 1.3 });

  const all = () => { colours(); count(); hero(performance.now()); year(); calendar(); spread(); rope(); shelf(); signs(); walls(); checkin(); cords(); dabs(); word(); meadow(); };
  // The shelf makes the page longer, so an address like /#routes goes to its place once more, unless the reader has moved on
  let gone = false; ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach((e) => addEventListener(e, () => { gone = true; }, { once: true, passive: true }));
  marks(); tell(); tellDay();
  Promise.all([ready, document.fonts.load('600 16px Instrument'), document.fonts.load('20px Dela')]).then(() => { all(); if (location.hash && !gone) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }); root.classList.add('set'); begun = performance.now() + 150; run(); play($('#year'), 1500, year); play($('#spread'), 1100, spread); play($('#rope'), 2600, rope); play($('#checkin'), 1900, checkin); play($('#meadow'), 1300, meadow); });
  let wait, wide = innerWidth; addEventListener('resize', () => { if (innerWidth === wide) return; wide = innerWidth; clearTimeout(wait); wait = setTimeout(all, 120); });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', all);
  new MutationObserver(all).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
}
