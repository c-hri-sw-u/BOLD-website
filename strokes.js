// Fat marker strokes, as in the app: round ends, a little uneven, drawn in as they come into view.
(() => {
  const C = { lime: '#a8dc1f', blue: '#3557ff', yellow: '#ffd92e', teal: '#22cdb6', pink: '#ff78bd', coral: '#ff5148' };
  const ORDER = ['blue', 'yellow', 'pink', 'teal', 'lime', 'coral'];
  const NS = 'http://www.w3.org/2000/svg';
  let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  // a slow wobble along a line: two sines with random phases
  const wobbler = (amp) => { const a = rnd() * 6, b = rnd() * 6, f = 1 + rnd(); return (t) => amp * (Math.sin(t * 6.3 * f + a) * 0.6 + Math.sin(t * 15 + b) * 0.4); };

  // Catmull-Rom through the points, as cubic curves
  const smooth = (p) => {
    let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
      d += `C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
    }
    return d;
  };

  // a loop round a box, not quite closed, overlapping at the end like a real marker
  const loop = (x, y, w, h, pad, amp) => {
    const cx = x + w / 2, cy = y + h / 2, rx = w / 2 + pad, ry = h / 2 + pad, wob = wobbler(amp), start = rnd() * 6.28, n = 64, pts = [];
    for (let i = 0; i <= n * 1.08; i++) {
      const t = start + (i / n) * 6.283, k = 1 + wob(i / n) / Math.min(rx, ry);
      // a rounded rectangle, not an ellipse: superellipse with exponent 0.3
      const c = Math.cos(t), s = Math.sin(t), px = Math.sign(c) * Math.abs(c) ** 0.3, py = Math.sign(s) * Math.abs(s) ** 0.3;
      pts.push([cx + px * rx * k, cy + py * ry * k + (i / n) * amp * 0.8]);
    }
    return smooth(pts);
  };

  // an open stroke from a to b, bowed and wobbling
  const line = (a, b, bow, amp, n = 24) => {
    const wob = wobbler(amp), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, pts = [];
    for (let i = 0; i <= n; i++) { const t = i / n, off = Math.sin(t * Math.PI) * bow + wob(t); pts.push([a[0] + dx * t + nx * off, a[1] + dy * t + ny * off]); }
    return smooth(pts);
  };

  // three short rays fanning out above a point: "top" or "sent"
  const rays = (x, y, r, len) => [118, 90, 62].map((deg) => {
    const a = (deg * Math.PI) / 180, ux = Math.cos(a), uy = -Math.sin(a);
    return line([x + ux * r, y + uy * r], [x + ux * (r + len), y + uy * (r + len)], (rnd() - 0.5) * 4, 1.5, 6);
  });

  let svg;
  const box = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height }; };

  function draw() {
    seed = 11;
    svg?.remove(); svg = document.createElementNS(NS, 'svg'); svg.classList.add('marks'); svg.setAttribute('aria-hidden', 'true');
    document.body.prepend(svg);
    const W = document.documentElement.clientWidth, H = document.body.scrollHeight, small = W < 700;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.style.height = H + 'px';
    const add = (d, colour, width) => {
      const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('stroke', C[colour] || colour); p.setAttribute('stroke-width', width); svg.appendChild(p); return p;
    };

    // under the highlighted words
    document.querySelectorAll('.hl').forEach((el) => {
      const b = box(el), y = b.y + b.h * 0.97;
      add(line([b.x - 6, y + 4], [b.x + b.w + 8, y - 6], -6, 2.5), el.dataset.c, Math.max(9, b.h * 0.16));
    });
    // a loop round each phone
    document.querySelectorAll('.phone[data-c], .duo[data-c]').forEach((el) => {
      const b = box(el); if (!b.w) return; add(loop(b.x, b.y, b.w, b.h, small ? 16 : 24, 7), el.dataset.c, small ? 8 : 11);
    });
    // a short swipe under each pose name
    document.querySelectorAll('.poses span[data-c], .who b[data-c]').forEach((el) => {
      const b = box(el); add(line([b.x - 4, b.y + b.h + 4], [b.x + b.w + 4, b.y + b.h], 3, 1.5), el.dataset.c, 6);
    });
    // the connection: an arrow in ink, the one stroke that is not a marker colour
    const ink = getComputedStyle(document.documentElement).getPropertyValue('--ink').trim();
    document.querySelectorAll('.link').forEach((el) => {
      const b = box(el), down = W < 860, w = small ? 10 : 12;
      const a = down ? [b.x + 30, b.y + 6] : [b.x - 20, b.y + b.h * 0.62], e = down ? [b.x + 30, b.y + b.h - 18] : [b.x + b.w - 18, b.y + b.h * 0.62];
      add(line(a, e, down ? 10 : -14, 2, 18), ink, w);
      const ang = Math.atan2(e[1] - a[1], e[0] - a[0]), h = 34;
      [2.45, -2.45].forEach((t) => add(line(e, [e[0] + Math.cos(ang + t) * h, e[1] + Math.sin(ang + t) * h], 0, 0.5, 4), ink, w));
    });
    // rays over the cheering climber and over SENT!
    document.querySelectorAll('.big.small').forEach((el) => {
      const b = box(el); rays(b.x + b.w * 0.86, b.y + 4, b.h * 0.28, b.h * 0.22).forEach((d) => add(d, 'coral', 10));
    });

    // long strokes sweeping in from the page edges, a few per section, never across text
    let k = 0; const busy = [...document.querySelectorAll('h1, h2, h3, p, .cta, .poses, .phone, .stones, .num, nav, .mark, .tech-steps, .flow, .who, .duo, .board')].map(box).filter((r) => r.w);
    document.querySelectorAll('main > section').forEach((s, i) => {
      const b = box(s), n = small ? 2 : 3;
      for (let j = 0; j < n; j++, k++) {
        const left = (j + i) % 2 === 0;
        for (let tries = 0; tries < 12; tries++) {
          const y0 = b.y + b.h * (0.1 + 0.8 * rnd()), len = W * (small ? 0.22 : 0.16 + rnd() * 0.12);
          const a = left ? [-30, y0] : [W + 30, y0], e = left ? [len, y0 + (rnd() - 0.5) * 220] : [W - len, y0 + (rnd() - 0.5) * 220];
          const p = add(line(a, e, (rnd() - 0.5) * 90, 9, 30), ORDER[k % ORDER.length], small ? 12 : 18), q = p.getBBox();
          if (!busy.some((r) => q.x < r.x + r.w + 16 && q.x + q.width > r.x - 16 && q.y < r.y + r.h + 16 && q.y + q.height > r.y - 16)) break;
          p.remove();
        }
      }
    });

    // draw each stroke in as it comes into view
    const show = () => {
      const bottom = scrollY + innerHeight * 0.92;
      svg.querySelectorAll('path.draw').forEach((p) => { if (p._y < bottom) p.style.strokeDashoffset = '0'; });
    };
    svg.querySelectorAll('path').forEach((p) => {
      const L = p.getTotalLength(); p._y = p.getBBox().y;
      p.style.strokeDasharray = `${L} ${L}`; p.style.strokeDashoffset = `${L}`; p.classList.add('draw');
    });
    svg.getBoundingClientRect(); requestAnimationFrame(show);
    removeEventListener('scroll', draw.show); draw.show = show; addEventListener('scroll', show, { passive: true });
  }

  document.querySelectorAll('.big').forEach((el) => (el.dataset.text = el.innerText));
  document.querySelectorAll('.num[data-c]').forEach((el) => (el.style.color = C[el.dataset.c]));
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(draw, 150); });
  addEventListener('load', draw);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', draw);
})();
