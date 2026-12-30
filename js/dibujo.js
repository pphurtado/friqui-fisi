/* Ayudas de dibujo sobre canvas. En las miniaturas (D.mini) no se escriben textos. */
(function () {
  const C = { tinta: '#16213A', gris: '#5B6780', suave: '#CFD9E8', claro: '#EAF0F8', vel: '#00857A', ac: '#D81E6B', fza: '#1F5FD6', rojo: '#D6331C', azul: '#1F5FD6', sol: '#F5BE0B' };
  const D = {
    c: null, mini: false, C, tema: '#000',
    line(x1, y1, x2, y2, col = C.tinta, w = 2, dash) {
      const c = D.c; c.beginPath(); c.setLineDash(dash || []); c.moveTo(x1, y1); c.lineTo(x2, y2);
      c.strokeStyle = col; c.lineWidth = w; c.stroke(); c.setLineDash([]);
    },
    poly(p, col = C.tinta, w = 2, dash, fill) {
      if (p.length < 2) return;
      const c = D.c; c.beginPath(); c.setLineDash(dash || []); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]));
      if (fill) { c.closePath(); c.fillStyle = fill; c.fill(); }
      if (col) { c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(); }
      c.setLineDash([]);
    },
    circ(x, y, r, fill, stroke, w = 2, dash) {
      const c = D.c; c.beginPath(); c.setLineDash(dash || []); c.arc(x, y, Math.max(0, r), 0, 7);
      if (fill) { c.fillStyle = fill; c.fill(); }
      if (stroke) { c.strokeStyle = stroke; c.lineWidth = w; c.stroke(); }
      c.setLineDash([]);
    },
    rect(x, y, w, h, fill, stroke, r = 0, lw = 2) {
      const c = D.c; c.beginPath(); c.roundRect(x, y, w, h, r);
      if (fill) { c.fillStyle = fill; c.fill(); }
      if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
    },
    txt(s, x, y, o = {}) {
      if (D.mini) return;
      const c = D.c; c.font = `${o.b ? 700 : 500} ${o.t || 15}px Atkinson, sans-serif`;
      c.textAlign = o.a || 'left'; c.textBaseline = o.v || 'middle';
      if (o.halo !== false) { c.lineJoin = 'round'; c.strokeStyle = o.fondo || 'rgba(255,255,255,.9)'; c.lineWidth = 4; c.strokeText(s, x, y); }
      c.fillStyle = o.c || C.tinta; c.fillText(s, x, y);
    },
    /* Flecha desde (x, y) con componentes (dx, dy) en píxeles. */
    flecha(x, y, dx, dy, col = C.tinta, nombre, w = 3.5) {
      const L = Math.hypot(dx, dy); if (L < 3) return;
      const a = Math.atan2(dy, dx), k = Math.min(13, L * .55), c = D.c, X = x + dx, Y = y + dy;
      D.line(x, y, X - Math.cos(a) * k * .8, Y - Math.sin(a) * k * .8, col, w);
      c.beginPath(); c.moveTo(X, Y);
      c.lineTo(X - k * Math.cos(a - .42), Y - k * Math.sin(a - .42)); c.lineTo(X - k * Math.cos(a + .42), Y - k * Math.sin(a + .42));
      c.closePath(); c.fillStyle = col; c.fill();
      if (nombre) D.txt(nombre, X + Math.cos(a) * 15, Y + Math.sin(a) * 15, { a: 'center', c: col, b: 1 });
    },
    /* Gráfica con ejes. series: [{ f: t => y, hasta, col }] o [{ p: [[x, y]...], col }] */
    graf(o) {
      const { x, y, w, h, x1, tx, ty } = o, x0 = o.x0 || 0; let { y0, y1 } = o;
      if (y1 - y0 < 1e-9) { y0 -= 1; y1 += 1; }
      const X = v => x + (v - x0) / (x1 - x0) * w, Y = v => y + h - (v - y0) / (y1 - y0) * h;
      D.rect(x, y, w, h, '#fff', C.suave, 0, 1);
      const cero = Math.min(Math.max(0, y0), y1); D.line(x, Y(cero), x + w, Y(cero), C.gris, 1.5); D.line(x, y, x, y + h, C.gris, 1.5);
      if (!D.mini && !o.sinNum) {
        const marca = (a, b, n) => { const r = (b - a) / n, m = 10 ** Math.floor(Math.log10(r)), q = [1, 2, 5, 10].find(k => k * m >= r) * m, L = []; for (let v = Math.ceil(a / q - 1e-6) * q; v <= b + q * 1e-6; v += q) L.push(v); return L; };
        for (const v of marca(y0, y1, h / 34)) { const Yv = Y(v); D.line(x, Yv, x + w, Yv, C.claro, 1); if (Yv > y + 24) D.txt(D.num(v), x + 5, Yv - 8, { t: 12, c: C.gris }); }
        for (const v of marca(x0, x1, w / 60)) { const Xv = X(v); D.line(Xv, y + h - 5, Xv, y + h, C.gris, 1.5); if (Xv > x + 30 && Xv < x + w - 44) D.txt(D.num(v), Xv, y + h - 13, { a: 'center', t: 12, c: C.gris }); }
      }
      D.c.save(); D.c.beginPath(); D.c.rect(x, y - 2, w, h + 4); D.c.clip();
      for (const s of o.series) {
        let p = s.p;
        if (s.f) { p = []; const fin = s.hasta ?? x1; for (let i = 0; i <= 120; i++) { const v = x0 + (fin - x0) * i / 120; p.push([v, s.f(v)]); } }
        D.poly(p.map(q => [X(q[0]), Y(q[1])]), s.col, s.w || 3, s.dash);
      }
      D.c.restore();
      if (o.punto) D.circ(X(o.punto[0]), Y(o.punto[1]), 5, o.series[0].col, '#fff');
      D.txt(ty, x + 6, y + 11, { t: 13, b: 1 }); D.txt(tx, x + w - 4, y + h - 10, { a: 'right', t: 13, c: C.gris });
      return { X, Y };
    },
    suelo(y, W) { D.rect(0, y, W, 1000, C.claro); D.line(0, y, W, y, C.tinta, 2); },
    /* Regla de escala con un número redondo de unidades. */
    regla(x, y, pxPorU, u, max = 120) {
      let n = Math.pow(10, Math.floor(Math.log10(max / pxPorU))); if (n * 5 * pxPorU <= max) n *= 5; else if (n * 2 * pxPorU <= max) n *= 2;
      const w = n * pxPorU; D.line(x, y, x + w, y, C.tinta, 2); D.line(x, y - 5, x, y + 5); D.line(x + w, y - 5, x + w, y + 5);
      D.txt(D.num(n) + ' ' + u, x + w / 2, y - 12, { a: 'center', t: 13 });
    },
    num(v, d) {
      if (!isFinite(v)) return '∞';
      if (d === undefined) d = Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 1 : 2;
      if (Math.abs(v) < .5 * Math.pow(10, -d)) v = 0;
      return v.toLocaleString('es-ES', { maximumFractionDigits: d, useGrouping: Math.abs(v) >= 10000 }).replace('-', '−');
    },
    /* Color aproximado de una longitud de onda (nm). */
    luz(l) {
      if (l < 380) return '#7A6A99'; if (l > 750) return '#7D3A3A';
      let r = 0, g = 0, b = 0;
      if (l < 440) { r = (440 - l) / 60 * .75; b = 1; } else if (l < 490) { g = (l - 440) / 50; b = 1; } else if (l < 510) { g = 1; b = (510 - l) / 20; }
      else if (l < 580) { r = (l - 510) / 70; g = 1; } else if (l < 645) { r = 1; g = (645 - l) / 65; } else r = 1;
      const m = v => Math.round(235 * Math.pow(v, .8)); return `rgb(${m(r)},${m(g)},${m(b)})`;
    }
  };
  window.D = D;
})();
