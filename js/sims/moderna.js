(function () {
  const { sims } = FF, C = D.C, PI = Math.PI, HC = 1239.84;

  sims.push({
    id: 'fotoelectrico', tema: 'moderna', nivel: [3], titulo: 'Efecto fotoeléctrico',
    resumen: 'La luz arranca electrones, pero no cualquier luz.', mini: 2.2,
    params: [{ k: 'W', n: 'Metal', op: [[2.14, 'Cesio (2,14 eV)'], [2.36, 'Sodio (2,36 eV)'], [4.3, 'Cinc (4,3 eV)'], [4.7, 'Cobre (4,7 eV)']], val: 2.36 }, { k: 'l', n: 'Longitud de onda', min: 150, max: 750, paso: 5, val: 400, u: 'nm' }, { k: 'I', n: 'Intensidad de la luz', min: 1, max: 10, paso: 1, val: 5, u: '' }],
    calc(p) { const E = HC / p.l; return { E, Ec: E - p.W, l0: HC / p.W, v: E > p.W ? Math.sqrt(2 * (E - p.W) * 1.6022e-19 / 9.1094e-31) / 1000 : 0 }; },
    crear: () => ({ t: 0, f: [], e: [], ac: 0, n: 0 }),
    paso(s, p, dt) {
      const q = this.calc(p); s.t += dt; s.ac += dt * p.I * 1.6;
      while (s.ac > 1) { s.ac--; s.n++; s.f.push({ u: 0, y: ((s.n * .618) % 1) }); }
      for (const f of s.f) { f.u += dt * .9; if (f.u >= 1 && q.Ec > 0) s.e.push({ x: 0, y: f.y, a: ((s.n * 37 + f.y * 91) % 10 - 5) / 14, k: Math.sqrt(1 - .75 * ((f.y * 7.3) % 1)) }); }
      s.f = s.f.filter(f => f.u < 1); const v = Math.sqrt(Math.max(0, q.Ec)) * .34 * dt; for (const e of s.e) e.x += v * e.k; s.e = s.e.filter(e => e.x < 1.1).slice(-150);
    },
    dibuja(s, p, W, H) {
      const q = this.calc(p), col = D.luz(p.l), px = W * .13, y0 = H * .32, h = H * .52, lx = W * .72, ly = 34;
      D.rect(px - 26, y0, 26, h, '#A7AFBE', C.tinta); D.txt('metal', px - 13, y0 + h + 20, { a: 'center', t: 14 }); D.poly([[px, y0 + h], [px, y0], [lx - 24, ly], [lx + 24, ly + 26]], null, 0, null, col + '');
      D.c.globalAlpha = .84; D.poly([[px, y0 + h], [px, y0], [lx - 24, ly], [lx + 24, ly + 26]], null, 0, null, '#fff'); D.c.globalAlpha = 1;
      for (const f of s.f) { const X = lx + (px - lx) * f.u, Y = ly + 14 + (y0 + h * f.y - ly - 14) * f.u, a = Math.atan2(y0 + h * f.y - ly, px - lx), P = []; for (let i = -14; i <= 14; i += 2) { const z = 5 * Math.sin(i * 260 / p.l) * (1 - Math.abs(i) / 16); P.push([X + i * Math.cos(a) - z * Math.sin(a), Y + i * Math.sin(a) + z * Math.cos(a)]); } D.poly(P, col, 3); }
      D.c.save(); D.c.translate(lx, ly + 13); D.c.rotate(-.35); D.rect(-14, -22, 56, 44, C.tinta, null, 6); D.rect(-20, -20, 9, 40, col, null, 3); D.c.restore();
      for (const e of s.e) { const X = px + e.x * (W - px), Y = y0 + h * e.y + e.a * e.x * h; D.circ(X, Y, 7, C.azul); D.line(X - 3, Y, X + 3, Y, '#fff', 1.8); }
      D.txt(q.Ec > 0 ? 'Salen electrones' : 'No sale ninguno: a cada fotón le falta energía', W / 2, H - 18, { a: 'center', b: 1, c: q.Ec > 0 ? C.vel : C.ac });
      D.txt(p.l < 380 ? 'ultravioleta' : p.l > 750 ? 'infrarrojo' : 'luz visible', lx + 52, ly + 34, { t: 14 });
    },
    lecturas(s, p) { const q = this.calc(p); return [['Energía de cada fotón', q.E, 'eV', 2], ['Energía cinética máxima', Math.max(0, q.Ec), 'eV', 2], ['Velocidad máxima', q.v, 'km/s', 0], ['Longitud de onda umbral', q.l0, 'nm', 0]]; },
    teoria: 'La luz llega en paquetes, los fotones, y cada uno se enfrenta a un solo electrón. Si su energía no supera el trabajo de extracción del metal, no sale nada, por mucha luz que pongas. Más intensidad significa más fotones, no fotones más fuertes. Einstein lo explicó en 1905. El trabajo de extracción real varía un poco según la superficie.',
    formulas: ['E = h·f = h·c / λ', 'E<sub>c,máx</sub> = h·f − W<sub>0</sub>'],
    prueba: ['Pon cinc y luz visible, y sube la intensidad al máximo. ¿Sale algún electrón?', 'Con sodio, busca la longitud de onda umbral moviendo el control.'],
    reto: { q: 'Luz de 400 nm ilumina sodio (W₀ = 2,36 eV). ¿Con qué energía cinética máxima salen los electrones? (h·c = 1240 eV·nm)', r: .74, u: 'eV', pista: 'La energía del fotón es 1240/400 eV.', test: { p: { W: 2.36, l: 400 }, lee: 'Energía cinética máxima' } }
  });

  sims.push({
    id: 'bohr', tema: 'moderna', nivel: [2, 3], titulo: 'El átomo de Bohr y los colores del hidrógeno',
    resumen: 'Cada salto de un electrón es una línea del espectro.', mini: 2.6,
    params: [{ k: 'a', n: 'Nivel inicial', min: 1, max: 6, paso: 1, val: 3, u: '' }, { k: 'b', n: 'Nivel final', min: 1, max: 6, paso: 1, val: 2, u: '' }],
    calc(p) { const E = n => -13.606 / n / n, d = Math.abs(E(p.b) - E(p.a)); return { E, d, l: d ? HC / d : Infinity }; },
    crear: () => ({ t: 0, an: 0 }), paso(s, p, dt) { s.t += dt; const n = (s.t % 5) < 2 ? p.a : p.b; s.an += dt * 5 / n; },
    dibuja(s, p, W, H) {
      const q = this.calc(p), t = s.t % 5, R = Math.min(W * .29, H * .45), cx = R + 20, cy = H / 2, r = n => R * (n + .4) / 6.4, emi = p.a > p.b, k = Math.max(0, Math.min(1, (t - 1.9) / .3)), rr = r(p.a) + (r(p.b) - r(p.a)) * k, col = q.l >= 380 && q.l <= 750 ? D.luz(q.l) : '#6B7894';
      for (let n = 1; n <= 6; n++) { D.circ(cx, cy, r(n), null, n === p.a || n === p.b ? D.tema : C.suave, n === p.a || n === p.b ? 2.5 : 1.5); }
      D.circ(cx, cy, 8, C.rojo); D.circ(cx + rr * Math.cos(s.an), cy - rr * Math.sin(s.an), 8, C.azul, '#fff');
      if (p.a !== p.b) { const u = emi ? t - 2.1 : 2 - t; if (u > 0 && u < 2.4) { const P = [], x0 = cx + r(p.b) * .3 + u * R * .9; for (let i = 0; i <= 60; i++) P.push([x0 + i, cy - 26 + 9 * Math.sin(i * .42) * Math.sin(PI * i / 60)]); if (x0 < W * .62) D.poly(P, col, 3.5); } }
      const x = W * .68, w = W - x - 40, y0 = 34, h = H - 74, Y = E => y0 + (-E / 13.606) * h; for (let n = 1; n <= 6; n++) { const y = Y(q.E(n)), act = n === p.a || n === p.b; D.line(x, y, x + w, y, act ? D.tema : C.gris, act ? 3.5 : 1.5); if (n < 4 || act && n > 3 && !(n < Math.max(p.a, p.b) && Math.min(p.a, p.b) > 3)) D.txt(n < 4 || act ? 'n = ' + n : '', x + w + 6, y + (n > 3 ? -10 : 0), { t: 13, b: act }); }
      D.txt('energía', x, 14, { t: 13, c: C.gris }); const ya = Y(q.E(p.a)), yb = Y(q.E(p.b)); D.flecha(x + w / 2, ya, 0, yb - ya, col); D.txt(p.a === p.b ? 'Sin salto' : (emi ? 'Emite' : 'Absorbe') + ' un fotón', x + w / 2, H - 18, { a: 'center', b: 1 });
    },
    lecturas(s, p) { const q = this.calc(p), l = q.l; return [['Energía del fotón', q.d, 'eV', 2], ['Longitud de onda', q.d ? l : 'no hay', 'nm', 1], ['Tipo de luz', !q.d ? 'ninguna' : l < 380 ? 'ultravioleta' : l > 750 ? 'infrarroja' : 'visible', '']]; },
    teoria: 'En el modelo de Bohr el electrón solo puede estar en ciertos niveles de energía. Al bajar de nivel emite un fotón con la energía justa de la diferencia; para subir, tiene que absorberlo. Por eso cada elemento tiene un espectro propio, como una huella. Las órbitas no están a escala, y hoy se sabe que el electrón no sigue órbitas como esas: se describe con orbitales.',
    formulas: ['E<sub>n</sub> = −13,6 / n² (eV)', 'h·c / λ = |E<sub>i</sub> − E<sub>f</sub>|'],
    prueba: ['Encuentra los cuatro saltos que terminan en n = 2. Son las líneas visibles del hidrógeno (serie de Balmer).', '¿Algún salto que acabe en n = 1 da luz visible?'],
    reto: { q: '¿Qué longitud de onda tiene la luz que emite el hidrógeno al pasar de n = 3 a n = 2?', r: 656, u: 'nm', pista: 'ΔE = 13,6·(1/4 − 1/9) eV y λ = 1240/ΔE.', test: { p: { a: 3, b: 2 }, lee: 'Longitud de onda' } }
  });

  const iso = [[1, 'Yodo-131'], [2, 'Tecnecio-99m'], [3, 'Cobalto-60'], [4, 'Carbono-14']], dat = { 1: [8.02, 'días'], 2: [6.01, 'horas'], 3: [5.27, 'años'], 4: [5700, 'años'] };
  sims.push({
    id: 'radiactividad', tema: 'moderna', nivel: [3], titulo: 'Desintegración radiactiva',
    resumen: 'Nadie sabe qué núcleo será el siguiente, pero sí cuántos quedarán.', mini: 5,
    params: [{ k: 'iso', n: 'Isótopo', op: iso, val: 1 }],
    crear: () => ({ t: 0, d: Array.from({ length: 400 }, () => -Math.log2(1 - Math.random())) }), paso(s, p, dt) { s.t += dt / 4; if (s.t >= 6) { s.t = 6; s.fin = true; } },
    n: (s, t) => s.d.filter(v => v > t).length,
    dibuja(s, p, W, H) {
      const m = Math.min(W * .42, H - 60), e = m / 20, x0 = 24, y0 = (H - m) / 2, [T, u] = dat[p.iso];
      s.d.forEach((v, i) => { const x = x0 + (i % 20 + .5) * e, y = y0 + ((i / 20 | 0) + .5) * e, d = s.t - v; if (d > 0 && d < .12) D.circ(x, y, e * (.5 + d * 6), C.sol); D.circ(x, y, e * .38, d > 0 ? C.suave : D.tema); });
      const gx = x0 + m + 34, P = []; for (let i = 0; i <= 120; i++) { const t = s.t * i / 120; P.push([t, this.n(s, t)]); }
      D.graf({ x: gx, y: 32, w: W - gx - 20, h: H - 86, x1: 6, y0: 0, y1: 420, sinNum: true, tx: '', ty: 'núcleos sin desintegrar', series: [{ p: P, col: D.tema }, { f: t => 400 * Math.pow(2, -t), col: C.tinta, w: 1.5, dash: [5, 5] }], punto: [s.t, this.n(s, s.t)] });
      for (let i = 1; i <= 6; i++) D.txt(i, gx + (W - gx - 20) * i / 6, H - 40, { a: 'center', t: 13, c: C.gris }); D.txt('periodos de semidesintegración', W - 20, H - 18, { a: 'right', t: 13, c: C.gris });
    },
    lecturas(s, p) { const [T, u] = dat[p.iso]; return [['Tiempo', s.t * T, u, T > 100 ? 0 : 1], ['Quedan', this.n(s, s.t), 'de 400', 0], ['Valor esperado', 400 * Math.pow(2, -s.t), '', 1], ['Periodo de semidesintegración', T, u, 2]]; },
    teoria: 'Cada núcleo se desintegra al azar, sin memoria. Con muchos núcleos el conjunto es muy predecible: en cada periodo de semidesintegración desaparece la mitad de los que quedaban. La línea discontinua es la ley teórica; la continua, este experimento concreto.',
    formulas: ['N = N<sub>0</sub>·e<sup>−λ·t</sup>', 'T<sub>½</sub> = ln 2 / λ'],
    prueba: ['Repite el experimento varias veces. ¿Sale siempre la misma curva?', 'Fíjate en el final, cuando quedan pocos núcleos. ¿Se cumple igual de bien la ley?'],
    reto: { q: 'De 400 núcleos, ¿cuántos esperas que queden tras 3 periodos de semidesintegración?', r: 50, u: 'núcleos', pista: 'Divide entre 2 tres veces.', test: { p: {}, t: 12, lee: 'Valor esperado' } }
  });
})();
