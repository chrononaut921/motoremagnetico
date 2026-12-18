{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- hero wheel ---------- */
{
  const cx = 260, cy = 250; let r = '', s = '';
  for (let i = 0; i < 10; i++) {
    const a = i * 36;
    r += `<g transform="rotate(${a} ${cx} ${cy}) translate(${cx + 138} ${cy}) rotate(35)"><rect x="-18" y="-9" width="18" height="18" fill="#2a5fc4"/><rect x="0" y="-9" width="18" height="18" fill="#e8352a"/><rect x="-18" y="-9" width="36" height="4" fill="#fff" opacity=".35"/></g>`;
  }
  for (let i = 0; i < 9; i++) {
    const a = -150 + i * 15;
    s += `<g transform="rotate(${a} ${cx} ${cy}) translate(${cx + 205 - i * 3} ${cy}) rotate(-20)"><rect x="-14" y="-10" width="14" height="20" fill="#e8352a"/><rect x="0" y="-10" width="14" height="20" fill="#2a5fc4"/><rect x="-14" y="-10" width="28" height="20" fill="none" stroke="#fff" stroke-opacity=".6"/></g>`;
  }
  $('rmag').innerHTML = r; $('stat').innerHTML = s;
}

/* ---------- home: esperimento del giorno ---------- */
{
  const d = new Date(), i = (d.getFullYear() * 400 + d.getMonth() * 31 + d.getDate()) % SEGRETI.length, g = SEGRETI[i];
  $('dayexp').innerHTML = `<span class="lab">L'esperimento di oggi</span><b>${esc(g.t)}</b><span>${esc(g.w)}</span><p style="margin:10px 0 0"><a href="#segreti">Scopri come provarlo →</a></p>`;
  document.querySelector('.feat[data-proj]').addEventListener('click', () => setTimeout(() => openProj('curie'), 60));
}

/* ---------- archivio ---------- */
let afam = 'all', aview = 'cards';
function goBtn(m) {
  if (!m) return '';
  const [k, id] = m.split(':');
  return `<button data-go="${k}" data-id="${id}">${k === '3d' ? 'Apri in 3D' : 'Prova al banco'}</button>`;
}
function drawArch() {
  const list = ARCH.filter(e => afam === 'all' || e.f === afam).sort((a, b) => a.k - b.k);
  if (aview === 'cards') {
    $('arch').innerHTML = `<div class="agrid">${list.map(e => `<article class="ac" style="--k:${STATI[e.st][1]}">
      <div class="cm"><span>${esc(e.y)}</span><span>${FAM[e.f][0]}</span></div>
      <h3>${esc(e.n)}</h3><div class="cw">${esc(e.w)}</div>
      <p class="int">${esc(e.int)}</p>
      <dl><dt>Cosa la rende interessante</dt><dd>${esc(e.ing)}</dd><dt>Il problema tecnico da risolvere</dt><dd>${esc(e.prob)}</dd><dt class="p">Cosa puoi provare in officina</dt><dd>${esc(e.off)}</dd></dl>
      <div class="ft"><span class="stt"><i></i>${STATI[e.st][0]}</span>${goBtn(e.m)}</div></article>`).join('')}</div>`;
  } else {
    $('arch').innerHTML = `<ol class="tline">${list.map(e => `<li><div class="yr">${esc(e.y)}</div><b>${esc(e.n)}</b><p>${esc(e.int)}</p>${goBtn(e.m)}</li>`).join('')}</ol>`;
  }
}
$('cfam').innerHTML = `<button class="on" data-f="all" aria-pressed="true">Tutte</button>` + Object.entries(FAM).map(([k, v]) => `<button data-f="${k}" aria-pressed="false">${v[0]}</button>`).join('');
$('cfam').onclick = e => { const b = e.target.closest('button'); if (!b) return; afam = b.dataset.f; for (const x of $('cfam').children) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); } $('cfd').textContent = afam === 'all' ? '' : FAM[afam][1]; drawArch(); };
for (const [id, v] of [['vcards', 'cards'], ['vline', 'line']]) $(id).onclick = () => { aview = v; $('vcards').classList.toggle('on', v === 'cards'); $('vline').classList.toggle('on', v === 'line'); $('vcards').setAttribute('aria-pressed', v === 'cards'); $('vline').setAttribute('aria-pressed', v === 'line'); drawArch(); };
$('arch').onclick = e => {
  const b = e.target.closest('button[data-go]'); if (!b) return;
  if (b.dataset.go === '3d') { window.SHOP?.show(b.dataset.id); location.hash = 'officina'; }
  else { window.BENCH?.preset(b.dataset.id); location.hash = 'banco'; }
};
$('trk').innerHTML = TRUCCHI.map(t => `<li><b>${esc(t.n)} · ${esc(t.y)}</b><span>${esc(t.t)}</span><em>${esc(t.l)}</em></li>`).join('');
drawArch();
addEventListener('claude:export', e => e.detail.setRows('#arch', ARCH.map(x => ({Anno:x.y, Nome:x.n, Chi:x.w, Intuizione:x.int, Interessante:x.ing, Problema:x.prob, 'In officina':x.off}))));

/* ---------- segreti ---------- */
$('rules').innerHTML = SEGRETI.map(g => `<article><h3>${esc(g.t)}</h3><p class="w">${esc(g.w)}</p><p>${esc(g.s)}</p><p class="pr"><b>Prova al banco:</b> ${esc(g.p)}</p></article>`).join('');

/* ---------- progetti ---------- */
const DIFF = ['Tutti', 'Facile', 'Media', 'Impegnativa'];
let pdiff = 'Tutti';
function drawProj() {
  $('pfil').innerHTML = DIFF.map(d => `<button data-d="${d}" class="${d === pdiff ? 'on' : ''}" aria-pressed="${d === pdiff}">${d}</button>`).join('');
  $('plist2').innerHTML = PROGETTI.filter(p => pdiff === 'Tutti' || p.d === pdiff).map(p => `<details class="pc" id="pj-${p.id}"><summary><b>${esc(p.t)}</b><span class="tg"><b>${esc(p.d)}</b>${esc(p.tm)}</span><span class="sb">${esc(p.sub)}</span></summary>
    <div class="pb"><p class="why">${esc(p.why)}</p>
    <div><h4>Materiali</h4><ul>${p.mat.map(x => `<li>${esc(x)}</li>`).join('')}</ul><h4 style="margin-top:12px">Misure</h4><p style="margin:0;font-size:15.5px">${esc(p.mis)}</p></div>
    <div><h4>Come si costruisce</h4><ol>${p.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>
    <div style="grid-column:1/-1"><h4>Da qui puoi modificarlo</h4><ul>${p.var.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
    <p class="att"><b>Attenzione:</b> ${esc(p.att)}</p></div></details>`).join('');
}
$('pfil').onclick = e => { const b = e.target.closest('button'); if (!b) return; pdiff = b.dataset.d; drawProj(); };
function openProj(id) { pdiff = 'Tutti'; drawProj(); const d = $('pj-' + id); if (d) { d.open = true; d.scrollIntoView({block:'start'}); } }
drawProj();

/* ---------- motore Boscheri: versioni, domande, diario ---------- */
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || d); } catch (e) { return JSON.parse(d); } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
let vers = load('mm-vers', '[]'), qs = load('mm-qs', '[]'), diary = load('mm-diary', '[]');
const today = () => new Date().toLocaleDateString('it-IT', {day:'numeric', month:'long', year:'numeric'});
function drawVQ() {
  $('vers').innerHTML = vers.length ? vers.map((v, i) => `<li><b>${esc(v.t)}</b> <small style="color:var(--mut)">${esc(v.d)}</small><button data-dv="${i}">Togli</button></li>`).join('') : '<li style="color:var(--mut)">Aggiungi la prima versione della tua ruota.</li>';
  $('qs').innerHTML = qs.length ? qs.map((q, i) => `<li>${esc(q.t)}<button data-dq="${i}">Togli</button></li>`).join('') : '<li style="color:var(--mut)">Cosa vuoi scoprire con le prossime prove?</li>';
}
$('vform').onsubmit = e => { e.preventDefault(); const t = $('vname').value.trim(); if (!t) return; vers.push({t, d:today()}); store('mm-vers', vers); $('vname').value = ''; drawVQ(); };
$('qform').onsubmit = e => { e.preventDefault(); const t = $('qtext').value.trim(); if (!t) return; qs.push({t}); store('mm-qs', qs); $('qtext').value = ''; drawVQ(); };
function twoTap(b, fn) {
  if (b.dataset.sure) fn();
  else { b.dataset.sure = 1; b.textContent = 'Sicuro?'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = 'Togli'; } }, 3000); }
}
$('vers').onclick = e => { const b = e.target.closest('button[data-dv]'); if (b) twoTap(b, () => { vers.splice(+b.dataset.dv, 1); store('mm-vers', vers); drawVQ(); }); };
$('qs').onclick = e => { const b = e.target.closest('button[data-dq]'); if (b) twoTap(b, () => { qs.splice(+b.dataset.dq, 1); store('mm-qs', qs); drawVQ(); }); };

const TCOL = {'Prova':'var(--s)', 'Osservazione':'var(--cu)', 'Ipotesi':'var(--mut)', 'Risultato inatteso':'var(--n)'};
let dtype = 'Prova';
const fsec = v => { v = +v; return v >= 60 ? Math.floor(v / 60) + ' min ' + Math.round(v % 60) + ' s' : (Math.round(v * 10) / 10).toString().replace('.', ',') + ' s'; };
function drawD() {
  const secs = diary.filter(x => x.sec !== '' && x.sec != null && !isNaN(x.sec)).map(x => +x.sec);
  $('drec').textContent = secs.length ? fsec(Math.max(...secs)) : '—';
  $('dn').textContent = diary.length;
  $('dlist').innerHTML = diary.length ? diary.map((x, i) => ({x, i})).reverse().map(({x, i}) => {
    const t = x.type || 'Prova';
    return `<li style="--k:${TCOL[t] || 'var(--line)'}"><div><span class="tt">${esc(t)}</span> <small>${esc(x.d)}</small><br>${esc(x.txt || x.chg || '')}${x.note ? '<br><small>' + esc(x.note) + '</small>' : ''}${x.sec !== '' && x.sec != null ? '<br><small>Rotazione: ' + esc(fsec(x.sec)) + (x.ang !== '' && x.ang != null ? ' · fermo a ' + esc(x.ang) + '°' : '') + '</small>' : ''}</div><button data-del="${i}">Togli</button></li>`;
  }).join('') : '<li><div>Il diario è vuoto. Prima annotazione: un\'ipotesi su cosa vuoi migliorare nella ruota.</div></li>';
}
$('dtype').onclick = e => { const b = e.target.closest('button'); if (!b) return; dtype = b.dataset.t; for (const x of $('dtype').children) x.classList.toggle('on', x === b); };
$('dlist').onclick = e => { const b = e.target.closest('button[data-del]'); if (b) twoTap(b, () => { diary.splice(+b.dataset.del, 1); store('mm-diary', diary); drawD(); }); };
let swT = null, swRaf = 0;
const swShow = t => $('swo').textContent = (Math.round(t * 10) / 10).toFixed(1).replace('.', ',') + ' s';
$('swb').onclick = () => {
  if (swT === null) {
    swT = performance.now(); $('swb').textContent = 'Stop';
    const tick = () => { if (swT === null) return; swShow((performance.now() - swT) / 1000); swRaf = requestAnimationFrame(tick); };
    tick();
  } else {
    const t = (performance.now() - swT) / 1000; swT = null; cancelAnimationFrame(swRaf);
    swShow(t); $('dsec').value = Math.round(t * 10) / 10; $('swb').textContent = 'Via!';
  }
};
$('dform').onsubmit = e => {
  e.preventDefault();
  const txt = $('dtxt').value.trim(), sv = String($('dsec').value).replace(',', '.'), sec = sv === '' ? '' : parseFloat(sv);
  if (!txt && sec === '') { $('dtxt').focus(); return; }
  diary.push({type:dtype, d:today(), txt, sec: isNaN(sec) ? '' : sec, ang:$('dang').value});
  store('mm-diary', diary); drawD();
  for (const id of ['dtxt', 'dsec', 'dang']) $(id).value = ''; swShow(0);
};
addEventListener('claude:export', e => e.detail.setRows('#dlist', diary.map((x, i) => ({N: i + 1, Tipo: x.type || 'Prova', Data: x.d, Testo: x.txt || x.chg || '', Secondi: x.sec, Angolo: x.ang}))));
drawVQ(); drawD();

/* ---------- field explorer ---------- */
const fc = $('fcv'), fx = fc.getContext('2d');
const W = 400, H = 300;
let mags, drag = null;
function reset() {
  mags = [{x:130, y:150, a:0, l:90, w:30, n:'A'}, {x:285, y:150, a:0, l:90, w:30, n:'B'}];
  draw();
}
function charges() {
  const q = [];
  mags.forEach((m, k) => {
    const dx = Math.cos(m.a) * m.l * .42, dy = Math.sin(m.a) * m.l * .42;
    q.push({x:m.x + dx, y:m.y + dy, q:1, k}, {x:m.x - dx, y:m.y - dy, q:-1, k});
  });
  return q;
}
function B(x, y, q) {
  let bx = 0, by = 0;
  for (const c of q) {
    const dx = x - c.x, dy = y - c.y, r2 = dx * dx + dy * dy + 16, r3 = r2 * Math.sqrt(r2);
    bx += c.q * dx / r3; by += c.q * dy / r3;
  }
  return [bx, by];
}
function col(v) { return getComputedStyle(document.body).getPropertyValue(v).trim(); }
function css(el) { return getComputedStyle(el).color; }
let probe;
function cvar(name) {
  if (!probe) { probe = document.createElement('span'); probe.style.display = 'none'; document.body.appendChild(probe); }
  probe.style.color = `var(${name})`; return getComputedStyle(probe).color;
}
function draw() {
  const dpr = devicePixelRatio || 1, cw = fc.clientWidth, ch = cw * .75;
  if (fc.width !== Math.round(cw * dpr)) { fc.width = Math.round(cw * dpr); fc.height = Math.round(ch * dpr); }
  const s = cw / W;
  fx.setTransform(dpr * s, 0, 0, dpr * s, 0, 0);
  fx.clearRect(0, 0, W, H);
  const q = charges(), ink = cvar('--ink');
  fx.strokeStyle = ink; fx.globalAlpha = .45; fx.lineWidth = 1.1 / s * 1.2;
  for (const c of q.filter(c => c.q > 0)) {
    for (let i = 0; i < 16; i++) {
      const t = i / 16 * Math.PI * 2;
      let x = c.x + Math.cos(t) * 5, y = c.y + Math.sin(t) * 5;
      fx.beginPath(); fx.moveTo(x, y);
      for (let st = 0; st < 500; st++) {
        const [bx, by] = B(x, y, q), m = Math.hypot(bx, by) || 1;
        x += bx / m * 2.5; y += by / m * 2.5;
        fx.lineTo(x, y);
        if (x < -20 || x > W + 20 || y < -20 || y > H + 20) break;
        if (q.some(o => o.q < 0 && (o.x - x) ** 2 + (o.y - y) ** 2 < 25)) break;
      }
      fx.stroke();
    }
  }
  fx.globalAlpha = 1;
  const cn = cvar('--n'), cs = cvar('--s');
  for (const m of mags) {
    fx.save(); fx.translate(m.x, m.y); fx.rotate(m.a);
    fx.fillStyle = cs; fx.fillRect(-m.l / 2, -m.w / 2, m.l / 2, m.w);
    fx.fillStyle = cn; fx.fillRect(0, -m.w / 2, m.l / 2, m.w);
    fx.fillStyle = '#fff'; fx.font = '600 13px IBM Plex Sans, sans-serif'; fx.textAlign = 'center'; fx.textBaseline = 'middle';
    fx.fillText('N', m.l / 4, 1); fx.fillText('S', -m.l / 4, 1);
    fx.restore();
    fx.fillStyle = ink; fx.font = '600 14px IBM Plex Sans, sans-serif'; fx.textAlign = 'center';
    fx.fillText(m.n, m.x, m.y - m.w / 2 - 10);
  }
  // force on B
  const b = mags.findIndex(m => m.n === 'B');
  if (b >= 0) {
    let Fx = 0, Fy = 0;
    for (const p of q.filter(c => c.k === b)) for (const o of q.filter(c => c.k !== b)) {
      const dx = p.x - o.x, dy = p.y - o.y, r2 = dx * dx + dy * dy + 16, r3 = r2 * Math.sqrt(r2);
      Fx += p.q * o.q * dx / r3; Fy += p.q * o.q * dy / r3;
    }
    const others = mags.filter((_, i) => i !== b);
    const cx = others.reduce((a, m) => a + m.x, 0) / others.length, cy = others.reduce((a, m) => a + m.y, 0) / others.length;
    const ux = cx - mags[b].x, uy = cy - mags[b].y, ul = Math.hypot(ux, uy) || 1;
    const along = (Fx * ux + Fy * uy) / ul, mag = Math.hypot(Fx, Fy);
    const L = Math.min(70, mag * 1.5e6);
    if (L > 3) {
      const m = mags[b], ex = m.x + Fx / mag * L, ey = m.y + Fy / mag * L;
      fx.strokeStyle = cvar('--cu'); fx.lineWidth = 4; fx.beginPath(); fx.moveTo(m.x, m.y); fx.lineTo(ex, ey); fx.stroke();
      const ang = Math.atan2(ey - m.y, ex - m.x);
      fx.fillStyle = cvar('--cu'); fx.beginPath(); fx.moveTo(ex, ey);
      fx.lineTo(ex - 11 * Math.cos(ang - .5), ey - 11 * Math.sin(ang - .5)); fx.lineTo(ex - 11 * Math.cos(ang + .5), ey - 11 * Math.sin(ang + .5)); fx.fill();
    }
    $('fmsg').textContent = mags.length > 2
      ? 'Hai tagliato A: guarda, ogni pezzo ha di nuovo il suo nord e il suo sud. La freccia arancione è la forza totale su B.'
      : mag * 1.5e6 < 3 ? 'B è lontana: la forza è quasi nulla. Avvicinala.'
      : Math.abs(along / mag) < .35 ? 'La forza su B è soprattutto di lato (freccia arancione): la calamita viene spinta di fianco, non avanti o indietro.'
      : along > 0 ? 'B viene attirata verso A (freccia arancione).'
      : 'B viene respinta da A (freccia arancione).';
  }
}
function pos(e) { const r = fc.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
fc.addEventListener('pointerdown', e => {
  const [x, y] = pos(e);
  for (let i = mags.length - 1; i >= 0; i--) {
    const m = mags[i], dx = x - m.x, dy = y - m.y;
    const lx = dx * Math.cos(-m.a) - dy * Math.sin(-m.a), ly = dx * Math.sin(-m.a) + dy * Math.cos(-m.a);
    if (Math.abs(lx) < m.l / 2 + 8 && Math.abs(ly) < m.w / 2 + 10) { drag = {i, ox:dx, oy:dy}; fc.setPointerCapture(e.pointerId); e.preventDefault(); return; }
  }
});
fc.addEventListener('pointermove', e => {
  if (!drag) return;
  const [x, y] = pos(e), m = mags[drag.i];
  m.x = Math.max(20, Math.min(W - 20, x - drag.ox)); m.y = Math.max(20, Math.min(H - 20, y - drag.oy));
  draw();
});
fc.addEventListener('pointerup', () => drag = null);
fc.addEventListener('pointercancel', () => drag = null);
$('frA').onclick = () => { mags.filter(m => m.n.startsWith('A')).forEach(m => m.a += Math.PI / 2); draw(); };
$('frB').onclick = () => { mags.filter(m => m.n === 'B').forEach(m => m.a += Math.PI / 2); draw(); };
$('fcut').onclick = () => {
  const i = mags.findIndex(m => m.n === 'A'); if (i < 0) return;
  const m = mags[i], ux = Math.cos(m.a), uy = Math.sin(m.a), hl = m.l / 2;
  mags.splice(i, 1,
    {x:m.x - ux * (hl / 2 + 8), y:m.y - uy * (hl / 2 + 8), a:m.a, l:hl, w:m.w, n:'A1'},
    {x:m.x + ux * (hl / 2 + 8), y:m.y + uy * (hl / 2 + 8), a:m.a, l:hl, w:m.w, n:'A2'});
  draw();
};
$('freset').onclick = reset;
const fro = new ResizeObserver(() => draw()); fro.observe(fc);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', draw);
new MutationObserver(draw).observe(document.documentElement, {attributes:true, attributeFilter:['data-theme']});
reset();
window.cvar = cvar;


/* ---------- pages ---------- */
const PAGES = [['boscheri', 'Il motore Boscheri'], ['banco', 'Banco di prova'], ['archivio', 'L\'archivio'], ['segreti', 'I segreti del magnetismo'], ['officina', 'Officina']];
PAGES.forEach(([id], i) => {
  const nx = PAGES[i + 1], d = document.createElement('div'); d.className = 'nextp';
  d.innerHTML = nx ? `<a href="#${nx[0]}">Avanti: ${nx[1]} →</a>` : '<a href="#">Torna al laboratorio</a>';
  $(id).querySelector('.in').appendChild(d);
});
function route() {
  const h = location.hash.slice(1), id = PAGES.some(p => p[0] === h) ? h : 'p-home';
  for (const p of document.querySelectorAll('.page')) p.classList.toggle('show', p.id === id);
  for (const a of document.querySelectorAll('nav a')) a.classList.toggle('cur', a.getAttribute('href') === '#' + h && id !== 'p-home');
  scrollTo(0, 0);
  const cur = document.querySelector('nav a.cur'); if (cur) cur.scrollIntoView({block:'nearest', inline:'nearest'});
  draw();
}
addEventListener('hashchange', route); route();
}
