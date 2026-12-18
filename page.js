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

/* ---------- timeline ---------- */
const KC = {mag:'var(--n)', ele:'var(--cu)', alt:'var(--s)', old:'var(--mut)'};
const KN = {mag:'solo magneti', ele:'magneti + elettricità', alt:'altre energie', old:'antenati'};
function drawTL(f) {
  $('tl').innerHTML = TL.filter(e => f === 'all' || e.k === f).map(e => {
    let lk = '';
    if (e.m) {
      const [kind, id] = e.m.split(':');
      lk = `<div class="lk"><button data-go="${kind}" data-id="${id}">${kind === '3d' ? 'Apri in 3D' : 'Prova un principio simile al banco'}</button></div>`;
    }
    return `<li style="--k:${KC[e.k]}"><div class="yr">${esc(e.y)}</div><h3>${esc(e.n)}<span class="tag">${KN[e.k]}</span></h3><div class="who">${esc(e.w)}</div>
    <div class="cols"><div><b>La promessa</b>${esc(e.c)}</div><div><b>Come doveva funzionare</b>${esc(e.i)}</div><div><b>Cosa è successo</b>${esc(e.o)}</div></div>${lk}</li>`;
  }).join('');
}
drawTL('all');
$('flt').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  for (const x of $('flt').children) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }
  drawTL(b.dataset.f);
});
$('tl').addEventListener('click', e => {
  const b = e.target.closest('button[data-go]'); if (!b) return;
  if (b.dataset.go === '3d') { window.SHOP?.show(b.dataset.id); location.hash = 'officina'; }
  else { window.BENCH?.preset(b.dataset.id); location.hash = 'banco'; }
});
addEventListener('claude:export', e => e.detail.setRows('#tl', TL.map(x => ({Anno:x.y, Nome:x.n, Chi:x.w, Promessa:x.c, Idea:x.i, Esito:x.o}))));

/* ---------- rules ---------- */
$('rules').innerHTML = RULES.map(r => `<article><svg viewBox="0 0 360 115" aria-hidden="true" style="color:var(--ink)">${r.s}</svg><h3>${esc(r.t)}</h3><p>${esc(r.p)}</p></article>`).join('');

/* ---------- diario ---------- */
let diary = [];
try { diary = JSON.parse(localStorage.getItem('mm-diary') || '[]'); } catch (e) {}
const saveD = () => { try { localStorage.setItem('mm-diary', JSON.stringify(diary)); } catch (e) {} };
const fsec = v => { v = +v; return v >= 60 ? Math.floor(v / 60) + ' min ' + Math.round(v % 60) + ' s' : (Math.round(v * 10) / 10).toString().replace('.', ',') + ' s'; };
const BADGES = [
  ['Prima prova', 'Annota la prima prova', d => d.length >= 1],
  ['Inventore metodico', 'Tre prove con una modifica annotata', d => d.filter(x => x.chg).length >= 3],
  ['Un minuto pieno', 'La ruota gira almeno 60 secondi', d => d.some(x => x.sec >= 60)],
  ['Nuovo record', 'Batti il tuo record precedente', d => d.some((x, i) => i > 0 && x.sec > Math.max(...d.slice(0, i).map(y => y.sec)))],
  ['Cinque prove', 'Annota cinque prove', d => d.length >= 5],
  ['Dieci prove', 'Annota dieci prove: sei un vero sperimentatore', d => d.length >= 10]
];
function drawD() {
  const max = Math.max(0, ...diary.map(x => x.sec));
  $('drec').textContent = diary.length ? fsec(max) : '—';
  $('dn').textContent = diary.length;
  const bi = diary.findIndex(x => x.sec === max);
  $('dlist').innerHTML = diary.length ? diary.map((x, i) => ({x, i})).reverse().map(({x, i}) =>
    `<li class="${i === bi ? 'best' : ''}"><div><b>Prova ${i + 1} · ${esc(fsec(x.sec))}</b>${i === bi ? ' <span style="color:var(--n);font-weight:600">record</span>' : ''}<br><small>${esc(x.d)}${x.ang !== '' && x.ang != null ? ' · fermo a ' + esc(x.ang) + '°' : ''}</small>${x.chg ? '<br>' + esc(x.chg) : ''}${x.note ? '<br><small>' + esc(x.note) + '</small>' : ''}</div>
    <button data-del="${i}">Togli</button><div class="bar"><i style="width:${max ? x.sec / max * 100 : 0}%"></i></div></li>`).join('')
    : '<li><div>Ancora nessuna prova. Dai una spinta alla ruota, premi Via! e poi Stop quando si ferma.</div></li>';
  $('badges').innerHTML = BADGES.map(b => `<div class="${b[2](diary) ? 'on' : ''}"><b>★</b><strong>${b[0]}</strong><br>${b[1]}</div>`).join('');
}
$('dlist').onclick = e => {
  const b = e.target.closest('button[data-del]'); if (!b) return;
  if (b.dataset.sure) { diary.splice(+b.dataset.del, 1); saveD(); drawD(); }
  else { b.dataset.sure = 1; b.textContent = 'Sicuro?'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = 'Togli'; } }, 3000); }
};
let swT = null, swRaf = 0;
const swShow = t => $('swo').textContent = (Math.round(t * 10) / 10).toFixed(1).replace('.', ',') + ' s';
$('swb').onclick = () => {
  if (swT === null) {
    swT = performance.now(); $('swb').textContent = 'Stop';
    const tick = () => { if (swT === null) return; swShow((performance.now() - swT) / 1000); swRaf = requestAnimationFrame(tick); };
    tick();
  } else {
    const t = (performance.now() - swT) / 1000; swT = null; cancelAnimationFrame(swRaf);
    swShow(t); $('dsec').value = (Math.round(t * 10) / 10); $('swb').textContent = 'Via!';
  }
};
$('dform').onsubmit = e => {
  e.preventDefault();
  const sec = parseFloat(String($('dsec').value).replace(',', '.'));
  if (!(sec >= 0)) { $('dsec').focus(); $('dsec').placeholder = 'Scrivi i secondi o usa il cronometro'; return; }
  const before = Math.max(0, ...diary.map(x => x.sec));
  diary.push({d: new Date().toLocaleDateString('it-IT', {day:'numeric', month:'long', year:'numeric'}), sec, chg: $('dchg').value.trim(), ang: $('dang').value, note: $('dnote').value.trim()});
  saveD(); drawD();
  for (const id of ['dsec', 'dchg', 'dang', 'dnote']) $(id).value = ''; swShow(0);
  if (diary.length > 1 && sec > before && !matchMedia('(prefers-reduced-motion: reduce)').matches) { $('drec').animate?.([{transform:'scale(1.25)'}, {transform:'scale(1)'}], {duration: 600}); }
};
addEventListener('claude:export', e => e.detail.setRows('#dlist', diary.map((x, i) => ({Prova: i + 1, Data: x.d, Secondi: x.sec, Modifica: x.chg, Angolo: x.ang, Note: x.note}))));
drawD();

/* ---------- projects ---------- */
$('pj').innerHTML = PROJ.map(p => `<article><h3>${esc(p.t)}</h3><p>${esc(p.p)}</p><p class="mat"><b>Serve:</b> ${esc(p.m)}</p></article>`).join('');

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
const PAGES = [['storia', 'La storia'], ['catalogo', 'Il catalogo'], ['officina', 'Officina 3D'], ['banco', 'Banco di prova'], ['regole', 'Le regole'], ['diario', 'Il diario della ruota'], ['progetti', 'Progetti che girano']];
PAGES.forEach(([id], i) => {
  const nx = PAGES[i + 1], d = document.createElement('div'); d.className = 'nextp';
  d.innerHTML = nx ? `<a href="#${nx[0]}">Avanti: ${nx[1]} →</a>` : '<a href="#">Torna all\'inizio</a>';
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
