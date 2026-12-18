{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const FAM = {
  mag:['Solo calamite', 'Ruote e binari con calamite permanenti, senza fili.'],
  imp:['Motori a impulsi', 'Calamite più una bobina che dà un colpetto al momento giusto.'],
  gen:['Generatori "con più uscita"', 'Macchine elettriche che dichiarano di restituire più energia di quella che ricevono.'],
  fer:['Senza parti in movimento', 'Bobine, nuclei e calamite fermi: tutto avverrebbe nei campi.'],
  rad:['Energia "radiante"', 'Energia presa dall\'aria, dalla terra o dallo spazio.'],
  omo:['Dischi omopolari', 'Un disco di rame che gira tra calamite: fisica vera, con promesse in più.'],
  alt:['Altre macchine', 'Pesi, acqua, etere: le cugine dei motori magnetici.']
};
const ST = {
  ok:['Funziona, ma non dà energia gratis', 'var(--s)'],
  nc:['Testata: non confermata', 'var(--mut)'],
  nv:['Mai misurata in modo indipendente', 'var(--cu)'],
  hx:['Trucco scoperto', 'var(--n)']
};

window.CAT = [
// solo calamite
{f:'mag',s:'nc',y:'1269',n:'Ruota di Peregrinus',w:'Pietro Peregrino di Maricourt',c:'Una ruota con denti di ferro che una calamita avrebbe fatto girare per sempre.',i:'La calamita attira il dente vicino, poi quello dopo.',v:'Per quello che sappiamo delle calamite si ferma col dente incollato alla calamita. Nessuna ruota funzionante è documentata.',m:'bench:single'},
{f:'mag',s:'nc',y:'1648',n:'Rampa di Wilkins',w:'John Wilkins, Inghilterra',c:'Una pallina sale verso una calamita, cade da un buco e ricomincia.',i:'La calamita tira su, la gravità riporta giù.',v:'Wilkins stesso spiegò il problema: se la calamita tira abbastanza da far salire la pallina, non la lascia cadere nel buco.',m:'3d:wilkins'},
{f:'mag',s:'nv',y:'1946',n:'Generatore di Searl (SEG)',w:'John Searl, Inghilterra',c:'Rulli magnetici che girano da soli attorno a un anello, producono corrente e fanno levitare l\'apparecchio.',i:'Rulli e anelli magnetizzati "in modo speciale".',v:'Il 1946 è la data indicata dallo stesso Searl. Non risultano misure indipendenti pubblicate.',m:'3d:searl'},
{f:'mag',s:'nv',y:'1979',n:'Motore di Howard Johnson',w:'Howard Johnson, brevetto US 4,151,431',c:'Un\'armatura a banana che corre da sola su un binario di calamite.',i:'Forma e spaziatura delle calamite darebbero una spinta sempre in avanti.',v:'Il brevetto è vero; non risultano prove indipendenti di funzionamento autonomo, e le repliche documentate si fermano.',m:'3d:johnson'},
{f:'mag',s:'ok',y:'anni \'90',n:'Rampa SMOT e V-gate',w:'Greg Watson, poi molti costruttori in rete',c:'Una pallina sale una rampa di calamite: chiudi il giro e hai il moto perpetuo.',i:'Calamite sempre più vicine danno una spinta continua in avanti.',v:'La pallina sale davvero. Ma da qualche parte del giro c\'è un tratto che costa quanto si guadagna, e nessuno ha mostrato il giro chiuso in modo verificabile.',m:'bench:vgate'},
{f:'mag',s:'nv',y:'2002',n:'Perendev',w:'Mike Brady, Sudafrica e Germania',c:'Un motore domestico da 20 kW a sole calamite, venduto in prevendita.',i:'Dischi con calamite inclinate dentro anelli di calamite inclinate.',v:'Nel 2010 la vicenda finì in un procedimento giudiziario in Germania. Nessuna prova indipendente di funzionamento autonomo.',m:'3d:perendev'},
{f:'mag',s:'nc',y:'2006',n:'Orbo di Steorn',w:'Steorn, Dublino',c:'Una pagina sull\'Economist sfidava gli scienziati: "produciamo energia libera".',i:'Calamite che "si comportano diversamente nel tempo".',v:'Nel 2009 la giuria di 22 scienziati scelta dalla stessa Steorn concluse all\'unanimità che non era stata mostrata produzione di energia.'},
{f:'mag',s:'nv',y:'2009',n:'Motore di Yildiz',w:'Muammer Yildiz, Turchia',c:'Un motore a sole calamite che fa girare un ventilatore, mostrato all\'università di Delft.',i:'Tamburi di calamite uno dentro l\'altro; l\'interno non è mai stato pubblicato.',v:'Le dimostrazioni sono durate ore, non giorni. Un test di 30 giorni previsto nel 2013 non si fece.'},
{f:'mag',s:'hx',y:'2009',n:'Motore di "Mylow"',w:'Un utente di YouTube',c:'Una replica del motore di Johnson che gira da sola per ore, con video in diretta.',i:'Calamite sul bordo di un piatto di alluminio e un ferro di cavallo fisso.',v:'Dopo qualche settimana, analizzando i video, si scoprì un filo da pesca nascosto che faceva girare il piatto.'},
{f:'mag',s:'hx',y:'oggi',n:'Le ruote dei video in rete',w:'Molti autori, spesso anonimi',c:'Ruote, ventole e generatori "a calamite" che girano da soli in video di pochi minuti.',i:'Variazioni di Perendev, Johnson e V-gate.',v:'Quelli che sono stati indagati nascondevano un motore, una pila, un filo o aria compressa: in un caso l\'autore stesso ammise di soffiare aria fuori dall\'inquadratura.'},
// impulsi
{f:'imp',s:'nv',y:'anni \'70',n:'Motore EMA di Edwin Gray',w:'Edwin V. Gray, California. Brevetto US 3,890,548',c:'Un motore da 80 cavalli che va con quattro batterie e intanto le ricarica.',i:'Scariche ad alta tensione da condensatori in bobine affacciate a calamite.',v:'Raccolse molti investitori privati. Le prove citate furono fatte dall\'inventore e dai suoi soci; non risultano misure indipendenti.'},
{f:'imp',s:'nc',y:'1979',n:'Energy Machine di Newman',w:'Joseph Newman, USA',c:'Un motore a corrente continua che restituisce più energia meccanica di quella elettrica che riceve.',i:'Bobine enormi con migliaia di metri di rame e un commutatore meccanico.',v:'L\'ufficio brevetti lo respinse come moto perpetuo. Nel 1986 il National Bureau of Standards lo misurò per due mesi: in ogni condizione l\'energia entrante superava quella uscente.'},
{f:'imp',s:'ok',y:'anni \'80',n:'Motore di Adams',w:'Robert Adams, Nuova Zelanda',c:'Un motore a impulsi con efficienza oltre il 100%.',i:'Bobine accese al momento giusto spingono un rotore di calamite.',v:'È un vero motore a impulsi e gira bene. Non risultano misure indipendenti oltre il 100%.'},
{f:'imp',s:'ok',y:'anni \'80',n:'Motore di Bedini',w:'John Bedini, USA',c:'Un motore che ricarica una seconda batteria più di quanto scarichi la prima.',i:'Un transistor accende la bobina a ogni calamita; il picco allo spegnimento va alla seconda batteria.',v:'Funziona ed è bellissimo da costruire. Le batterie cambiano tensione da sole a riposo, perciò servono misure accurate; non risulta un guadagno netto dimostrato.',m:'3d:bedini'},
{f:'imp',s:'ok',y:'1988',n:'Ruota di Minato',w:'Kohei Minato, Giappone. Brevetto US 5,594,289',c:'Motori per ventilatori e condizionatori con efficienza altissima.',i:'Calamite inclinate e un colpetto di bobina solo dove la ruota si fermerebbe.',v:'Un motore elettrico furbo: senza corrente si ferma. Non risultano misure indipendenti di efficienza oltre i motori normali.',m:'3d:minato'},
{f:'imp',s:'nv',y:'2001',n:'Lutec 1000',w:'John Christie e Lou Brits, Australia',c:'Un generatore domestico che produce più di quanto consuma e vende la corrente in più alla rete.',i:'Calamite sul rotore e bobine accese per un istante, così la repulsione non frena.',v:'Annunciato più volte come "in vendita tra un anno o due", non è mai arrivato sul mercato. Non risultano misure indipendenti ripetute.'},
// generatori / fermi
{f:'gen',s:'nv',y:'2007',n:'ReGenX (Perepiteia)',w:'Thane Heins, Canada',c:'Un generatore che accelera invece di frenare quando gli si attacca un carico.',i:'Bobine disposte in modo che il campo indotto spinga invece di opporsi.',v:'Heins stesso ha detto di non essere sicuro che produca davvero energia. Non risultano misure indipendenti di guadagno netto.'},
{f:'fer',s:'nv',y:'anni \'80',n:'VTA di Floyd Sweet',w:'Floyd Sweet, USA',c:'Un blocco di calamite e bobine che produce corrente senza muoversi.',i:'Calamite "condizionate" con impulsi, avvolte in bobine.',v:'Molti hanno provato a replicarlo con disegni diversi tra loro. Non risultano misure indipendenti pubblicate.'},
{f:'fer',s:'nv',y:'2002',n:'MEG di Bearden',w:'Tom Bearden e altri, brevetto US 6,362,718',c:'Un generatore senza parti mobili che prende energia "dal vuoto".',i:'Una calamita e bobine su un nucleo che commutano il percorso del flusso.',v:'Il brevetto fu concesso, ma la concessione non certifica il rendimento. Non risultano repliche indipendenti con guadagno.'},
{f:'fer',s:'nv',y:'2008',n:'Generatore di Kapanadze',w:'Tariel Kapanadze, Georgia',c:'Un generatore da 5 kW e oltre che si alimenta da solo, mostrato in video.',i:'Bobine risonanti alla Tesla, collegate a terra.',v:'Esistono video e una domanda di brevetto, ma non risultano misure indipendenti pubblicate.'},
// radianti
{f:'rad',s:'hx',y:'1872',n:'Motore di Keely',w:'John Keely, Filadelfia',c:'Un motore a "forza eterica" alimentato dalle vibrazioni.',i:'Risonanze che libererebbero l\'energia dell\'etere.',v:'Dopo la sua morte furono trovati tubi nascosti nel pavimento e un serbatoio di aria compressa in cantina.'},
{f:'rad',s:'ok',y:'1901',n:'Energia radiante di Tesla',w:'Nikola Tesla, brevetto US 685,957',c:'Che Tesla avesse una fonte di energia gratuita, poi soppressa.',i:'Una piastra collegata a un condensatore che si carica con luce e radiazioni.',v:'Il principio raccoglie energia vera ma pochissima. Tesla non costruì mai un motore a sole calamite.'},
{f:'rad',s:'hx',y:'1919',n:'Bobina di Hubbard',w:'Alfred M. Hubbard, Seattle, 19 anni',c:'Un "generatore atmosferico" che prende corrente dall\'aria; fece girare una barca sul lago Union.',i:'Una bobina attorno a un nucleo magnetico, senza parti mobili.',v:'Secondo la Washington State Library, c\'era un piccolo componente segreto di cui l\'inventore non parlò alla stampa.'},
{f:'rad',s:'nv',y:'1928',n:'Motore senza combustibile di Hendershot',w:'Lester Hendershot, Pennsylvania',c:'Un motore che girava sfruttando il campo magnetico terrestre; finì in prima pagina.',i:'Bobine e calamite che "catturano" il magnetismo della Terra.',v:'Ebbe molta attenzione per qualche settimana; Tesla stesso si disse molto scettico. Nessuna misura indipendente.'},
{f:'rad',s:'nv',y:'anni \'30',n:'Dispositivo radiante di Moray',w:'Thomas Henry Moray, Salt Lake City',c:'Un apparecchio da migliaia di watt che prende energia "dal cosmo".',i:'Valvole speciali e circuiti accordati come una radio.',v:'Fu mostrato a molti visitatori, ma il brevetto per questo apparecchio non fu mai concesso e non risultano misure indipendenti. Moray accusò un funzionario di averlo distrutto.'},
// omopolari
{f:'omo',s:'nc',y:'1978',n:'N-machine di DePalma',w:'Bruce DePalma, USA',c:'Un disco di rame tra calamite che darebbe cinque volte l\'energia spesa.',i:'Il disco di Faraday, ma con il magnete che gira insieme al disco.',v:'Il generatore di Faraday è fisica vera. Misurando con cura (prova di Robert Kincheloe) l\'uscita non superava l\'ingresso.'},
{f:'omo',s:'nv',y:'anni \'80',n:'Generatore di Tewari',w:'Paramahamsa Tewari, India',c:'Un generatore omopolare, poi un generatore "senza reazione", con efficienza fino a più del doppio.',i:'Eliminare la frenata che ogni generatore sente quando produce corrente.',v:'Le misure sono quelle dell\'inventore e dei suoi sostenitori; non risultano repliche indipendenti pubblicate.'},
// altro
{f:'alt',s:'hx',y:'1712',n:'Ruota di Bessler',w:'Johann Bessler, Germania',c:'Una grande ruota chiusa che girava per settimane in una stanza sigillata.',i:'Mai rivelato.',v:'Una sua domestica lo accusò di farla girare a mano dalla stanza accanto. Bessler distrusse la ruota.'},
{f:'alt',s:'nv',y:'anni \'70',n:'Testatika',w:'Comunità Methernitha, Svizzera',c:'Una macchina elettrostatica che darebbe kilowatt per sempre.',i:'Basata sulla macchina di Wimshurst.',v:'Mostrata solo a visitatori scelti; nessuna misura indipendente pubblicata.'},
{f:'alt',s:'nc',y:'anni \'90',n:'L\'auto ad acqua di Meyer',w:'Stanley Meyer, Ohio',c:'Un\'auto che va ad acqua spezzandola quasi gratis.',i:'Corrente pulsata "a risonanza" sull\'acqua.',v:'Nel 1996 un tribunale dell\'Ohio gli ordinò di restituire i soldi a due investitori che lo avevano accusato di frode.'}
];

let fam = 'all', sts = new Set(), q = '';
function view() {
  const list = CAT.filter(e => (fam === 'all' || e.f === fam) && (!sts.size || sts.has(e.s)) &&
    (!q || (e.n + ' ' + e.w + ' ' + e.c).toLowerCase().includes(q)));
  $('ccount').textContent = list.length + (list.length === 1 ? ' macchina' : ' macchine');
  $('cgrid').innerHTML = list.map(e => {
    let lk = '';
    if (e.m) { const [k, id] = e.m.split(':'); lk = `<button data-go="${k}" data-id="${id}">${k === '3d' ? 'Apri in 3D' : 'Prova al banco'}</button>`; }
    return `<article class="cc" style="--k:${ST[e.s][1]}"><div class="cm"><span>${esc(e.y)}</span><span>${FAM[e.f][0]}</span></div>
      <h3>${esc(e.n)}</h3><div class="cw">${esc(e.w)}</div><div class="cs">${ST[e.s][0]}</div>
      <p><b>Prometteva</b>${esc(e.c)}</p><p><b>L'idea</b>${esc(e.i)}</p><p><b>Cosa sappiamo</b>${esc(e.v)}</p>${lk}</article>`;
  }).join('') || '<p>Nessuna macchina con questi filtri.</p>';
}
$('cfam').innerHTML = `<button class="on" data-f="all" aria-pressed="true">Tutte le famiglie</button>` + Object.entries(FAM).map(([k, v]) => `<button data-f="${k}" aria-pressed="false">${v[0]}</button>`).join('');
$('csts').innerHTML = Object.entries(ST).map(([k, v]) => `<button data-s="${k}" aria-pressed="false" style="--k:${v[1]}"><i></i>${v[0]}</button>`).join('');
$('cfam').onclick = e => { const b = e.target.closest('button'); if (!b) return; fam = b.dataset.f; for (const x of $('cfam').children) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); } $('cfd').textContent = fam === 'all' ? '' : FAM[fam][1]; view(); };
$('csts').onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.s; sts.has(k) ? sts.delete(k) : sts.add(k); b.classList.toggle('on', sts.has(k)); b.setAttribute('aria-pressed', sts.has(k)); view(); };
$('cq').oninput = e => { q = e.target.value.trim().toLowerCase(); view(); };
$('cgrid').onclick = e => {
  const b = e.target.closest('button[data-go]'); if (!b) return;
  if (b.dataset.go === '3d') { window.SHOP?.show(b.dataset.id); location.hash = 'officina'; }
  else { window.BENCH?.preset(b.dataset.id); location.hash = 'banco'; }
};
// summary bars
const cnt = k => CAT.filter(e => e.s === k).length;
$('cbars').innerHTML = Object.entries(ST).map(([k, v]) => `<div class="cb"><span>${v[0]}</span><div><i style="width:${cnt(k) / CAT.length * 100}%;background:${v[1]}"></i></div><b>${cnt(k)}</b></div>`).join('');
addEventListener('claude:export', e => e.detail.setRows('#cgrid', CAT.map(x => ({Anno:x.y, Nome:x.n, Chi:x.w, Famiglia:FAM[x.f][0], Stato:ST[x.s][0], Prometteva:x.c, Idea:x.i, 'Cosa sappiamo':x.v}))));
view();
}
