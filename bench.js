{
/* Banco di prova avanzato: calamite vere (modello a cariche di Gilbert), unità reali,
   taratura con bilancia e cronometro, contributo di ogni calamita, ottimizzatore,
   mappa del campo e sagoma stampabile in scala 1:1. */
const $ = id => document.getElementById(id);
const cv = $('bcv'), cx = cv.getContext('2d'), gc = $('gcv'), gx = gc.getContext('2d');
const W = 400, C = 200, WR = 130, TAU = Math.PI * 2, D = Math.PI / 180, MU = 1e-7; // MU = mu0/4pi
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cvar = n => window.cvar ? window.cvar(n) : '#888';
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num = (v, d = 2) => (Math.round(v * 10 ** d) / 10 ** d).toLocaleString('it-IT', {minimumFractionDigits:d, maximumFractionDigits:d});
const num1 = v => Math.abs(v) >= 100 ? num(v, 0) : Math.abs(v) >= 10 ? num(v, 1) : num(v, 2);

const REAL0 = {grade:1.30, dia:30, mass:0.6, rd:15, rh:5, rr:14.2 / 15 * 100, sd:20, sh:10, fc:1, cald:10, calg:'', fn:20, fs:40, push0:60, lm:100, lr:10};
let st = {n:8, tilt:35, stator:[], coilOn:false, preset:'vgate', real:{...REAL0}};
let N = 2880, sel = 0, U = new Float64Array(N), T = new Float64Array(N), Uj = [], Tc = new Float64Array(N);
let umin = 0, umax = 0, tq = 0, tqi = 0, minima = [], flat = false, kc = 1, hillJ = 0, wn = 0;
let th = 0, om = 0, run = false, lastT = 0, E = null, stillFor = 0, rafId = null, rbPending = false;
let stops = [], flash = 0, edit = false, showField = false, M = null, mT = 0, REF = null, drag = null;

/* ---------- geometria e calamite ---------- */
const R = () => st.real;
const mPerU = () => R().dia / 200 / WR;                 // metri per unità del disegno
const RRw = () => WR * R().rr / 100;                    // raggio dell'anello delle calamite della ruota
const qOf = (d, mm = true) => R().fc * R().grade * Math.PI * (d / 2000) ** 2 / (4 * Math.PI * 1e-7); // carica di Gilbert (A·m)
const inertia = () => .5 * R().mass * (R().dia / 200) ** 2;
const fricTorque = () => { const th0 = TAU * R().fn, a = 2 * th0 / (R().fs ** 2); return inertia() * a; };
const sAng = m => Math.atan2(m.y - C, m.x - C) + m.a * D;
// una calamita = due facce cariche (+ nord, − sud). Ogni faccia è un disco, rappresentato da 4 punti
// a 0,707 R dal centro (due nel piano della ruota, due sopra e sotto): esatto entro pochi % finché la
// distanza tra le facce supera circa metà del diametro.
const RHO = Math.SQRT1_2;
function poles(x, y, ang, h, d, q) {
  const s = mPerU(), ux = Math.cos(ang), uy = Math.sin(ang), hx = ux * h / 2000, hy = uy * h / 2000, X = x * s, Y = y * s;
  const r = RHO * d / 2000, tx = -uy * r, ty = ux * r, qq = q / 4, out = new Float64Array(32);
  let k = 0;
  for (const sg of [1, -1]) {
    const fx = X + sg * hx, fy = Y + sg * hy, qf = sg * qq;
    for (const [ox, oy, oz] of [[tx, ty, 0], [-tx, -ty, 0], [0, 0, r], [0, 0, -r]]) { out[k++] = fx + ox; out[k++] = fy + oy; out[k++] = oz; out[k++] = qf; }
  }
  return out;
}
function pairE(a, b) {
  let u = 0;
  for (let i = 0; i < 32; i += 4) for (let j = 0; j < 32; j += 4) {
    const dx = a[i] - b[j], dy = a[i + 1] - b[j + 1], dz = a[i + 2] - b[j + 2];
    u += a[i + 3] * b[j + 3] / Math.sqrt(dx * dx + dy * dy + dz * dz + 1e-10);
  }
  return MU * u;
}
function rotorPoles(theta) {
  const out = [], q = qOf(R().rd), rr = RRw();
  for (let i = 0; i < st.n; i++) {
    const p = theta + i * TAU / st.n, x = C + Math.cos(p) * rr, y = C + Math.sin(p) * rr, a = p + st.tilt * D;
    out.push(poles(x, y, a, R().rh, R().rd, q));
  }
  return out;
}
const statorPoles = m => poles(m.x, m.y, sAng(m), R().sh, R().sd, qOf(R().sd));
const COIL = {x:C + 168, y:C, a:180};


/* ---------- tabelle: energia, coppia, contributi ---------- */
function rebuild() {
  // Equally spaced identical rotor magnets repeat after one rotor pitch.
  const pitch = Math.ceil(2880 / st.n);
  N = pitch * st.n;
  U = new Float64Array(N); Tc = new Float64Array(N);
  const sp = st.stator.map(m => statorPoles(m)), S = sp.length;
  Uj = sp.map(() => new Float64Array(N));
  const cp = statorPoles(COIL);
  for (let i = 0; i < pitch; i++) {
    const rp = rotorPoles(i / N * TAU);
    let tot = 0;
    for (let j = 0; j < S; j++) { let u = 0; for (const p of rp) u += pairE(p, sp[j]); Uj[j][i] = u; tot += u; }
    U[i] = tot;
    let uc = 0; for (const p of rp) uc += pairE(p, cp); Tc[i] = uc;
  }
  for (const a of [U,Tc,...Uj]) for (let k=1;k<st.n;k++) a.set(a.subarray(0,pitch),k*pitch);
  const dth = TAU / N, der = a => { const t = new Float64Array(N); for (let i = 0; i < N; i++) t[i] = -(a[(i + 1) % N] - a[(i - 1 + N) % N]) / (2 * dth); return t; };
  T = der(U); const tcu = der(Tc); Tc = tcu;
  umin = Infinity; umax = -Infinity; tq = 0; tqi = 0;
  for (let i = 0; i < N; i++) { if (U[i] < umin) umin = U[i]; if (U[i] > umax) umax = U[i]; if (Math.abs(T[i]) > tq) { tq = Math.abs(T[i]); tqi = i; } }
  flat = umax - umin < 1e-6;
  hillJ = flat ? 0 : umax - umin;
  minima = [];
  if (!flat) for (let i = 0; i < N; i++) if (U[i] < U[(i + N - 1) % N] && U[i] <= U[(i + 1) % N]) minima.push(i * 360 / N);
  let kmax = 0; for (let i = 0; i < N; i++) kmax = Math.max(kmax, Math.abs(T[(i + 1) % N] - T[i]) / dth);
  wn = Math.sqrt(kmax / inertia());
  let tcm = 0; for (let i = 0; i < N; i++) tcm = Math.max(tcm, Math.abs(Tc[i]));
  kc = tcm > 0 ? Math.max(1, 2 * tq / tcm) : 1;
  $('vs').textContent = flat ? '0' : String(minima.length);
  $('vc').textContent = num1(tq * 100) + ' N·cm';
  $('vh').textContent = flat ? '0 mJ' : num1((umax - umin) * 1000) + ' mJ';
  th = launchAngle(); flight = null; hang = null; clearLift();
  M = null; $('vg').textContent = '…'; $('ve').textContent = '…';
  clearTimeout(mT); mT = setTimeout(metrics, 200);
  breakdown(); verdict();
  if (showField) fieldDirty = true;
}
function lookup(arr, theta) {
  const f = ((theta % TAU) + TAU) % TAU / TAU * N, i = Math.floor(f), t = f - i;
  return arr[i % N] * (1 - t) + arr[(i + 1) % N] * t;
}

/* ---------- dinamica in unità reali ---------- */
const visc = (w, coil) => coil ? .5 : .03 + 4 * Math.exp(-Math.abs(w) / .8); // aria + smorzamento delle piccole oscillazioni attorno al riposo (1/s)
function step(state, h, withCoil, anim) {
  const I = inertia(), tf = fricTorque();
  const drv = a => lookup(T, a) + (withCoil ? kc * Math.abs(lookup(Tc, a)) : 0);
  let d = drv(state.a);
  if (state.w === 0 && Math.abs(d) <= tf) return {d, coil:0, fr:0};
  const oh = state.w + .5 * d / I * h;
  const c1 = withCoil ? kc * Math.abs(lookup(Tc, state.a)) : 0;
  state.a += oh * h;
  const c2 = withCoil ? kc * Math.abs(lookup(Tc, state.a)) : 0;
  state.w = oh + .5 * drv(state.a) / I * h;
  const k0 = .5 * I * state.w * state.w;
  // intrappolata in una valle (energia sotto la salita più alta): smorza in fretta le oscillazioni, come fanno in pratica attriti e correnti parassite
  // solo nell'animazione: quando la ruota è intrappolata in una valle, smorza in fretta le oscillazioni finali
  const trap = anim && !withCoil && hillJ > 0 && k0 + lookup(U, state.a) - umin < hillJ ? .6 * wn : 0;
  state.w *= Math.exp(-((withCoil ? .5 : 0) + trap) * h);
  const dv = tf / I * h;
  state.w = Math.abs(state.w) <= dv ? 0 : state.w - dv * Math.sign(state.w);
  return {d:drv(state.a), coil:.5 * (c1 + c2) * oh * h, fr:k0 - .5 * I * state.w * state.w};
}
const w0 = () => R().push0 * TAU / 60;
// Friction removes a fixed amount of energy per radian. Use the sampled
// potential directly so a coarse time step cannot supply artificial work.
// Within each angular interval U is linear and acceleration is constant.
function launchAngle() { return (minima[0] || 0) * D; }
function coast(limit, record=false) {
  const I = inertia(), delta=TAU/N, drag=fricTorque()*delta;
  const start=Math.round(launchAngle()/delta)%N, base=U[start], e0=.5*I*w0()**2;
  let required=0;
  for(let i=1;i<=N;i++) required=Math.max(required,U[(start+i)%N]-base+drag*i);
  const vmin=Math.sqrt(2*required/I)*60/TAU;
  let time=0, angle=0, w=w0(), energy=e0, clipped=false;
  const trace=record ? [0,0,w] : null;
  for(let i=1;i<=2000000;i++) {
    const next=e0+base-U[(start+i)%N]-drag*i;
    const v=Math.sqrt(2*Math.max(next,0)/I);
    const stepAngle=next<=0 ? delta*energy/(energy-next) : delta;
    const duration=2*stepAngle/(w+v);
    if(time+duration>limit+1e-8){
      const dt=limit-time;
      const end=w+(v-w)*dt/duration;
      angle+=.5*(w+end)*dt; time=limit; clipped=true;
      if(trace)trace.push(time,angle,end);
      break;
    }
    time+=duration; angle+=stepAngle;
    if(trace)trace.push(time,angle,v);
    if(next<=0) break;
    energy=next; w=v;
    if(i===2000000) clipped=true;
  }
  return {turns:angle/TAU,secs:time,vmin,clipped,trace};
}
function metrics() {
  const fr = coast(120), vmin=fr.vmin;
  M = {clipped:fr.clipped,pos:flat ? 0 : minima.length, peak:tq * 100, hill:(umax - umin) * 1000, turns:fr.turns, secs:fr.secs, vmin, name:$('pre').selectedOptions[0]?.textContent || 'Progetto'};
  $('vg').textContent = (fr.clipped?'≥ ':'') + num(M.turns, M.turns < 10 ? 2 : 1) + ' giri · ' + num(M.secs, 1) + ' s';
  $('ve').textContent = num(M.vmin, 0) + ' giri/min';
  cmp(); verdict(); plain();
}
// le stesse cifre con paragoni di tutti i giorni (mela = 100 g)
function plain() {
  const e = $('plain'), cm = M.hill / 9.81, kg = M.peak / 98.1, L = [];
  if (M.pos) {
    L.push(`Lo strappo è come appendere ${kg >= 1 ? num(kg, 1) + ' kg' : num(Math.max(1, kg * 1000), 0) + ' g'} a una leva di 10 cm sull'asse.`);
    L.push(`L'ostacolo più alto è come alzare una mela di ${cm >= 100 ? num(cm / 100, 1) + ' metri' : cm >= 1 ? num(cm, 0) + ' cm' : 'meno di un centimetro'}.`);
    L.push(M.pos === 1 ? 'Lasciata andare, la ruota si ferma sempre nello stesso punto.' : `Lasciata andare, la ruota può fermarsi in ${M.pos} punti: in media uno ogni ${num(360 / M.pos, 0)}°.`);
  }
  e.hidden = !L.length; e.innerHTML = '<b>In parole povere</b><ul>' + L.map(x => `<li>${x}</li>`).join('') + '</ul>';
}

/* ---------- animazione ---------- */
let flight=null, hang=null;
function resetExperiment() { flight=null; hang=null; run = false; om = 0; E = null; stillFor = 0; if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; } }
const schedule = () => { if (rafId === null) { lastT = performance.now(); rafId = requestAnimationFrame(loop); } };
function push() {
  if (hang) { hang = null; clearLift(); th = launchAngle(); run = false; om = 0; }
  flight=null;
  if (!run && !st.coilOn) {
    th=launchAngle();
    flight={...coast(120,true),from:launchAngle(),time:0,j:3};
  }
  if (!run) E = {push:0, coil:0, fric:0, brake:0, u0:lookup(U, th)};
  const I = inertia(), k = .5 * I * om * om, add = .5 * I * w0() * w0();
  om = Math.sqrt(2 * (k + add) / I) * (om < 0 ? -1 : 1); E.push += add; stillFor = 0;
  run = true; schedule();
}
function stopNow() { flight=null; if (E) E.brake += .5 * inertia() * om * om; run = false; om = 0; stillFor = 0; if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; } }
/* ---------- attacca un peso ---------- */
const load = () => ({m:R().lm / 1000, r:R().lr / 1000});
// partenza da fermo: dalla posizione i la ruota avanza finché U + perdite resta sotto U(i)
function bestRest(tl) {
  const d = TAU / N, k = (fricTorque() + tl) * d, pitch = N / st.n; let best = {n:0, i:0};
  for (let i = 0; i < pitch; i++) { let n = 0; while (n < 2 * N && U[(i + n + 1) % N] + k * (n + 1) < U[i]) n++; if (n > best.n) best = {n, i}; }
  return best;
}
function liftRun(self, l = load(), record = true) {
  const tl = l.m * 9.81 * l.r, d = TAU / N, I = inertia() + l.m * l.r * l.r;
  const start = self ? bestRest(tl).i : Math.round(launchAngle() / d) % N, e0 = self ? 0 : .5 * inertia() * w0() ** 2, k = (fricTorque() + tl) * d;
  let e = e0, w = Math.sqrt(2 * e0 / I), t = 0, a = 0; const trace = record ? [0, 0, w] : null;
  for (let i = 1; i <= 2000000; i++) {
    const nx = e0 + U[start] - U[(start + i) % N] - k * i;
    if (nx <= 0) { const f = e > 0 ? e / (e - nx) : 0; if (f) { a += f * d; t += 2 * f * d / Math.max(w, 1e-9); if (trace) trace.push(t, a, 0); } break; }
    const v = Math.sqrt(2 * nx / I); a += d; t += 2 * d / (w + v); w = v; e = nx; if (trace) trace.push(t, a, v);
  }
  const from = start * d, um = lookup(U, from + a) - U[start];
  return {from, angle:a, secs:t, trace, h:a * l.r, work:tl * a, fric:fricTorque() * a, mag:um, e0, self, l};
}
function clearLift() { for (const id of ['lout', 'lcurve', 'ltip']) $(id).toggleAttribute('hidden', true); if ($('lbar')) $('lbar').innerHTML = ''; }
function startLift(self) {
  resetExperiment(); clearLift(); stops = [];
  if (st.coilOn) { st.coilOn = false; sync(); }
  $('bcw').scrollIntoView({block:'nearest', behavior:reduce ? 'auto' : 'smooth'});
  const q = liftRun(self), out = $('lout'); th = q.from; out.hidden = false;
  if (q.angle < 1e-3) { hang = {h:0, r:q.l.r, full:1}; out.textContent = !st.stator.length && self ? 'Senza calamite fisse e senza spinta non c’è niente che la muova.' : 'Il peso è troppo per questa disposizione: la ruota non parte. Prova con meno grammi o con un rocchetto più piccolo.'; draw(); liftCurve(self); return; }
  hang = {h:0, r:q.l.r, full:q.h}; flight = {...q, time:0, j:3, lift:true}; om = q.trace[2];
  out.textContent = 'Sta sollevando…'; run = true; draw(); schedule();
}
const mJ = v => num1(Math.max(0, v) * 1000) + ' mJ';
function endLift(f, a) {
  run = false; th = a; om = 0; hang = {h:f.h, r:f.l.r, full:f.h};
  const cm = f.h * 100, hs = cm >= 100 ? num(cm / 100, 2) + ' m' : num(cm, cm < 10 ? 1 : 0) + ' cm', g = num(f.l.m * 1000, 0) + ' g', rel = Math.max(0, -f.mag), left = Math.max(0, f.mag), src = f.e0 + rel;
  $('lout').textContent = f.self
    ? `${g} salgono di ${hs}, senza spinta. Le calamite hanno dato ${mJ(rel)}, ${mJ(f.work)} sono finiti nel peso. Per rifarlo devi riportare la ruota al punto di partenza, e quei ${mJ(rel)} li rimetti tu.`
    : `${g} salgono di ${hs} in ${num(f.angle / TAU, 2)} giri. La tua spinta valeva ${mJ(f.e0)} e ${mJ(f.work)} sono finiti nel peso${rel > 1e-5 ? `, con ${mJ(rel)} dalle calamite` : ''}.`;
  const seg = [['nel peso', f.work, 'var(--n)'], ['attrito', f.fric, 'var(--mut)'], ['rimasti nelle calamite', left, 'var(--s)']].filter(x => x[1] > src * .002);
  $('lbar').innerHTML = `<div class="ebar">${seg.map(x => `<div style="width:${x[1] / src * 100}%;background:${x[2]}"></div>`).join('')}</div><div class="eleg">${seg.map(x => `<span><i style="background:${x[2]}"></i>${x[0]} ${mJ(x[1])}</span>`).join('')}</div>`;
  liftCurve(f.self); draw();
}
// lavoro utile per pesi diversi, con lo stesso rocchetto
function liftCurve(self) {
  const l = load(), top = Math.max(tq / 9.81 / l.r, l.m * 1.3, .05) * (self ? 1.02 : 1), pts = [], n = 260;
  const at = m => liftRun(self, {m, r:l.r}, false).work;
  for (let i = 1; i <= n; i++) pts.push([top * i / n, at(top * i / n)]);
  let end = pts.length - 1; while (end > 8 && pts[end][1] < 1e-6 && pts[end][0] > l.m * 1.3) end--;
  const P2 = pts.slice(0, end + 1), mx = P2[P2.length - 1][0], best = P2.reduce((a, b) => b[1] > a[1] ? b : a), my = best[1] || 1e-3;
  const X = m => 44 + 360 * m / mx, Y = w => 150 - 122 * w / my, now = at(l.m), gr = v => { const g = v * 1000, q = 10 ** Math.max(0, Math.floor(Math.log10(g)) - 1), z = Math.round(g / q) * q; return z >= 1000 ? num(z / 1000, 1) + ' kg' : num(z, 0) + ' g'; };
  $('lcurve').innerHTML = `<g font-size="13" fill="var(--mut)" font-family="inherit"><path d="M44 20V150H410" fill="none" stroke="var(--line)" stroke-width="1.5"/>
   <polyline points="44,150 ${P2.map(p => X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join(' ')}" fill="none" stroke="var(--n)" stroke-width="2.5"/>
   <circle cx="${X(best[0])}" cy="${Y(best[1])}" r="5" fill="none" stroke="var(--ink)" stroke-width="2"/><circle cx="${X(l.m)}" cy="${Y(now)}" r="5.5" fill="var(--s)"/>
   <text x="38" y="33" text-anchor="end">${num1(my * 1000)}</text><text x="38" y="154" text-anchor="end">0</text><text x="48" y="14">mJ nel peso</text>
   <text x="44" y="168">0</text><text x="410" y="168" text-anchor="end">${gr(mx)}</text><text x="227" y="186" text-anchor="middle" fill="var(--ink)">${best === P2[P2.length - 1] ? 'Qui più il peso è grande, più ne resta nel peso' : 'Rende di più con circa ' + gr(best[0])}</text></g>`;
  $('lcurve').toggleAttribute('hidden', !(best[1] > 1e-5)); $('ltip').hidden = self || !st.stator.length || !(best[1] > 1e-5);
}
function drawHang(ink) {
  const top = 372, y = top - Math.min(1, hang.h / (hang.full || 1)) * Math.min(130, hang.full / mPerU()), r = Math.max(4, hang.r / mPerU());
  cx.fillStyle = '#7c838d'; cx.beginPath(); cx.arc(C, C, Math.min(r, WR * .8), 0, TAU); cx.fill(); cx.strokeStyle = ink; cx.lineWidth = 1.2; cx.stroke();
  const x = C - Math.min(r, WR * .8); cx.lineWidth = 1.6; cx.beginPath(); cx.moveTo(x, C); cx.lineTo(x, y); cx.stroke();
  cx.fillStyle = '#30353b'; cx.fillRect(x - 13, y, 26, 20); cx.strokeStyle = '#fff'; cx.lineWidth = 1; cx.strokeRect(x - 13, y, 26, 20);
}
$('lgo').onclick = () => startLift(false); $('lself').onclick = () => startLift(true);
let lastField = 0;
function loop(now) {
  rafId = null; if (!run) return;
  const dt = Math.min(.05, (now - lastT) / 1000); lastT = now;
  const sub = 40, h = dt / sub, s = {a:th, w:om}, tf = fricTorque();
  let r = {d:0};
  if (flight && !st.coilOn) {
    const f=flight, a=f.trace;
    f.time=Math.min(f.time+dt,f.secs);
    while(f.j+3<a.length && f.time>a[f.j]) f.j+=3;
    const j=f.j, t=f.time-a[j-3], d=a[j]-a[j-3];
    s.w=d>0?a[j-1]+(a[j+2]-a[j-1])*t/d:a[j+2];
    s.a=f.from+a[j-2]+.5*t*(a[j-1]+s.w);
    if(f.time>=f.secs){s.a=f.from+a[f.trace.length-2]; s.w=0; flight=null; if(f.lift) return endLift(f, s.a);}
    r={d:lookup(T,s.a)};
  } else for (let k = 0; k < sub; k++) { r = step(s, h, st.coilOn, true); if (E) { E.coil += r.coil; E.fric += r.fr; } }
  th = s.a; om = s.w;
  if (hang && flight) hang.h = (th - flight.from) * hang.r;
  stillFor = om === 0 ? stillFor + dt : 0;
  if (stillFor > .4 && Math.abs(r.d) <= tf) {
    run = false; stops.push(deg()); if (stops.length > 8) stops.shift(); flash = now;
    $('vl').textContent = deg() + '°'; guideEvent('stop');
  }
  if (showField && now - lastField > 150) { fieldDirty = true; lastField = now; }
  draw();
  if (run) schedule();
}
const deg = () => Math.round((((th % TAU) + TAU) % TAU) / D) % 360;

/* ---------- mappa del campo ---------- */
let fieldDirty = true, fieldImg = null;
const fcv = document.createElement('canvas'), FG = 100; fcv.width = fcv.height = FG;
function computeField() {
  const fx = fcv.getContext('2d'), img = fx.createImageData(FG, FG), s = mPerU();
  const all = [...rotorPoles(th), ...st.stator.map(m => statorPoles(m))];
  if (st.coilOn) { const cp = statorPoles(COIL).slice(); for (let i = 3; i < 32; i += 4) cp[i] *= kc; all.push(cp); }
  const e2 = 1e-6;
  for (let py = 0; py < FG; py++) for (let px = 0; px < FG; px++) {
    const X = (px + .5) / FG * W * s, Y = (py + .5) / FG * W * s;
    let bx = 0, by = 0;
    for (const p of all) for (let i = 0; i < 32; i += 4) {
      const dx = X - p[i], dy = Y - p[i + 1], dz = -p[i + 2], r2 = dx * dx + dy * dy + dz * dz + e2, f = p[i + 3] / (r2 * Math.sqrt(r2));
      bx += f * dx; by += f * dy;
    }
    const B = MU * Math.hypot(bx, by); // tesla: B = mu0/(4pi) * q / r^2
    const v = Math.max(0, Math.min(1, (Math.log10(B * 1000) - 0) / 2.3)); // 1 mT .. 200 mT
    const k = (py * FG + px) * 4;
    img.data[k] = 40 + 215 * v; img.data[k + 1] = 90 * (1 - v) + 40 * v; img.data[k + 2] = 200 * (1 - v) + 40 * v; img.data[k + 3] = 30 + 150 * v;
  }
  fx.putImageData(img, 0, 0); fieldDirty = false;
}

/* ---------- disegno ---------- */
function magnetR(ctx, x, y, a, L, Wd, cn, cs, out) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.fillStyle = cs; ctx.fillRect(-L / 2, -Wd / 2, L / 2, Wd);
  ctx.fillStyle = cn; ctx.fillRect(0, -Wd / 2, L / 2, Wd);
  if (out) { ctx.strokeStyle = out; ctx.lineWidth = 1.2; ctx.strokeRect(-L / 2, -Wd / 2, L, Wd); }
  ctx.restore();
}
function size(c, ratio) {
  const dpr = devicePixelRatio || 1, w = c.clientWidth, h = ratio ? w * ratio : c.clientHeight;
  if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
  return [w, h, dpr];
}
function draw() {
  const [w, , dpr] = size(cv, 1), s = w / W, u = 1 / mPerU() / 1000; // unità per mm
  cx.setTransform(dpr * s, 0, 0, dpr * s, 0, 0); cx.clearRect(0, 0, W, W);
  const ink = cvar('--ink'), mut = cvar('--mut'), cn = cvar('--n'), cs = cvar('--s'), cu = cvar('--cu'), rr = RRw();
  cx.fillStyle = '#d8b37e'; cx.strokeStyle = '#8a5f2e'; cx.lineWidth = 3;
  cx.beginPath(); cx.arc(C, C, WR, 0, TAU); cx.fill(); cx.stroke();
  if (showField) { if (fieldDirty) computeField(); cx.imageSmoothingEnabled = true; cx.drawImage(fcv, 0, 0, W, W); }
  const fl = flash && performance.now() - flash < 1400;
  cx.strokeStyle = fl ? cn : '#a9824f'; cx.lineWidth = fl ? 5 : 2; cx.beginPath();
  cx.moveTo(C + Math.cos(th) * 18, C + Math.sin(th) * 18); cx.lineTo(C + Math.cos(th) * (rr - 22), C + Math.sin(th) * (rr - 22)); cx.stroke();
  cx.fillStyle = cn; cx.beginPath(); cx.arc(C + Math.cos(th) * (rr - 22), C + Math.sin(th) * (rr - 22), 5, 0, TAU); cx.fill();
  stops.forEach((a, i) => {
    const r = a * D; cx.strokeStyle = cn; cx.globalAlpha = .35 + .65 * (i + 1) / stops.length; cx.lineWidth = 3;
    cx.beginPath(); cx.moveTo(C + Math.cos(r) * (WR + 3), C + Math.sin(r) * (WR + 3)); cx.lineTo(C + Math.cos(r) * (WR + 14), C + Math.sin(r) * (WR + 14)); cx.stroke(); cx.globalAlpha = 1;
  });
  if (fl && !reduce) requestAnimationFrame(() => { if (!run) draw(); });
  for (let i = 0; i < st.n; i++) {
    const p = th + i * TAU / st.n;
    magnetR(cx, C + Math.cos(p) * rr, C + Math.sin(p) * rr, p + st.tilt * D, Math.max(4, R().rh * u), Math.max(4, R().rd * u), cn, cs);
  }
  cx.fillStyle = '#7c838d'; cx.beginPath(); cx.arc(C, C, 12, 0, TAU); cx.fill();
  cx.fillStyle = '#30353b'; cx.beginPath(); cx.arc(C, C, 4, 0, TAU); cx.fill();
  if (st.coilOn) {
    const L = Math.max(10, R().sh * u * 1.6), Wd = Math.max(10, R().sd * u * 1.2);
    cx.save(); cx.translate(COIL.x, COIL.y);
    cx.fillStyle = cu; cx.fillRect(-L / 2, -Wd / 2, L, Wd);
    cx.strokeStyle = '#6b3a12'; cx.lineWidth = 1;
    for (let i = -L / 2 + 2; i < L / 2; i += 3) { cx.beginPath(); cx.moveTo(i, -Wd / 2); cx.lineTo(i + 1.5, Wd / 2); cx.stroke(); }
    cx.restore();
    cx.fillStyle = ink; cx.font = '600 12px IBM Plex Sans, sans-serif'; cx.textAlign = 'center'; cx.fillText('bobina', COIL.x, COIL.y + Wd / 2 + 14);
  }
  st.stator.forEach((m, i) => {
    if (i === sel) { cx.fillStyle = cu; cx.globalAlpha = .25; cx.beginPath(); cx.arc(m.x, m.y, 20, 0, TAU); cx.fill(); cx.globalAlpha = 1; cx.strokeStyle = cu; cx.lineWidth = 2.5; cx.beginPath(); cx.arc(m.x, m.y, 20, 0, TAU); cx.stroke(); }
    magnetR(cx, m.x, m.y, sAng(m), Math.max(4, R().sh * u), Math.max(4, R().sd * u), cn, cs, ink);
    const dd = Math.hypot(m.x - C, m.y - C) || 1;
    cx.fillStyle = ink; cx.font = '600 11px IBM Plex Sans, sans-serif'; cx.textAlign = 'center';
    cx.fillText(i + 1, m.x + (m.x - C) / dd * 22, m.y + (m.y - C) / dd * 22 + 4);
  });
  cx.fillStyle = mut; cx.font = '12px IBM Plex Sans, sans-serif'; cx.textAlign = 'left';
  cx.fillText(`Ø ${num(R().dia, 0)} cm · rosso = nord`, 8, 392);
  if (showField) { cx.textAlign = 'right'; cx.fillText('campo: 1 mT azzurro → 200 mT rosso', 392, 392); }
  if (hang) drawHang(ink);
  graph(); readouts();
}
function graph() {
  const [w, h, dpr] = size(gc);
  gx.setTransform(dpr, 0, 0, dpr, 0, 0); gx.clearRect(0, 0, w, h);
  const ink = cvar('--ink'), mut = cvar('--mut'), cn = cvar('--n'), cs = cvar('--s'), cu = cvar('--cu');
  const focus = $('zoomG').checked, fraction = focus ? 1/st.n : 1;
  const L = 54, Rr = w - 20, Tp = 12, B = h - 22, mid = (Tp + B) / 2;
  gx.strokeStyle = mut; gx.globalAlpha = .4; gx.lineWidth = 1;
  gx.beginPath(); gx.moveTo(L, mid); gx.lineTo(Rr, mid); gx.stroke(); gx.globalAlpha = 1;
  gx.fillStyle = mut; gx.font = '12px IBM Plex Sans, sans-serif'; gx.textAlign = 'center';
  for (const d of [0, 90, 180, 270, 360]) gx.fillText(num(d*fraction,focus?1:0) + '°', L + (Rr - L) * d / 360, h - 6);
  if (!st.stator.length) { gx.textAlign = 'center'; gx.fillText('Nessuna calamita fissa: la ruota è in piano', (L + Rr) / 2, Tp + 30); return; }
  const span = Math.max(umax - umin, 1e-9);
  let tmax=tq||1;
  const showOne=$('oneG').checked && Uj[sel];
  const single=showOne ? Uj[sel].map((v,i,a)=>-(a[(i+1)%N]-a[(i+N-1)%N])*N/(2*TAU)):null;
  if(single) for(const v of single)tmax=Math.max(tmax,Math.abs(v));
  gx.textAlign = 'right'; gx.fillStyle = cs;
  gx.fillText('+' + num1(tmax * 100), L - 4, Tp + 8); gx.fillText('N·cm', L - 4, mid + 4); gx.fillText('−' + num1(tmax * 100), L - 4, B);
  const line = (arr, f, color, dash, lw = 2.2) => {
    gx.strokeStyle = color; gx.lineWidth = lw; gx.setLineDash(dash || []); gx.beginPath();
    for (let i = 0; i <= Math.round(N*fraction); i++) { const x = L + (Rr - L) * i / (N*fraction), y = f(arr[i % N]); i ? gx.lineTo(x, y) : gx.moveTo(x, y); }
    gx.stroke(); gx.setLineDash([]);
  };
  const ty = v => mid - v / tmax * (B - Tp) / 2 * .95;
  line(T, ty, cs, [5, 4]);
  if (single) line(single,ty,cu,[3,3],1.8);
  line(U, v => B - (v - umin) / span * (B - Tp), cn);
  gx.fillStyle = cn;
  for (const m of minima) { if(m>360*fraction)break; const mx = L + (Rr - L) * m / (360*fraction), my = B - (lookup(U, m * D) - umin) / span * (B - Tp); gx.beginPath(); gx.arc(mx, my, 4, 0, TAU); gx.fill(); }
  const px = L + (Rr - L) * ((((th % TAU) + TAU) % (TAU*fraction)) / (TAU*fraction));
  gx.fillStyle = ink; gx.beginPath(); gx.moveTo(px, Tp - 2); gx.lineTo(px - 6, Tp - 11); gx.lineTo(px + 6, Tp - 11); gx.fill();
  gx.strokeStyle = ink; gx.globalAlpha = .4; gx.beginPath(); gx.moveTo(px, Tp); gx.lineTo(px, B); gx.stroke(); gx.globalAlpha = 1;
}
let lastTxt = 0;
function readouts() {
  const now = performance.now();
  if (run && now - lastTxt < 120) return; lastTxt = now;
  $('vr').textContent = Math.round(Math.abs(om) * 60 / TAU);
  verdict();
}

/* ---------- testi ---------- */
function verdict() {
  const v = $('verd'), push = .5 * inertia() * w0() * w0() * 1000, hill = (umax - umin) * 1000;
  let t;
  const bad = st.stator.map((m, i) => hits(m) ? i + 1 : 0).filter(Boolean);
  if (bad.length && !run) t = `Così ${bad.length === 1 ? 'la calamita fissa ' + bad[0] + ' tocca' : 'le calamite fisse ' + bad.join(', ') + ' toccano'} la ruota. Allontanale un po' dal bordo.`.replace(bad.length === 1 ? 'Allontanale' : '\u0000', 'Allontanala');
  else if (st.coilOn && run) t = 'La bobina, ideale, dà alla ruota una spinta a ogni passaggio. Più la ruota è scorrevole, più piccola può essere la bobina che la tiene in moto.';
  else if (hang) t = run ? 'Il filo si avvolge e il peso sale. Guarda come rallenta sulle salite della curva rossa.' : 'Il nottolino tiene il peso. Il conto è sotto, in «Attacca un peso».';
  else if (run) t = 'Sta girando: il triangolino sul grafico scorre sulle colline. Dove la curva blu va sotto lo zero le calamite frenano, dove va sopra spingono.';
  else if (stops.length && Math.abs(om) < .01 && E) t = `Si è fermata a ${deg()}°, in una posizione di riposo. Il trattino rosso sul bordo lo ricorda: confrontalo con il tuo motore.`;
  else if (st.coilOn) t = 'La bobina è ideale. Le cifre della corsa libera si riferiscono alla prova senza corrente.';
  else if (M?.clipped) t = 'La prova ha raggiunto il limite di calcolo. La ruota è ancora in movimento.';
  else if (!st.stator.length) t = 'Nessuna calamita fissa: la ruota gira libera, frenata solo dai cuscinetti. Aggiungi una calamita e guarda come cambiano i numeri.';
  else if (flat) t = 'Disposizione perfettamente uniforme: la ruota non inciampa, scorre come se le calamite fisse non ci fossero.';
  else if (M && M.turns<1) t = `La spinta vale ${num1(push)} mJ. Con questa disposizione la ruota percorre ${num(M.turns*360,1)}° prima di fermarsi o tornare indietro. Prova a cambiare il numero di calamite.`;
  else t = `${minima.length} posizioni di riposo e uno strappo di ${num1(tq * 100)} N·cm${M ? `; con la spinta fa ${num(M.turns, 1)} giri in ${num(M.secs, 1)} s` : ''}. Per una ruota più scorrevole guarda «Calamita per calamita» o prova l'ottimizzatore.`;
  if (v.textContent !== t) v.textContent = t;
}
function breakdown() {
  const el = $('brk');
  if (!st.stator.length) { el.innerHTML = '<p class="hint2">Nessuna calamita fissa.</p>'; return; }
  const dth = TAU / N, i = tqi, vals = Uj.map(a => -(a[(i + 1) % N] - a[(i - 1 + N) % N]) / (2 * dth));
  const mx = Math.max(...vals.map(Math.abs)) || 1;
  el.innerHTML = vals.map((v, j) => `<button data-j="${j}" class="${j === sel ? 'on' : ''}"><span>n. ${j + 1}</span><i style="width:${Math.abs(v) / mx * 100}%;${v < 0 ? 'opacity:.55' : ''}"></i><span style="text-align:right">${v >= 0 ? '+' : '−'}${num1(Math.abs(v) * 100)}</span></button>`).join('') +
    `<p class="hint2">Valori in N·cm nel punto dello strappo più forte (${Math.round(tqi * 360 / N)}°). Barra chiara = frena, piena = spinge.</p>`;
}
$('zoomG').onchange=graph; $('oneG').onchange=graph;
$('brk').onclick = e => { const b = e.target.closest('button[data-j]'); if (!b) return; sel = +b.dataset.j; $('oneG').checked=true; sync(); breakdown(); draw(); };

/* ---------- confronto ---------- */
function cmp() {
  const t = $('cmpt');
  if (!REF || !M) { t.innerHTML = REF ? '' : '<tr><td style="color:var(--mut)">Fissa un progetto come riferimento, poi cambia le calamite: qui vedi il confronto.</td></tr>'; return; }
  const rows = [['Posizioni di riposo', 'pos', 0, v => String(v)], ['Strappo più forte (N·cm)', 'peak', -1, num1], ['Ostacolo più alto (mJ)', 'hill', -1, num1], ['Corsa libera (giri)', 'turns', 1, v => num(v, 2)], ['Velocità minima (giri/min)', 'vmin', -1, v => num(v, 0)]];
  t.innerHTML = `<tr><th></th><th>${esc(REF.name)}</th><th>Adesso</th></tr>` + rows.map(([l, k, dir, f]) => {
    const a = REF[k], b = M[k], better = dir && a !== null && b !== null && (dir > 0 ? b > a * 1.01 : b < a * .99);
    return `<tr><td>${l}</td><td>${f(a)}</td><td class="${better ? 'b' : ''}">${f(b)}${better ? ' ▲' : ''}</td></tr>`;
  }).join('');
}

/* ---------- ottimizzatore ---------- */
let opt = null, undoState = null;
const OS = 720; // campioni lungo il giro usati dall'ottimizzatore
function contrib(m, cache) {
  const sp = statorPoles(m), c = new Float64Array(OS);
  for (let i = 0; i < OS; i++) { let u = 0; for (const p of cache[i]) u += pairE(p, sp); c[i] = u; }
  return c;
}
function peakOf(u) { let pk = 0; const dth = TAU / OS; for (let i = 0; i < OS; i++) pk = Math.max(pk, Math.abs(u[(i + 1) % OS] - u[(i - 1 + OS) % OS]) / (2 * dth)); return pk; }
const mmU = () => 1 / 1000 / mPerU();
// bordo più esterno di ciò che gira: il legno o gli angoli delle calamite della ruota
function sweep() {
  const a = st.tilt * D, l = R().rh / 2 * mmU(), t = R().rd / 2 * mmU();
  let r = WR;
  for (const i of [-1, 1]) for (const j of [-1, 1]) r = Math.max(r, Math.hypot(RRw() + i * l * Math.cos(a) - j * t * Math.sin(a), i * l * Math.sin(a) + j * t * Math.cos(a)));
  return r;
}
// una calamita fissa tocca se la distanza tra mozzo e il suo rettangolo è minore del raggio che gira
function hits(m) {
  const a = sAng(m), dx = C - m.x, dy = C - m.y, u = Math.abs(dx * Math.cos(a) + dy * Math.sin(a)), v = Math.abs(dy * Math.cos(a) - dx * Math.sin(a));
  return Math.hypot(Math.max(0, u - R().sh / 2 * mmU()), Math.max(0, v - R().sd / 2 * mmU())) < sweep() - .01;
}
function minR() { return sweep() + (R().sh / 2 + 1) * mmU(); }
function optStep() {
  if (!opt) return;
  const t0 = performance.now(), canA = $('oa').checked, canD = $('od').checked, canP = $('op').checked;
  while (performance.now() - t0 < 16 && opt.it < opt.max) {
    opt.it++;
    const j = Math.floor(Math.random() * opt.best.length), m = {...opt.best[j]};
    const r0 = Math.hypot(m.x - C, m.y - C), p0 = Math.atan2(m.y - C, m.x - C), temp = 1 - opt.it / opt.max;
    let r = r0, p = p0;
    if (canA && Math.random() < .6) m.a += (Math.random() - .5) * 60 * (.3 + temp);
    if (canD && Math.random() < .5) r = Math.max(minR(), Math.min(195, r0 + (Math.random() - .5) * 16 * (.3 + temp)));
    if (canP && Math.random() < .4) p = p0 + (Math.random() - .5) * 10 * D * (.3 + temp);
    m.x = C + Math.cos(p) * r; m.y = C + Math.sin(p) * r;
    if (hits(m) && !hits(opt.best[j])) continue;
    const cj = contrib(m, opt.cache), sum = new Float64Array(OS);
    for (let i = 0; i < OS; i++) sum[i] = opt.sum[i] - opt.c[j][i] + cj[i];
    const pk = peakOf(sum);
    if (pk < opt.bestPk) { opt.best[j] = m; opt.c[j] = cj; opt.sum = sum; opt.bestPk = pk; opt.lastImp = opt.it; }
    if (opt.it - opt.lastImp > 400) opt.max = opt.it;
  }
  $('optp').textContent = `Prova ${opt.it} · strappo da ${num1(opt.start * 100)} a ${num1(opt.bestPk * 100)} N·cm (−${Math.round((1 - opt.bestPk / opt.start) * 100)}%)`;
  st.stator = opt.best.map(m => ({...m})); draw();
  if (opt.it >= opt.max) finishOpt(); else requestAnimationFrame(optStep);
}
function finishOpt() {
  opt = null; $('ogo').textContent = 'Cerca la disposizione più scorrevole';
  resetExperiment(); stops = []; sync(); rebuild(); draw(); guideEvent('opt');
  $('optp').textContent += ' · fatto. Salvalo se ti piace.';
}
$('ogo').onclick = () => {
  if (opt) { opt.max = opt.it; return; }
  if (!st.stator.length) { $('optp').textContent = 'Aggiungi almeno una calamita fissa.'; return; }
  if (!$('oa').checked && !$('od').checked && !$('op').checked) { $('optp').textContent = 'Scegli almeno una cosa che può cambiare.'; return; }
  undoState = st.stator.map(m => ({...m})); $('oundo').disabled = false;
  const cache = Array.from({length:OS}, (_, i) => rotorPoles(i / OS * TAU));
  const c = st.stator.map(m => contrib(m, cache)), sum = new Float64Array(OS);
  for (const a of c) for (let i = 0; i < OS; i++) sum[i] += a[i];
  const pk = peakOf(sum);
  opt = {best:st.stator.map(m => ({...m})), bestPk:pk, start:pk, it:0, max:3000, lastImp:0, cache, c, sum};
  resetExperiment(); $('ogo').textContent = 'Ferma la ricerca'; requestAnimationFrame(optStep);
};
$('oundo').onclick = () => { if (!undoState) return; opt = null; st.stator = undoState.map(m => ({...m})); undoState = null; $('oundo').disabled = true; $('optp').textContent = 'Tornato alla disposizione di prima.'; resetExperiment(); sync(); rebuild(); draw(); };

/* ---------- tarature ---------- */
function modelGrams(fc) {
  // due calamite coassiali che si respingono: quella fissa sotto, quella della ruota sopra, a distanza g tra le facce (stesso modello del banco)
  const g = R().cald / 1000, hA = R().sh / 1000, hB = R().rh / 1000;
  const qA = fc * qOf(R().sd) / R().fc, qB = fc * qOf(R().rd) / R().fc;
  const face = (z, d, q) => { const r = RHO * d / 2000; return [[r, 0, z, q / 4], [-r, 0, z, q / 4], [0, r, z, q / 4], [0, -r, z, q / 4]]; };
  const A = [...face(0, R().sd, qA), ...face(-hA, R().sd, -qA)], B = [...face(g, R().rd, qB), ...face(g + hB, R().rd, -qB)];
  let F = 0;
  for (const a of A) for (const b of B) { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], r2 = dx * dx + dy * dy + dz * dz; F += MU * a[3] * b[3] * dz / (r2 * Math.sqrt(r2)); }
  return F / 9.81 * 1000;
}
function calText() {
  const g0 = modelGrams(1);
  $('calout').textContent = R().calg !== '' && +R().calg > 0
    ? `Il modello prevedeva ${num(g0, 0)} g; hai misurato ${num(+R().calg, 0)} g. Il banco ora usa forze ${R().fc >= 1 ? 'più forti' : 'più deboli'} (×${num(R().fc ** 2, 2)}).`
    : `Il modello prevede ${num(g0, 0)} g a ${num(R().cald, 0)} mm. Se la bilancia dice altro, scrivi il valore.`;
  const tf = fricTorque();
  $('frout').textContent = `Momento d'inerzia ${num(inertia() * 1e4, 1)} kg·cm². Attrito dei cuscinetti: ${num(tf * 1000, 2)} mN·m. Spinta: ${num(.5 * inertia() * w0() * w0() * 1000, 1)} mJ.`;
}
function readReal() {
  const g = id => +$(id).value;
  const r = R();
  r.grade = +$('grade').value; r.dia = Math.max(5, g('dia') || 30); r.mass = Math.max(.05, g('mass') || .6);
  r.rd = Math.max(2, g('rd') || 15); r.rh = Math.max(1, g('rh') || 5); r.rr = Math.min(98, Math.max(40, (g('rr') || r.dia * .475) / (r.dia / 2) * 100));
  r.sd = Math.max(2, g('sd') || 20); r.sh = Math.max(1, g('sh') || 10);
  r.cald = Math.max(1, g('cald') || 10); r.calg = $('calg').value === '' ? '' : Math.max(0, g('calg'));
  r.fn = Math.max(.5, g('fn') || 20); r.fs = Math.max(1, g('fs') || 40); r.push0 = Math.max(5, g('push0') || 60);
  r.lm = Math.min(20000, Math.max(1, g('lm') || 100)); r.lr = Math.min(200, Math.max(1, g('lr') || 10));
  const g0 = modelGrams(1);
  r.fc = r.calg !== '' && r.calg > 0 && Number.isFinite(g0) && g0 > 0 ? Math.sqrt(r.calg / g0) : 1;
}
function writeReal() {
  const r = R();
  for (const [id, v] of [['dia', r.dia], ['mass', r.mass], ['rd', r.rd], ['rh', r.rh], ['rr', Math.round(r.rr * r.dia / 20) / 10], ['sd', r.sd], ['sh', r.sh], ['cald', r.cald], ['calg', r.calg], ['fn', r.fn], ['fs', r.fs], ['push0', r.push0], ['lm', r.lm], ['lr', r.lr]]) $(id).value = v;
  $('grade').value = String(r.grade.toFixed(2)); if (!$('grade').value) $('grade').value = '1.30';
}
for (const id of ['lm', 'lr']) $(id).oninput = () => { readReal(); sync(false); if (hang) { resetExperiment(); th = launchAngle(); draw(); } clearLift(); };
let rT = 0;
$('realm').addEventListener('input', () => {
  readReal(); calText(); sync(false);
  clearTimeout(rT); rT = setTimeout(() => { resetExperiment(); rebuild(); draw(); }, 150);
});
$('calreset').onclick = () => { $('calg').value = ''; readReal(); calText(); resetExperiment(); rebuild(); draw(); sync(false); };

/* ---------- sagoma stampabile 1:1 ---------- */
function templateSVG() {
  const r = R(), mm = 1 / (mPerU() * 1000), toMM = v => v / mm; // unità -> mm
  const cxm = 0, items = [];
  const Rw = r.dia * 5, rr = toMM(RRw());
  items.push(`<circle cx="0" cy="0" r="${Rw}" fill="none" stroke="#000" stroke-width="0.5"/>`);
  items.push(`<circle cx="0" cy="0" r="${rr}" fill="none" stroke="#000" stroke-width="0.25" stroke-dasharray="2 2"/>`);
  items.push(`<path d="M-6 0H6M0 -6V6" stroke="#000" stroke-width="0.4"/><circle r="1.5" fill="none" stroke="#000" stroke-width="0.3"/>`);
  items.push(`<line x1="0" y1="0" x2="${rr - 12}" y2="0" stroke="#c42a1f" stroke-width="0.6"/><text x="${rr / 2}" y="-2" font-size="3.5" fill="#c42a1f">segno rosso (0°)</text>`);
  const rect = (x, y, ang, h, d, lab, fill) => `<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(ang / D).toFixed(2)})"><rect x="${-h / 2}" y="${-d / 2}" width="${h}" height="${d}" fill="${fill}" stroke="#000" stroke-width="0.35"/><line x1="0" y1="${-d / 2}" x2="0" y2="${d / 2}" stroke="#000" stroke-width="0.2"/><text x="${h / 4}" y="1.2" font-size="3.2" text-anchor="middle">N</text></g>` + (lab ? `<text x="${x.toFixed(2)}" y="${(y + d / 2 + 5).toFixed(2)}" font-size="3.5" text-anchor="middle">${lab}</text>` : '');
  for (let i = 0; i < st.n; i++) { const p = i * TAU / st.n; items.push(rect(Math.cos(p) * rr, Math.sin(p) * rr, p + st.tilt * D, r.rh, r.rd, '', '#f3d6d3')); }
  let maxR = Rw;
  st.stator.forEach((m, i) => {
    const x = toMM(m.x - C), y = toMM(m.y - C); maxR = Math.max(maxR, Math.hypot(x, y) + r.sd);
    items.push(rect(x, y, sAng(m), r.sh, r.sd, String(i + 1), '#d9e2f3'));
  });
  if (st.coilOn) { const x = toMM(COIL.x - C); items.push(`<rect x="${x - 8}" y="-8" width="16" height="16" fill="none" stroke="#b8682a" stroke-dasharray="1 1"/><text x="${x}" y="13" font-size="3.5" text-anchor="middle">bobina</text>`); maxR = Math.max(maxR, x + 12); }
  // riquadro del disegno: ruota + calamite fisse + margini
  let x0 = -Rw, x1 = Rw, y0 = -Rw, y1 = Rw;
  st.stator.forEach(m => { const x = toMM(m.x - C), y = toMM(m.y - C); x0 = Math.min(x0, x - r.sd); x1 = Math.max(x1, x + r.sd); y0 = Math.min(y0, y - r.sd); y1 = Math.max(y1, y + r.sd + 6); });
  if (st.coilOn) x1 = Math.max(x1, toMM(COIL.x - C) + 12);
  x0 -= 10; x1 += 10; y0 -= 30; y1 += 24;
  items.push(`<g transform="translate(${x0 + 4} ${y1 - 8})"><path d="M0 0H100M0 -2V2M50 -1.5V1.5M100 -2V2" stroke="#000" stroke-width="0.4"/><text x="0" y="-4" font-size="3.5">100 mm: controlla col righello</text></g>`);
  items.push(`<text x="${x0 + 4}" y="${y0 + 9}" font-size="4.2" font-weight="bold">Il laboratorio di Pio · sagoma 1:1</text><text x="${x0 + 4}" y="${y0 + 15}" font-size="3.2">Ruota Ø ${r.dia} cm · ${st.n} calamite Ø${r.rd}×${r.rh} mm a ${num(rr, 1)} mm dal centro, angolo ${st.tilt}°</text><text x="${x0 + 4}" y="${y0 + 20}" font-size="3.2">Calamite fisse Ø${r.sd}×${r.sh} mm, numerate · N = polo nord · stampa al 100%, ritaglia lungo il tratteggio e unisci i fogli</text>`);
  return {body:items.join(''), box:[x0, y0, x1 - x0, y1 - y0]};
}
function buildPrint() {
  const {body, box} = templateSVG(), pw = 190, ph = 277;
  const cols = Math.ceil(box[2] / pw), rows = Math.ceil(box[3] / ph);
  let html = '';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x0 = box[0] + c * pw, y0 = box[1] + r * ph;
    html += `<div class="pg"><svg xmlns="http://www.w3.org/2000/svg" width="${pw}mm" height="${ph}mm" viewBox="${x0} ${y0} ${pw} ${ph}" font-family="Arial, sans-serif">${body}
      <rect x="${x0}" y="${y0}" width="${pw}" height="${ph}" fill="none" stroke="#999" stroke-width="0.2" stroke-dasharray="3 3"/>
      <text x="${x0 + pw - 4}" y="${y0 + ph - 4}" font-size="3.5" text-anchor="end" fill="#666">foglio ${r * cols + c + 1} di ${rows * cols} (riga ${r + 1}, colonna ${c + 1})</text></svg></div>`;
  }
  return {html, sheets:rows * cols};
}
$('printb').onclick = () => {
  const p = buildPrint();
  $('printarea').innerHTML = p.html;
  try { window.print(); } catch (e) {}
  setTimeout(() => {
    $('optp').textContent = '';
    const v = $('verd'); v.textContent = `Sagoma pronta: ${p.sheets} ${p.sheets === 1 ? 'foglio' : 'fogli'} A4 in scala 1:1 (stampa al 100%, senza "adatta alla pagina"). Se la finestra di stampa non si apre, usa il comando Stampa del browser.`;
  }, 300);
};

/* ---------- preset e salvataggi ---------- */
const P = { // g = distanza in mm tra il bordo della ruota e la faccia delle calamite fisse
  vgate:   {n:8, tilt:35, coil:false, s:Array.from({length:9}, (_, i) => ({p:-150 + i * 14, g:25 - i * 2.5, a:180}))},
  spiral:  {n:6, tilt:0, coil:false, s:Array.from({length:12}, (_, i) => ({p:i * 27, g:30 - i * 2.25, a:180}))},
  perendev:{n:12, tilt:45, coil:false, s:Array.from({length:12}, (_, i) => ({p:i * 30 + 10, g:10, a:135}))},
  single:  {n:8, tilt:0, coil:false, s:[{p:0, g:5, a:0}]},
  minato:  {n:8, tilt:40, coil:true, s:[]},
  empty:   {n:8, tilt:0, coil:false, s:[]}
};
function mine() { try { return JSON.parse(localStorage.getItem('mm-designs') || '[]'); } catch (e) { return []; } }
// progetti salvati prima della v2: le calamite fisse potevano stare dentro il legno. Le sposta tutte in fuori della stessa misura.
function migrate() {
  if (st.v === 2) return;
  st.v = 2;
  if (!st.stator.some(hits)) return;
  if (R().rr === 85) R().rr = REAL0.rr;
  const from = st.stator.map(m => ({...m}));
  const shift = s => { st.stator = from.map(m => { const d = Math.hypot(m.x - C, m.y - C) || 1, k = (d + s * mmU()) / d; return {...m, x:C + (m.x - C) * k, y:C + (m.y - C) * k}; }); };
  let s = 0; while (s < 80 && st.stator.some(hits)) shift(++s);
  shift(s + 4); // e lascia qualche millimetro di aria
}
function preset(k) {
  if (String(k).startsWith('my:')) {
    const d = mine()[+k.slice(3)];
    if (d) { drag = null; resetExperiment(); th = 0; stops = []; const keep = st.real; st = Object.assign({}, st, JSON.parse(JSON.stringify(d.st)), {preset:k, v:d.st.v}); st.real = Object.assign({...REAL0}, keep, d.st.real || {}); migrate(); sel = st.stator.length ? 0 : -1; $('pre').value = k; writeReal(); sync(); rebuild(); draw(); return; }
    k = 'vgate';
  }
  const p = P[k] || P.vgate;
  st.v = 2; st.preset = k; st.n = p.n; st.tilt = p.tilt; st.coilOn = p.coil;
  const rOf = g => sweep() + (R().sh / 2 + g) * mmU();
  st.stator = p.s.map(m => ({x:C + Math.cos(m.p * D) * rOf(m.g), y:C + Math.sin(m.p * D) * rOf(m.g), a:m.a}));
  sel = st.stator.length ? 0 : -1;
  drag = null; stops = []; $('pre').value = k; resetExperiment(); th = 0; sync(); rebuild(); draw();
}
function sync(save = true) {
  $('rn').value = st.n; $('rno').textContent = st.n;
  $('rt').value = st.tilt; $('rto').textContent = st.tilt + '°';
  const m = st.stator[sel]; $('sa').value = m ? ((m.a + 180) % 360 + 360) % 360 - 180 : 0; $('sao').textContent = (m ? Math.round(+$('sa').value) : 0) + '°';
  $('sa').disabled = !m; $('del').disabled = !m; $('flip').disabled = !m;
  $('coil').textContent = 'Bobina: ' + (st.coilOn ? 'accesa' : 'spenta'); $('coil').classList.toggle('on', st.coilOn); $('coil').setAttribute('aria-pressed', st.coilOn);
  try { window.claude?.hot?.snapshot?.(() => st); } catch (e) {}
  try { localStorage.setItem('mm-last', JSON.stringify(st)); } catch (e) {}
  $('unagain').hidden = true;
  meas(); $('dels').hidden = !String(st.preset).startsWith('my:');
}
function meas() {
  const k = mPerU() * 100, m = st.stator[sel];
  let t = `Calamite della ruota a ${num(RRw() * k, 1)} cm dal mozzo.`;
  if (m) {
    const a = (Math.round(Math.atan2(m.y - C, m.x - C) / D) + 360) % 360, r = Math.hypot(m.x - C, m.y - C) * k;
    const gap = (Math.hypot(m.x - C, m.y - C) - RRw()) * k * 10 - R().rh / 2 - R().sh / 2;
    t += ` Calamita fissa ${sel + 1}: a ${a}°, a ${num(r, 1)} cm dal mozzo (circa ${num(Math.max(0, gap), 0)} mm dalle calamite della ruota), girata di ${Math.round(+$('sa').value)}°.`;
    if (gap < Math.min(R().rd, R().sd) / 2) t += ' Distanza molto piccola: qui le forze calcolate sono approssimate per eccesso.';
  }
  $('meas').textContent = t;
}
const geo = () => { resetExperiment(); stops = []; sync(); rebuild(); draw(); };
let before = null;
$('again').onclick = () => {
  const old = JSON.parse(JSON.stringify(st)); opt = null; undoState = null; $('oundo').disabled = true; $('optp').textContent = '';
  preset(st.preset); before = old; $('unagain').hidden = false;
};
$('unagain').onclick = () => {
  if (!before) return;
  drag = null; st = before; before = null; sel = st.stator.length ? 0 : -1; stops = []; resetExperiment(); th = 0; writeReal(); sync(); rebuild(); draw();
};
$('pre').onchange = e => preset(e.target.value);
$('rn').oninput = e => { st.n = +e.target.value; geo(); };
$('rt').oninput = e => { st.tilt = +e.target.value; geo(); };
$('sa').oninput = e => { const m = st.stator[sel]; if (!m) return; m.a = +e.target.value; $('sao').textContent = m.a + '°'; resetExperiment(); rebuild(); draw(); meas(); };
$('add').onclick = () => {
  if (st.stator.length >= 32) return;
  const a = (-90 + st.stator.length * 37) * D, r = Math.max(170, minR());
  st.stator.push({x:C + Math.cos(a) * r, y:C + Math.sin(a) * r, a:180}); sel = st.stator.length - 1; geo();
};
$('del').onclick = () => { if (sel < 0) return; drag = null; st.stator.splice(sel, 1); sel = st.stator.length - 1; geo(); };
$('flip').onclick = () => { const m = st.stator[sel]; if (!m) return; m.a += 180; geo(); guideEvent('flip'); };
$('prev').onclick = () => { if (!st.stator.length) return; sel = (sel - 1 + st.stator.length) % st.stator.length; sync(); breakdown(); draw(); };
$('next').onclick = () => { if (!st.stator.length) return; sel = (sel + 1) % st.stator.length; sync(); breakdown(); draw(); };
$('push').onclick = push;
$('stop').onclick = () => { stopNow(); draw(); };
$('coil').onclick = () => { flight=null; st.coilOn = !st.coilOn; sync(); if (st.coilOn && !run) { if (!E) E = {push:0, coil:0, fric:0, brake:0, u0:lookup(U, th)}; run = true; schedule(); } if (showField) fieldDirty = true; draw(); };
$('edit').onclick = () => { edit = !edit; $('edit').textContent = edit ? 'Fine' : 'Sposta le calamite'; $('edit').classList.toggle('on', edit); $('bcw').classList.toggle('edit', edit); };
$('fieldb').onclick = () => { showField = !showField; fieldDirty = true; $('fieldb').textContent = showField ? 'Nascondi il campo' : 'Mostra il campo'; $('fieldb').classList.toggle('on', showField); draw(); };
$('ref').onclick = () => { if (!M) return; REF = Object.assign({}, M); $('ref').textContent = 'Riferimento: ' + REF.name; cmp(); };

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
  const list = mine(); list.push({name, st:{v:2, n:st.n, tilt:st.tilt, coilOn:st.coilOn, stator:st.stator, real:st.real}});
  try { localStorage.setItem('mm-designs', JSON.stringify(list)); } catch (err) {}
  fillMine(); st.preset = 'my:' + (list.length - 1); $('pre').value = st.preset;
  $('saveform').hidden = true; $('saverow').hidden = false; sync();
};
$('dels').onclick = () => { const i = +String(st.preset).slice(3), list = mine(); list.splice(i, 1); try { localStorage.setItem('mm-designs', JSON.stringify(list)); } catch (err) {} fillMine(); preset('vgate'); };

/* ---------- guida ---------- */
const STEPS = [['Dai una spinta', 'Premi «Dai una spinta» e guarda dove si ferma il segno rosso.'], ['Cambia una calamita', 'Scegli una calamita fissa (◀ ▶) e premi «Inverti i poli».'], ['Fai cercare il computer', 'Premi «Cerca la disposizione più scorrevole» e guarda lo strappo più forte scendere.']];
let gs = 0; try { gs = +localStorage.getItem('mm-guide2') || 0; } catch (e) {}
function drawGuide() {
  $('guide').innerHTML = STEPS.map((x, i) => `<div class="${i < gs ? 'ok' : i === gs ? 'now' : ''}"><b>${i + 1}. ${x[0]}</b>${x[1]}</div>`).join('') +
    (gs >= 3 ? '<div class="end"><b>Il banco è tuo.</b>Se vuoi, metti le misure del tuo motore in «Le misure del tuo motore».</div>' : '');
}
function guideEvent(ev) {
  if ((gs === 0 && ev === 'stop') || (gs === 1 && ev === 'flip') || (gs === 2 && ev === 'opt')) { gs++; try { localStorage.setItem('mm-guide2', gs); } catch (e) {} drawGuide(); }
}

/* ---------- trascinamento ---------- */
function pos(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * W]; }
cv.addEventListener('pointerdown', e => {
  if (e.pointerType === 'touch' && !edit) return;
  const [x, y] = pos(e);
  let best = -1, bd = 24 * 24;
  st.stator.forEach((m, i) => { const d = (m.x - x) ** 2 + (m.y - y) ** 2; if (d < bd) { bd = d; best = i; } });
  if (best >= 0 && !drag) { sel = best; drag = {id:e.pointerId, ox:x - st.stator[best].x, oy:y - st.stator[best].y}; cv.setPointerCapture(e.pointerId); sync(); breakdown(); draw(); }
});
cv.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  const [x, y] = pos(e), m = st.stator[sel]; if (!m) return;
  let nx = x - drag.ox, ny = y - drag.oy;
  const d = Math.hypot(nx - C, ny - C), mr = minR();
  if (d < 1e-6) return;
  if (d < mr) { const k = mr / d; nx = C + (nx - C) * k; ny = C + (ny - C) * k; }
  if (!drag.moved) { drag.moved = true; resetExperiment(); stops = []; }
  m.x = Math.max(10, Math.min(W - 10, nx)); m.y = Math.max(10, Math.min(W - 10, ny));
  if (!rbPending) { rbPending = true; requestAnimationFrame(() => { rbPending = false; rebuild(); draw(); meas(); }); }
});
const end = e => { if (drag && e.pointerId === drag.id) { drag = null; sync(); } };
cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);

const ro = new ResizeObserver(() => draw()); ro.observe(cv); ro.observe(gc);
new MutationObserver(draw).observe(document.documentElement, {attributes:true, attributeFilter:['data-theme']});

/* ---------- la coppia trasformata in suono ---------- */
let AC = null, snd = null;
function hush() { if (snd) { const s = snd; snd = null; s.btn.textContent = s.label; try { s.src.stop(); } catch (e) {} } }
function sing(tab, btn) {
  if (snd) { const same = snd.btn === btn; hush(); if (same) return; }
  const K = window.AudioContext || window.webkitAudioContext; if (!K) return;
  AC = AC || new K(); AC.resume();
  let pk = 0; for (const v of tab) pk = Math.max(pk, Math.abs(v));
  const buf = AC.createBuffer(1, tab.length, AC.sampleRate), ch = buf.getChannelData(0);
  for (let i = 0; i < tab.length; i++) ch[i] = pk > 1e-7 ? tab[i] / pk : 0;
  const src = AC.createBufferSource(), g = AC.createGain(), t = AC.currentTime + .03, r = f => f * tab.length / AC.sampleRate;
  src.buffer = buf; src.loop = true;
  src.playbackRate.setValueAtTime(r(1), t); src.playbackRate.exponentialRampToValueAtTime(r(22), t + 2.5); src.playbackRate.exponentialRampToValueAtTime(r(1), t + 6);
  const vol = Math.min(.6, .5 * Math.sqrt(pk / 5)); // 5 N·m = 0,5: stessa scala per tutte le ruote
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .15); g.gain.setValueAtTime(vol, t + 5.5); g.gain.linearRampToValueAtTime(0, t + 6);
  src.connect(g); g.connect(AC.destination); src.start(t); src.stop(t + 6.05);
  const me = snd = {src, btn, label:btn.textContent, vol}; btn.textContent = 'Ferma il suono';
  src.onended = () => { if (snd === me) hush(); };
}
// coppia della ruota della pagina iniziale con n calamite, senza toccare il progetto sul banco
function homeTorque(n) {
  const keep = st, p = P.perendev, m = Math.ceil(2880 / n), t = new Float64Array(m * n);
  try {
    st = {...st, n, tilt:p.tilt, real:{...REAL0}};
    const rr = sweep() + (R().sh / 2 + p.s[0].g) * mmU();
    const sp = p.s.map(q => statorPoles({x:C + Math.cos(q.p * D) * rr, y:C + Math.sin(q.p * D) * rr, a:q.a})), u = new Float64Array(m);
    for (let i = 0; i < m; i++) for (const a of rotorPoles(i / t.length * TAU)) for (const b of sp) u[i] += pairE(a, b);
    for (let i = 0; i < t.length; i++) t[i] = -(u[(i + 1) % m] - u[(i + m - 1) % m]) * t.length / (2 * TAU);
  } finally { st = keep; }
  return t;
}
$('hear').onclick = () => sing(T, $('hear'));
addEventListener('hashchange', hush);

window.BENCH = {preset, hush, listen(n, btn) { sing(homeTorque(n), btn); }, homePeak:n => homeTorque(n).reduce((a, v) => Math.max(a, Math.abs(v)), 0) * 100, compare(n){
  if (opt) finishOpt();
  preset('perendev'); st.n=n; geo();
}};
drawGuide(); fillMine();
const boot = d => {
  if (d && Array.isArray(d.stator)) {
    st = Object.assign({}, st, d); st.real = Object.assign({...REAL0}, d.real || {}); migrate();
    sel = st.stator.length ? 0 : -1; writeReal(); readReal(); calText();
    try { $('pre').value = st.preset; } catch (e) {}
    sync(); rebuild(); draw();
  } else {
    let last = null; try { last = JSON.parse(localStorage.getItem('mm-last') || 'null'); } catch (e) {}
    if (last && Array.isArray(last.stator)) boot(last); else { writeReal(); readReal(); calText(); preset('vgate'); }
  }
};
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);
}
