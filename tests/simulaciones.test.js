// node tests/simulaciones.test.js · Comprueba que cada reto coincide con lo que calcula su simulación
// y que ninguna simulación da valores imposibles en los extremos de sus controles.
const fs = require('fs'), vm = require('vm'), path = require('path'), assert = require('assert');
const raiz = path.join(__dirname, '..'), w = { console, Math, isFinite, isNaN }; w.window = w; vm.createContext(w);
for (const f of ['js/config.js', 'js/dibujo.js', ...w_sims()]) vm.runInContext(fs.readFileSync(path.join(raiz, f), 'utf8'), w, { filename: f });
function w_sims() { return fs.readdirSync(path.join(raiz, 'js/sims')).map(f => 'js/sims/' + f); }
const { sims, temas, niveles } = w.FF, def = s => Object.fromEntries(s.params.map(q => [q.k, q.val])), corre = (sim, s, p, t) => { for (let i = 0; i < t * 60 && !s.fin; i++) sim.paso(s, p, 1 / 60); };
let n = 0; const cerca = (a, b, tol, m) => { assert(Math.abs(a - b) <= Math.abs(b) * tol, `${m}: ${a} frente a ${b}`); n++; };
for (const sim of sims) {
  assert(temas.some(t => t.id === sim.tema) && sim.nivel.every(i => niveles[i]), sim.id);
  const T = sim.reto.test;
  if (T) { const p = { ...def(sim), ...T.p }, s = Object.assign(sim.crear(p), T.s); corre(sim, s, p, T.t || 0); cerca(sim.lecturas(s, p).find(l => l[0] === T.lee)[1], sim.reto.r, .011, sim.id); }
  const val = sim.params.map(q => q.op ? q.op.map(o => o[0]) : [q.min, q.val, q.max]);
  (function rec(i, p) {
    if (i < val.length) return val[i].forEach(v => rec(i + 1, { ...p, [sim.params[i].k]: v }));
    const s = sim.crear(p); corre(sim, s, p, 2); for (const [k, v] of sim.lecturas(s, p)) assert(typeof v === 'string' || !Number.isNaN(v), `${sim.id} ${k} ${JSON.stringify(p)}`); n++;
  })(0, {});
}
const S = id => sims.find(s => s.id === id), listo = (id, extra, t) => { const sim = S(id), p = { ...def(sim), ...extra }, s = sim.crear(p); corre(sim, s, p, t); return { sim, p, s }; };
{ const { sim, p, s } = listo('orbitas', { v: 35 }, 8); cerca(Math.hypot(s.q[0], s.q[1]), 1, .01, 'la órbita se cierra tras un periodo'); cerca(sim.elem({ r: 1, v: 29.785 }).T, 1, .005, 'año terrestre'); }
{ const { p, s } = listo('orbitas', { r: .4, v: 10 }, 8); cerca(Math.hypot(s.q[0], s.q[1]), .4, .03, 'órbita muy excéntrica'); }
{ const { sim, p, s } = listo('montana', { h0: 8, mu: 0 }, 40), e = sim.ener(s, p); cerca(e.Ec + e.Ep, e.E, .005, 'conservación de la energía'); }
{ const pasa = h => { const sim = S('montana'), p = { ...def(sim), h0: h }, s = sim.crear(p); let m = -9; for (let i = 0; i < 1800; i++) { sim.paso(s, p, 1 / 60); m = Math.max(m, s.x); } return m > 0; }; assert(!pasa(4.9) && pasa(5.1), 'altura mínima de la colina'); n++; }
{ const { sim, p, s } = listo('flotacion', { ro: 600 }, 20); cerca(sim.calc(p, s.y).sub, .6, .01, 'fracción sumergida'); }
{ const p = { m1: 4, v1: 3, m2: 2, v2: -1, e: 1 }, u = S('choques').tras(p); cerca(4 * u[0] + 2 * u[1], 10, 1e-9, 'momento'); cerca(2 * u[0] ** 2 + u[1] ** 2, 19, 1e-9, 'energía'); }
{ const T = S('satelites').calc({ h: 35786 }).T; cerca(T, 23.934, .001, 'geoestacionario'); }
console.log(`${sims.length} simulaciones, ${n} comprobaciones correctas`);
