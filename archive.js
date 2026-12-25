(()=>{
 const $=id=>document.getElementById(id);
 const cats={m:'Magneti permanenti',i:'Bobine e generatori',g:'Gravità e meccanismi',e:'Ambiente e vuoto',a:'Acqua e carburanti',t:'Calore e reazioni',s:'Spinta e levitazione',r:'Per confronto'};
 const evidence={h:'Progetto storico o teorico',p:'Documento tecnico',u:'Guadagno non verificato',n:'Esito negativo',c:'Tesi contestata o ritirata',f:'Trucco documentato',r:'Fonte identificata'};
 const tlIds=[1,2,3,27,28,4,7,9,11,13,14,17,19,18,22,21,23,26];
 const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
 const aliases={1:'Bhaskara',2:'Peregrinus',6:'Thomas Henry',9:'Methernitha Testatica',10:'homopolar',12:'Newman energy machine',14:'SG school girl',15:'VTA',16:'RLG',18:'V-gate overunity',19:'Stan water car HHO',21:'Brady',22:'Motionless Electromagnetic Generator',24:'regenerative acceleration',26:'Yildiz',27:'Orffyreus',33:'Honnecourt',34:'Mariano di Jacopo',38:'Campani',45:'Clem engine',49:'Pons Fleischmann LENR cold fusion',50:'LENR cold fusion',51:'SunCell hydrino',52:'Joseph Papp noble gas',54:'oxyhydrogen hydrogen',58:'Dingle',62:'Biefeld Brown lifters',71:'Takahashi',89:'Atmos',95:'thermomagnetic',103:'sonofusion bubble fusion',104:'ZPE zero point energy',105:'ZPE zero point energy',106:'Auftriebskraftwerk GAIA'};
 const mirror=new Set([5,6,9,10,15,30,45,51,55,58,68,78,79,80,106]);
 const labels={12:'Rapporto NBS',18:'Analisi del percorso',19:'Verifica di PolitiFact',23:'Verdetto riportato da The Irish Times',26:'Intervista a Jorge Duarte',28:'National Endowment for the Humanities',30:'Rettifica del blog',41:'Relazione al Congresso USA',49:'Studio su Nature',50:'Analisi del rapporto 2013',54:'Accordo FTC',62:'Prove TU Dresden',63:'Prove TU Dresden',64:'Prove TU Dresden',71:'Rianalisi TU Eindhoven',103:'Resoconto su Nature',106:'Documento di parte'};
 const provider=(u,id,j)=>{
   const host=new URL(u).hostname.replace(/^www\./,'');
   if(host==='patents.google.com')return 'Brevetti · '+u.split('/')[4];
   if(!j&&labels[id])return labels[id];
   if(host==='mostre.museogalileo.it')return 'Museo Galileo';
   if([7,16,42,44].includes(id)&&!j)return 'Sito del progetto';
   if(!j&&[6,78,79,80].includes(id))return 'Copia del documento';
   if(!j&&mirror.has(id))return 'Resoconto · '+host;
   return host;
 };
 const refs=x=>x.links.map((u,j)=>`<a href="${u}" rel="noopener noreferrer" target="_blank">${provider(u,x.id,j)}</a>`).join(' ');
 const refCard=(x)=>`<div class="clinks">${refs(x)}</div>`;
 window.storyItem=e=>CATALOG[TL.includes(e)?tlIds[TL.indexOf(e)]-1:ARCH.indexOf(e)];
 window.storyLinks=e=>refCard(window.storyItem(e));
 window.storyState=e=>evidence[window.storyItem(e).state];
 const opts=(el,obj)=>Object.entries(obj).forEach(([k,v])=>el.add(new Option(v,k)));
 const fam=$('efam'),proof=$('eproof'),query=$('ecerca'),sort=$('esort');
 opts(fam,cats); opts(proof,evidence);
 let pick='';
 function render(){
  const q=clean(query.value);
  const items=CATALOG.filter(x=>(!fam.value||fam.value===x.cat)&&(!proof.value||x.state===proof.value)&&(!pick||({issues:'ncf'.includes(x.state),hidden:x.state==='f',motor:'mi'.includes(x.cat),real:x.cat==='r'})[pick])&&clean([x.name,x.note,aliases[x.id]||'',cats[x.cat],...x.links].join(' ')).includes(q));
  const az=(a,b)=>a.name.localeCompare(b.name,'it');
  const rank=(obj,key)=>(a,b)=>Object.keys(obj).indexOf(a[key])-Object.keys(obj).indexOf(b[key])||az(a,b);
  items.sort(sort.value==='name'?az:sort.value==='family'?rank(cats,'cat'):rank(evidence,'state'));
  $('estat').textContent=items.length+' di '+CATALOG.length+' schede';
  for(const b of document.querySelectorAll('[data-pick]'))b.setAttribute('aria-pressed',String(pick===b.dataset.pick));
  $('elist').innerHTML=items.map(x=>`<details class="entry"><summary>
  <div class="mini" aria-hidden="true">${catalogFigure(x.id)}</div>
  <div><small>${cats[x.cat]}</small><b>${x.name}</b><span data-state="${x.state}">${evidence[x.state]}</span></div></summary>
  <div class="emore">${fotoFor(x.id)}<button data-enlarge type="button">Ingrandisci lo schema</button><p>${x.note}</p>${refCard(x)}
  ${x.id<=26?'<button data-archive="'+x.id+'">Scheda dell’officina</button>':''}
  ${[10,16,76].includes(x.id)?'<a href="#segreti">Prova il disco di Faraday</a>':''}</div></details>`).join('') || '<p>Non ho trovato corrispondenze. Prova il cognome dell’inventore o azzera i filtri.</p>';
 }
 function reset(){pick='';fam.value=proof.value=query.value='';sort.value='family'}
 $('ereset').onclick=()=>{reset();render()};
 $('equick').onclick=e=>{const b=e.target.closest('[data-pick]');if(!b)return;pick=pick===b.dataset.pick?'':b.dataset.pick;fam.value=proof.value='';render()};
 for(const el of [fam,proof])el.onchange=()=>{pick='';render()};
 sort.onchange=query.oninput=render;
 $('elist').onclick=e=>{
  const b=e.target.closest('button[data-archive]');if(!b)return;
  location.hash='storia';
  $('vcards').click(); $('cfam').querySelector('[data-f="all"]').click();
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    const card=$('arch').querySelector('[data-machine="'+b.dataset.archive+'"]');
    card?.scrollIntoView({block:'start'});card?.classList.add('lit');setTimeout(()=>card?.classList.remove('lit'),2500);
  }));
 };
 render();
})();
