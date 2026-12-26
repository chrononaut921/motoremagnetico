{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- home: esperimento del giorno ---------- */
{
  const d = new Date(), i = (d.getFullYear() * 400 + d.getMonth() * 31 + d.getDate()) % SEGRETI.length, g = SEGRETI[i];
  $('dayexp').innerHTML = `<span class="lab">La scoperta di oggi</span><b>${esc(g.t)}</b><span>${esc(g.w)}</span><p style="margin:10px 0 0"><a href="#segreti">Esplora il fenomeno</a></p>`;
  $('dayexp').querySelector('a').addEventListener('click',()=>setTimeout(()=>{
    const el=$('study'+i); el.classList.add('lit'); el.scrollIntoView({block:'center'});
    setTimeout(()=>el.classList.remove('lit'),4000);
  },80));
  document.querySelector('.feat[data-proj]').addEventListener('click', () => setTimeout(() => openProj('curie'), 60));
}

/* ---------- archivio ---------- */
let afam = 'all', aview = 'cards';
function goBtn(m) {
  if (!m) return '';
  const [k, id] = m.split(':');
  return `<button data-go="${k}" data-id="${id}">${k === '3d' ? 'Esplora in officina' : 'Prova al banco'}</button>`;
}
function drawArch() {
  const list = ARCH.filter(e => afam === 'all' || e.f === afam).sort((a, b) => a.k - b.k);
  if (aview === 'cards') {
    $('arch').innerHTML = `<div class="agrid">${list.map(e => `<article class="ac" data-machine="${storyItem(e).id}" style="--k:${STATI[e.st][1]}">
      <div class="cm"><span>${esc(e.y)}</span><span>${FAM[e.f][0]}</span></div>
      <h3>${esc(e.n)}</h3><div class="cw">${esc(e.w)}</div>${fotoFor(storyItem(e).id)}${catalogFigure(storyItem(e).id)}
      <p class="int">${esc(e.int)}</p>
      <dl><dt>Cosa la rende interessante</dt><dd>${esc(e.ing)}</dd><dt>Il problema tecnico da risolvere</dt><dd>${esc(e.prob)}</dd><dt class="p">Cosa puoi provare in officina</dt><dd>${esc(e.off)}</dd></dl>
      <div class="ft"><span class="stt"><i></i>${storyState(e)}</span>${goBtn(e.m)}</div>${storyLinks(e)}</article>`).join('')}</div>`;
  } else {
    $('arch').innerHTML = `<ol class="tline">${list.map(e => `<li><div class="yr">${esc(e.y)}</div><b>${esc(e.n)}</b><p>${esc(e.int)}</p>${goBtn(e.m)}</li>`).join('')}</ol>`;
  }
}
$('cfam').innerHTML = `<button class="on" data-f="all" aria-pressed="true">Tutte</button>` + Object.entries(FAM).map(([k, v]) => `<button data-f="${k}" aria-pressed="false">${v[0]}</button>`).join('');
$('cfam').onclick = e => { const b = e.target.closest('button'); if (!b) return; afam = b.dataset.f; for (const x of $('cfam').children) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); } $('cfd').textContent = afam === 'all' ? '' : FAM[afam][1]; drawArch(); };
for (const [id, v] of [['vcards', 'cards'], ['vline', 'line']]) $(id).onclick = () => {
  $('vcards').classList.toggle('on', v === 'cards'); $('vline').classList.toggle('on', v === 'line');
  $('vcards').setAttribute('aria-pressed', v === 'cards'); $('vline').setAttribute('aria-pressed', v === 'line');
  $('vcd').hidden = v !== 'cards'; $('vtl').hidden = v !== 'line';
};
/* il racconto */
const KC = {mag:'var(--n)', ele:'var(--cu)', alt:'var(--s)', old:'var(--mut)'};
const KN = {mag:'solo magneti', ele:'magneti + elettricità', alt:'altre energie', old:'antenati'};
function drawTL(f) {
  $('tl').innerHTML = TL.filter(e => f === 'all' || e.k === f).map(e => {
    let lk = '';
    if (e.m) { const [kind, id] = e.m.split(':'); lk = `<div class="lk"><button data-go="${kind}" data-id="${id}">${kind === '3d' ? 'Esplora in officina' : 'Prova al banco'}</button></div>`; }
    return `<li style="--k:${KC[e.k]}"><div class="yr">${esc(e.y)}</div><h3>${esc(e.n)}<span class="tag">${KN[e.k]}</span></h3><div class="who">${esc(e.w)}</div>
    <div class="storyPlate">${fotoFor(storyItem(e).id) || catalogFigure(storyItem(e).id)}</div><div class="cols"><div><b>La promessa</b>${esc(e.c)}</div><div><b>Come doveva funzionare</b>${esc(e.i)}</div><div><b>Cosa è successo</b>${esc(e.o)}</div></div>${lk}${storyLinks(e)}</li>`;
  }).join('');
}
$('flt').onclick = e => { const b = e.target.closest('button'); if (!b) return; for (const x of $('flt').children) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); } drawTL(b.dataset.f); };
$('tl').onclick = e => {
  const b = e.target.closest('button[data-go]'); if (!b) return;
  if (b.dataset.go === '3d') { window.SHOP?.show(b.dataset.id); location.hash = 'officina'; }
  else { window.BENCH?.preset(b.dataset.id); location.hash = 'banco'; }
};
drawTL('all'); $('thumbHome').innerHTML=plate('johnson');
addEventListener('claude:export', e => e.detail.setRows('#tl', TL.map(x => ({Anno:x.y, Nome:x.n, Chi:x.w, Promessa:x.c, Idea:x.i, Esito:x.o}))));
$('arch').onclick = e => {
  const b = e.target.closest('button[data-go]'); if (!b) return;
  if (b.dataset.go === '3d') { window.SHOP?.show(b.dataset.id); location.hash = 'officina'; }
  else { window.BENCH?.preset(b.dataset.id); location.hash = 'banco'; }
};
$('trk').innerHTML = TRUCCHI.map(t => `<li><b>${esc(t.n)} · ${esc(t.y)}</b><span>${esc(t.t)}</span><em>${esc(t.l)}</em></li>`).join('');
drawArch();
addEventListener('claude:export', e => e.detail.setRows('#arch', ARCH.map(x => ({Anno:x.y, Nome:x.n, Chi:x.w, Intuizione:x.int, Interessante:x.ing, Problema:x.prob, 'In officina':x.off}))));

/* ---------- segreti ---------- */
window.renderStudies(); window.startIron(); window.startHills();
window.openWorkshop=openProj;
/* ---------- progetti ---------- */
const DIFF = ['Tutti', 'Facile', 'Media', 'Impegnativa'];
let pdiff = 'Tutti';
function drawProj() {
  $('pfil').innerHTML = DIFF.map(d => `<button data-d="${d}" class="${d === pdiff ? 'on' : ''}" aria-pressed="${d === pdiff}">${d}</button>`).join('');
  $('plist2').innerHTML = PROGETTI.filter(p => pdiff === 'Tutti' || p.d === pdiff).map(p => `<details class="pc" id="pj-${p.id}"><summary><b>${esc(p.t)}</b><span class="tg"><b>${esc(p.d)}</b>${esc(p.tm)}</span><span class="sb">${esc(p.sub)}</span></summary>
    <div class="pb">${plate(({impulsi:'impulse',ingranaggi:'gear',levita:'diamag',omopolare:'homo'})[p.id]||p.id)}<p class="why">${esc(p.why)}</p>
    <div><h4>Materiali</h4><ul>${p.mat.map(x => `<li>${esc(x)}</li>`).join('')}</ul><h4 style="margin-top:12px">Misure</h4><p style="margin:0;font-size:15.5px">${esc(p.mis)}</p></div>
    <div><h4>Come si costruisce</h4><ol>${p.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>
    <div style="grid-column:1/-1"><h4>Da qui puoi modificarlo</h4><ul>${p.var.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
    <p class="att"><b>Attenzione:</b> ${esc(p.att)}</p></div></details>`).join('');
}
$('pfil').onclick = e => { const b = e.target.closest('button'); if (!b) return; pdiff = b.dataset.d; drawProj(); };
function openProj(id) { pdiff = 'Tutti'; drawProj(); const d = $('pj-' + id); if (d) { d.open = true; d.scrollIntoView({block:'start'}); } }
drawProj();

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
const PAGES = [['storia', 'La storia'], ['banco', 'Banco di prova'], ['segreti', 'I segreti del magnetismo'], ['officina', 'Officina'], ['energia','Energia libera']];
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
(()=>{
 const lens=document.getElementById('lens');
 const selector='.ac .plate, .storyPlate .plate, .subject .plate, .pb .plate';
 function mark(){
  for(const svg of document.querySelectorAll(selector)){
   if(svg.parentNode.classList.contains('largeView'))continue;
   const b=document.createElement('button');b.type='button'; b.className='largeView'; b.setAttribute('aria-label','Ingrandisci lo schema');
   svg.replaceWith(b); b.append(svg);
  }
 }
 mark();
 for(const id of ['plist2','arch','tl'])new MutationObserver(mark).observe(document.getElementById(id),{childList:true});
 document.addEventListener('click',e=>{
   const b=e.target.closest('.largeView,[data-enlarge]');if(!b)return;
   const card=b.closest('article,.pc,.entry,li');
   const title=card.querySelector('h4,h3,summary b')?.textContent;
   document.getElementById('lname').textContent=card.querySelector('h3')?.firstChild?.textContent||title||'Schema';
   document.getElementById('lplate').replaceChildren(card.querySelector('.plate').cloneNode(true));
   document.getElementById('lnote').textContent=card.querySelector('.emore p,.int,.why,.thinking,.cols div:nth-child(2)')?.lastChild?.textContent||'';
   lens.showModal();
 });
 document.getElementById('lclose').onclick=()=>lens.close();
 lens.onclick=e=>{if(e.target===lens)lens.close()};
})();
