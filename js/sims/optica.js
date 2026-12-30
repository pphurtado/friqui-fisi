(function () {
  const { sims } = FF, C = D.C, rad = Math.PI / 180;

  sims.push({
    id: 'refraccion', tema: 'optica', nivel: [1, 3], titulo: 'Refracción y reflexión total',
    resumen: 'La luz se dobla al cambiar de medio. A veces, ni sale.', estatica: true,
    params: [{ k: 'n1', n: 'Índice del medio de arriba', min: 1, max: 2.5, paso: .01, val: 1, u: '' }, { k: 'n2', n: 'Índice del medio de abajo', min: 1, max: 2.5, paso: .01, val: 1.5, u: '' }, { k: 'i', n: 'Ángulo de incidencia', min: 0, max: 89, paso: 1, val: 50, u: '°' }],
    calc(p) { const s = p.n1 / p.n2 * Math.sin(p.i * rad), tot = s > 1, r = tot ? NaN : Math.asin(s), i = p.i * rad; let R = 1; if (!tot) { const a = p.n1 * Math.cos(i), b = p.n2 * Math.cos(r), c = p.n1 * Math.cos(r), d = p.n2 * Math.cos(i); R = (((a - b) / (a + b)) ** 2 + ((c - d) / (c + d)) ** 2) / 2; } return { tot, r, R, lim: p.n1 > p.n2 ? Math.asin(p.n2 / p.n1) / rad : NaN }; },
    crear: () => ({ t: 0 }), paso() {},
    dibuja(s, p, W, H) {
      const q = this.calc(p), cx = W / 2, cy = H / 2, L = Math.hypot(W, H), i = p.i * rad, tono = n => `rgba(130,56,199,${(n - 1) * .22})`;
      D.rect(0, 0, W, cy, tono(p.n1)); D.rect(0, cy, W, cy, tono(p.n2)); D.line(0, cy, W, cy); D.line(cx, 20, cx, H - 20, C.gris, 1.5, [6, 6]);
      const arco = (a0, a1, r) => { D.c.beginPath(); D.c.arc(cx, cy, r, a0, a1); D.c.strokeStyle = C.tinta; D.c.lineWidth = 1.5; D.c.stroke(); }, col = '#D6331C';
      arco(-Math.PI / 2 - i, -Math.PI / 2, 60); D.line(cx - L * Math.sin(i), cy - L * Math.cos(i), cx, cy, col, 5); D.flecha(cx - 170 * Math.sin(i), cy - 170 * Math.cos(i), 40 * Math.sin(i), 40 * Math.cos(i), col, null, 5);
      D.c.globalAlpha = Math.max(.18, Math.sqrt(q.R)); D.line(cx, cy, cx + L * Math.sin(i), cy - L * Math.cos(i), col, 5); D.c.globalAlpha = 1;
      if (!q.tot) { D.c.globalAlpha = Math.max(.25, 1 - q.R); D.line(cx, cy, cx + L * Math.sin(q.r), cy + L * Math.cos(q.r), col, 5); D.c.globalAlpha = 1; arco(Math.PI / 2 - q.r, Math.PI / 2, 60); D.txt('r = ' + D.num(q.r / rad, 1) + '°', cx - 12, cy + 80, { a: 'right', b: 1 }); }
      else D.txt('Reflexión total: no sale nada de luz', cx, H - 40, { a: 'center', b: 1, c: C.ac });
      D.txt('i = ' + p.i + '°', cx + 12, cy - 80, { b: 1 }); D.txt('n₁ = ' + D.num(p.n1), 16, cy - 20, { b: 1 }); D.txt('n₂ = ' + D.num(p.n2), 16, cy + 22, { b: 1 });
    },
    lecturas(s, p) { const q = this.calc(p); return [['Ángulo de refracción', q.tot ? 'no hay' : q.r / rad, '°', 1], ['Ángulo límite', isNaN(q.lim) ? 'no hay' : q.lim, '°', 1], ['Luz reflejada', q.R * 100, '%', 0], ['Velocidad en el medio 2', 300000 / p.n2, 'km/s', 0]]; },
    teoria: 'La luz viaja más despacio cuanto mayor es el índice de refracción. Al cambiar de velocidad, cambia de dirección. Si pasa a un medio de índice menor y llega muy inclinada, no puede salir: es la reflexión total, la base de la fibra óptica. Valores típicos: aire 1,00; agua 1,33; vidrio 1,5; diamante 2,42.',
    formulas: ['n = c / v', 'n<sub>1</sub>·sen i = n<sub>2</sub>·sen r'],
    prueba: ['Pon agua arriba (1,33) y aire abajo (1,00). Busca el ángulo a partir del cual la luz ya no sale.', 'Iguala los dos índices. ¿Qué le pasa al rayo?'],
    reto: { q: 'La luz entra del aire (n = 1) a un vidrio (n = 1,5) con 30° de incidencia. ¿Cuál es el ángulo de refracción?', r: 19.5, u: '°', pista: 'sen r = sen 30° / 1,5.', test: { p: { n1: 1, n2: 1.5, i: 30 }, lee: 'Ángulo de refracción' } }
  });

  sims.push({
    id: 'lentes', tema: 'optica', nivel: [3], titulo: 'Lentes',
    resumen: 'Sigue los rayos hasta la imagen: real, virtual, grande o pequeña.', estatica: true,
    params: [{ k: 'tipo', n: 'Tipo de lente', op: [[1, 'Convergente'], [-1, 'Divergente']], val: 1 }, { k: 'f', n: 'Distancia focal', min: 5, max: 20, paso: .5, val: 12, u: 'cm' }, { k: 'd', n: 'Distancia del objeto', min: 3, max: 55, paso: .5, val: 30, u: 'cm' }, { k: 'h', n: 'Altura del objeto', min: 2, max: 10, paso: .5, val: 6, u: 'cm' }],
    calc(p) { const f = p.f * p.tipo, inv = 1 / f - 1 / p.d, inf = Math.abs(inv) < 1e-9, s = inf ? Infinity : 1 / inv; return { f, s, inf, b: inf ? Infinity : -s / p.d }; },
    crear: () => ({ t: 0 }), paso() {},
    dibuja(s, p, W, H) {
      const q = this.calc(p), e = W / 120, cx = W / 2, cy = H / 2, X = x => cx + x * e, Y = y => cy - y * e, k = Math.max(1, Math.min(1.6, H / W * 2)), Yv = y => cy - y * e * k;
      D.line(0, cy, W, cy, C.gris, 1.5); const hl = Math.min(H * .42, 190), c = D.c, b = p.tipo > 0 ? 18 : 7;
      c.beginPath(); if (p.tipo > 0) { c.moveTo(cx, cy - hl); c.quadraticCurveTo(cx + 34, cy, cx, cy + hl); c.quadraticCurveTo(cx - 34, cy, cx, cy - hl); } else { c.moveTo(cx - 15, cy - hl); c.quadraticCurveTo(cx + 5, cy, cx - 15, cy + hl); c.lineTo(cx + 15, cy + hl); c.quadraticCurveTo(cx - 5, cy, cx + 15, cy - hl); c.closePath(); }
      c.fillStyle = 'rgba(130,56,199,.16)'; c.fill(); c.strokeStyle = D.tema; c.lineWidth = 2; c.stroke();
      [[-p.f, p.tipo > 0 ? 'F' : 'F′'], [p.f, p.tipo > 0 ? 'F′' : 'F']].forEach(([x, n]) => { D.circ(X(x), cy, 5, C.tinta); D.txt(n, X(x), cy + 20, { a: 'center', b: 1 }); });
      const far = 300, ray = (y0, m, col) => { D.line(X(-p.d), Yv(p.h), cx, Yv(y0), col, 2.5); D.line(cx, Yv(y0), X(far), Yv(y0 + m * far), col, 2.5); if (q.s < 0) D.line(cx, Yv(y0), X(q.s), Yv(y0 + m * q.s), col, 1.5, [6, 5]); };
      ray(p.h, -p.h / q.f, '#D6331C'); ray(0, -p.h / p.d, '#0B7FAE');
      if (Math.abs(p.d - q.f) > .3) { const y3 = -p.h * q.f / (p.d - q.f); if (Math.abs(Yv(y3) - cy) < hl) ray(y3, 0, '#00857A'); }
      D.flecha(X(-p.d), cy, 0, -p.h * e * k, C.tinta, null, 5); D.txt('objeto', X(-p.d), cy + 20, { a: 'center', t: 13 });
      if (!q.inf) { const hi = q.b * p.h, x = X(q.s); if (x > 0 && x < W) { D.c.globalAlpha = q.s < 0 ? .55 : 1; D.flecha(x, cy, 0, -hi * e * k, D.tema, null, 5); D.c.globalAlpha = 1; D.txt(q.s > 0 ? 'imagen real' : 'imagen virtual', x, cy + (hi < 0 ? -16 : 40), { a: 'center', t: 13, c: D.tema, b: 1 }); } else D.txt('La imagen queda fuera del dibujo', W / 2, 20, { a: 'center', b: 1, c: C.ac }); }
      else D.txt('Los rayos salen paralelos: no hay imagen', W / 2, 20, { a: 'center', b: 1, c: C.ac });
    },
    lecturas(s, p) { const q = this.calc(p); return [["Posición de la imagen (s′)", q.s, 'cm', 1], ['Aumento lateral', q.b, '×', 2], ['Altura de la imagen', q.inf ? Infinity : q.b * p.h, 'cm', 1], ['Imagen', q.inf ? 'en el infinito' : q.s > 0 ? 'real, invertida' : 'virtual, derecha', '']]; },
    teoria: 'Tres rayos bastan para encontrar la imagen: el que llega paralelo al eje se desvía hacia el foco imagen, el que pasa por el centro no se desvía y el que pasa por el foco objeto sale paralelo. Si los rayos se cruzan de verdad, la imagen es real; si solo se cruzan sus prolongaciones, es virtual. Se usa el criterio de signos DIN: el objeto está en <i>s</i> negativa.',
    formulas: ["1/s′ − 1/s = 1/f′", "A = y′/y = s′/s"],
    prueba: ['Acerca el objeto hasta que quede entre el foco y la lente. Acabas de fabricar una lupa.', 'Con una lente divergente, intenta conseguir una imagen real. ¿Se puede?'],
    reto: { q: 'Un objeto está a 30 cm de una lente convergente de 10 cm de focal. ¿A qué distancia de la lente se forma la imagen?', r: 15, u: 'cm', pista: '1/s′ = 1/10 − 1/30.', test: { p: { tipo: 1, f: 10, d: 30 }, lee: 'Posición de la imagen (s′)' } }
  });

  sims.push({
    id: 'prisma', tema: 'optica', nivel: [0, 1, 3], titulo: 'Prisma y arcoíris',
    resumen: 'La luz blanca esconde todos los colores.', estatica: true,
    params: [{ k: 'v', n: 'Vidrio', op: [[0, 'Corriente (crown)'], [1, 'Denso (flint)']], val: 1 }, { k: 'A', n: 'Ángulo del prisma', min: 40, max: 70, paso: 1, val: 60, u: '°' }, { k: 'i', n: 'Ángulo de incidencia', min: 30, max: 85, paso: 1, val: 64, u: '°' }],
    n: (p, l) => p.v ? 1.728 + 13420 / l / l : 1.5046 + 4200 / l / l,
    traza(p, l) { const n = this.n(p, l), r = Math.asin(Math.sin(p.i * rad) / n), r2 = p.A * rad - r, s = n * Math.sin(r2); return { r, r2, tot: s > 1, i2: s > 1 ? NaN : Math.asin(s), d: s > 1 ? NaN : p.i + Math.asin(s) / rad - p.A }; },
    crear: () => ({ t: 0 }), paso() {},
    dibuja(s, p, W, H) {
      D.rect(0, 0, W, H, '#141B33'); const a = p.A * rad / 2, L = Math.min(H * .72, W * .5), h = L * Math.cos(a), cx = W * .46, ty = H * .52 - h / 2, bx = L * Math.sin(a), T = [cx, ty], c = D.c;
      D.poly([T, [cx + bx, ty + h], [cx - bx, ty + h], T], 'rgba(255,255,255,.75)', 2, null, 'rgba(180,200,255,.16)');
      const P = [cx - bx / 2, ty + h / 2], ai = a - p.i * rad; D.line(P[0] - 900 * Math.cos(ai), P[1] - 900 * Math.sin(ai), P[0], P[1], '#fff', 5); c.save(); c.globalCompositeOperation = 'lighter'; let tot = 0;
      for (let l = 400; l <= 700; l += 6) {
        const q = this.traza(p, l), an = a - q.r, dx = Math.cos(an), dy = Math.sin(an), ux = Math.sin(a), uy = Math.cos(a), det = dx * uy - dy * ux, wx = T[0] - P[0], wy = T[1] - P[1], t = (wx * uy - wy * ux) / det, Q = [P[0] + dx * t, P[1] + dy * t];
        c.globalAlpha = .42; D.line(P[0], P[1], Q[0], Q[1], D.luz(l), 2.5); if (q.tot) { tot++; continue; } const o = -a + q.i2; D.line(Q[0], Q[1], Q[0] + 1200 * Math.cos(o), Q[1] + 1200 * Math.sin(o), D.luz(l), 3.5);
      }
      c.restore(); if (tot) D.txt(tot > 50 ? 'Reflexión total en la segunda cara: sube el ángulo de incidencia' : 'Algunos colores ya no salen: reflexión total', W / 2, H - 22, { a: 'center', b: 1, c: '#fff', fondo: '#141B33', t: 14 });
    },
    lecturas(s, p) { const f = l => { const q = this.traza(p, l); return q.tot ? 'no sale' : q.d; }, r = f(656), v = f(436); return [['Desviación del rojo', r, '°', 1], ['Desviación del amarillo', f(589), '°', 1], ['Desviación del azul', v, '°', 1], ['Índice para el amarillo', this.n(p, 589), '', 3]]; },
    teoria: 'El índice de refracción del vidrio no es igual para todos los colores: es algo mayor para el azul que para el rojo. Por eso cada color se desvía un ángulo distinto y la luz blanca se abre en un espectro. En las gotas de lluvia pasa algo parecido, y vemos el arcoíris.',
    formulas: ['sen i = n·sen r', 'δ = i + i′ − A'],
    prueba: ['¿Qué color se desvía más? Compruébalo con los datos.', 'Cambia de vidrio. ¿Cuál abre más el abanico de colores?'],
    reto: { q: 'Prisma de 60° con n = 1,517 para el amarillo. Si la luz entra a 50°, ¿cuánto se desvía el amarillo en total?', r: 38.6, u: '°', pista: 'Halla r en la primera cara, luego r′ = 60° − r y el ángulo de salida i′.', test: { p: { v: 0, A: 60, i: 50 }, lee: 'Desviación del amarillo' } }
  });
})();
