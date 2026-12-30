(function () {
  const { sims } = FF, C = D.C, PI = Math.PI;

  sims.push({
    id: 'muelle', tema: 'ondas', nivel: [2, 3], titulo: 'Muelle y movimiento armónico',
    resumen: 'Un vaivén que dibuja un coseno.', mini: 1.3,
    params: [{ k: 'm', n: 'Masa', min: .2, max: 2, paso: .1, val: 1, u: 'kg' }, { k: 'k', n: 'Constante del muelle', min: 5, max: 50, paso: 1, val: 20, u: 'N/m' }, { k: 'A', n: 'Amplitud', min: 5, max: 30, paso: 1, val: 20, u: 'cm' }, { k: 'b', n: 'Amortiguamiento', min: 0, max: 1, paso: .05, val: 0, u: 'kg/s' }],
    calc(p, t) { const g = p.b / 2 / p.m, w0 = Math.sqrt(p.k / p.m), w = Math.sqrt(w0 * w0 - g * g), e = Math.exp(-g * t); return { w0, w, x: p.A * e * (Math.cos(w * t) + g / w * Math.sin(w * t)), v: -p.A * e * w0 * w0 / w * Math.sin(w * t) }; },
    crear: () => ({ t: 0 }), paso(s, p, dt) { s.t += dt; },
    dibuja(s, p, W, H) {
      const q = this.calc(p, s.t), y = H * .36, x0 = 24, eq = W * .5, e = W * .4 / 40, l = 40 + 14 * Math.cbrt(p.m), x = eq + q.x * e, pts = [[x0, y - l / 2]], n = 14, x1 = x - l / 2;
      D.suelo(y, W); D.rect(0, y - 90, x0, 90, C.suave, C.tinta);
      for (let i = 0; i <= n * 2; i++) pts.push([x0 + 12 + (x1 - x0 - 24) * i / n / 2, y - l / 2 + (i % 2 ? 11 : -11)]); pts.push([x1, y - l / 2]); D.poly(pts, C.gris, 3);
      D.line(eq, y - 84, eq, y, C.gris, 1.5, [5, 5]); D.txt('equilibrio', eq, y - 94, { a: 'center', t: 13, c: C.gris });
      D.rect(x - l / 2, y - l, l, l, D.tema, null, 4); D.flecha(x, y - l - 12, -q.x * p.k * .0145 * 10 / 3, 0, C.fza, 'F'); 
      const t1 = Math.max(6, s.t), t0 = t1 - 6;
      D.graf({ x: 20, y: y + 26, w: W - 40, h: H - y - 42, x0: t0, x1: t1, y0: -32, y1: 32, tx: 't (s)', ty: 'x (cm)', series: [{ p: Array.from({ length: 241 }, (_, i) => t0 + (Math.min(s.t, t1) - t0) * i / 240).map(t => [t, this.calc(p, t).x]), col: D.tema }], punto: [s.t, q.x] });
    },
    lecturas(s, p) { const q = this.calc(p, s.t); return [['Elongación', q.x, 'cm', 1], ['Velocidad', q.v, 'cm/s', 1], ['Periodo', 2 * PI / q.w, 's', 3], ['Frecuencia', q.w / 2 / PI, 'Hz', 2]]; },
    teoria: 'El muelle tira siempre hacia el equilibrio con una fuerza proporcional a lo que lo has estirado (ley de Hooke). El resultado es un movimiento armónico simple. Con amortiguamiento, la amplitud se va apagando.',
    formulas: ['F = −k·x', 'x = A·cos(ω·t)', 'T = 2π·√(m / k)'],
    prueba: ['Cambia la amplitud. ¿Cambia el periodo?', '¿Qué masa hace falta para duplicar el periodo que da 0,5 kg?'],
    reto: { q: 'Una masa de 0,5 kg está unida a un muelle de 50 N/m. ¿Cuál es el periodo de oscilación?', r: .628, u: 's', pista: 'T = 2π·√(m/k).', test: { p: { m: .5, k: 50, b: 0 }, lee: 'Periodo' } }
  });

  sims.push({
    id: 'cuerda', tema: 'ondas', nivel: [3], titulo: 'Ondas estacionarias',
    resumen: 'La cuerda de una guitarra, frenada para verla vibrar.', mini: .05,
    params: [{ k: 'n', n: 'Armónico', min: 1, max: 8, paso: 1, val: 3, u: '' }, { k: 'L', n: 'Longitud de la cuerda', min: .4, max: 2, paso: .05, val: .65, u: 'm' }, { k: 'v', n: 'Velocidad de la onda', min: 50, max: 500, paso: 10, val: 290, u: 'm/s' }, { k: 'ver', n: 'Mostrar', op: [[0, 'Solo la cuerda'], [1, 'También las dos ondas que viajan']], val: 0 }],
    crear: () => ({ t: 0 }), paso(s, p, dt) { s.t += dt; },
    dibuja(s, p, W, H) {
      const w = (W - 100) * p.L / 2, x0 = (W - w) / 2, y = p.ver ? H * .3 : H * .5, A = p.ver ? H * .17 : H * .3, k = p.n * PI, fase = 2 * PI * s.t * .5, N = 240;
      const cur = (f, yy) => Array.from({ length: N + 1 }, (_, i) => [x0 + w * i / N, yy - f(i / N)]);
      D.poly(cur(u => A * Math.sin(k * u), y), C.suave, 2, [5, 5]); D.poly(cur(u => -A * Math.sin(k * u), y), C.suave, 2, [5, 5]);
      D.poly(cur(u => A * Math.sin(k * u) * Math.cos(fase), y), D.tema, 5);
      for (let i = 0; i <= p.n; i++) D.circ(x0 + w * i / p.n, y, 6, C.tinta, '#fff');
      D.txt('nodo', x0 + w / p.n, y + 20, { a: 'center', t: 13 }); D.txt('vientre', x0 + w / p.n / 2, y - A - 14, { a: 'center', t: 13, c: C.gris });
      if (p.ver) { const y2 = H * .74, a = A * .6; D.line(x0, y2, x0 + w, y2, C.suave, 1); D.poly(cur(u => a * Math.sin(k * u - fase), y2), C.fza, 3); D.poly(cur(u => a * Math.sin(k * u + fase), y2), C.ac, 3); D.txt('onda hacia la derecha', x0, H - 22, { c: C.fza, b: 1, t: 14 }); D.txt('onda hacia la izquierda', x0 + w, H - 22 + (w < 360 ? -20 : 0), { c: C.ac, b: 1, t: 14, a: 'right' }); }
    },
    lecturas(s, p) { return [['Frecuencia', p.n * p.v / 2 / p.L, 'Hz', 0], ['Longitud de onda', 2 * p.L / p.n, 'm', 3], ['Nodos', p.n + 1, '', 0], ['Vientres', p.n, '', 0]]; },
    teoria: 'Dos ondas iguales que viajan en sentidos contrarios se suman y dan una onda estacionaria: hay puntos que no se mueven (nodos) y otros que vibran al máximo (vientres). Como los extremos están fijos, solo caben un número entero de medias ondas. La animación va muy frenada.',
    formulas: ['L = n·λ / 2', 'f<sub>n</sub> = n·v / (2L)'],
    prueba: ['Sube el armónico de 1 a 2. ¿Qué intervalo musical has subido? Pista: la frecuencia se duplica.', 'Acorta la cuerda, como cuando pisas un traste. ¿El sonido se hace más agudo o más grave?'],
    reto: { q: 'En una cuerda de 1 m las ondas van a 200 m/s. ¿Qué frecuencia tiene el tercer armónico?', r: 300, u: 'Hz', pista: 'f = n·v/(2L).', test: { p: { n: 3, L: 1, v: 200 }, lee: 'Frecuencia' } }
  });

  let lienzo;
  sims.push({
    id: 'interferencia', tema: 'ondas', nivel: [3], titulo: 'Interferencias en el agua',
    resumen: 'Dos focos, un punto que puedes mover y zonas en calma.', mini: .4, tactil: 'Mueve el punto por el agua con el ratón o el dedo.',
    params: [{ k: 'l', n: 'Longitud de onda', min: 2, max: 8, paso: .1, val: 4, u: 'cm' }, { k: 'd', n: 'Separación entre focos', min: 0, max: 24, paso: .5, val: 12, u: 'cm' }],
    crear: (p, a) => ({ t: 0, pt: a ? a.pt : [.72, .36] }), paso(s, p, dt) { s.t += dt; },
    puntero(s, p, x, y, W, H) { s.pt = [x / W, y / H]; },
    dist(s, p) { const W = s.W || 900, H = s.H || 520, e = W / 60, x = s.pt[0] * W / e, y = s.pt[1] * H / e, fy = H / e / 2, fx = 8; return [Math.hypot(x - fx, y - fy + p.d / 2), Math.hypot(x - fx, y - fy - p.d / 2)]; },
    dibuja(s, p, W, H) {
      s.W = W; s.H = H; const e = W / 60, n = 200, m = Math.round(n * H / W); lienzo = lienzo || document.createElement('canvas'); lienzo.width = n; lienzo.height = m;
      const c = lienzo.getContext('2d'), I = c.createImageData(n, m), k = 2 * PI / p.l, w = 2 * PI * .8 * s.t, cy = H / e / 2;
      for (let j = 0, q = 0; j < m; j++) for (let i = 0; i < n; i++, q += 4) {
        const x = (i + .5) / n * 60 - 8, y = (j + .5) / m * H / e - cy, z = (Math.cos(k * Math.hypot(x, y + p.d / 2) - w) + Math.cos(k * Math.hypot(x, y - p.d / 2) - w)) / 4 + .5;
        I.data[q] = 0 + 225 * z; I.data[q + 1] = 70 + 175 * z; I.data[q + 2] = 80 + 165 * z; I.data[q + 3] = 255;
      }
      c.putImageData(I, 0, 0); D.c.imageSmoothingEnabled = true; D.c.drawImage(lienzo, 0, 0, W, H);
      const f = [[8 * e, H / 2 - p.d / 2 * e], [8 * e, H / 2 + p.d / 2 * e]], X = s.pt[0] * W, Y = s.pt[1] * H;
      if (!D.mini) f.forEach(q => D.line(q[0], q[1], X, Y, '#fff', 2.5));
      f.forEach(q => D.circ(q[0], q[1], 8, C.sol, C.tinta)); if (!D.mini) D.circ(X, Y, 10, C.ac, '#fff', 3);
      const [a, b] = this.dist(s, p), o = Math.abs(a - b) / p.l, r = Math.abs(o - Math.round(o));
      const t = r < .1 ? 'Aquí las ondas se refuerzan' : r > .4 ? 'Aquí las ondas casi se anulan' : 'Zona intermedia'; if (!D.mini) D.rect(12, 12, 250, 34, '#fff', null, 4); D.txt(t, 24, 30, { b: 1, halo: false });
    },
    lecturas(s, p) { const [a, b] = this.dist(s, p); return [['Distancia al foco 1', a, 'cm', 1], ['Distancia al foco 2', b, 'cm', 1], ['Diferencia de caminos', Math.abs(a - b), 'cm', 1], ['Diferencia en longitudes de onda', Math.abs(a - b) / p.l, 'λ', 2]]; },
    teoria: 'En cada punto se suman las ondas de los dos focos. Si la diferencia de caminos es un número entero de longitudes de onda, llegan a la vez cresta con cresta y se refuerzan. Si es un número entero y medio, llega cresta con valle y se anulan. Se ha dibujado la amplitud constante, sin la pérdida con la distancia.',
    formulas: ['Refuerzo: |r<sub>1</sub> − r<sub>2</sub>| = n·λ', 'Anulación: |r<sub>1</sub> − r<sub>2</sub>| = (n + ½)·λ'],
    prueba: ['Coloca el punto en la línea central. ¿Se anula alguna vez? ¿Por qué?', 'Aumenta la separación entre focos. ¿Aparecen más o menos zonas en calma?'],
    reto: { q: 'Con λ = 4 cm, ¿cuál es la menor diferencia de caminos para la que las ondas se anulan?', r: 2, u: 'cm', pista: 'La anulación más cercana está en media longitud de onda.' }
  });
})();
