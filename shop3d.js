{
const $ = id => document.getElementById(id);
const beh = () => ({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
const stage = $('stage'), info = $('minfo');
const INFO = {
  wilkins: {t:'La rampa di Wilkins', d:'1648',
    h:'Una calamita in cima tira su una pallina di ferro lungo la rampa. Poco prima della cima c\'è un buco: la pallina dovrebbe caderci, scendere dalla rampa di sotto e ricominciare il giro.',
    k:'Il punto delicato è l\'equilibrio tra la forza della calamita e la pendenza. Smonta la rampa e guarda dove Wilkins mise il buco: è lì che si decide tutto.', b:'single'},
  perendev: {t:'Il motore Perendev', d:'2002',
    h:'Tre dischi di legno con calamite inclinate girano dentro un anello di calamite inclinate. L\'inclinazione cerca di dare a ogni calamita del rotore una spinta in avanti da quella dello statore.',
    k:'Guarda come i tre dischi sono sfasati tra loro: è un modo di distribuire gli inciampi lungo il giro. Al banco puoi provare l\'effetto dell\'inclinazione sulla scorrevolezza.', b:'perendev'},
  johnson: {t:'Il motore di Howard Johnson', d:'1979',
    h:'Un\'armatura con una calamita curva, a forma di banana, scorre sopra un binario di calamite. Johnson cercava una forma che desse una spinta sempre nella stessa direzione.',
    k:'Osserva come la banana copre più calamite del binario insieme: le forze si sommano lungo la curva. Su un binario dritto l\'armatura trova punti di equilibrio: trovarli è il primo passo di ogni prova.', b:'vgate'},
  minato: {t:'La ruota di Minato', d:'1988',
    h:'Calamite inclinate sul bordo del rotore. Una sola bobina, comandata da un sensore, dà un colpetto solo nel punto in cui il rotore si fermerebbe, e solo per un attimo.',
    k:'Accendi la batteria e guarda la bobina illuminarsi solo per un istante a ogni calamita. La sfida di Minato è tutta lì: meno energia possibile, nel momento giusto.', b:'minato', batt:true},
  bedini: {t:'Il motore di Bedini', d:'anni \'80',
    h:'Una ruota di bicicletta con calamite tutte col nord verso fuori. Quando una calamita passa sopra la bobina, un transistor la accende per spingerla via; allo spegnimento il picco di tensione va a una seconda batteria.',
    k:'Gira davvero ed è uno dei progetti più belli da costruire: trovi la versione da officina nei progetti qui sotto. Per studiarlo bene servono misure accurate su entrambe le batterie.', b:'minato', batt:true},
  searl: {t:'Il generatore di Searl', d:'dal 1946',
    h:'Rulli magnetici disposti attorno a tre anelli fissi, come pianeti attorno al sole. I rulli dovrebbero rotolare attorno agli anelli e produrre elettricità con bobine esterne.',
    k:'Smontalo e guarda la geometria a strati: è la parte più affascinante. Un rullo attorno a un anello uniforme ha bisogno di una variazione lungo il percorso per essere spinto: dove la metteresti tu?', b:'spiral'}
};
const ORDER = ['perendev', 'johnson', 'minato', 'bedini', 'searl', 'wilkins'];
$('mtabs').innerHTML = ORDER.map(k => `<button data-k="${k}">${INFO[k].t.replace(/^(La |Il )/, '')}</button>`).join('');

function fallback() {
  stage.classList.add('drawing');
  document.querySelector('#officina .lede').textContent='Su questo dispositivo il 3D non è disponibile. Scegli una macchina per esaminarne lo schema di principio, fuori scala.';
  document.querySelector('#officina h3').textContent='Schemi delle macchine';
  for (const id of ['xp', 'kick', 'batt', 'xpb', 'view']) $(id).disabled = true;
  $('mtabs').onclick = e => { const b = e.target.closest('button'); if (b) showInfo(b.dataset.k); };
  window.SHOP = {show: showInfo};
  showInfo('perendev');
}
if (!window.THREE) fallback();
else { try { start(); } catch (e) { fallback(); } }

function showInfo(k) {
  const m = INFO[k];
  if(stage.classList.contains('drawing'))stage.innerHTML=window.plate(k);
  for (const b of $('mtabs').children) { b.classList.toggle('on', b.dataset.k === k); b.setAttribute('aria-pressed', b.dataset.k === k); }
  info.innerHTML = `<h3>${m.t}</h3><div style="color:var(--mut);font-size:15px">${m.d}</div><h4 class="s">L'idea</h4><p>${m.h}</p><h4>Cosa osservare</h4><p>${m.k}</p><button id="tob">Prova un principio simile al banco</button>`;
  if(stage.classList.contains('drawing')){
    const observations={minato:'Una bobina accesa troppo presto può frenare il passaggio. Dove collocheresti il sensore?', wilkins:'La distanza tra foro e magnete decide se la pallina riesce a staccarsi. Che cosa cambia se sposti il foro?',searl:'Osserva le tre piste concentriche. Dove introdurresti una variazione del campo lungo la pista?'};
    if(observations[k])info.querySelector('p:last-of-type').textContent=observations[k];
  }
  $('tob').onclick = () => { window.BENCH?.preset(m.b); location.hash = 'banco'; };
  $('battrow').style.display = m.batt ? '' : 'none';
}

function start() {
const T = THREE;
const r = new T.WebGLRenderer({antialias:true, alpha:true});
r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
stage.prepend(r.domElement); $('ld').remove();
const scene = new T.Scene();
const cam = new T.PerspectiveCamera(38, 4 / 3, .1, 100);
scene.add(new T.HemisphereLight(0xffffff, 0x6a5a46, .5));
const sun = new T.DirectionalLight(0xffffff, .75); sun.position.set(5, 9, 6); scene.add(sun);
const fill = new T.DirectionalLight(0xffffff, .3); fill.position.set(-6, 3, -4); scene.add(fill);

const M = (c, o = {}) => new T.MeshStandardMaterial(Object.assign({color:c, roughness:.75, metalness:0}, o));
const mat = {
  wood:M(0xc0935a), wood2:M(0x9a6b38), steel:M(0xc0c6ce, {metalness:.75, roughness:.3}), dark:M(0x34383e, {roughness:.5}),
  n:M(0xd7261e, {roughness:.45}), s:M(0x2a5fc4, {roughness:.45}), cu:M(0xc27a3a, {metalness:.6, roughness:.35}),
  rock:M(0x3b3b3f, {roughness:.95}), pcb:M(0x1f7a46, {roughness:.6}), bat:M(0x2e3238), glass:M(0xd9b27a, {transparent:true, opacity:.28, side:T.DoubleSide})
};
const box = (w, h, d, m) => new T.Mesh(new T.BoxGeometry(w, h, d), m);
const cyl = (rt, rb, h, m, seg = 32, open = false) => new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg, 1, open), m);
function magnet(L, w, h) { // N along +x
  const g = new T.Group(), a = box(L / 2, h, w, mat.s), b = box(L / 2, h, w, mat.n);
  a.position.x = -L / 4; b.position.x = L / 4; g.add(a, b); return g;
}
const V = (x, y, z) => new T.Vector3(x, y, z);

let cur = null, parts = [], labels = [], xp = +$('xp').value, yaw = .7, pitch = .45, dist = 11, target = V(0, 1, 0);
let ang = 0, vel = 0, batt = false, ballT = -1;

function part(obj, dir, label, parent, off) {
  (parent || cur.g).add(obj);
  parts.push({o:obj, b:obj.position.clone(), d:dir});
  if (label) {
    const el = document.createElement('div'); el.className = 'lbl'; stage.appendChild(el);
    labels.push({o:obj, el, txt:label, off:off || V(0, .35, 0)});
  }
  return obj;
}

const B = {
wilkins() {
  part(box(6.4, .3, 2, mat.wood), V(0, -1, 0), 'Base');
  const up = new T.Group(); const pl = box(4.9, .12, 1, mat.wood2); up.add(pl);
  const hole = cyl(.22, .22, .13, mat.dark); hole.position.set(1.9, 0, 0); up.add(hole);
  up.position.set(-.25, 1.2, 0); up.rotation.z = Math.atan2(1.6, 4.5);
  part(up, V(0, 1, .6), 'Rampa di salita, col buco in cima', null, V(1.4, 1.0, 0));
  const lo = box(4.2, .12, 1, mat.wood); lo.position.set(-.6, .62, 0); lo.rotation.z = Math.atan2(.75, 4);
  part(lo, V(0, -.4, 1.4), 'Rampa di ritorno', null, V(-1.6, .2, 0));
  const pil = box(.3, 2.5, .3, mat.wood2); pil.position.set(2.45, 1.4, 0); part(pil, V(1, 0, 0));
  const rock = new T.Mesh(new T.IcosahedronGeometry(.42, 0), mat.rock); rock.position.set(2.45, 2.9, 0);
  part(rock, V(.6, 1.4, 0), 'Calamita (magnetite)');
  const ball = new T.Mesh(new T.SphereGeometry(.2, 24, 16), mat.steel); ball.position.set(-2.4, .65, 0);
  part(ball, V(0, .4, 1.6), 'Pallina di ferro', null, V(-.3, .5, 0));
  cur.ball = ball; cur.mode = 'ball'; dist = 10; target = V(0, 1.3, 0);
},
perendev() {
  part(cyl(3, 3, .3, mat.wood), V(0, -1.4, 0), 'Base', null, V(2.2, .3, 1.2));
  const rotor = new T.Group(); rotor.position.y = 0; cur.g.add(rotor);
  const sh = cyl(.12, .12, 4.4, mat.steel); sh.position.y = 2.2; part(sh, V(0, 2.4, 0), 'Albero', rotor, V(0, 2.4, 0));
  for (let L = 0; L < 3; L++) {
    const disk = new T.Group(); disk.position.y = 1 + L * 1.05;
    disk.add(cyl(1.55, 1.55, .3, mat.wood, 40));
    for (let i = 0; i < 10; i++) {
      const m = magnet(.5, .22, .22), a = i / 10 * Math.PI * 2;
      m.position.set(Math.cos(a) * 1.4, 0, Math.sin(a) * 1.4); m.rotation.y = -a - .6; disk.add(m);
    }
    disk.rotation.y = L * .21;
    part(disk, V(0, (L - 1) * 1.1, 0), L === 2 ? 'Disco del rotore con magneti inclinati' : null, rotor);
  }
  for (const side of [0, 1]) {
    const half = new T.Group();
    const shell = new T.Mesh(new T.CylinderGeometry(2.3, 2.3, 3.4, 40, 1, true, side * Math.PI, Math.PI), mat.glass); shell.position.y = 2.05; half.add(shell);
    for (let L = 0; L < 3; L++) for (let i = 0; i < 7; i++) {
      const a = side * Math.PI + (i + .5) / 7 * Math.PI, m = magnet(.45, .24, .24);
      m.position.set(Math.sin(a) * 2.05, 1 + L * 1.05, Math.cos(a) * 2.05); m.rotation.y = Math.atan2(-m.position.z, m.position.x) + Math.PI + .5; half.add(m);
    }
    part(half, V(side ? -1 : 1, 0, 0).multiplyScalar(2.2), side ? null : 'Anello dello statore (aperto)', null, V(1.6, 3.9, 0));
  }
  const brg = new T.Mesh(new T.TorusGeometry(.25, .08, 12, 24), mat.steel); brg.rotation.x = Math.PI / 2; brg.position.y = .3;
  part(brg, V(0, -.6, 0));
  cur.spin = rotor; cur.axis = 'y'; cur.cog = 10; cur.mode = 'rot'; dist = 12.5; target = V(0, 1.8, 0);
},
johnson() {
  part(box(8.5, .3, 2.4, mat.wood), V(0, -1, 0), 'Base');
  const track = new T.Group();
  for (let i = 0; i < 11; i++) {
    const m = magnet(.32, .7, .5); m.rotation.z = Math.PI / 2; m.position.set(-3.75 + i * .75, .4, 0); track.add(m);
  }
  part(track, V(0, 0, -1.4), 'Binario di magneti (statore)', null, V(2.6, .7, 0));
  for (const z of [-.95, .95]) { const rail = cyl(.05, .05, 8.2, mat.steel); rail.rotation.z = Math.PI / 2; rail.position.set(0, .9, z); part(rail, V(0, 0, z * 1.6), z > 0 ? 'Guide' : null, null, V(-3.4, .3, 0)); }
  const arm = new T.Group();
  const sled = box(1.9, .1, 2.1, mat.wood2); sled.position.y = .3; arm.add(sled);
  const arcN = new T.Mesh(new T.TorusGeometry(1.1, .16, 12, 24, .7), mat.n), arcS = new T.Mesh(new T.TorusGeometry(1.1, .16, 12, 24, .7), mat.s);
  arcN.rotation.x = Math.PI / 2; arcS.rotation.x = Math.PI / 2; arcN.rotation.z = -1.4; arcS.rotation.z = -.7;
  for (const a of [arcN, arcS]) { a.position.set(0, .5, .85); arm.add(a); }
  arm.position.set(-2.6, .75, 0);
  part(arm, V(0, 2, 0), 'Armatura con magnete a banana');
  cur.arm = arm; cur.armX = -2.6; cur.cog = 8; cur.mode = 'lin'; dist = 11; target = V(0, .8, 0);
},
minato() {
  part(box(6.5, .3, 5, mat.wood), V(0, -1.2, 0), 'Base');
  const rotor = new T.Group(); rotor.position.y = 1.2; cur.g.add(rotor);
  rotor.add(cyl(1.9, 1.9, .3, mat.wood, 48));
  rotor.add(cyl(.1, .1, 1.6, mat.steel));
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2, m = magnet(.5, .2, .28); m.position.set(Math.cos(a) * 1.72, .22, Math.sin(a) * 1.72); m.rotation.y = -a + .8; rotor.add(m);
  }
  part(rotor, V(0, 1.4, 0), 'Rotore con magneti inclinati');
  const coil = new T.Group();
  const wind = cyl(.42, .42, .8, mat.cu); wind.rotation.z = Math.PI / 2; coil.add(wind);
  const core = cyl(.14, .14, 1.15, mat.dark); core.rotation.z = Math.PI / 2; coil.add(core);
  const stand = box(.3, .9, .5, mat.wood2); stand.position.set(.1, -.6, 0); coil.add(stand);
  coil.position.set(2.75, 1.4, 0); part(coil, V(1.8, 0, 0), 'Bobina (elettromagnete)');
  const sen = box(.25, .3, .3, mat.dark); sen.position.set(.3, 1.5, 2.15); part(sen, V(0, .4, 1.4), 'Sensore di posizione', null, V(.8, .5, .6));
  const bat = new T.Group(); bat.add(box(1.4, .7, .8, mat.bat)); const tp = box(.18, .12, .18, mat.n); tp.position.set(.4, .41, 0); bat.add(tp);
  bat.position.set(-2.4, .5, 1.6); part(bat, V(-1.2, 0, 1.2), 'Batteria', null, V(-.4, .7, .4));
  cur.spin = rotor; cur.axis = 'y'; cur.cog = 16; cur.mode = 'rot'; cur.coil = wind; dist = 11; target = V(0, 1.1, 0);
},
bedini() {
  part(box(6, .3, 3.4, mat.wood), V(0, -1.2, 0), 'Base');
  for (const z of [-.6, .6]) { const u = box(.3, 3.4, .3, mat.wood2); u.position.set(0, 1.8, z); part(u, V(0, 0, z * 2.2)); }
  const wheel = new T.Group(); wheel.position.set(0, 3, 0);
  const rim = new T.Mesh(new T.TorusGeometry(1.7, .07, 10, 64), mat.steel); wheel.add(rim);
  for (let i = 0; i < 12; i++) { const s = cyl(.02, .02, 1.7, mat.steel, 6); const a = i / 12 * Math.PI * 2; s.position.set(Math.cos(a) * .85, Math.sin(a) * .85, 0); s.rotation.z = a - Math.PI / 2; wheel.add(s); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, m = magnet(.42, .3, .3); m.position.set(Math.cos(a) * 1.9, Math.sin(a) * 1.9, 0); m.rotation.z = a; wheel.add(m); }
  const ax = cyl(.15, .15, 1.3, mat.steel); ax.rotation.x = Math.PI / 2; wheel.add(ax);
  part(wheel, V(0, 1.6, 0), 'Ruota con magneti, nord verso fuori');
  const coil = new T.Group(); const w = cyl(.38, .38, .75, mat.cu); coil.add(w); const core = cyl(.1, .1, 1.05, mat.dark, 12); coil.add(core);
  coil.position.set(0, .7, 0); part(coil, V(0, -.3, 2.4), 'Bobina con nucleo di fili di ferro');
  const pcb = new T.Group(); pcb.add(box(1.4, .08, 1, mat.pcb)); const tr = box(.3, .4, .15, mat.dark); tr.position.set(-.3, .25, 0); pcb.add(tr);
  const hs = box(.5, .5, .08, mat.steel); hs.position.set(-.3, .3, -.15); pcb.add(hs);
  pcb.position.set(-1.9, .25, .8); part(pcb, V(-1.6, .4, .6), 'Circuito con transistor');
  const b1 = box(1.1, .6, .7, mat.bat); b1.position.set(2, .45, .9); part(b1, V(1.4, 0, .8), 'Batteria di partenza');
  const b2 = box(1.1, .6, .7, mat.bat); b2.position.set(2, .45, -.7); part(b2, V(1.4, 0, -.8), 'Batteria da caricare');
  cur.spin = wheel; cur.axis = 'z'; cur.cog = 8; cur.mode = 'rot'; cur.coil = w; dist = 12; target = V(0, 2, 0);
},
searl() {
  part(cyl(4.2, 4.2, .25, mat.wood, 64), V(0, -1.2, 0), 'Base');
  const rings = [[1.1, 6], [2.1, 10], [3.1, 14]];
  cur.orbits = [];
  rings.forEach(([R, n], k) => {
    const lay = new T.Group();
    const ring = new T.Mesh(new T.TorusGeometry(R, .12, 12, 72), mat.steel); ring.rotation.x = Math.PI / 2; ring.position.y = .4; lay.add(ring);
    const orb = new T.Group(); orb.position.y = .55;
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, rl = new T.Group();
      const top = cyl(.24, .24, .35, mat.n, 20), bot = cyl(.24, .24, .35, mat.s, 20);
      top.position.y = .18; bot.position.y = -.17; rl.add(top, bot);
      rl.position.set(Math.cos(a) * (R + .4), .1, Math.sin(a) * (R + .4)); orb.add(rl);
    }
    lay.add(orb); cur.orbits.push(orb);
    part(lay, V(0, (2 - k) * 1.0, 0), k === 0 ? 'Anello fisso interno' : k === 2 ? 'Rulli magnetici attorno all\'anello esterno' : null, null, k === 0 ? V(1.1, .7, 0) : V(-3.5, 1.1, 0));
  });
  cur.mode = 'orbit'; cur.cog = 0; dist = 12; target = V(0, .5, 0);
}
};

function build(k) {
  if (cur) { const gs = new Set(); cur.g.traverse(o => { if (o.geometry) gs.add(o.geometry); }); gs.forEach(g => g.dispose()); scene.remove(cur.g); }
  mat.cu.emissive.setHex(0);
  labels.forEach(l => l.el.remove()); parts = []; labels = [];
  cur = {k, g:new T.Group()}; scene.add(cur.g);
  ang = 0; vel = 0; ballT = -1; batt = false; $('batt').textContent = 'Batteria: spenta'; $('batt').classList.remove('on'); $('battmsg').textContent = '';
  B[k]();
  cur.dist0 = dist; yaw = .7; pitch = .45;
  $('xpb').textContent = xp > .5 ? 'Rimontala' : 'Smontala!';
  labelMode();
  showInfo(k);
  applyXp();
}
let small = null;
function labelMode() {
  const sm = stage.clientWidth < 560;
  labels.forEach((l, i) => { l.el.textContent = sm ? String(i + 1) : l.txt; l.el.classList.toggle('num', sm); });
  $('plist').innerHTML = labels.map(l => `<li>${l.txt}</li>`).join('');
  small = sm;
}
function applyXp() { for (const p of parts) p.o.position.copy(p.b).addScaledVector(p.d, xp); }

function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  r.setSize(w, h, false); r.domElement.style.width = '100%'; r.domElement.style.height = '100%';
  cam.aspect = w / h; cam.updateProjectionMatrix();
  if (cur && small !== (w < 560)) labelMode();
}
const sro = new ResizeObserver(resize); sro.observe(stage);

let dragging = null;
r.domElement.addEventListener('pointerdown', e => { dragging = {x:e.clientX, y:e.clientY, t:e.pointerType}; });
addEventListener('pointermove', e => {
  if (!dragging) return;
  const dx = e.clientX - dragging.x, dy = e.clientY - dragging.y; dragging.x = e.clientX; dragging.y = e.clientY;
  yaw -= dx * .01; if (dragging.t === 'mouse') pitch = Math.max(-.1, Math.min(1.35, pitch + dy * .008));
});
addEventListener('pointerup', () => dragging = null);

$('xp').oninput = e => { xp = +e.target.value; xpT = null; applyXp(); };
let xpT = null;
$('xpb').onclick = () => { xpT = xp > .5 ? 0 : 1; $('xpb').textContent = xpT ? 'Rimontala' : 'Smontala!'; };
$('view').onclick = () => { yaw = .7; pitch = .45; dist = cur.dist0 || 11; };
$('kick').onclick = () => {
  if (cur.mode === 'ball') { ballT = 0; return; }
  vel += cur.mode === 'lin' ? 3.2 : 5.5;
};
$('batt').onclick = () => {
  batt = !batt; $('batt').textContent = 'Batteria: ' + (batt ? 'accesa' : 'spenta'); $('batt').classList.toggle('on', batt);
  $('battmsg').textContent = batt ? 'La bobina dà un colpetto a ogni magnete: la ruota gira finché c\'è corrente.' : 'Senza corrente la ruota rallenta e si ferma nel punto appiccicoso.';
};
$('mtabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) build(b.dataset.k); });

const tmp = new T.Vector3();
let last = performance.now(), visible = true, looping = false;
function wake() { if (!looping) { looping = true; last = performance.now(); requestAnimationFrame(frame); } }
const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) wake(); });
io.observe(stage);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (xpT !== null) {
    xp += Math.sign(xpT - xp) * Math.min(Math.abs(xpT - xp), reduce ? 1 : dt * 1.4);
    $('xp').value = xp; applyXp(); if (xp === xpT) xpT = null;
  }
  // motion
  if (cur.mode === 'rot' || cur.mode === 'orbit' || cur.mode === 'lin') {
    const n = cur.cog || 8, A = cur.mode === 'lin' ? 2.2 : 1.6;
    let acc = -A * Math.sin(n * ang) - .9 * vel;
    if (batt && cur.mode === 'rot') acc += Math.max(0, Math.sin(n * ang)) * A * 2.2 + .9 * 1.2;
    if (Math.abs(vel) < .02 && Math.abs(Math.sin(n * ang)) < .02 && !batt) vel = 0;
    vel += acc * dt; ang += vel * dt;
    if (cur.mode === 'rot') { cur.spin.rotation[cur.axis] = -ang; if (cur.coil) cur.coil.material.emissive.setHex(batt && Math.sin(n * ang) > .3 ? 0x7a3300 : 0); }
    if (cur.mode === 'orbit') cur.orbits.forEach((o, k) => { o.rotation.y = ang * (1 - k * .2); o.children.forEach(c => c.rotation.y = -ang * 3); });
    if (cur.mode === 'lin') {
      const p = parts.find(q => q.o === cur.arm), k = .75 * n / (2 * Math.PI);
      if (cur.armX + ang * k > 3.4) { ang = (3.4 - cur.armX) / k; vel = 0; }
      cur.arm.position.set(cur.armX + ang * k, p.b.y + p.d.y * xp, p.b.z + p.d.z * xp);
    }
  }
  if (cur.mode === 'ball' && ballT >= 0) {
    ballT += dt / 2.2;
    const t = Math.min(1, ballT), e = t * t; // accelerates toward the magnet
    const s = -2.4 + e * 4.55;
    const y = .4 + (s + 2.5) * 1.6 / 4.5 + .26;
    const p = parts.find(p => p.o === cur.ball);
    cur.ball.position.set(s, y, 0).addScaledVector(p.d, xp);
    if (ballT > 3.2) { ballT = -1; cur.ball.position.copy(p.b).addScaledVector(p.d, xp); }
  }
  // camera
  cam.position.set(target.x + dist * Math.cos(pitch) * Math.sin(yaw), target.y + dist * Math.sin(pitch), target.z + dist * Math.cos(pitch) * Math.cos(yaw));
  cam.lookAt(target);
  if (!dragging && !reduce && Math.abs(vel) < .01 && ballT < 0) yaw += dt * .08;
  r.render(scene, cam);
  // labels
  const w = stage.clientWidth, h = stage.clientHeight;
  for (const l of labels) {
    l.o.getWorldPosition(tmp); tmp.add(l.off); tmp.project(cam);
    const ok = tmp.z < 1 && Math.abs(tmp.x) < 1.05 && Math.abs(tmp.y) < 1.1;
    l.el.style.display = ok ? '' : 'none';
    l.el.style.left = ((tmp.x + 1) / 2 * w) + 'px'; l.el.style.top = ((1 - tmp.y) / 2 * h) + 'px';
  }
  if (visible) requestAnimationFrame(frame); else looping = false;
}
window.SHOP = {show:build};
build('perendev'); resize(); wake();
}
}
