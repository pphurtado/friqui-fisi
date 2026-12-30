(function () {
  const { sims } = FF, C = D.C, rad = Math.PI / 180, G = 9.81;

  sims.push({
    id: 'plano', tema: 'mecanica', nivel: [1, 2], titulo: 'Plano inclinado',
    resumen: 'Peso, normal y rozamiento: ¿se desliza o se queda quieto?', mini: .4,
    params: [{ k: 'm', n: 'Masa', min: 1, max: 10, paso: .5, val: 5, u: 'kg' }, { k: 'ang', n: 'Inclinación', min: 0, max: 60, paso: 1, val: 30, u: '°' }, { k: 'mu', n: 'Coeficiente de rozamiento', min: 0, max: 1, paso: .01, val: .2, u: '' }],
    calc(p) {
      const P = p.m * G, Px = P * Math.sin(p.ang * rad), N = P * Math.cos(p.ang * rad), Fr = Math.min(Px, p.mu * N); return { P, Px, N, Fr, a: Math.max(0, (Px - Fr) / p.m) };
    },
    crear: () => ({ t: 0, x: 0, v: 0 }),
    paso(s, p, dt) { const a = this.calc(p).a; if (a < 1e-9) return; s.t += dt; s.x = a * s.t * s.t / 2; s.v = a * s.t; if (s.x >= 5) { s.x = 5; s.t = Math.sqrt(10 / a); s.v = a * s.t; s.fin = true; } },
    dibuja(s, p, W, H) {
      const q = this.calc(p), a = p.ang * rad, L = Math.min(W * .74, (H - 174) / Math.max(.3, Math.sin(a))), bx = W * .5 + L * Math.cos(a) / 2, by = H - 84;
      const ux = Math.cos(a), uy = Math.sin(a), tx = bx - L * ux, ty = by - L * uy;
      D.suelo(by, W); D.poly([[bx, by], [tx, ty], [tx, by]], C.tinta, 2, null, C.claro);
      if (p.ang > 4) { D.c.beginPath(); D.c.arc(bx, by, 54, Math.PI, Math.PI + a); D.c.strokeStyle = C.tinta; D.c.lineWidth = 1.5; D.c.stroke(); D.txt(p.ang + '°', bx - 78 * Math.cos(a / 2), by - 78 * Math.sin(a / 2), { a: 'center', t: 14, b: 1, halo: false }); }
      const l = 26 + p.m * 2.4, d = l * .8 + (L - l * 1.8) * s.x / 5, px = tx + d * ux, py = ty + d * uy, c = D.c;
      c.save(); c.translate(px, py); c.rotate(a); D.rect(-l / 2, -l, l, l, D.tema, null, 4); c.restore();
      const gx = px + uy * l / 2, gy = py - ux * l / 2, k = Math.min(1.5, 95 / q.P);
      D.flecha(gx, gy, 0, q.P * k, C.tinta, 'P'); D.flecha(gx, gy, uy * q.N * k, -ux * q.N * k, C.fza, 'N');
      D.flecha(gx, gy, ux * q.Px * k, uy * q.Px * k, C.vel, 'Px', 2.5); D.flecha(px - ux * l / 2, py - uy * l / 2, -ux * q.Fr * k, -uy * q.Fr * k, C.ac, 'Fr');
      if (q.a < 1e-9) D.txt('El rozamiento aguanta: no se mueve', W / 2, 24, { a: 'center', b: 1, c: C.ac });
    },
    lecturas(s, p) { const q = this.calc(p); return [['Peso', q.P, 'N', 1], ['Normal', q.N, 'N', 1], ['Rozamiento', q.Fr, 'N', 1], ['Aceleración', q.a, 'm/s²', 2], ['Velocidad', s.v, 'm/s', 2]]; },
    teoria: 'El peso se descompone en una parte paralela al plano, <i>P<sub>x</sub></i>, que tira cuesta abajo, y otra perpendicular, que se compensa con la normal. El rozamiento frena hasta un máximo de <i>μ·N</i>. Para simplificar, se usa el mismo coeficiente en reposo y en movimiento.',
    formulas: ['P<sub>x</sub> = m·g·sen α', 'N = m·g·cos α', 'm·a = P<sub>x</sub> − μ·N'],
    prueba: ['Cambia solo la masa. ¿Cambia la aceleración? ¿Por qué?', 'Con μ = 0,58, sube el ángulo poco a poco. ¿Cuándo empieza a deslizar? Compara la tangente de ese ángulo con μ.'],
    reto: { q: 'Un bloque de 4 kg está en un plano de 30° con μ = 0,2. ¿Con qué aceleración baja? (g = 9,81 m/s²)', r: 3.21, u: 'm/s²', pista: 'La masa se simplifica: a = g·(sen α − μ·cos α).', test: { p: { m: 4, ang: 30, mu: .2 }, lee: 'Aceleración' } }
  });

  sims.push({
    id: 'choques', tema: 'mecanica', nivel: [2], titulo: 'Choques',
    resumen: 'La cantidad de movimiento se conserva. La energía, depende.', mini: .7,
    params: [
      { k: 'm1', n: 'Masa 1', min: 1, max: 10, paso: .5, val: 4, u: 'kg' }, { k: 'v1', n: 'Velocidad 1', min: 0, max: 5, paso: .1, val: 3, u: 'm/s' },
      { k: 'm2', n: 'Masa 2', min: 1, max: 10, paso: .5, val: 2, u: 'kg' }, { k: 'v2', n: 'Velocidad 2', min: -5, max: 5, paso: .1, val: -1, u: 'm/s' },
      { k: 'e', n: 'Coeficiente de restitución', min: 0, max: 1, paso: .05, val: 1, u: '' }],
    tras(p) { const M = p.m1 + p.m2, V = (p.m1 * p.v1 + p.m2 * p.v2) / M, d = p.e * (p.v1 - p.v2); return [V - p.m2 * d / M, V + p.m1 * d / M]; },
    r: m => .28 * Math.cbrt(m),
    crear: () => ({ t: 0, x1: 2, x2: 7, choque: false }),
    paso(s, p, dt) {
      const R = this.r(p.m1) + this.r(p.m2); s.t += dt;
      const u = s.choque ? this.tras(p) : [p.v1, p.v2]; s.x1 += u[0] * dt; s.x2 += u[1] * dt;
      if (!s.choque && s.x2 - s.x1 <= R && p.v1 > p.v2) { s.choque = true; const c = (s.x1 + s.x2) / 2; s.x1 = c - R / 2; s.x2 = c + R / 2; }
      if (s.t > 25 || (s.x1 < -1 || s.x1 > 11) && (s.x2 < -1 || s.x2 > 11)) s.fin = true;
    },
    dibuja(s, p, W, H) {
      const e = W / 10, y = H * .48, u = s.choque ? this.tras(p) : [p.v1, p.v2], cols = [D.tema, C.rojo]; D.suelo(y, W);
      [[s.x1, p.m1, u[0]], [s.x2, p.m2, u[1]]].forEach(([x, m, v], i) => {
        const R = this.r(m) * e; D.circ(x * e, y - R, R, cols[i]); D.txt(i + 1, x * e, y - R, { a: 'center', b: 1, c: '#fff', halo: false, t: 18 });
        D.flecha(x * e, y - 2 * R - 16, v * 20, 0, C.vel, 'v' + (i ? '₂' : '₁'));
      });
      const p1 = p.m1 * u[0], p2 = p.m2 * u[1], tot = [p1, p2, p1 + p2], mx = Math.max(p.m1 * p.v1, p.m2 * Math.abs(p.v2), Math.abs(p1), Math.abs(p2), Math.abs(p1 + p2), 1), cx = W * .55, k = W * .36 / mx;
      const y0 = y + 46, h = Math.min(34, (H - y0 - 24) / 4);
      D.txt('Cantidad de movimiento (kg·m/s)', 16, y0 - 16, { b: 1, t: 14, fondo: C.claro });
      tot.forEach((v, i) => { const yy = y0 + 6 + i * (h + 8); D.rect(v < 0 ? cx + v * k : cx, yy, Math.abs(v) * k, h, [...cols, C.tinta][i]); D.txt(['Bola 1', 'Bola 2', 'Total'][i], 16, yy + h / 2, { b: i == 2, fondo: C.claro }); });
      D.line(cx, y0, cx, y0 + 3 * (h + 8) + 4, C.tinta, 1.5);
      if (p.v1 <= p.v2) D.txt('Con estas velocidades la bola 1 nunca alcanza a la 2', W / 2, 24, { a: 'center', b: 1, c: C.ac });
    },
    lecturas(s, p) { const u = s.choque ? this.tras(p) : [p.v1, p.v2], E = v => (p.m1 * v[0] ** 2 + p.m2 * v[1] ** 2) / 2; return [['Velocidad 1', u[0], 'm/s', 2], ['Velocidad 2', u[1], 'm/s', 2], ['Momento total', p.m1 * u[0] + p.m2 * u[1], 'kg·m/s', 2], ['Energía cinética', E(u), 'J', 1], ['Energía al empezar', E([p.v1, p.v2]), 'J', 1]]; },
    teoria: 'En un choque sin fuerzas externas la cantidad de movimiento total no cambia nunca. El coeficiente de restitución <i>e</i> dice cuánto rebotan: con 1 el choque es elástico y también se conserva la energía cinética; con 0 quedan unidas y se pierde la mayor cantidad posible.',
    formulas: ['p = m·v', 'm<sub>1</sub>v<sub>1</sub> + m<sub>2</sub>v<sub>2</sub> = m<sub>1</sub>v′<sub>1</sub> + m<sub>2</sub>v′<sub>2</sub>'],
    prueba: ['Pon masas iguales, la bola 2 parada y e = 1. ¿Qué hacen las velocidades?', 'Baja e a 0 y compara la energía antes y después. ¿Adónde ha ido la que falta?'],
    reto: { q: 'Una bola de 2 kg a 4 m/s choca con otra de 3 kg parada y quedan unidas. ¿A qué velocidad se mueven?', r: 1.6, u: 'm/s', pista: 'El momento antes (2·4) es igual al de después (5·v).', test: { p: { m1: 2, v1: 4, m2: 3, v2: 0, e: 0 }, t: 3, lee: 'Velocidad 1' } }
  });

  sims.push({
    id: 'montana', tema: 'mecanica', nivel: [1, 2], titulo: 'Montaña rusa de energía',
    resumen: 'La energía cambia de forma en cada bajada y cada subida.', mini: 1.35,
    params: [{ k: 'h0', n: 'Altura de salida', min: 2, max: 10, paso: .1, val: 7, u: 'm' }, { k: 'm', n: 'Masa', min: 10, max: 100, paso: 5, val: 50, u: 'kg' }, { k: 'mu', n: 'Rozamiento', min: 0, max: .2, paso: .01, val: 0, u: '' }],
    h: x => 5 * (1 - (x / 6) ** 2) ** 2, dh: x => -(10 / 18) * x * (1 - (x / 6) ** 2) * 1,
    crear(p) { return { t: 0, x: -6 * Math.sqrt(1 + Math.sqrt(p.h0 / 5)), v: 0, Q: 0 }; },
    paso(s, p, dt) {
      s.t += dt; const n = 20, d = dt / n;
      for (let i = 0; i < n; i++) {
        const m = this.dh(s.x), c = 1 / Math.hypot(1, m), sen = m * c;
        if (Math.abs(s.v) < .01 && Math.abs(sen) <= p.mu * c) { s.v = 0; if (p.mu) s.fin = true; break; }
        s.v -= (G * sen + p.mu * G * c * Math.sign(s.v)) * d; s.x += s.v * c * d;
      }
      const E = p.m * G * p.h0, Ep = p.m * G * this.h(s.x);
      if (p.mu) s.Q = Math.max(s.Q, E - Ep - p.m * s.v ** 2 / 2); else if (E > Ep) s.v = Math.sign(s.v) * Math.sqrt(2 * (E - Ep) / p.m);
    },
    ener(s, p) { const Ep = p.m * G * this.h(s.x); return { E: p.m * G * p.h0, Ep, Ec: p.m * s.v ** 2 / 2, Q: s.Q }; },
    dibuja(s, p, W, H) {
      const pan = Math.min(170, W * .3), w = W - pan, X = x => w / 2 + x * w / 20.5, y0 = H - 44, k = (H - 100) / 10.5, Y = h => y0 - h * k, pts = [];
      for (let x = -9.6; x <= 9.6; x += .1) pts.push([X(x), Y(this.h(x))]);
      D.poly([...pts, [X(9.6), y0 + 60], [X(-9.6), y0 + 60]], null, 0, null, C.claro); D.poly(pts, C.tinta, 4);
      D.line(X(-9.6), Y(p.h0), X(9.6), Y(p.h0), C.gris, 1.5, [6, 6]); D.txt('altura de salida', X(0), Y(p.h0) - 12, { a: 'center', t: 13, c: C.gris });
      D.txt('5 m', X(0), Y(5) + 22, { a: 'center', t: 13, c: C.gris, fondo: C.claro });
      const m = this.dh(s.x) * k / (w / 20.5), a = -Math.atan(m), c = D.c;
      c.save(); c.translate(X(s.x), Y(this.h(s.x))); c.rotate(a); D.rect(-20, -24, 40, 16, D.tema, null, 5); D.circ(-11, -6, 6, C.tinta); D.circ(11, -6, 6, C.tinta); D.circ(0, -30, 7, C.sol, C.tinta); c.restore();
      const e = this.ener(s, p), bw = (pan - 40) / 3, bh = H - 90;
      [['Ec', e.Ec, C.vel], ['Ep', e.Ep, D.tema], ['Q', e.Q, C.ac]].forEach(([n, v, col], i) => { const x = w + 10 + i * (bw + 8), hh = Math.min(1, v / e.E) * bh; D.rect(x, 36, bw, bh, '#fff', C.suave, 0, 1); D.rect(x, 36 + bh - hh, bw, hh, col); D.txt(n, x + bw / 2, H - 34, { a: 'center', b: 1, c: col }); });
    },
    lecturas(s, p) { const e = this.ener(s, p); return [['Velocidad', Math.abs(s.v), 'm/s', 1], ['Cinética', e.Ec, 'J', 0], ['Potencial', e.Ep, 'J', 0], ['Perdida por rozamiento', e.Q, 'J', 0], ['Velocidad en el valle sin rozamiento', Math.sqrt(2 * G * p.h0), 'm/s', 2]]; },
    teoria: 'Arriba hay energía potencial; al bajar se convierte en cinética. Sin rozamiento la suma no cambia, y por eso el vagón nunca sube más alto que su punto de salida. Con rozamiento, parte de la energía se disipa como calor (<i>Q</i>).',
    formulas: ['E<sub>p</sub> = m·g·h', 'E<sub>c</sub> = ½·m·v²', 'E<sub>c</sub> + E<sub>p</sub> + Q = constante'],
    prueba: ['Sin rozamiento, busca la altura de salida mínima para pasar la colina central.', 'Pon un poco de rozamiento y mira en qué valle se queda el vagón.'],
    reto: { q: 'Sin rozamiento y saliendo parado desde 8 m, ¿a qué velocidad pasa por el valle (h = 0)? (g = 9,81 m/s²)', r: 12.53, u: 'm/s', pista: 'Iguala m·g·h = ½·m·v². La masa se va.', test: { p: { h0: 8, mu: 0 }, lee: 'Velocidad en el valle sin rozamiento' } }
  });
})();
