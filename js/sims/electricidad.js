(function () {
  const { sims } = FF, C = D.C, PI = Math.PI;

  const corre = (pts, fase, col) => { let ac = 14 - ((fase % 26) + 26) % 26; ac = ((fase % 26) + 26) % 26; for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); while (ac < L) { D.circ(a[0] + (b[0] - a[0]) * ac / L, a[1] + (b[1] - a[1]) * ac / L, 4, col); ac += 26; } ac -= L; } };
  const bombilla = (x, y, P, n) => { const b = Math.min(1, Math.sqrt(P / 40)); if (b > .02) D.circ(x, y, 24 + 34 * b, `rgba(245,190,11,${.12 + .3 * b})`); D.circ(x, y, 22, b > .02 ? `rgba(255,${225 - 20 * b},${200 - 170 * b},1)` : '#fff', C.tinta, 2.5); D.line(x - 15, y - 15, x + 15, y + 15); D.line(x - 15, y + 15, x + 15, y - 15); D.txt(n, x, y - 50, { a: 'center', b: 1 }); };
  sims.push({
    id: 'circuito', tema: 'electricidad', nivel: [0, 1], titulo: 'Circuitos y ley de Ohm',
    resumen: 'Dos bombillas, en serie o en paralelo. ¿Cuál brilla más?', mini: 1,
    vivo: true,
    params: [{ k: 'tipo', n: 'Conexión', op: [[0, 'En serie'], [1, 'En paralelo']], val: 0 }, { k: 'V', n: 'Pila', min: 0, max: 24, paso: .5, val: 12, u: 'V' }, { k: 'R1', n: 'Resistencia 1', min: 1, max: 20, paso: .5, val: 4, u: 'Ω' }, { k: 'R2', n: 'Resistencia 2', min: 1, max: 20, paso: .5, val: 8, u: 'Ω' }],
    calc(p) { if (p.tipo) { const a = p.V / p.R1, b = p.V / p.R2; return { R: 1 / (1 / p.R1 + 1 / p.R2), I: a + b, I1: a, I2: b, P1: p.V * a, P2: p.V * b }; } const R = p.R1 + p.R2, I = p.V / R; return { R, I, I1: I, I2: I, P1: I * I * p.R1, P2: I * I * p.R2 }; },
    crear: () => ({ t: 0, f: 0, f1: 0, f2: 0 }), paso(s, p, dt) { const q = this.calc(p), k = 22 * dt; s.t += dt; s.f += Math.min(q.I * k, 9); s.f1 += Math.min(q.I1 * k, 9); s.f2 += Math.min(q.I2 * k, 9); },
    dibuja(s, p, W, H) {
      const q = this.calc(p), l = W * .14, r = W * .86, t = H * .24, b = H * .8, cx = W / 2, col = '#D6331C', cable = P => D.poly(P, C.tinta, 4);
      const pila = (x, y) => { D.rect(x - 9, y - 20, 18, 40, '#fff'); D.line(x - 7, y - 26, x - 7, y + 26, C.tinta, 3); D.line(x + 7, y - 13, x + 7, y + 13, C.tinta, 7); D.txt('+', x - 22, y - 20, { a: 'center', b: 1, t: 18 }); D.txt('−', x + 22, y - 20, { a: 'center', b: 1, t: 18 }); D.txt(D.num(p.V) + ' V', x, y + 44, { a: 'center', b: 1 }); };
      const eti = (n, R, I) => `${n}: ${D.num(R)} Ω, ${D.num(I)} A`;
      if (!p.tipo) { const P = [[cx, b], [l, b], [l, t], [r, t], [r, b], [cx, b]]; cable(P); corre(P, s.f, col); bombilla(W * .33, t, q.P1, eti('R₁', p.R1, q.I1)); bombilla(W * .69, t, q.P2, eti('R₂', p.R2, q.I2)); }
      else {
        const m = H * .5, a = W * .27, d = W * .73, A = [[cx, b], [l, b], [l, m], [a, m]], B1 = [[a, m], [a, t], [d, t], [d, m]], B2 = [[a, m], [a, m + H * .13], [d, m + H * .13], [d, m]], Z = [[d, m], [r, m], [r, b], [cx, b]];
        [A, B1, B2, Z].forEach(cable); corre(A, s.f, col); corre(B1, s.f1, col); corre(B2, s.f2, col); corre(Z, s.f, col); D.circ(a, m, 6, C.tinta); D.circ(d, m, 6, C.tinta);
        bombilla(cx, t, q.P1, eti('R₁', p.R1, q.I1)); bombilla(cx, m + H * .13, q.P2, eti('R₂', p.R2, q.I2));
      }
      pila(cx, b); D.txt('Puntos rojos: sentido convencional de la corriente', 14, 18, { t: 13, c: C.gris });
    },
    lecturas(s, p) { const q = this.calc(p); return [['Resistencia equivalente', q.R, 'Ω', 2], ['Intensidad total', q.I, 'A', 2], ['Potencia en R₁', q.P1, 'W', 1], ['Potencia en R₂', q.P2, 'W', 1]]; },
    teoria: 'La ley de Ohm relaciona tensión, intensidad y resistencia. En serie, la misma corriente pasa por las dos bombillas y se reparten la tensión. En paralelo, las dos tienen la tensión completa de la pila y la corriente se reparte. El brillo depende de la potencia.',
    formulas: ['V = I·R', 'Serie: R = R<sub>1</sub> + R<sub>2</sub>', 'Paralelo: 1/R = 1/R<sub>1</sub> + 1/R<sub>2</sub>', 'P = V·I'],
    prueba: ['Con resistencias distintas, ¿qué bombilla brilla más en serie? ¿Y en paralelo?', 'En paralelo, cambia solo R₂. ¿Le afecta a la bombilla 1? Así están conectadas las casas.'],
    reto: { q: 'Una pila de 12 V alimenta dos resistencias en serie de 4 Ω y 2 Ω. ¿Qué intensidad circula?', r: 2, u: 'A', pista: 'Suma las resistencias y aplica I = V/R.', test: { p: { tipo: 0, V: 12, R1: 4, R2: 2 }, lee: 'Intensidad total' } }
  });

  sims.push({
    id: 'campo', tema: 'electricidad', nivel: [2, 3], titulo: 'Campo eléctrico de dos cargas',
    resumen: 'Líneas de campo y un punto de prueba que mueves tú.', estatica: true, vivo: true, tactil: 'Mueve el punto de prueba con el ratón o el dedo.',
    params: [{ k: 'q1', n: 'Carga 1', min: -10, max: 10, paso: 1, val: 6, u: 'nC' }, { k: 'q2', n: 'Carga 2', min: -10, max: 10, paso: 1, val: -4, u: 'nC' }, { k: 'd', n: 'Separación', min: .2, max: 1.2, paso: .05, val: .8, u: 'm' }],
    crear: () => ({ t: 0, pt: [.35, .42] }), paso() {}, puntero(s, p, x, y, W, H) { s.pt = [(x - W / 2) / (W / 2.4), (H / 2 - y) / (W / 2.4)]; },
    E(p, x, y) { let X = 0, Y = 0, V = 0; for (const [q, x0] of [[p.q1, -p.d / 2], [p.q2, p.d / 2]]) { const r = Math.max(.004, Math.hypot(x - x0, y)), k = 9 * q / r ** 3; X += k * (x - x0); Y += k * y; V += 9 * q / r; } return [X, Y, V]; },
    dibuja(s, p, W, H) {
      const e = W / 2.4, X = x => W / 2 + x * e, Y = y => H / 2 - y * e, Q = [[p.q1, -p.d / 2], [p.q2, p.d / 2]], mxq = Math.max(Math.abs(p.q1), Math.abs(p.q2), 1), lx = 1.5, ly = H / e / 2 + .3;
      const hazPos = Q.some(q => q[0] > 0), fuertes = Q.slice().sort((a, b) => Math.abs(b[0]) - Math.abs(a[0])), sg0 = Math.sign(fuertes[0][0]), dos = Q[0][0] * Q[1][0] < 0;
      Q.forEach(([q, x0]) => {
        if (!q || dos && Math.sign(q) !== sg0) return; const n = Math.round(Math.abs(q) / mxq * 18), sg = Math.sign(q);
        for (let i = 0; i < n; i++) {
          const a = 2 * PI * (i + .5) / n; let x = x0 + .03 * Math.cos(a), y = .03 * Math.sin(a); const P = [[X(x), Y(y)]];
          for (let j = 0; j < 900; j++) { let v = this.E(p, x, y), m = Math.hypot(v[0], v[1]); if (m < 1e-6) break; const mx = x + sg * v[0] / m * .004, my = y + sg * v[1] / m * .004; v = this.E(p, mx, my); m = Math.hypot(v[0], v[1]) || 1; x += sg * v[0] / m * .008; y += sg * v[1] / m * .008; P.push([X(x), Y(y)]); if (Math.abs(x) > lx || Math.abs(y) > ly || Q.some(q => Math.hypot(x - q[1], y) < .025)) break; }
          D.poly(P, '#8A93A8', 1.6); const k = Math.min(28, P.length >> 1); if (P[k + 1]) { const u = P[k], w = P[k + 1], l = Math.hypot(w[0] - u[0], w[1] - u[1]); D.flecha(u[0] - sg * (w[0] - u[0]) / l * 6, u[1] - sg * (w[1] - u[1]) / l * 6, sg * (w[0] - u[0]) / l * 14, sg * (w[1] - u[1]) / l * 14, '#5B6780', null, 1.6); }
        }
      });
      Q.forEach(([q, x0], i) => { D.circ(X(x0), H / 2, 20, q > 0 ? C.rojo : q < 0 ? C.azul : '#fff', C.tinta); D.txt(q > 0 ? '+' : q < 0 ? '−' : '0', X(x0), H / 2, { a: 'center', b: 1, t: 22, c: q ? '#fff' : C.tinta, halo: false }); });
      if (D.mini) return; const [x, y] = s.pt, v = this.E(p, x, y), m = Math.hypot(v[0], v[1]), L = Math.min(110, 22 + 14 * Math.log2(1 + m / 20)); D.flecha(X(x), Y(y), v[0] / (m || 1) * L, -v[1] / (m || 1) * L, C.ac, 'E'); D.circ(X(x), Y(y), 8, C.tinta, '#fff'); D.regla(20, H - 18, e, 'm');
    },
    lecturas(s, p) { const v = this.E(p, ...s.pt); return [['Campo en el punto', Math.hypot(v[0], v[1]), 'N/C', 0], ['Potencial en el punto', v[2], 'V', 0], ['Fuerza entre las cargas', 9 * Math.abs(p.q1 * p.q2) / p.d ** 2 / 1000, 'μN', 2]]; },
    teoria: 'El campo eléctrico indica hacia dónde empujaría la carga 1 a otra carga positiva colocada en cada punto. Las líneas salen de las cargas positivas y llegan a las negativas. Donde están más juntas, el campo es más intenso. El campo total es la suma vectorial del que crea cada carga.',
    formulas: ['E = K·|q| / r²', 'V = K·q / r', 'K = 9·10⁹ N·m²/C²'],
    prueba: ['Pon dos cargas iguales y lleva el punto justo al centro. ¿Cuánto vale el campo? ¿Y el potencial?', 'Con una positiva y otra negativa iguales, repite en el centro. ¿Qué ha cambiado?'],
    reto: { q: '¿Qué campo crea una carga de 4 nC a 0,3 m de distancia? (K = 9·10⁹ N·m²/C²)', r: 400, u: 'N/C', pista: 'E = K·q/r². Pasa los nC a C.', test: { p: { q1: 4, q2: 0, d: .6 }, s: { pt: [0, 0] }, lee: 'Campo en el punto' } }
  });

  const part = { 1: [1, 1.6726e-27, 'Protón'], 2: [2, 6.6447e-27, 'Partícula alfa'], 3: [-1, 1.6726e-27, 'Antiprotón'] };
  sims.push({
    id: 'magnetico', tema: 'electricidad', nivel: [3], titulo: 'Partículas en un campo magnético',
    resumen: 'La fuerza que hace girar a los protones en un ciclotrón.', mini: 1.9,
    params: [{ k: 'tipo', n: 'Partícula', op: [[1, 'Protón'], [2, 'Partícula alfa'], [3, 'Antiprotón']], val: 1 }, { k: 'v', n: 'Velocidad', min: 2, max: 10, paso: .5, val: 8, u: '·10⁵ m/s' }, { k: 'B', n: 'Campo magnético', min: 20, max: 200, paso: 5, val: 60, u: 'mT' }],
    calc(p) { const [z, m] = part[p.tipo], q = Math.abs(z) * 1.6022e-19, v = p.v * 1e5, B = p.B / 1000; return { r: m * v / q / B * 100, T: 2 * PI * m / q / B * 1e6, F: q * v * B * 1e15, z }; },
    crear: () => ({ t: 0 }), paso(s, p, dt) { s.t += dt / 2.5; },
    dibuja(s, p, W, H) {
      const q = this.calc(p), e = Math.min(W, H) / 62, R = q.r * e, cy = H / 2, x0 = W / 2, sg = Math.sign(q.z), paso = 58, n = Math.round(8 - p.B / 40);
      const g = 90 - p.B * .2; for (let x = g / 2; x < W; x += g) for (let y = g / 2; y < H; y += g) { D.line(x - 5, y - 5, x + 5, y + 5, '#A9B4C8', 2); D.line(x - 5, y + 5, x + 5, y - 5, '#A9B4C8', 2); }
      // Campo hacia dentro: una carga positiva gira en sentido antihorario
      const yb = cy + sg * Math.min(R, H * .42), cY = yb - sg * R, w = 2 * PI * s.t / q.T, a = sg * PI / 2 - sg * w, x = x0 + R * Math.cos(a), y = cY + R * Math.sin(a);
      D.circ(x0, cY, R, null, C.suave, 2, [6, 6]); const P = [], m = Math.min(w, 2 * PI); for (let i = 0; i <= 100; i++) { const b = sg * PI / 2 - sg * (w - m + m * i / 100); P.push([x0 + R * Math.cos(b), cY + R * Math.sin(b)]); } D.poly(P, D.c && '#D08A00', 4);
      D.flecha(x, y, sg * Math.sin(a) * 70, -sg * Math.cos(a) * 70, C.vel, 'v'); D.flecha(x, y, -Math.cos(a) * 56, -Math.sin(a) * 56, C.fza, 'F'); D.circ(x, y, 13, q.z > 0 ? C.rojo : C.azul, '#fff'); D.txt(q.z > 0 ? '+' : '−', x, y, { a: 'center', b: 1, c: '#fff', halo: false, t: 18 });
      D.txt('× campo B hacia dentro de la pantalla', 14, 20, { t: 14, b: 1 }); D.regla(20, H - 18, e, 'cm');
    },
    lecturas(s, p) { const q = this.calc(p); return [['Radio de giro', q.r, 'cm', 2], ['Periodo', q.T, 'μs', 3], ['Fuerza', q.F, 'fN', 2], ['Tiempo real transcurrido', s.t, 'μs', 2]]; },
    teoria: 'La fuerza magnética es siempre perpendicular a la velocidad: no acelera ni frena la partícula, solo la desvía. Por eso describe una circunferencia. Con el campo hacia dentro de la pantalla, las cargas positivas giran en sentido antihorario y las negativas, al revés. La animación va muchísimo más lenta que la realidad.',
    formulas: ['F = q·v·B', 'r = m·v / (q·B)', 'T = 2π·m / (q·B)'],
    prueba: ['Sube la velocidad. ¿Cambia el periodo? Esa es la idea del ciclotrón.', 'Cambia protón por antiprotón. Así se distinguen en un detector.'],
    reto: { q: 'Un protón (m = 1,67·10⁻²⁷ kg, q = 1,6·10⁻¹⁹ C) entra a 5·10⁵ m/s en un campo de 100 mT. ¿Qué radio tiene su órbita, en cm?', r: 5.22, u: 'cm', pista: 'r = m·v/(q·B) sale en metros.', test: { p: { tipo: 1, v: 5, B: 100 }, lee: 'Radio de giro' } }
  });
})();
