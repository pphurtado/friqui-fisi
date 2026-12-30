(function () {
  const $ = (s, r = document) => r.querySelector(s), main = $('#contenido'), { sims, temas, niveles } = FF, reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tema = id => temas.find(t => t.id === id), limita = (v, a, b) => Math.min(b, Math.max(a, v)); let limpia = () => { }, filtro = null;
  const estilo = t => `--t:${t.color};--tt:${t.oscuro ? '#16213A' : '#fff'};--tl:${t.oscuro ? '#7A5C00' : t.color}`;

  document.querySelectorAll('[data-nombre]').forEach(e => e.textContent = FF.nombre); $('[data-repo]').href = FF.repo;
  $('#nav').innerHTML = temas.map(t => `<a href="#/tema/${t.id}" style="${estilo(t)}">${t.n}</a>`).join('');

  /* Dibuja una simulación en un canvas con un sistema de coordenadas propio (W × H) */
  function pinta(cv, sim, s, p, W, H, mini) {
    const c = cv.getContext('2d'), d = cv.width / W; c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
    c.lineWidth = 1; c.strokeStyle = '#EDF2F9'; c.beginPath(); for (let x = 20; x < W; x += 20) { c.moveTo(x, 0); c.lineTo(x, H); } for (let y = 20; y < H; y += 20) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke();
    D.c = c; D.mini = mini; D.tema = tema(sim.tema).color; sim.dibuja(s, p, W, H); D.mini = false;
  }
  const defecto = sim => Object.fromEntries(sim.params.map(q => [q.k, q.val]));
  function avanza(sim, s, p, t) { for (let i = 0; i < t * 60 && !s.fin; i++) sim.paso(s, p, 1 / 60); }

  function miniatura(cv) {
    const sim = sims.find(q => q.id === cv.dataset.sim), p = defecto(sim), s = sim.crear(p); avanza(sim, s, p, sim.mini || 0);
    cv.width = 640; cv.height = 420; pinta(cv, sim, s, p, 480, 315, true); let raf = 0, ult = 0;
    const bucle = t => { const dt = Math.min(.05, (t - ult) / 1000 || 0); ult = t; if (s.fin) Object.assign(s, { fin: false }, sim.crear(p)); sim.paso(s, p, dt); pinta(cv, sim, s, p, 480, 315, true); raf = requestAnimationFrame(bucle); };
    if (!reducido && !sim.estatica) { const a = cv.closest('a'), va = () => { if (!raf) { ult = 0; raf = requestAnimationFrame(bucle); } }, no = () => { cancelAnimationFrame(raf); raf = 0; }; a.addEventListener('pointerenter', va); a.addEventListener('focus', va); a.addEventListener('pointerleave', no); a.addEventListener('blur', no); a.addEventListener('click', no); }
  }

  function inicio(ancla) {
    document.title = FF.nombre + ' · ' + FF.lema;
    main.innerHTML = `
      <section class="hero"><div class="ancho hero-t"><h1>La Física se entiende mejor cuando la puedes tocar</h1><p>${sims.length} simulaciones para ESO y Bachillerato, ordenadas por temario. Empieza por lanzar estas letras.</p></div>
        <div class="foso"><canvas aria-label="${FF.nombre}: letras que se pueden lanzar" role="img"></canvas>
        <div class="ancho foso-b"><fieldset class="grupo"><legend>Gravedad</legend>${[['Tierra', 9.81, 1], ['Luna', 1.62], ['Júpiter', 24.79], ['Ninguna', 0]].map(([n, v, on]) => `<label><input type="radio" name="g" value="${v}" ${on ? 'checked' : ''}><span>${n}</span></label>`).join('')}</fieldset><button class="b" id="ordena">Ordenar letras</button></div></div></section>
      <section class="ancho temario"><div class="filtro"><h2>Temario</h2><fieldset class="grupo"><legend>Curso</legend>${['Todos', ...niveles].map((n, i) => `<label><input type="radio" name="n" value="${i - 1}" ${(filtro ?? -1) === i - 1 ? 'checked' : ''}><span>${n}</span></label>`).join('')}</fieldset></div><div id="lista"></div></section>`;
    const f = FF.portada($('.foso canvas'), reducido); limpia = () => f.para();
    $('#ordena').onclick = () => f.ordena(); main.querySelectorAll('[name=g]').forEach(i => i.onchange = () => f.gravedad(+i.value));
    const lista = () => {
      $('#lista').innerHTML = temas.map(t => {
        const S = sims.filter(s => s.tema === t.id && (filtro === null || s.nivel.includes(filtro))); if (!S.length) return '';
        return `<section class="tema" id="t-${t.id}" style="${estilo(t)}" aria-labelledby="h-${t.id}"><div class="tema-n"><h3 id="h-${t.id}">${t.n}</h3><p>${t.d}</p></div>${S.map(s => `<a class="ficha" href="#/sim/${s.id}"><canvas data-sim="${s.id}" aria-hidden="true"></canvas><strong>${s.titulo}</strong><span>${s.resumen}</span><small>${s.nivel.map(i => niveles[i]).join(', ')}</small></a>`).join('')}</section>`;
      }).join(''); $('#lista').querySelectorAll('canvas').forEach(miniatura);
    };
    main.querySelectorAll('[name=n]').forEach(i => i.onchange = () => { filtro = +i.value < 0 ? null : +i.value; lista(); }); lista();
    if (ancla) { let e = $('#t-' + ancla); if (!e) { filtro = null; $('[name=n][value="-1"]').checked = true; lista(); e = $('#t-' + ancla); } if (e) e.scrollIntoView(); } else scrollTo(0, 0);
  }

  function simulacion(sim, consulta) {
    const t = tema(sim.tema), p = defecto(sim), i = sims.indexOf(sim), ant = sims[i - 1], sig = sims[i + 1]; document.title = sim.titulo + ' · ' + FF.nombre;
    for (const [k, v] of new URLSearchParams(consulta)) { const q = sim.params.find(q => q.k === k), x = parseFloat(v); if (!q || !isFinite(x)) continue; if (q.op) { if (q.op.some(o => o[0] === x)) p[k] = x; } else p[k] = limita(x, q.min, q.max); }
    main.innerHTML = `<article class="sim" style="${estilo(t)}">
      <header class="sim-c"><div class="ancho"><a href="#/tema/${t.id}">${t.n}</a><h1>${sim.titulo}</h1><p>${sim.resumen} <span class="cursos">${sim.nivel.map(n => niveles[n]).join(', ')}</span></p></div></header>
      <div class="ancho banco" id="banco"><div class="escena"><canvas tabindex="${sim.puntero ? 0 : -1}" role="img" aria-label="${sim.titulo}. Los valores se leen en la lista de datos." ${sim.puntero ? 'class="tactil"' : ''}></canvas>${sim.tactil ? `<p class="nota">${sim.tactil} También con las flechas del teclado.</p>` : ''}
        <div class="mandos">${sim.estatica ? '' : `<button class="b fuerte" id="play"></button><button class="b" id="cero">Reiniciar</button><fieldset class="grupo"><legend class="oculto">Velocidad de la animación</legend>${[['¼×', .25], ['1×', 1], ['2×', 2]].map(([n, v]) => `<label><input type="radio" name="vel" value="${v}" ${v === 1 ? 'checked' : ''}><span>${n}</span></label>`).join('')}</fieldset>`}<span class="hueco"></span><button class="b" id="enlace">Copiar enlace</button><button class="b" id="grande">Pantalla completa</button></div></div>
        <div class="panel"><form id="ctl">${sim.params.map(q => q.op ? `<label class="ctl"><span>${q.n}</span><select name="${q.k}">${q.op.map(o => `<option value="${o[0]}">${o[1]}</option>`).join('')}</select></label>` : `<label class="ctl"><span>${q.n}</span><output></output><input type="range" name="${q.k}" min="${q.min}" max="${q.max}" step="${q.paso}"></label>`).join('')}</form><h2>Datos</h2><dl id="datos"></dl></div></div>
      <div class="ancho apuntes"><section><h2>Qué está pasando</h2><p>${sim.teoria}</p><ul class="formulas">${sim.formulas.map(f => `<li>${f}</li>`).join('')}</ul></section>
        <section><h2>Prueba esto</h2><ul>${sim.prueba.map(q => `<li>${q}</li>`).join('')}</ul></section>
        <section class="reto"><h2>Reto</h2><p>${sim.reto.q}</p><form id="reto"><label><span class="oculto">Tu respuesta</span><input inputmode="decimal" autocomplete="off" placeholder="Tu respuesta"></label><b>${sim.reto.u}</b><button class="b fuerte">Comprobar</button></form><p id="eco" role="status"></p></section></div>
      <nav class="ancho otras" aria-label="Otras simulaciones">${ant ? `<a href="#/sim/${ant.id}">Anterior: ${ant.titulo}</a>` : '<span></span>'}${sig ? `<a href="#/sim/${sig.id}">Siguiente: ${sig.titulo}</a>` : ''}</nav></article>`;
    const cv = $('.escena canvas'), play = $('#play'), ctl = $('#ctl'), datos = $('#datos'); let s = sim.crear(p), va = !sim.estatica && !reducido, vel = 1, W, H, raf, ult = 0, fuera = false, tDatos = 0, sucio = true;
    const etiqueta = () => { if (play) play.textContent = s.fin ? 'Repetir' : va ? 'Pausar' : 'Poner en marcha'; };
    const talla = () => { const w = cv.clientWidth, hh = document.fullscreenElement ? innerHeight * .72 : innerHeight * .74, r = w < 560 ? .92 : .58, h = Math.round(limita(w * r, 240, Math.max(300, hh))), d = Math.min(2, devicePixelRatio || 1); W = Math.max(w, 440); H = h * W / w; if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.style.height = h + 'px'; cv.width = Math.round(w * d); cv.height = Math.round(h * d); sucio = true; } };
    const lee = () => { datos.innerHTML = sim.lecturas(s, p).map(([n, v, u, d]) => `<div><dt>${n}</dt><dd>${typeof v === 'string' ? v : D.num(v, d) + (u ? (u === '°' ? '' : ' ') + u : '')}</dd></div>`).join(''); };
    const muestra = () => sim.params.forEach(q => { const e = ctl.elements[q.k]; e.value = p[q.k]; if (!q.op) { $('output', e.parentNode).textContent = D.num(p[q.k], (String(q.paso).split('.')[1] || '').length) + (q.u ? (q.u === '°' ? '' : ' ') + q.u : ''); e.style.setProperty('--p', (p[q.k] - q.min) / (q.max - q.min) * 100 + '%'); } });
    const bucle = tm => { if (fuera) return; const dt = Math.min(.05, (tm - ult) / 1000 || 0); ult = tm; talla(); if (va && !s.fin) { sim.paso(s, p, dt * vel); sucio = true; if (s.fin) { va = false; etiqueta(); tDatos = 0; } } if (sucio) { pinta(cv, sim, s, p, W, H, false); if (!va || tm - tDatos > 90) { lee(); tDatos = tm; } sucio = false; } raf = requestAnimationFrame(bucle); };
    const cero = () => { const a = s; s = sim.crear(p, a); sucio = true; tDatos = 0; };
    ctl.onsubmit = e => e.preventDefault();
    ctl.oninput = e => { p[e.target.name] = parseFloat(e.target.value); muestra(); if (!sim.vivo && !sim.estatica) { if (s.fin) va = true; cero(); etiqueta(); } sucio = true; tDatos = 0; };
    if (play) { play.onclick = () => { if (s.fin) { cero(); va = true; } else va = !va; etiqueta(); sucio = true; tDatos = 0; }; $('#cero').onclick = () => { cero(); etiqueta(); }; main.querySelectorAll('[name=vel]').forEach(e => e.onchange = () => vel = +e.value); }
    if (sim.puntero) {
      const mv = e => { const r = cv.getBoundingClientRect(); sim.puntero(s, p, (e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H, W, H); s._px = [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; sucio = true; tDatos = 0; };
      cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); mv(e); }; cv.onpointermove = e => { if (e.buttons) mv(e); };
      cv.onkeydown = e => { const m = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key]; if (!m) return; e.preventDefault(); const q = s._px || (sim.id === 'campo' ? [W / 2 + s.pt[0] * W / 2.4, H / 2 - s.pt[1] * W / 2.4] : [s.pt[0] * W, s.pt[1] * H]); s._px = [limita(q[0] + m[0], 0, W), limita(q[1] + m[1], 0, H)]; sim.puntero(s, p, ...s._px, W, H); sucio = true; tDatos = 0; };
    }
    $('#enlace').onclick = async e => { const q = new URLSearchParams(sim.params.filter(q => p[q.k] !== q.val).map(q => [q.k, p[q.k]])).toString(), u = location.href.split('#')[0] + '#/sim/' + sim.id + (q ? '?' + q : ''), b = e.currentTarget; try { await navigator.clipboard.writeText(u); b.textContent = 'Enlace copiado'; setTimeout(() => b.textContent = 'Copiar enlace', 2000); } catch { prompt('Copia este enlace:', u); } };
    const gr = $('#grande'); if (!document.fullscreenEnabled) gr.remove(); else { gr.onclick = () => document.fullscreenElement ? document.exitFullscreen() : $('#banco').requestFullscreen(); document.onfullscreenchange = () => { gr.textContent = document.fullscreenElement ? 'Salir de pantalla completa' : 'Pantalla completa'; }; }
    $('#reto').onsubmit = e => { e.preventDefault(); const x = parseFloat($('input', e.target).value.trim().replace(/\s/g, '').replace('−', '-').replace(',', '.')), r = sim.reto.r, eco = $('#eco'); eco.className = ''; if (isNaN(x)) { eco.textContent = 'Escribe un número, por ejemplo 3,5.'; return; } const ok = Math.abs(x - r) <= Math.abs(r) * .02; eco.className = ok ? 'bien' : 'mal'; eco.textContent = ok ? `¡Correcto! El valor es ${D.num(r)} ${sim.reto.u}.` : `Todavía no. Pista: ${sim.reto.pista}`; };
    muestra(); etiqueta(); if (reducido) avanza(sim, s, p, sim.mini || 0); raf = requestAnimationFrame(bucle); scrollTo(0, 0);
    FF.actual = { sim, p, get s() { return s; } };
    limpia = () => { fuera = true; cancelAnimationFrame(raf); if (document.fullscreenElement) document.exitFullscreen(); };
  }

  let previa = false;
  function ruta() {
    const h = location.hash; if (h && !h.startsWith('#/')) return; limpia(); limpia = () => { };
    const [cam, q] = h.slice(2).split('?'), [a, b] = cam.split('/'), sim = a === 'sim' && sims.find(s => s.id === b), act = sim ? sim.tema : a === 'tema' ? b : '';
    document.querySelectorAll('#nav a').forEach((e, i) => e.toggleAttribute('aria-current', temas[i].id === act));
    if (sim) simulacion(sim, q); else inicio(a === 'tema' ? b : ''); if (previa && a !== 'tema') main.focus({ preventScroll: true }); previa = true;
  }
  addEventListener('hashchange', ruta); FF.avanza = avanza; FF.defecto = defecto;
  Promise.race([Promise.all([document.fonts.load('700 16px Atkinson'), document.fonts.load('800 40px Bricolage')]), new Promise(r => setTimeout(r, 1500))]).catch(() => { }).then(ruta);
})();
