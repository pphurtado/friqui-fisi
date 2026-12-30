(function () {
  const { sims } = FF, C = D.C, rad = Math.PI / 180, G = 9.81;

  sims.push({
    id: 'mrua', tema: 'cinematica', nivel: [1, 2], titulo: 'Recta con y sin aceleración',
    resumen: 'Un coche y sus gráficas de posición y velocidad, a la vez.', mini: 5,
    params: [
      { k: 'v0', n: 'Velocidad inicial', min: -10, max: 20, paso: .5, val: 4, u: 'm/s' },
      { k: 'a', n: 'Aceleración', min: -3, max: 3, paso: .1, val: 1.5, u: 'm/s²' },
      { k: 'x0', n: 'Posición inicial', min: 0, max: 50, paso: 1, val: 0, u: 'm' }],
    x: (p, t) => p.x0 + p.v0 * t + p.a * t * t / 2, v: (p, t) => p.v0 + p.a * t,
    crear: () => ({ t: 0 }),
    paso(s, p, dt) { s.t += dt; if (s.t >= 10) { s.t = 10; s.fin = true; } },
    dibuja(s, p, W, H) {
      const f = t => this.x(p, t), v = t => this.v(p, t);
      const pts = [0, 10, p.a ? Math.min(10, Math.max(0, -p.v0 / p.a)) : 0].map(f);
      const lo = Math.min(0, ...pts), hi = Math.max(20, ...pts), m = 50, X = q => m + (q - lo) / (hi - lo) * (W - 2 * m), y = H * .32;
      D.suelo(y, W); const paso = [5, 10, 20, 50, 100].find(q => (hi - lo) / q <= (W < 600 ? 6 : 11)) || 100;
      for (let q = Math.ceil(lo / paso) * paso; q <= hi; q += paso) { D.line(X(q), y, X(q), y + 7); D.txt(D.num(q), X(q), y + 19, { a: 'center', t: 13, c: C.gris }); }
      D.txt('posición (m)', W - 12, y + 38, { a: 'right', t: 13, c: C.gris });
      const x = X(f(s.t));
      D.rect(x - 28, y - 24, 56, 15, D.tema, null, 5); D.rect(x - 16, y - 36, 30, 15, D.tema, null, 6); D.rect(x - 10, y - 33, 18, 9, '#fff', null, 3);
      D.circ(x - 16, y - 7, 7, C.tinta); D.circ(x + 16, y - 7, 7, C.tinta);
      D.flecha(x, y - 50, v(s.t) * 4, 0, C.vel, 'v'); D.flecha(x, y - 74, p.a * 22, 0, C.ac, 'a');
      const gy = y + 56, gh = H - gy - 16, gw = (W - 3 * 20) / 2, V = [v(0), v(10), 0];
      D.graf({ x: 20, y: gy, w: gw, h: gh, x1: 10, y0: lo, y1: hi, tx: 't (s)', ty: 'x (m)', series: [{ f, hasta: s.t, col: D.tema }], punto: [s.t, f(s.t)] });
      D.graf({ x: 40 + gw, y: gy, w: gw, h: gh, x1: 10, y0: Math.min(...V), y1: Math.max(...V), tx: 't (s)', ty: 'v (m/s)', series: [{ f: v, hasta: s.t, col: C.vel }], punto: [s.t, v(s.t)] });
    },
    lecturas(s, p) { return [['Tiempo', s.t, 's', 1], ['Posición', this.x(p, s.t), 'm', 1], ['Velocidad', this.v(p, s.t), 'm/s', 1]]; },
    teoria: 'Si la velocidad no cambia, el movimiento es uniforme (MRU) y la gráfica <i>x–t</i> es una recta. Si hay aceleración constante (MRUA), la gráfica <i>x–t</i> se curva en una parábola y la <i>v–t</i> es una recta cuya pendiente es la aceleración.',
    formulas: ['x = x<sub>0</sub> + v<sub>0</sub>·t + ½·a·t²', 'v = v<sub>0</sub> + a·t'],
    prueba: ['Pon la aceleración a cero. ¿Qué forma tienen ahora las dos gráficas?', 'Elige velocidad positiva y aceleración negativa. Busca en las dos gráficas el instante en que el coche da la vuelta.'],
    reto: { q: 'Un coche parte del reposo con una aceleración de 2 m/s². ¿Qué velocidad lleva a los 8 s?', r: 16, u: 'm/s', pista: 'v = v₀ + a·t, y parte del reposo.', test: { p: { v0: 0, a: 2 }, t: 8, lee: 'Velocidad' } }
  });

  const mundos = [[1.62, 'Luna'], [3.71, 'Marte'], [9.81, 'Tierra'], [24.79, 'Júpiter']];
  sims.push({
    id: 'parabolico', tema: 'cinematica', nivel: [2], titulo: 'Tiro parabólico',
    resumen: 'Apunta, dispara y mira qué hace cada componente de la velocidad.', mini: 1.7,
    params: [
      { k: 'v0', n: 'Velocidad de salida', min: 5, max: 30, paso: .5, val: 20, u: 'm/s' },
      { k: 'ang', n: 'Ángulo', min: 0, max: 90, paso: 1, val: 55, u: '°' },
      { k: 'h0', n: 'Altura de salida', min: 0, max: 20, paso: .5, val: 0, u: 'm' },
      { k: 'g', n: 'Gravedad de', op: mundos, val: 9.81 }],
    calc(p) {
      const vx = p.v0 * Math.cos(p.ang * rad), vy = p.v0 * Math.sin(p.ang * rad);
      const T = (vy + Math.sqrt(vy * vy + 2 * p.g * p.h0)) / p.g; return { vx, vy, T, R: vx * T, hm: p.h0 + vy * vy / 2 / p.g };
    },
    crear: () => ({ t: 0 }),
    paso(s, p, dt) { const T = this.calc(p).T; s.t += dt * Math.max(1, T / 6); if (s.t >= T) { s.t = T; s.fin = true; } },
    dibuja(s, p, W, H) {
      const q = this.calc(p), m = 60, y0 = H - 46, e = Math.min((W - 2 * m) / Math.max(q.R, 5), (y0 - 50) / Math.max(q.hm, 5));
      const X = x => m + x * e, Y = y => y0 - y * e, x = t => q.vx * t, y = t => p.h0 + q.vy * t - p.g * t * t / 2;
      D.suelo(y0, W); if (p.h0) D.rect(X(0) - 20, Y(p.h0), 26, p.h0 * e, C.suave, C.tinta);
      const pr = []; for (let i = 0; i <= 80; i++) { const t = q.T * i / 80; pr.push([X(x(t)), Y(y(t))]); } D.poly(pr, C.suave, 2, [6, 6]);
      const n = 16; for (let i = 0; i <= n; i++) { const t = q.T * i / n; if (t <= s.t) { D.circ(X(x(t)), Y(y(t)), 6, D.tema + '55'); D.circ(X(x(t)), y0 + 14, 3, D.tema); } }
      const bx = X(x(s.t)), by = Y(y(s.t)), vy = q.vy - p.g * s.t, k = 90 / p.v0;
      D.flecha(bx, by, q.vx * k, 0, C.vel, 'vx', 2.5); D.flecha(bx, by, 0, -vy * k, C.vel, 'vy', 2.5); D.flecha(bx, by, q.vx * k, -vy * k, C.tinta, 'v');
      D.circ(bx, by, 10, D.tema, '#fff'); D.regla(W - 150, 34, e, 'm');
    },
    lecturas(s, p) { const q = this.calc(p); return [['Tiempo', s.t, 's', 2], ['Alcance', q.R, 'm', 1], ['Altura máxima', q.hm, 'm', 1], ['Tiempo de vuelo', q.T, 's', 2]]; },
    teoria: 'Son dos movimientos a la vez: en horizontal no hay aceleración y la velocidad <i>v<sub>x</sub></i> se mantiene; en vertical actúa la gravedad y <i>v<sub>y</sub></i> va cambiando. Los puntos del suelo marcan posiciones a intervalos iguales de tiempo: están igual de separados. No se tiene en cuenta el aire.',
    formulas: ['x = v<sub>0</sub>·cos α·t', 'y = h<sub>0</sub> + v<sub>0</sub>·sen α·t − ½·g·t²'],
    prueba: ['Sin altura inicial, busca dos ángulos distintos con el mismo alcance. ¿Cuánto suman?', 'Sube la altura de salida a 20 m. ¿Sigue siendo 45° el ángulo que llega más lejos?'],
    reto: { q: 'Lanzas una pelota desde el suelo a 20 m/s con 45°. ¿Qué alcance tiene en la Tierra? (g = 9,81 m/s²)', r: 40.77, u: 'm', pista: 'Alcance = v₀²·sen(2α)/g.', test: { p: { v0: 20, ang: 45, h0: 0, g: G }, lee: 'Alcance' } }
  });

  sims.push({
    id: 'circular', tema: 'cinematica', nivel: [1, 2], titulo: 'Movimiento circular uniforme',
    resumen: 'La rapidez no cambia y, aun así, hay aceleración.', mini: .7,
    params: [{ k: 'r', n: 'Radio', min: .5, max: 3, paso: .1, val: 2, u: 'm' }, { k: 'T', n: 'Periodo', min: 1, max: 10, paso: .1, val: 5, u: 's' }],
    crear: () => ({ t: 0 }), paso(s, p, dt) { s.t += dt; },
    dibuja(s, p, W, H) {
      const e = (H - 90) / 6, cx = W / 2, cy = H / 2, R = p.r * e, w = 2 * Math.PI / p.T, a = w * s.t, x = cx + R * Math.cos(a), y = cy - R * Math.sin(a);
      D.circ(cx, cy, R, null, C.suave, 3); D.line(cx, cy, cx + R, cy, C.suave, 2, [5, 5]); D.line(cx, cy, x, y, C.tinta, 2); D.circ(cx, cy, 5, C.tinta);
      const an = a % (2 * Math.PI); D.c.beginPath(); D.c.moveTo(cx, cy); D.c.arc(cx, cy, Math.min(34, R * .5), 0, -an, true); D.c.closePath(); D.c.fillStyle = D.tema + '33'; D.c.fill();
      const v = w * p.r, ac = w * w * p.r, L = 26 + Math.min(130, v * 14), A = 20 + Math.min(R * .75, ac * 9);
      D.flecha(x, y, -Math.sin(a) * L, -Math.cos(a) * L, C.vel, 'v'); D.flecha(x, y, -Math.cos(a) * A, Math.sin(a) * A, C.ac, 'a');
      D.circ(x, y, 14, D.tema, '#fff'); D.regla(20, H - 20, e, 'm');
    },
    lecturas(s, p) { const w = 2 * Math.PI / p.T; return [['Velocidad angular', w, 'rad/s', 2], ['Velocidad', w * p.r, 'm/s', 2], ['Aceleración normal', w * w * p.r, 'm/s²', 2], ['Vueltas', s.t / p.T, '', 1]]; },
    teoria: 'El vector velocidad es siempre tangente a la circunferencia. Aunque su módulo no cambie, su dirección sí lo hace, y eso ya es una aceleración: la normal o centrípeta, que apunta al centro.',
    formulas: ['ω = 2π / T', 'v = ω·r', 'a<sub>n</sub> = v² / r'],
    prueba: ['Duplica el radio sin tocar el periodo. ¿Qué pasa con la velocidad y con la aceleración?', 'Ahora reduce el periodo a la mitad. ¿Por cuánto se multiplica la aceleración?'],
    reto: { q: 'Un tiovivo de 2 m de radio da una vuelta cada 4 s. ¿Cuál es la aceleración normal en el borde?', r: 4.93, u: 'm/s²', pista: 'Calcula primero ω = 2π/T y luego a = ω²·r.', test: { p: { r: 2, T: 4 }, lee: 'Aceleración normal' } }
  });
})();
