{
const $ = id => document.getElementById(id);
const cv = $('bcv'), cx = cv.getContext('2d'), gc = $('gcv'), gx = gc.getContext('2d');
const W = 400, C = 200, RR = 110, N = 720, TAU = Math.PI * 2, K = 2.2e5, EPS2 = 144;
const D = Math.PI / 180;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cvar = n => window.cvar ? window.cvar(n) : '#888';

let st = {n:8, tilt:35, fr:.25, stator:[], coilOn:false, preset:'vgate'};
let sel = 0, U = new Float64Array(N), T = new Float64Array(N), umin = 0, umax = 0, sticky = 0;
let th = 0, om = 0, run = false, lastT = 0, E = null, stillFor = 0, coilActive = false, rafId = null, rbPending = false, minima = [], flat = false;
let stops = [], flash = 0, edit = false, tq = 0;
const schedule = () => { if (rafId === null) { lastT = performance.now(); rafId = requestAnimationFrame(loop); } };
function resetExperiment() { run = false; om = 0; E = null; coilActive = false; stillFor = 0; if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; } }

const P = {
  vgate:   {n:8, tilt:35, coil:false, s:Array.from({length:9}, (_, i) => ({p:-150 + i * 14, r:190 - i * 4.5, a:180}))},
  spiral:  {n:6, tilt:0, coil:false, s:Array.from({length:12}, (_, i) => ({p:i * 27, r:195 - i * 4, a:180}))},
  perendev:{n:12, tilt:45, coil:false, s:Array.from({length:12}, (_, i) => ({p:i * 30 + 10, r:165, a:135}))},
  single:  {n:8, tilt:0, coil:false, s:[{p:0, r:158, a:0}]},
  minato:  {n:8, tilt:40, coil:true, s:[]},
  empty:   {n:8, tilt:0, coil:false, s:[]}
};
function mine() { try { return JSON.parse(localStorage.getItem('mm-designs') || '[]'); } catch (e) { return []; } }
function preset(k) {
  if (String(k).startsWith('my:')) {
    const d = mine()[+k.slice(3)];
    if (d) { drag = null; resetExperiment(); th = 0; stops = []; st = Object.assign(st, JSON.parse(JSON.stringify(d.st)), {preset:k}); sel = st.stator.length ? 0 : -1; $('pre').value = k; sync(); rebuild(); draw(); return; }
    k = 'vgate';
  }
  const p = P[k] || P.vgate;
  st.preset = k; st.n = p.n; st.tilt = p.tilt; st.coilOn = p.coil;
  st.stator = p.s.map(m => ({x:C + Math.cos(m.p * D) * m.r, y:C + Math.sin(m.p * D) * m.r, a:m.a}));
  sel = st.stator.length ? 0 : -1;
  drag = null; stops = []; $('pre').value = k; resetExperiment(); th = 0; sync(); rebuild(); draw();
}

function dip(x1, y1, a1, x2, y2, a2) {
  const dx = x2 - x1, dy = y2 - y1, r2 = dx * dx + dy * dy + EPS2, r = Math.sqrt(r2);
  const ux = dx / r, uy = dy / r, m1x = Math.cos(a1), m1y = Math.sin(a1), m2x = Math.cos(a2), m2y = Math.sin(a2);
  return K * (m1x * m2x + m1y * m2y - 3 * (m1x * ux + m1y * uy) * (m2x * ux + m2y * uy)) / (r2 * r);
}
const sAng = m => Math.atan2(m.y - C, m.x - C) + m.a * D;
function rotorE(theta, list) {
  let u = 0;
  for (let i = 0; i < st.n; i++) {
    const p = theta + i * TAU / st.n, x = C + Math.cos(p) * RR, y = C + Math.sin(p) * RR, a = p + st.tilt * D;
    for (const m of list) u += dip(x, y, a, m.x, m.y, sAng(m)) * (m.k ?? 1);
  }
  return u;
}
const COIL = {x:C + 152, y:C, a:180, k:1.3}; // la forza della bobina viene adattata agli inciampi della ruota in rebuild()
function coilE(theta) { return rotorE(theta, [COIL]); }
function coilTorque(theta) { const h = .004; return -(coilE(theta + h) - coilE(theta - h)) / (2 * h); }

function rebuild() {
  for (let i = 0; i < N; i++) U[i] = rotorE(i / N * TAU, st.stator);
  umin = Infinity; umax = -Infinity; let mi = 0;
  for (let i = 0; i < N; i++) {
    T[i] = -(U[(i + 1) % N] - U[(i - 1 + N) % N]) / (2 * TAU / N);
    if (U[i] < umin) { umin = U[i]; mi = i; } if (U[i] > umax) umax = U[i];
  }
  sticky = mi / N * 360;
  tq = 0; for (let i = 0; i < N; i++) tq = Math.max(tq, Math.abs(T[i]));
  flat = umax - umin < 1e-3;
  minima = [];
  if (!flat) for (let i = 0; i < N; i++) if (U[i] < U[(i + N - 1) % N] && U[i] <= U[(i + 1) % N]) minima.push(i * 360 / N);
  COIL.k = 1.3 * Math.max(1, tq / 3);
  $('vs').textContent = flat ? '0' : String(minima.length);
  $('vc').textContent = fmt(tq);
  M = null; $('vg').textContent = '…'; $('ve').textContent = '…';
  clearTimeout(mT); mT = setTimeout(metrics, 250);
  verdict();
}
/* metriche: corsa libera con spinta standard ed energia per giro con la bobina */
const EPUSH = 25;
// attrito viscoso semplificato: piccolo ad alta velocità, più forte quando la ruota quasi si ferma (smorza le oscillazioni)
const visc = w => st.fr * (.8 + 12 * Math.exp(-Math.abs(w) / .8));
let M = null, mT = 0, REF = null;
function simulate(withCoil, secs) {
  const f0 = st.fr * .8, h = 1 / 240;
  let a = (minima.length ? minima[0] : 0) * D, w = withCoil ? .5 : Math.sqrt(2 * EPUSH), turns = 0, work = 0, t = 0, still = 0, a0 = a, wk2 = 0, a2 = null;
  const ct = x => Math.abs(coilTorque(x));
  while (t < secs) {
    const tc = withCoil ? ct(a) : 0, drive = lookup(T, a) + tc;
    if (w === 0 && Math.abs(drive) <= f0) { still += h; t += h; if (still > .5) break; continue; }
    const oh = w + .5 * drive * h; a += oh * h;
    const tc2 = withCoil ? ct(a) : 0;
    w = oh + .5 * (lookup(T, a) + tc2) * h;
    const wk = .5 * (tc + tc2) * oh * h; work += wk;
    w *= Math.exp(-visc(w) * h); const dv = f0 * h; w = Math.abs(w) <= dv ? 0 : w - dv * Math.sign(w);
    t += h;
    if (withCoil && a2 === null && t >= secs / 2) { a2 = a; wk2 = work; }
  }
  if (withCoil) { const tr = (a - a2) / TAU; return tr > .5 ? {ept:(work - wk2) / tr, rpm:tr / (secs / 2) * 60} : null; }
  return {turns:Math.abs(a - a0) / TAU};
}
function metrics() {
  const fr = simulate(false, 120), co = simulate(true, 16);
  M = {pos:flat ? 0 : minima.length, peak:tq, turns:fr.turns, ept:co ? co.ept : null, name:$('pre').selectedOptions[0]?.textContent || 'Progetto'};
  $('vg').textContent = fmt(M.turns).replace(/,00$/, '') + ' giri';
  $('ve').textContent = M.ept === null ? 'non parte' : fmt(M.ept);
  cmp(); verdict();
}
function cmp() {
  const t = $('cmpt');
  if (!REF || !M) { t.innerHTML = REF ? '' : '<tr><td style="color:var(--mut)">Fissa un progetto come riferimento, poi cambia le calamite: qui vedi il confronto.</td></tr>'; return; }
  const rows = [['Posizioni di riposo', 'pos', 0, v => String(v)], ['Picco di coppia', 'peak', -1, fmt], ['Corsa libera (giri)', 'turns', 1, fmt], ['Energia per giro con bobina', 'ept', -1, v => v === null ? 'non parte' : fmt(v)]];
  t.innerHTML = `<tr><th></th><th>${esc(REF.name)}</th><th>Adesso</th></tr>` + rows.map(([l, k, dir, f]) => {
    const a = REF[k], b = M[k], better = dir && a !== null && b !== null && (dir > 0 ? b > a * 1.01 : b < a * .99);
    return `<tr><td>${l}</td><td>${f(a)}</td><td class="${better ? 'b' : ''}">${f(b)}${better ? ' ▲' : ''}</td></tr>`;
  }).join('');
}
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function torqueAt(theta) {
  const f = ((theta % TAU) + TAU) % TAU / TAU * N, i = Math.floor(f) % N;
  return -(U[(i + 1) % N] - U[i]) / (TAU / N);
}
function lookup(arr, theta) {
  let f = ((theta % TAU) + TAU) % TAU / TAU * N, i = Math.floor(f), t = f - i;
  return arr[i % N] * (1 - t) + arr[(i + 1) % N] * t;
}

/* ---------- physics ---------- */
function push() {
  const add = EPUSH;
  if (!E || !run) E = {pushTot:0, coil:0, fric:0, brake:0, u0:lookup(U, th)};
  const ke = .5 * om * om + add;
  om = Math.sqrt(2 * ke) * (om < 0 ? -1 : 1);
  E.pushTot += add;
  stillFor = 0;
  run = true; schedule();
}
function stop() {
  if (E) E.brake += .5 * om * om;
  run = false; om = 0; coilActive = false; stillFor = 0;
  if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; }
}
function loop(now) {
  rafId = null;
  if (!run) return;
  let dt = Math.min(.05, (now - lastT) / 1000); lastT = now;
  const f0 = st.fr * .8, sub = 24, h = dt / sub;
  let drive = 0;
  const coilT = t => { if (!st.coilOn) return 0; return Math.abs(coilTorque(t)); };
  for (let k = 0; k < sub; k++) {
    const tc = coilT(th);
    drive = lookup(T, th) + tc;
    if (om === 0 && Math.abs(drive) <= f0) continue;
    // conservative part + coil: velocity Verlet
    const oh = om + .5 * drive * h;
    th += oh * h;
    const tc2 = coilT(th);
    om = oh + .5 * (lookup(T, th) + tc2) * h;
    if (E) E.coil += .5 * (tc + tc2) * oh * h;
    // losses: viscous + dry friction, booked as the kinetic energy they remove
    const k0 = .5 * om * om;
    om *= Math.exp(-visc(om) * h);
    const dv = f0 * h;
    om = Math.abs(om) <= dv ? 0 : om - dv * Math.sign(om);
    if (E) E.fric += k0 - .5 * om * om;
  }
  coilActive = st.coilOn && coilT(th) > 0;
  stillFor = Math.abs(om) < .003 ? stillFor + dt : 0;
  if (stillFor > .6 && Math.abs(drive) <= f0 + 1e-9) {
    if (E) E.fric += .5 * om * om; om = 0; run = false;
    stops.push(deg()); if (stops.length > 8) stops.shift(); flash = now;
    $('vl').textContent = deg() + '°'; guideEvent('stop');
  }
  draw();
  if (run) schedule();
}

/* ---------- drawing ---------- */
function magnet(ctx, x, y, a, L, Wd, cn, cs, out) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.fillStyle = cs; ctx.fillRect(-L / 2, -Wd / 2, L / 2, Wd);
  ctx.fillStyle = cn; ctx.fillRect(0, -Wd / 2, L / 2, Wd);
  if (out) { ctx.strokeStyle = out; ctx.lineWidth = 1.5; ctx.strokeRect(-L / 2, -Wd / 2, L, Wd); }
  ctx.restore();
}
function size(c, ratio) {
  const dpr = devicePixelRatio || 1, w = c.clientWidth, h = ratio ? w * ratio : c.clientHeight;
  if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
  return [w, h, dpr];
}
function draw() {
  const [w, , dpr] = size(cv, 1), s = w / W;
  cx.setTransform(dpr * s, 0, 0, dpr * s, 0, 0); cx.clearRect(0, 0, W, W);
  const ink = cvar('--ink'), mut = cvar('--mut'), cn = cvar('--n'), cs = cvar('--s'), cu = cvar('--cu');
  // guide rings
  cx.strokeStyle = mut; cx.globalAlpha = .35; cx.setLineDash([3, 6]);
  cx.beginPath(); cx.arc(C, C, 160, 0, TAU); cx.stroke(); cx.setLineDash([]); cx.globalAlpha = 1;
  // rotor
  cx.fillStyle = '#d8b37e'; cx.strokeStyle = '#8a5f2e'; cx.lineWidth = 3;
  cx.beginPath(); cx.arc(C, C, RR + 20, 0, TAU); cx.fill(); cx.stroke();
  const fl = flash && performance.now() - flash < 1400;
  cx.strokeStyle = fl ? cn : '#a9824f'; cx.lineWidth = fl ? 5 : 2; cx.beginPath();
  cx.moveTo(C + Math.cos(th) * 20, C + Math.sin(th) * 20); cx.lineTo(C + Math.cos(th) * (RR - 16), C + Math.sin(th) * (RR - 16)); cx.stroke();
  cx.fillStyle = cn; cx.beginPath(); cx.arc(C + Math.cos(th) * (RR - 16), C + Math.sin(th) * (RR - 16), 5, 0, TAU); cx.fill();
  stops.forEach((a, i) => {
    const r = a * D, x1 = C + Math.cos(r) * (RR + 22), y1 = C + Math.sin(r) * (RR + 22), x2 = C + Math.cos(r) * (RR + 34), y2 = C + Math.sin(r) * (RR + 34);
    cx.strokeStyle = cn; cx.globalAlpha = .35 + .65 * (i + 1) / stops.length; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(x1, y1); cx.lineTo(x2, y2); cx.stroke(); cx.globalAlpha = 1;
  });
  if (fl && !reduce) requestAnimationFrame(() => { if (!run) draw(); });
  for (let i = 0; i < st.n; i++) {
    const p = th + i * TAU / st.n;
    magnet(cx, C + Math.cos(p) * RR, C + Math.sin(p) * RR, p + st.tilt * D, 30, 14, cn, cs);
  }
  cx.fillStyle = '#7c838d'; cx.beginPath(); cx.arc(C, C, 14, 0, TAU); cx.fill();
  cx.fillStyle = '#30353b'; cx.beginPath(); cx.arc(C, C, 5, 0, TAU); cx.fill();
  // coil
  if (st.coilOn) {
    cx.save(); cx.translate(COIL.x, COIL.y);
    if (coilActive) { cx.fillStyle = cu; cx.globalAlpha = .25; cx.beginPath(); cx.arc(0, 0, 30, 0, TAU); cx.fill(); cx.globalAlpha = 1; }
    cx.fillStyle = cu; cx.fillRect(-8, -16, 34, 32);
    cx.strokeStyle = '#6b3a12'; cx.lineWidth = 1.2;
    for (let i = -6; i < 26; i += 4) { cx.beginPath(); cx.moveTo(i, -16); cx.lineTo(i + 2, 16); cx.stroke(); }
    cx.fillStyle = '#5c6168'; cx.fillRect(-14, -5, 46, 10);
    cx.restore();
    cx.fillStyle = ink; cx.font = '600 13px IBM Plex Sans, sans-serif'; cx.textAlign = 'center';
    cx.fillText(coilActive ? 'bobina accesa' : 'bobina', COIL.x + 8, COIL.y + 34);
  }
  // stator
  st.stator.forEach((m, i) => {
    if (i === sel) { cx.fillStyle = cvar('--cu'); cx.globalAlpha = .28; cx.beginPath(); cx.arc(m.x, m.y, 25, 0, TAU); cx.fill(); cx.globalAlpha = 1; cx.strokeStyle = cvar('--cu'); cx.lineWidth = 2.5; cx.beginPath(); cx.arc(m.x, m.y, 25, 0, TAU); cx.stroke(); }
    magnet(cx, m.x, m.y, sAng(m), 28, 16, cn, cs, ink);
    cx.fillStyle = ink; cx.font = '600 11px IBM Plex Sans, sans-serif'; cx.textAlign = 'center';
    const ox = (m.x - C) / (Math.hypot(m.x - C, m.y - C) || 1), oy = (m.y - C) / (Math.hypot(m.x - C, m.y - C) || 1);
    cx.fillText(i + 1, m.x + ox * 24, m.y + oy * 24 + 4);
  });
  // labels
  cx.fillStyle = mut; cx.font = '13px IBM Plex Sans, sans-serif'; cx.textAlign = 'left';
  cx.fillText('rosso = nord · blu = sud · ● segno rosso sulla ruota', 10, 390);
  graph();
  readouts();
}
function graph() {
  const [w, h, dpr] = size(gc);
  gx.setTransform(dpr, 0, 0, dpr, 0, 0); gx.clearRect(0, 0, w, h);
  const ink = cvar('--ink'), mut = cvar('--mut'), cn = cvar('--n'), cs = cvar('--s');
  const L = 40, R = w - 8, Tp = 10, B = h - 22;
  gx.strokeStyle = mut; gx.globalAlpha = .4; gx.lineWidth = 1;
  gx.beginPath(); gx.moveTo(L, (Tp + B) / 2); gx.lineTo(R, (Tp + B) / 2); gx.stroke(); gx.globalAlpha = 1;
  gx.fillStyle = mut; gx.font = '12px IBM Plex Sans, sans-serif'; gx.textAlign = 'center';
  for (const d of [0, 90, 180, 270, 360]) gx.fillText(d + '°', L + (R - L) * d / 360, h - 6);
  gx.textAlign = 'left'; gx.fillText('alta', 0, Tp + 10); gx.fillText('bassa', 0, B);
  if (!st.stator.length) { gx.fillStyle = mut; gx.textAlign = 'center'; gx.fillText('Nessun magnete sullo statore: la ruota è in piano', (L + R) / 2, Tp + 30); return; }
  const span = Math.max(umax - umin, 1e-6);
  let tmax = 0; for (let i = 0; i < N; i++) tmax = Math.max(tmax, Math.abs(T[i]));
  const line = (arr, f, color) => {
    gx.strokeStyle = color; gx.lineWidth = 2.2; gx.beginPath();
    for (let i = 0; i <= N; i++) { const x = L + (R - L) * i / N, y = f(arr[i % N]); i ? gx.lineTo(x, y) : gx.moveTo(x, y); }
    gx.stroke();
  };
  gx.setLineDash([5, 4]); line(T, v => (Tp + B) / 2 - v / (tmax || 1) * (B - Tp) / 2 * .9, cs); gx.setLineDash([]);

  line(U, v => B - (v - umin) / span * (B - Tp), cn);
  gx.fillStyle = cn;
  for (const m of minima) { const mx = L + (R - L) * m / 360, my = B - (lookup(U, m * D) - umin) / span * (B - Tp); gx.beginPath(); gx.arc(mx, my, 4.5, 0, TAU); gx.fill(); }
  const cur = ((th % TAU) + TAU) % TAU / TAU;
  const px = L + (R - L) * cur;
  gx.fillStyle = ink; gx.beginPath(); gx.moveTo(px, Tp - 2); gx.lineTo(px - 6, Tp - 10 + 0); gx.lineTo(px + 6, Tp - 10); gx.fill();
  gx.strokeStyle = ink; gx.globalAlpha = .5; gx.beginPath(); gx.moveTo(px, Tp); gx.lineTo(px, B); gx.stroke(); gx.globalAlpha = 1;
}
const fmt = v => (Math.round(v * 100) / 100).toFixed(2).replace('.', ',');
const deg = () => Math.round((((th % TAU) + TAU) % TAU) / D);
let lastTxt = 0;
function readouts() {
  const now = performance.now();
  if (run && now - lastTxt < 100) return; lastTxt = now;
  $('vr').textContent = Math.round(Math.abs(om) * 60 / TAU);
  const bar = $('ebar'), leg = $('eleg');
  if (!E) { bar.style.display = 'none'; leg.textContent = 'Dai una spinta per vedere dove va a finire l\'energia.'; verdict(); return; }
  bar.style.display = '';
  const ke = .5 * om * om, du = lookup(U, th) - E.u0;
  const parts = [[ke, '--s'], [E.fric, '--mut'], [E.brake, '--cu'], [Math.max(du, 0), '--n']];
  const tot = parts.reduce((a, p) => a + p[0], 0) || 1;
  if (bar.children.length !== 4) bar.innerHTML = '<div></div><div></div><div></div><div></div>';
  parts.forEach((p, i) => { const el = bar.children[i]; el.style.width = (p[0] / tot * 100) + '%'; el.style.background = `var(${p[1]})`; });
  const inp = E.pushTot + E.coil;
  leg.innerHTML = `<span style="color:var(--s)">■</span> movimento ${fmt(ke)} · <span style="color:var(--mut)">■</span> attrito ${fmt(E.fric)}` +
    (E.brake > .005 ? ` · <span style="color:var(--cu)">■</span> frenata a mano ${fmt(E.brake)}` : '') +
    ` · <span style="color:var(--n)">■</span> magneti ${fmt(du)}` + (du < -.005 ? ' (in prestito: andranno restituiti in salita)' : '') +
    `<br>Messa dentro: spinte ${fmt(E.pushTot)}` + (Math.abs(E.coil) > .005 ? ` + lavoro della bobina ${fmt(E.coil)}` : '') +
    `. Somma delle voci: ${fmt(ke + E.fric + E.brake + du)} su ${fmt(inp)}.`;
  verdict();
}
function verdict() {
  const v = $('verd');
  let t;
  if (st.coilOn && run && E && E.coil > .05)
    t = `La bobina spinge la ruota a ogni passaggio${M && M.ept !== null ? `: in questa disposizione le servono circa ${fmt(M.ept)} per giro` : ''}. Prova a cambiare l'angolo delle calamite e guarda se l'energia per giro scende.`;
  else if (run) t = 'Sta girando: il triangolino sul grafico scorre sulle colline magnetiche. Dove la curva blu va sotto lo zero, le calamite frenano; dove va sopra, spingono.';
  else if (E && E.brake > .005 && Math.abs(om) < .01) t = `Fermata a mano a ${deg()}°.`;
  else if (E && Math.abs(om) < .01) t = `Si è fermata a ${deg()}°, in una delle posizioni di riposo. Il trattino rosso sul bordo lo ricorda: confrontalo con la tua ruota vera.`;
  else if (!st.stator.length) t = 'Nessuna calamita fissa: la ruota gira libera, frenata solo dall\'attrito. Aggiungi una calamita e guarda come cambiano i numeri.';
  else if (flat) t = 'Disposizione perfettamente uniforme: nessun inciampo, la ruota scorre come se le calamite fisse non ci fossero.';
  else t = `${minima.length} posizioni di riposo e un picco di coppia di ${fmt(tq)}${M ? `; con la spinta standard fa ${fmt(M.turns)} giri` : ''}. Per una ruota più scorrevole cerca il picco più basso: prova a cambiare angolo o distanza delle calamite fisse.`;
  if (v.textContent !== t) v.textContent = t;
}

/* ---------- controls ---------- */
function sync() {
  $('rn').value = st.n; $('rno').textContent = st.n;
  $('rt').value = st.tilt; $('rto').textContent = st.tilt + '°';
  $('fr').value = st.fr; $('fro').textContent = st.fr.toFixed(2);
  const m = st.stator[sel]; $('sa').value = m ? ((m.a + 180) % 360 + 360) % 360 - 180 : 0; $('sao').textContent = (m ? Math.round(+$('sa').value) : 0) + '°';
  $('sa').disabled = !m; $('del').disabled = !m; $('flip').disabled = !m;
  $('coil').textContent = 'Bobina: ' + (st.coilOn ? 'accesa' : 'spenta'); $('coil').classList.toggle('on', st.coilOn); $('coil').setAttribute('aria-pressed', st.coilOn);
  try { window.claude?.hot?.snapshot?.(() => st); } catch (e) {}
  try { localStorage.setItem('mm-last', JSON.stringify(st)); } catch (e) {}
  meas();
  $('dels').hidden = !String(st.preset).startsWith('my:');
}
function meas() {
  const dia = Math.max(5, +$('dia').value || 30), k = dia / 2 / (RR + 20); // cm per unit
  const m = st.stator[sel];
  let t = `Calamite della ruota a ${(RR * k).toFixed(1).replace('.', ',')} cm dal mozzo.`;
  if (m) {
    const a = (Math.round(Math.atan2(m.y - C, m.x - C) / D) + 360) % 360, r = Math.hypot(m.x - C, m.y - C) * k;
    t += ` Calamita fissa ${sel + 1}: a ${a}° (0° = a destra, in senso orario), a ${r.toFixed(1).replace('.', ',')} cm dal mozzo, girata di ${Math.round(+$('sa').value)}°.`;
  }
  $('meas').textContent = t;
}
$('dia').oninput = () => { try { localStorage.setItem('mm-dia', $('dia').value); } catch (e) {} meas(); };
try { const v = localStorage.getItem('mm-dia'); if (v) $('dia').value = v; } catch (e) {}
$('pre').onchange = e => preset(e.target.value);
const geo = () => { resetExperiment(); stops = []; sync(); rebuild(); draw(); };
$('rn').oninput = e => { st.n = +e.target.value; geo(); };
$('rt').oninput = e => { st.tilt = +e.target.value; geo(); };
$('fr').oninput = e => { st.fr = +e.target.value; sync(); };
$('sa').oninput = e => { const m = st.stator[sel]; if (!m) return; m.a = +e.target.value; $('sao').textContent = m.a + '°'; resetExperiment(); rebuild(); draw(); };
$('add').onclick = () => {
  const a = (-90 + st.stator.length * 37) * D;
  if (st.stator.length >= 32) return;
  st.stator.push({x:C + Math.cos(a) * 165, y:C + Math.sin(a) * 165, a:180}); sel = st.stator.length - 1;
  geo();
};
$('del').onclick = () => { if (sel < 0) return; drag = null; st.stator.splice(sel, 1); sel = st.stator.length - 1; geo(); };
$('ref').onclick = () => { if (!M) return; REF = Object.assign({}, M); $('ref').textContent = 'Riferimento: ' + REF.name; cmp(); };
$('flip').onclick = () => { const m = st.stator[sel]; if (!m) return; m.a = m.a + 180; geo(); guideEvent('flip'); };
$('prev').onclick = () => { if (!st.stator.length) return; sel = (sel - 1 + st.stator.length) % st.stator.length; sync(); draw(); };
$('next').onclick = () => { if (!st.stator.length) return; sel = (sel + 1) % st.stator.length; sync(); draw(); };
$('edit').onclick = () => { edit = !edit; $('edit').textContent = edit ? 'Fine' : 'Sposta le calamite'; $('edit').classList.toggle('on', edit); $('bcw').classList.toggle('edit', edit); };
/* saved designs */
function fillMine() {
  $('mine').innerHTML = mine().map((d, i) => `<option value="my:${i}"></option>`).join('');
  mine().forEach((d, i) => $('mine').children[i].textContent = d.name);
  $('mine').hidden = !mine().length;
}
$('save').onclick = () => { $('saveform').hidden = false; $('saverow').hidden = true; $('sname').value = ''; $('sname').focus(); };
$('scancel').onclick = () => { $('saveform').hidden = true; $('saverow').hidden = false; };
$('saveform').onsubmit = e => {
  e.preventDefault();
  const name = $('sname').value.trim() || ('Progetto del ' + new Date().toLocaleDateString('it-IT'));
  const list = mine(); list.push({name, st:{n:st.n, tilt:st.tilt, fr:st.fr, coilOn:st.coilOn, stator:st.stator}});
  try { localStorage.setItem('mm-designs', JSON.stringify(list)); } catch (err) {}
  fillMine(); st.preset = 'my:' + (list.length - 1); $('pre').value = st.preset;
  $('saveform').hidden = true; $('saverow').hidden = false; sync();
};
$('dels').onclick = () => {
  const i = +String(st.preset).slice(3), list = mine(); list.splice(i, 1);
  try { localStorage.setItem('mm-designs', JSON.stringify(list)); } catch (err) {}
  fillMine(); preset('vgate');
};
/* first experiment guide */
const STEPS = [['Dai una spinta', 'Premi «Dai una spinta» e guarda dove si ferma il segno rosso.'], ['Cambia una calamita', 'Scegli una calamita fissa (◀ ▶) e premi «Inverti i poli».'], ['Confronta', 'Guarda come sono cambiati corsa libera e picco di coppia, poi usa «Usa come riferimento» per confrontare le prossime idee.']];
let gs = 0; try { gs = +localStorage.getItem('mm-guide') || 0; } catch (e) {}
function drawGuide() {
  $('guide').innerHTML = STEPS.map((x, i) => `<div class="${i < gs ? 'ok' : i === gs ? 'now' : ''}"><b>${i + 1}. ${x[0]}</b>${x[1]}</div>`).join('') +
    (gs >= 3 ? '<div class="end"><b>Il banco è tuo.</b>Ora disegna la tua ruota: scegli «Nessuna calamita fissa», aggiungi le calamite e salva il progetto.</div>' : '');
}
function guideEvent(ev) {
  if ((gs === 0 && ev === 'stop') || (gs === 1 && ev === 'flip') || (gs === 2 && ev === 'stop')) { gs++; try { localStorage.setItem('mm-guide', gs); } catch (e) {} drawGuide(); }
}
drawGuide(); fillMine();
$('push').onclick = push;
$('stop').onclick = () => { stop(); draw(); };
$('coil').onclick = () => {
  st.coilOn = !st.coilOn; sync();
  if (st.coilOn && !run) { if (!E) E = {pushTot:0, coil:0, fric:0, brake:0, u0:lookup(U, th)}; run = true; schedule(); }
  draw();
};

let drag = null;
function pos(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * W]; }
cv.addEventListener('pointerdown', e => {
  if (e.pointerType === 'touch' && !edit) return;
  const [x, y] = pos(e);
  let best = -1, bd = 26 * 26;
  st.stator.forEach((m, i) => { const d = (m.x - x) ** 2 + (m.y - y) ** 2; if (d < bd) { bd = d; best = i; } });
  if (best >= 0 && !drag) { sel = best; drag = {id:e.pointerId, ox:x - st.stator[best].x, oy:y - st.stator[best].y}; cv.setPointerCapture(e.pointerId); sync(); draw(); }
});
cv.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  const [x, y] = pos(e), m = st.stator[sel]; if (!m) return;
  let nx = x - drag.ox, ny = y - drag.oy;
  const d = Math.hypot(nx - C, ny - C);
  if (d < 1e-6) return;
  if (d < RR + 36) { const k = (RR + 36) / d; nx = C + (nx - C) * k; ny = C + (ny - C) * k; }
  if (!drag.moved) { drag.moved = true; resetExperiment(); stops = []; }
  m.x = Math.max(14, Math.min(W - 14, nx)); m.y = Math.max(14, Math.min(W - 14, ny));
  if (!rbPending) { rbPending = true; requestAnimationFrame(() => { rbPending = false; rebuild(); draw(); }); }
});
const end = e => { if (drag && e.pointerId === drag.id) { drag = null; sync(); } };
cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);

const ro = new ResizeObserver(() => draw()); ro.observe(cv); ro.observe(gc);
new MutationObserver(draw).observe(document.documentElement, {attributes:true, attributeFilter:['data-theme']});

window.BENCH = {preset};
const boot = d => {
  if (d && d.stator) { st = Object.assign(st, d); E = null; sel = st.stator.length ? 0 : -1; $('pre').value = st.preset; sync(); rebuild(); draw(); }
  else {
    let last = null; try { last = JSON.parse(localStorage.getItem('mm-last') || 'null'); } catch (e) {}
    if (last && Array.isArray(last.stator)) boot(last); else preset('vgate');
  }
};
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);
}
