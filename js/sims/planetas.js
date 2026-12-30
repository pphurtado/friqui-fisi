(function () {
  const { sims } = FF, C = D.C, PI = Math.PI, UA = 4.7405; // 1 UA/año en km/s

  sims.push({
    id: 'orbitas', tema: 'planetas', nivel: [3], titulo: 'Órbitas y leyes de Kepler',
    resumen: 'Lanza un planeta: círculo, elipse o adiós para siempre.', mini: 3,
    params: [{ k: 'r', n: 'Distancia inicial al Sol', min: .4, max: 2, paso: .05, val: 1, u: 'UA' }, { k: 'v', n: 'Velocidad inicial', min: 10, max: 50, paso: .5, val: 35, u: 'km/s' }],
    elem(p) { const v = p.v / UA, M = 4 * PI * PI, E = v * v / 2 - M / p.r, a = -M / 2 / E, e = Math.abs(p.r * v * v / M - 1), lig = E < -1e-6; return { a: lig ? a : Infinity, e, lig, T: lig ? Math.pow(a, 1.5) : Infinity, rp: lig ? a * (1 - e) : p.r, ra: lig ? a * (1 + e) : Infinity }; },
    crear(p) { return { t: 0, q: [p.r, 0, 0, p.v / UA], tr: [[p.r, 0, 0]] }; },
    paso(s, p, dt) {
      const o = this.elem(p), M = 4 * PI * PI; let D_ = dt * (o.lig ? o.T / 8 : .25); const f = q => { const r3 = Math.hypot(q[0], q[1]) ** 3; return [q[2], q[3], -M * q[0] / r3, -M * q[1] / r3]; }, mas = (q, k, h) => q.map((v, i) => v + k[i] * h);
      for (let i = 0; D_ > 0 && i < 4000; i++) {
        const r = Math.hypot(s.q[0], s.q[1]), h = Math.min(D_, .004 * Math.pow(r, 1.5)), a = f(s.q), b = f(mas(s.q, a, h / 2)), c = f(mas(s.q, b, h / 2)), d = f(mas(s.q, c, h));
        s.q = s.q.map((v, j) => v + h / 6 * (a[j] + 2 * b[j] + 2 * c[j] + d[j])); s.t += h; D_ -= h;
      }
      s.tr.push([s.q[0], s.q[1], s.t]); if (s.tr.length > 1400) s.tr.shift(); if (Math.hypot(s.q[0], s.q[1]) > 12) s.fin = true;
    },
    dibuja(s, p, W, H) {
      D.rect(0, 0, W, H, '#10183A'); for (let i = 0; i < 90; i++) D.circ((i * 197.3) % W, (i * 91.7 + i * i * 3.1) % H, i % 7 ? .8 : 1.5, 'rgba(255,255,255,.5)');
      const o = this.elem(p), xa = o.lig ? Math.max(p.r, 2 * o.a - p.r) : 5, x1 = p.r, b = o.lig ? o.a * Math.sqrt(1 - o.e ** 2) : 4, e = Math.min((W - 100) / (xa + x1), (H - 70) / 2 / Math.max(b, .25)), cx = 50 + (W - 100 - (xa + x1) * e) / 2 + xa * e, cy = H / 2, X = x => cx + x * e, Y = y => cy - y * e;
      if (o.lig) { const v = s.tr.filter(q => q[2] > s.t - o.T * .06); if (v.length > 1) D.poly([[X(0), Y(0)], ...v.map(q => [X(q[0]), Y(q[1])])], null, 0, null, 'rgba(245,190,11,.45)'); }
      D.poly(s.tr.map(q => [X(q[0]), Y(q[1])]), '#8FA6E8', 2);
      D.circ(X(0), Y(0), 22, 'rgba(245,190,11,.25)'); D.circ(X(0), Y(0), 13, C.sol);
      const x = X(s.q[0]), y = Y(s.q[1]), k = 5.2 * UA / 3.4; D.flecha(x, y, s.q[2] * k, -s.q[3] * k, '#4FE0C8'); const R = Math.hypot(s.q[0], s.q[1]); D.flecha(x, y, -s.q[0] / R * 34, s.q[1] / R * 34, '#8FB4FF');
      D.circ(x, y, 8, '#fff'); const oo = { c: '#fff', halo: false, t: 14 };
      D.txt('Verde: velocidad. Azul: dirección de la fuerza.', 14, 20, oo); if (o.lig) D.txt('El sector amarillo tiene siempre la misma área', 14, H - 18, oo); else D.txt('Va demasiado rápido: escapa del Sol', 14, H - 18, { ...oo, b: 1 });
    },
    lecturas(s, p) { const o = this.elem(p); return [['Distancia al Sol', Math.hypot(s.q[0], s.q[1]), 'UA', 2], ['Velocidad', Math.hypot(s.q[2], s.q[3]) * UA, 'km/s', 1], ['Periodo', o.lig ? o.T : 'no vuelve', 'años', 2], ['Semieje mayor', o.lig ? o.a : 'abierta', 'UA', 2], ['Excentricidad', o.e, '', 2]]; },
    teoria: 'Primera ley: la órbita es una elipse con el Sol en un foco. Segunda: la línea Sol–planeta barre áreas iguales en tiempos iguales, así que cerca del Sol va más deprisa. Tercera: cuanto mayor es la órbita, más largo es el año, según <i>T² ∝ a³</i>.',
    formulas: ['T² = a³ (T en años, a en UA)', 'F = G·M·m / r²', 'v<sub>escape</sub> = √(2GM / r)'],
    prueba: ['A 1 UA, busca la velocidad que da una órbita circular. Es la de la Tierra.', 'Sin moverte de 1 UA, sube la velocidad hasta que escape. ¿Cuántas veces mayor es que la circular?'],
    reto: { q: 'Un planeta tiene un semieje mayor de 4 UA. ¿Cuántos años tarda en dar una vuelta al Sol?', r: 8, u: 'años', pista: 'T² = a³ = 64.' }
  });

  const ast = [['Luna', 1.62, '#9AA3B5'], ['Marte', 3.71, '#C8552B'], ['Tierra', 9.81, '#1F6FD6'], ['Júpiter', 24.79, '#B98A55']];
  sims.push({
    id: 'caida', tema: 'planetas', nivel: [0, 1], titulo: 'Caída libre en otros mundos',
    resumen: 'La misma piedra, soltada a la vez en la Luna, Marte, la Tierra y Júpiter.', mini: 1.6,
    params: [{ k: 'h', n: 'Altura', min: 5, max: 100, paso: 1, val: 40, u: 'm' }, { k: 'm', n: 'Masa', min: 1, max: 100, paso: 1, val: 60, u: 'kg' }],
    crear: () => ({ t: 0 }), paso(s, p, dt) { const T = Math.sqrt(2 * p.h / 1.62); s.t += dt; if (s.t >= T) { s.t = T; s.fin = true; } },
    dibuja(s, p, W, H) {
      const w = W / 4, y0 = H - 74, y1 = 56, e = (y0 - y1) / p.h;
      ast.forEach(([n, g, col], i) => {
        const x = w * i, T = Math.sqrt(2 * p.h / g), t = Math.min(s.t, T), y = p.h - g * t * t / 2; D.rect(x, 0, w, H, col + '1C'); D.rect(x, y0, w, H - y0, col); if (i) D.line(x, 0, x, H, '#fff', 3);
        D.line(x + w / 2, y1 - 12, x + w / 2, y0, col, 1.5, [4, 6]); const st = T / 6; for (let k = 0; k * .5 <= t; k++) D.circ(x + w / 2, y0 - (p.h - g * (k * .5) ** 2 / 2) * e - 12, 4, col + '88');
        D.circ(x + w / 2, y0 - y * e - 12, 12, C.tinta, '#fff'); D.txt(n, x + w / 2, 22, { a: 'center', b: 1, t: 17 });
        D.txt(D.num(t, 2) + ' s', x + w / 2, y0 + 24, { a: 'center', b: 1, c: '#fff', halo: false, t: 17 }); D.txt(D.num(p.m * g, 0) + ' N', x + w / 2, y0 + 50, { a: 'center', c: '#fff', halo: false });
      });
    },
    lecturas(s, p) { return ast.map(([n, g]) => ['Tiempo de caída en ' + (n === 'Luna' || n === 'Tierra' ? 'la ' : '') + n, Math.sqrt(2 * p.h / g), 's', 2]); },
    teoria: 'La masa es la cantidad de materia y no cambia de un mundo a otro. El peso es la fuerza con que te atrae el planeta, y sí cambia. Sin aire, todos los objetos caen igual de rápido en el mismo lugar, pesen lo que pesen. En el suelo de cada columna están el tiempo y el peso. Se ha quitado el aire en todos, y en Júpiter, que no tiene suelo, se usa la gravedad de sus nubes altas.',
    formulas: ['P = m·g', 'h = ½·g·t²'],
    prueba: ['Cambia la masa. ¿Cambian los tiempos? ¿Y los pesos?', 'Multiplica la altura por 4. ¿Por cuánto se multiplica el tiempo?'],
    reto: { q: 'Un astronauta suelta un martillo desde 20 m en la Luna (g = 1,62 m/s²). ¿Cuánto tarda en caer?', r: 4.97, u: 's', pista: 't = √(2h/g).', test: { p: { h: 20 }, lee: 'Tiempo de caída en la Luna' } }
  });

  const RT = 6371, GM = 398600.4;
  sims.push({
    id: 'satelites', tema: 'planetas', nivel: [2, 3], titulo: 'Satélites de la Tierra',
    resumen: 'De la Estación Espacial a los que parecen quietos en el cielo.', mini: 2.2,
    params: [{ k: 'h', n: 'Altura sobre la superficie', min: 300, max: 40000, paso: 10, val: 12000, u: 'km' }],
    calc(p) { const r = RT + p.h, v = Math.sqrt(GM / r); return { r, v, T: 2 * PI * r / v / 3600, g: GM / r / r * 1000 }; },
    crear: () => ({ t: 0 }), paso(s, p, dt) { s.t += dt * 1.2; },
    dibuja(s, p, W, H) {
      D.rect(0, 0, W, H, '#10183A'); const q = this.calc(p), cx = W / 2, cy = H / 2, e = (Math.min(W, H) / 2 - 22) / 46400, R = RT * e, g = 2 * PI * s.t / 23.934, a = 2 * PI * s.t / q.T;
      D.circ(cx, cy, 42157 * e, null, 'rgba(255,255,255,.3)', 1.5, [4, 6]); D.txt('órbita geoestacionaria', cx, cy - 42157 * e + 24, { a: 'center', c: '#C9D4F5', halo: false, t: 13 });
      D.circ(cx, cy, R, '#2F7FE0'); for (const [o, r, z] of [[.2, .55, .3], [2.3, .5, .36], [4, .6, .24]]) D.circ(cx + R * r * Math.cos(g + o), cy - R * r * Math.sin(g + o), R * z, '#4FA36B');
      D.line(cx, cy, cx + R * Math.cos(g), cy - R * Math.sin(g), '#fff', 2); D.circ(cx + R * Math.cos(g), cy - R * Math.sin(g), 4.5, C.rojo, '#fff', 1.5);
      const x = cx + q.r * e * Math.cos(a), y = cy - q.r * e * Math.sin(a); D.circ(cx, cy, q.r * e, null, C.sol, 1.5); D.flecha(x, y, -Math.sin(a) * q.v * 9, -Math.cos(a) * q.v * 9, '#4FE0C8', null, 3);
      D.c.save(); D.c.translate(x, y); D.c.rotate(-a); D.rect(-4, -14, 8, 28, '#8FB4FF'); D.rect(-6, -5, 12, 10, '#fff'); D.c.restore();
      D.txt('Vista desde el polo norte. Han pasado ' + D.num(s.t, 1) + ' h', 14, H - 18, { c: '#fff', halo: false, t: 14 });
    },
    lecturas(s, p) { const q = this.calc(p); return [['Velocidad orbital', q.v, 'km/s', 2], ['Periodo', q.T, 'h', 2], ['Radio de la órbita', q.r, 'km', 0], ['Gravedad a esa altura', q.g, 'm/s²', 2]]; },
    teoria: 'Un satélite está cayendo todo el tiempo, pero va tan deprisa hacia un lado que nunca llega al suelo. La gravedad hace de fuerza centrípeta, y eso fija la velocidad para cada altura: cuanto más lejos, más despacio.',
    formulas: ['G·M·m / r² = m·v² / r', 'v = √(G·M / r)', 'T = 2π·r / v'],
    prueba: ['Busca la altura en la que el satélite acompaña siempre al punto rojo del ecuador.', 'Baja a 400 km, la altura aproximada de la Estación Espacial. ¿Cuántas vueltas da al día?'],
    reto: { q: '¿A qué velocidad se mueve un satélite a 400 km de altura? (radio terrestre 6371 km, GM = 398 600 km³/s²)', r: 7.67, u: 'km/s', pista: 'r = 6371 + 400 km y v = √(GM/r).', test: { p: { h: 400 }, lee: 'Velocidad orbital' } }
  });
})();
