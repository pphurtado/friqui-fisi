/* Portada: las letras del nombre son bolas con masa. Se lanzan con el ratón o el dedo. */
FF.portada = function (cv, reducido) {
  const cols = FF.temas, ctx = cv.getContext('2d'); let W, H, B = [], g = 9.81, mano = null, vivo = true, ult = 0, R;
  const letras = [...FF.nombre];
  function orden() {
    const n = letras.length; R = Math.min(W / (n * 2.12 + 1), H * .24, 62); const paso = R * 2.08, x0 = W / 2 - paso * (n - 1) / 2; let k = 0;
    B = []; letras.forEach((l, i) => { if (l.trim()) { const t = cols[k++ % cols.length]; B.push({ l, x: x0 + paso * i, y: H - R - (reducido ? 0 : H * .35 + (i % 3) * R * .5), vx: 0, vy: 0, a: 0, col: t.color, tx: t.oscuro ? '#16213A' : '#fff' }); } });
  }
  function talla() { const d = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (!w || (w === W && h === H)) return; W = w; H = h; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); orden(); pinta(); }
  function paso(dt) {
    for (const b of B) {
      if (mano && mano.b === b) { const vx = (mano.x - b.x) / dt * .35, vy = (mano.y - b.y) / dt * .35, m = 2600; b.vx = Math.max(-m, Math.min(m, vx)); b.vy = Math.max(-m, Math.min(m, vy)); } else b.vy += g * 130 * dt;
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.x < R) { b.x = R; b.vx = Math.abs(b.vx) * .7; } if (b.x > W - R) { b.x = W - R; b.vx = -Math.abs(b.vx) * .7; }
      if (b.y < R) { b.y = R; b.vy = Math.abs(b.vy) * .7; }
      if (b.y > H - R) { b.y = H - R; b.vy = Math.abs(b.vy) < 60 ? 0 : -Math.abs(b.vy) * .62; b.vx *= 1 - .5 * dt; if (Math.abs(b.vx) < 3) b.vx = 0; b.a += b.vx * dt / R; } else b.a += b.vx * dt / R * .4;
    }
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
      const p = B[i], q = B[j], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1; if (d >= 2 * R) continue;
      const nx = dx / d, ny = dy / d, s = (2 * R - d) / 2; p.x -= nx * s; p.y -= ny * s; q.x += nx * s; q.y += ny * s;
      const v = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny; if (v < 0) { const im = v * (v < -40 ? .85 : .5); p.vx += im * nx; p.vy += im * ny; q.vx -= im * nx; q.vy -= im * ny; }
    }
  }
  function pinta() {
    ctx.clearRect(0, 0, W, H);
    for (const b of B) { ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a); ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fillStyle = b.col; ctx.fill(); ctx.fillStyle = b.tx; ctx.font = `800 ${R * 1.25}px Bricolage, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(b.l, 0, R * .42); ctx.restore(); }
  }
  function bucle(t) { if (!vivo) return; talla(); const dt = Math.min(.03, (t - ult) / 1000 || 0); ult = t; const r = cv.getBoundingClientRect(); if (W && dt && r.bottom > 0) { for (let i = 0; i < 3; i++) paso(dt / 3); pinta(); } requestAnimationFrame(bucle); }
  const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerdown', e => { const [x, y] = pos(e), b = B.find(b => Math.hypot(b.x - x, b.y - y) < R * 1.15); if (b) { mano = { b, x, y }; cv.setPointerCapture(e.pointerId); cv.classList.add('agarra'); } });
  cv.addEventListener('pointermove', e => { const [x, y] = pos(e); if (mano) { mano.x = x; mano.y = y; } else cv.style.cursor = B.some(b => Math.hypot(b.x - x, b.y - y) < R) ? 'grab' : ''; });
  const suelta = () => { mano = null; cv.classList.remove('agarra'); }; cv.addEventListener('pointerup', suelta); cv.addEventListener('pointercancel', suelta);
  cv.addEventListener('touchmove', e => { if (mano) e.preventDefault(); }, { passive: false }); cv.addEventListener('touchstart', e => { if (mano) e.preventDefault(); }, { passive: false });
  requestAnimationFrame(bucle);
  return { gravedad(v) { g = v; if (!v) B.forEach(b => { b.vx += (Math.random() - .5) * 160; b.vy -= 60 + Math.random() * 160; }); }, ordena: () => orden(), para() { vivo = false; } };
};
