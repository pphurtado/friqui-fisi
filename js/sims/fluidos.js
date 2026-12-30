(function () {
  const { sims } = FF, C = D.C, G = 9.81;
  const liq = [[920, 'Aceite'], [1000, 'Agua dulce'], [1025, 'Agua de mar'], [13600, 'Mercurio']], colL = { 920: '#E3B23C', 1000: '#5DB4DB', 1025: '#2E93BF', 13600: '#A7AFBE' };

  sims.push({
    id: 'flotacion', tema: 'fluidos', nivel: [0, 1], titulo: 'Flota o se hunde',
    resumen: 'El principio de Arquímedes con corcho, hielo, hierro y mercurio.', mini: 4,
    params: [{ k: 'ro', n: 'Densidad del objeto', min: 100, max: 8000, paso: 1, val: 600, u: 'kg/m³' }, { k: 'V', n: 'Volumen del objeto', min: 1, max: 10, paso: .5, val: 5, u: 'L' }, { k: 'rf', n: 'Líquido', op: liq, val: 1000 }],
    calc(p, y) { const l = Math.cbrt(p.V / 1000), sub = Math.max(0, Math.min(1, y / l)), P = p.ro * p.V / 1000 * G; return { l, sub, P, E: p.rf * p.V / 1000 * sub * G, fin: Math.min(1, p.ro / p.rf) }; },
    crear(p) { return { t: 0, y: -.06, v: 0 }; },
    paso(s, p, dt) { s.t += dt; const l = Math.cbrt(p.V / 1000), w = Math.sqrt(G * p.rf / p.ro / l), n = 40, d = dt / n; for (let i = 0; i < n; i++) { const q = this.calc(p, s.y); s.v += (G - q.E / q.P * G - (s.y > 0 ? .5 * w : 0) * s.v) * d; s.y += s.v * d; if (s.y > .5) { s.y = .5; s.v = 0; s.fondo = true; } } },
    dibuja(s, p, W, H) {
      const q = this.calc(p, s.y), y0 = H * .34, e = (H - y0 - 24) / .5, cx = W / 2, w = Math.min(W * .62, 520), l = q.l * e, col = colL[p.rf], y = y0 + s.y * e;
      D.rect(cx - w / 2, y0 - 6 * q.sub, w, H - y0 - 24 + 6 * q.sub, col + '99'); D.rect(cx - l / 2, y - l, l, l, p.ro < 1000 ? '#C98B4B' : '#5B6780', C.tinta, 3);
      D.rect(cx - l / 2, Math.max(y - l, y0 - 6 * q.sub), l, Math.max(0, y - Math.max(y - l, y0 - 6 * q.sub)), col + '77'); D.poly([[cx - w / 2, y0 - 40], [cx - w / 2, H - 24], [cx + w / 2, H - 24], [cx + w / 2, y0 - 40]], C.tinta, 4);
      const k = 70 / q.P, L = f => Math.min(170, f * k), yc = y - l / 2; D.flecha(cx - 8, yc, 0, L(q.P), C.tinta, 'P'); D.flecha(cx + 8, yc, 0, -L(q.E), C.fza, 'E');
      D.txt(p.ro < p.rf ? 'Flota' : p.ro > p.rf ? 'Se hunde' : 'Se queda donde lo dejes', 16, 24, { b: 1, t: 18, c: D.tema });
    },
    lecturas(s, p) { const q = this.calc(p, s.y); return [['Peso', q.P, 'N', 1], ['Empuje ahora', q.E, 'N', 1], ['Volumen sumergido al final', q.fin * 100, '%', 1], ['Masa', p.ro * p.V / 1000, 'kg', 2]]; },
    teoria: 'Todo cuerpo sumergido recibe un empuje hacia arriba igual al peso del líquido que desaloja. Si es menos denso que el líquido, sube hasta que el empuje iguala al peso y se queda flotando. Pistas: corcho 240, hielo 917, aluminio 2700 y hierro 7870 kg/m³.',
    formulas: ['E = ρ<sub>líquido</sub>·V<sub>sumergido</sub>·g', 'd = m / V'],
    prueba: ['Pon 7870 (hierro) y prueba con agua y con mercurio.', 'Cambia el volumen sin tocar la densidad. ¿Cambia algo en si flota o no?'],
    reto: { q: 'El hielo tiene 917 kg/m³ y el agua de mar 1025 kg/m³. ¿Qué porcentaje de un iceberg está bajo el agua?', r: 89.5, u: '%', pista: 'Es el cociente entre las dos densidades.', test: { p: { ro: 917, rf: 1025 }, lee: 'Volumen sumergido al final' } }
  });

  sims.push({
    id: 'gas', tema: 'fluidos', nivel: [0, 2], titulo: 'Gas ideal en un cilindro',
    resumen: 'Aprieta, calienta y añade partículas: mira la presión.', mini: 1, vivo: true,
    params: [{ k: 'T', n: 'Temperatura', min: 100, max: 600, paso: 10, val: 300, u: 'K' }, { k: 'V', n: 'Volumen', min: 5, max: 30, paso: .5, val: 18, u: 'L' }, { k: 'n', n: 'Cantidad de gas', min: .2, max: 2, paso: .1, val: 1, u: 'mol' }],
    P: p => p.n * .08206 * p.T / p.V,
    crear: () => ({ t: 0, g: Array.from({ length: 160 }, (_, i) => { const a = i * 2.39996, k = .5 + ((i * 7919) % 100) / 100; return { x: (i * .618) % 1, y: (i * .382) % 1, a: Math.cos(a) * k, b: Math.sin(a) * k }; }) }),
    paso(s, p, dt) { s.t += dt; const v = 190 * Math.sqrt(p.T / 300) * dt, w = 560 * p.V / 30; for (const q of s.g) { q.x += q.a * v / w; q.y += q.b * v / 280; if (q.x < 0) { q.x = -q.x; q.a = Math.abs(q.a); } if (q.x > 1) { q.x = Math.max(0, 2 - q.x); q.a = -Math.abs(q.a); } if (q.y < 0) { q.y = -q.y; q.b = Math.abs(q.b); } if (q.y > 1) { q.y = Math.max(0, 2 - q.y); q.b = -Math.abs(q.b); } } },
    dibuja(s, p, W, H) {
      const x0 = 30, y0 = 40, w = (W - 90) * .98, h = H * .56, X = w * p.V / 30, f = (p.T - 100) / 500, col = `rgb(${40 + 200 * f},${100 - 20 * f},${200 - 160 * f})`;
      D.rect(x0, y0, X, h, col.replace('rgb', 'rgba').replace(')', ',.1)')); D.poly([[x0 + w + 20, y0], [x0, y0], [x0, y0 + h], [x0 + w + 20, y0 + h]], C.tinta, 5); D.rect(x0 + X, y0 + 3, 16, h - 6, C.gris); D.rect(x0 + X + 16, y0 + h / 2 - 6, Math.max(0, W - x0 - X - 16), 12, C.gris);
      s.g.slice(0, Math.round(p.n * 80)).forEach(q => D.circ(x0 + 8 + q.x * (X - 16), y0 + 8 + q.y * (h - 16), 5, col));
      const P = this.P(p), y = y0 + h + 48, mx = 10, bw = W - 60; D.txt('Presión', x0, y - 14, { b: 1 }); D.rect(x0, y, bw, 22, '#fff', C.suave); D.rect(x0, y, bw * Math.min(1, P / mx), 22, D.tema); for (let i = 0; i <= 10; i += 2) D.txt(i + (i == 10 ? ' atm' : ''), x0 + bw * i / mx, y + 38, { a: i == 10 ? 'right' : i ? 'center' : 'left', t: 13, c: C.gris });
      if (P > mx) D.txt('¡Fuera de escala!', x0 + bw - 10, y + 11, { a: 'right', b: 1, c: '#fff', halo: false });
    },
    lecturas(s, p) { const P = this.P(p); return [['Presión', P, 'atm', 2], ['Presión', P * 101.325, 'kPa', 0], ['Temperatura', p.T - 273.15, '°C', 0], ['P·V/T', P * p.V / p.T, 'atm·L/K', 4]]; },
    teoria: 'La presión es el resultado de millones de choques de las partículas contra las paredes. Si calientas el gas, van más rápido y golpean más fuerte. Si reduces el volumen, golpean más a menudo. Las partículas dibujadas son una muestra: en 1 mol hay unas 6·10²³.',
    formulas: ['P·V = n·R·T', 'R = 0,082 atm·L/(mol·K)'],
    prueba: ['Deja fija la temperatura y reduce el volumen a la mitad. Es la ley de Boyle.', 'Con el volumen fijo, duplica la temperatura en kelvin. ¿Qué hace la presión?'],
    reto: { q: '¿Qué presión ejerce 1 mol de gas a 300 K en 10 L? (R = 0,082 atm·L/(mol·K))', r: 2.46, u: 'atm', pista: 'P = n·R·T/V.', test: { p: { n: 1, T: 300, V: 10 }, lee: 'Presión' } }
  });

  const mat = [[4186, 'Agua'], [897, 'Aluminio'], [449, 'Hierro'], [385, 'Cobre']];
  sims.push({
    id: 'calor', tema: 'fluidos', nivel: [0, 1], titulo: 'Equilibrio térmico',
    resumen: 'Mete algo caliente en agua fría. ¿Dónde acaba la temperatura?', mini: 1.5,
    params: [{ k: 'c', n: 'Material caliente', op: mat, val: 449 }, { k: 'm1', n: 'Masa caliente', min: 50, max: 1000, paso: 10, val: 600, u: 'g' }, { k: 'T1', n: 'Temperatura caliente', min: 30, max: 95, paso: 1, val: 90, u: '°C' }, { k: 'm2', n: 'Masa de agua fría', min: 50, max: 1000, paso: 10, val: 300, u: 'g' }, { k: 'T2', n: 'Temperatura del agua', min: 1, max: 30, paso: 1, val: 15, u: '°C' }],
    calc(p, t) { const a = p.m1 * p.c, b = p.m2 * 4186, T = (a * p.T1 + b * p.T2) / (a + b), k = Math.exp(-t / 2.2); return { T, A: T + (p.T1 - T) * k, B: T + (p.T2 - T) * k, Q: a * (p.T1 - T) / 1e6 }; },
    crear: () => ({ t: 0 }), paso(s, p, dt) { s.t += dt; if (s.t >= 12) { s.t = 12; s.fin = true; } },
    dibuja(s, p, W, H) {
      const q = this.calc(p, s.t), w = W * .4, x = 24, y1 = H - 30, y0 = 50, h = (y1 - y0) * (.45 + .4 * p.m2 / 1000), f = T => { const u = Math.max(0, Math.min(1, T / 95)); return `rgb(${40 + 200 * u},${120 - 60 * u},${215 - 170 * u})`; };
      D.rect(x, y1 - h, w, h, f(q.B)); const l = Math.min(w * .75, 50 + 9 * Math.cbrt(p.m1)), ly = Math.max(y1 - h + 6, y1 - l - 8), lh = y1 - 8 - ly; D.rect(x + w / 2 - l / 2, ly, l, lh, f(q.A), '#fff', 8, 3); D.poly([[x, y0], [x, y1], [x + w, y1], [x + w, y0]], C.tinta, 4);
      D.txt(D.num(q.A, 1) + ' °C', x + w / 2, ly + lh / 2, { a: 'center', b: 1, t: 18, c: '#fff', halo: false }); D.txt('Agua: ' + D.num(q.B, 1) + ' °C', x + w / 2, y0 - 18, { a: 'center', b: 1 });
      D.graf({ x: w + 52, y: 32, w: W - w - 72, h: H - 62, x1: 12, y0: 0, y1: 100, sinNum: true, tx: 'tiempo', ty: 'T (°C)', series: [{ f: t => this.calc(p, t).A, hasta: s.t, col: C.rojo }, { f: t => this.calc(p, t).B, hasta: s.t, col: C.azul }, { f: () => q.T, col: C.gris, w: 1.5, dash: [5, 5] }] });
      [25, 50, 75].forEach(T => D.txt(T, w + 58, 32 + (H - 62) * (1 - T / 100), { t: 12, c: C.gris }));
    },
    lecturas(s, p) { const q = this.calc(p, s.t); return [['Temperatura de equilibrio', q.T, '°C', 1], ['Calor cedido hasta el equilibrio', q.Q, 'kJ', 1], ['Cuerpo caliente ahora', q.A, '°C', 1], ['Agua ahora', q.B, '°C', 1]]; },
    teoria: 'El calor pasa siempre del cuerpo caliente al frío hasta que se igualan las temperaturas. El calor que cede uno es el que gana el otro. El agua tiene un calor específico enorme: cuesta mucho calentarla. Se supone un recipiente aislado; la rapidez de la animación es solo ilustrativa.',
    formulas: ['Q = m·c·ΔT', 'm<sub>1</sub>·c<sub>1</sub>·(T<sub>1</sub> − T) = m<sub>2</sub>·c<sub>2</sub>·(T − T<sub>2</sub>)'],
    prueba: ['Con las mismas masas, compara agua, hierro y cobre. ¿Cuál calienta más el agua fría?', '¿Puede la temperatura final quedar por encima de la del cuerpo caliente? Inténtalo.'],
    reto: { q: 'Mezclas 200 g de agua a 80 °C con 300 g de agua a 20 °C. ¿Cuál es la temperatura final?', r: 44, u: '°C', pista: 'Es la media de las temperaturas ponderada con las masas.', test: { p: { c: 4186, m1: 200, T1: 80, m2: 300, T2: 20 }, lee: 'Temperatura de equilibrio' } }
  });
})();
