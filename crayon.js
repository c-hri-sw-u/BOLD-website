// The app's wax crayon (Crayon.swift, Garden.swift, Art.swift) on a canvas: lines swell a little, and small gaps let the page through.
window.Crayon = (() => {
  const GRADES = ['#8d8f96', '#2f9be8', '#f7ab1b', '#8f63e6', '#f4481e', '#13a96b', '#f56aa6'];
  const grain = new Image(); const ready = new Promise((r) => { grain.onload = grain.onerror = r; }); grain.src = 'img/grain.png';

  // Repeatable uneven offsets, so a drawing shakes the same way every time
  const shake = (seed) => { let s = (seed * 7919 + 13) % 2147483647 || 7; return (k = 1) => ((s = (s * 16807) % 2147483647) / 2147483647 * 2 - 1) * k; };

  const smooth = (P, k = 12) => {
    if (P.length < 2) return P;
    const q = [], f = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
    for (let i = 0; i < P.length - 1; i++) {
      const b = P[i], c = P[i + 1], a = P[i - 1] || b, d = P[i + 2] || c;
      for (let j = 0; j < k; j++) q.push([f(a[0], b[0], c[0], d[0], j / k), f(a[1], b[1], c[1], d[1], j / k)]);
    }
    q.push(P[P.length - 1]); return q;
  };
  const beside = (q, o, reach = 1) => q.map((p, i) => {
    const a = q[Math.max(0, i - reach)], b = q[Math.min(q.length - 1, i + reach)], l = Math.max(0.001, Math.hypot(b[0] - a[0], b[1] - a[1])), z = o(i);
    return [p[0] - (b[1] - a[1]) / l * z, p[1] + (b[0] - a[0]) / l * z];
  });

  class Wax {
    constructor(c, seed) { this.c = c; this.next = shake(seed); }
    poly(q, colour, w) {
      if (q.length < 2) return; const c = this.c;
      c.strokeStyle = colour; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); q.forEach((p) => c.lineTo(p[0], p[1])); c.stroke();
    }
    // `part`: how much of the line is there yet, 0 to 1
    stroke(q, colour, w, part = 1) {
      const f = this.next(3), side = beside(q, (i) => Math.sin(i * 0.23 + f) * w * 0.17), n = Math.ceil(q.length * part);
      this.poly(q.slice(0, n), colour, w * 0.84); this.poly(side.slice(0, n), colour, w * 0.8);
    }
    line(P, colour, w, part) { this.stroke(smooth(P), colour, w, part); }
    star(x, y, r, colour, w, turn = 0.12) {
      const q = []; for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + turn + i * 4 * Math.PI / 5, k = r * (1 + this.next(0.12)); q.push([x + Math.cos(a) * k, y + Math.sin(a) * k]); }
      q[5][0] += r * 0.1; q[5][1] -= r * 0.12; this.poly(q, colour, w);
    }
    bolt(x, y, r, colour, w) { this.poly([[0.25, -1], [-0.55, 0.12], [0.06, 0.06], [-0.3, 1], [0.6, -0.22], [0.02, -0.16], [0.25, -1]].map(([a, b]) => [x + a * r, y + b * r]), colour, w); }
    cross(x, y, r, colour, w) { this.poly([[x - r, y - r * 0.8], [x + r * 0.9, y + r * 0.9]], colour, w); this.poly([[x + r * 0.8, y - r], [x - r * 0.9, y + r * 0.8]], colour, w); }
    burst(x, y, r, colour, w, n = 10, k = 0.74) {
      const q = []; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, z = r * (i % 2 ? k : 1) * (1 + this.next(0.05)); q.push([x + Math.cos(a) * z, y + Math.sin(a) * z]); }
      q.push(q[0]); this.poly(q, colour, w);
    }
    shape(q, x, y, a, colour, w) { this.line(q.map((p) => [x + p[0] * Math.cos(a) - p[1] * Math.sin(a), y + p[0] * Math.sin(a) + p[1] * Math.cos(a)]), colour, w); }
    // The flowers at the end of the app's first page
    plant(x, y, h, k, c) {
      this.line([[x - 17, y], [x, y - 1.5], [x + 17, y]], c, 3);
      if (k % 6 === 3) { [-9, -4, 1, 6, 10].forEach((d, i) => this.line([[x + d * 0.5, y], [x + d * 0.8, y - 12 - (i % 2) * 8], [x + d * 1.7, y - 20 - (i % 3) * 9]], c, 2.8)); return; }
      const lean = [4, -4, 3, 0, -3, 5][k % 6], tx = x + lean, ty = y - h, leaf = (x, y, a, l) => this.shape([[0, 0], [l * 0.35, -l * 0.24], [l, 0], [l * 0.35, l * 0.24], [0, 0]], x, y, a, c, 2.6);
      const flower = (x, y, k, n) => { const thin = n > 6 ? 3.2 : 4.4; for (let i = 0; i < n; i++) this.shape(Array.from({ length: 11 }, (_, j) => { const t = j / 10 * 2 * Math.PI; return [(10 + Math.cos(t) * 7) * k, Math.sin(t) * thin * k]; }), x, y, i / n * 2 * Math.PI + 0.2, c, 2.6); this.c.fillStyle = c; this.c.beginPath(); this.c.arc(x, y, 3.6 * k, 0, 7); this.c.fill(); };
      this.line([[x, y], [x + lean * 0.3, y - h * 0.4], [tx, ty]], c, 3); leaf(x + 1, y - h * 0.26, -0.45, 18); if (h > 45) leaf(x, y - h * 0.44, -2.7, 16);
      const kind = k % 6;
      if (kind === 0) flower(tx, ty - 10, 1, 6); else if (kind === 4) flower(tx, ty - 12, 1.15, 9); else if (kind === 5) flower(tx, ty - 9, 0.95, 5);
      else if (kind === 1) this.shape([[0, 2], [-9, -3], [-10, -18], [-4, -11], [0, -20], [4, -11], [10, -18], [9, -3], [0, 2]], tx, ty, 0, c, 3);
      else for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * Math.PI, l = 14 + (i % 2) * 3; this.poly([[tx + Math.cos(a) * 4, ty - 6 + Math.sin(a) * 4], [tx + Math.cos(a) * l, ty - 6 + Math.sin(a) * l]], c, 2.2); }
    }
    // The one climber of the app; `joint` says which part of it is on the point
    climber(pose, joint, x, y, s, colour, halo) {
      const e = figure(pose), o = e.at[joint], c = this.c; c.save(); c.translate(x, y); c.scale(s, s); c.translate(-o[0], -o[1]);
      c.beginPath(); e.parts.forEach((p) => { p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); });
      c.lineJoin = 'round'; if (halo) { c.strokeStyle = halo; c.lineWidth = 5; c.stroke(); }
      c.fillStyle = c.strokeStyle = colour; c.fill(); if (s < 1.3) { c.lineWidth = (1.3 - s) * 2.2; c.stroke(); } c.restore();
    }
    // Big numbers: Dela Gothic One, its edge pushed about like wax; `h` is the height of the capitals. Gives back the width.
    word(text, x, y, h, colour) {
      const size = h / ART.glyphs.cap, c = this.c, r = shake([...text].reduce((a, t) => (a * 31 + t.charCodeAt(0)) & 0xffffff, 7)), T = Array.from({ length: 1024 }, () => [r(), r()]);
      const cell = Math.max(2.5, size * 0.035), by = Math.min(2.2, size * 0.013), at = (i, j) => T[((i * 73 + j * 151) % 1024 + 1024) % 1024];
      const push = ([px, py]) => { const X = px / cell, Y = py / cell, i = Math.floor(X), j = Math.floor(Y), f = X - i, g = Y - j, m = (k) => { const a = at(i, j)[k], b = at(i + 1, j)[k], d = at(i, j + 1)[k], e = at(i + 1, j + 1)[k], u = a + (b - a) * f, v = d + (e - d) * f; return (u + (v - u) * g) * by; }; return [px + m(0), py + m(1)]; };
      let left = 0; c.fillStyle = colour; c.beginPath();
      for (const ch of text) { const g = ART.glyphs.g[ch]; if (!g) continue; g.p.forEach((s) => { s.forEach((p, i) => { const q = push([left + p[0] * size, (ART.glyphs.cap - p[1]) * size]); i ? c.lineTo(x + q[0], y + q[1]) : c.moveTo(x + q[0], y + q[1]); }); c.closePath(); }); left += (g.w - 0.02) * size; }
      c.fill(); return left;
    }
  }
  const made = {};
  const figure = (pose) => made[pose] ||= (() => {
    const r = shake(7), parts = [];
    for (const s of ART.climber[pose].path.split('M')) {
      const p = s.replace(/Z\s*$/, '').split('L').map((q) => q.trim().split(/[ ,]+/).map(Number)).filter((q) => q.length === 2 && !q.some(isNaN)); if (p.length < 3) continue;
      if (Math.abs(p.reduce((a, q, i) => { const b = p[(i + 1) % p.length]; return a + (q[0] * b[1] - b[0] * q[1]) / 2; }, 0)) < 12) continue;
      parts.push(p.flatMap((a, i) => { const b = p[(i + 1) % p.length], n = Math.max(1, Math.floor(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.5)); return Array.from({ length: n }, (_, k) => [a[0] + (b[0] - a[0]) * k / n + r(0.42), a[1] + (b[1] - a[1]) * k / n + r(0.42)]); }));
    }
    return { parts, at: ART.climber[pose].at };
  })();

  // Sizes the canvas to its box and draws one layer of wax on it. `size` of the gaps: 1 as on the phone, more for larger drawings.
  function draw(canvas, fn, { seed = 1, gaps = 1, w = canvas.clientWidth, h = canvas.clientHeight } = {}) {
    const z = Math.min(2, devicePixelRatio || 1), W = Math.round(w * z), H = Math.round(h * z); if (!W || !H) return;
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    const c = canvas.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H); c.setTransform(z, 0, 0, z, 0, 0);
    fn(new Wax(c, seed), w, h);
    if (grain.naturalWidth) { c.setTransform(1, 0, 0, 1, 0, 0); const p = c.createPattern(grain, 'repeat'); p.setTransform(new DOMMatrix().scale(z * gaps / 3)); c.globalCompositeOperation = 'destination-out'; c.fillStyle = p; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; }
  }
  return { GRADES, Wax, draw, smooth, beside, shake, ready };
})();
