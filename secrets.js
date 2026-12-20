window.STUDIES=[
{"g":"curie","t":"Cosa fa girare la ruota di Curie?","tag":"Calore e coppia","w":"Un punto del cerchio si scalda vicino al magnete e perde gran parte dell’attrazione. Sul lato freddo il richiamo resta forte. A creare la coppia è questa differenza tra i due lati.","ask":"Se acceleri troppo, il cerchio può tornare alla fiamma ancora caldo. Come cambierebbe la velocità di regime usando un filo più sottile?","u":"https://demoweb.physics.ucla.edu/content/30-curie-motor","proj":"curie"},
{"g":"diamag","t":"Come resta sospesa la grafite?","tag":"Levitazione","w":"La grafite pirolitica è diamagnetica. Su quattro magneti disposti a scacchiera la repulsione può equilibrare il peso di una lamina molto leggera.","ask":"La stabilità della lamina è interessante per le sospensioni. Da sola non risolve il problema di reggere un albero pesante e trasmettere coppia.","u":"https://www2.oberlin.edu/physics/catalog/demonstrations/em/diamagneticlevitation.html","proj":"levita"},
{"g":"halbach","t":"Dove conviene mettere il campo?","tag":"Rotore","w":"In una fila di Halbach ogni magnete è orientato a 90° rispetto al precedente. I campi si rinforzano da un lato e in buona parte si cancellano dall’altro.","ask":"Nel motore interessa il lato rivolto al traferro, lo spazio fra rotore e statore. Inverti il verso della sequenza. Quale lato diventa più intenso?","u":"https://ldrd-annual.llnl.gov/archives/ldrd-annual-2015/materials/compact","proj":"halbach"},
{"g":"yoke","t":"Quanto ferro serve dietro una calamita?","tag":"Circuito magnetico","w":"Lo statore offre al flusso magnetico una strada di ritorno. Una sezione troppo sottile può entrare in saturazione. A quel punto aumentare la corrente fa crescere il flusso molto meno di prima.","ask":"A traferro costante, confronta due spessori di ferro dolce. Se il secondo dà quasi la stessa forza, che vantaggio avresti a portarti dietro il suo peso?","u":"https://ntrs.nasa.gov/api/citations/19910013301/downloads/19910013301.pdf#page=51"},
{"g":"gear","t":"Quando slitta un ingranaggio senza denti?","tag":"Trasmissione","w":"Con otto poli alternati su una ruota e sedici sull’altra, a parità di passo, la prima compie due giri mentre la seconda ne fa uno. Vale finché restano agganciate magneticamente.","ask":"Aumenta la distanza tra le ruote mantenendo lo stesso carico. Il rapporto resta uguale fino a quando la coppia richiesta supera quella che riescono a trasmettere.","u":"https://labs.utdallas.edu/epl/files/2021/09/Magnetic-Gear-Dynamics-IEMDC-2019.pdf#page=1","proj":"ingranaggi"},
{"g":"lenz","t":"Perché il nucleo è fatto a fettine?","tag":"Frenatura e perdite","w":"Un campo variabile induce correnti nel metallo. Nel freno queste correnti sottraggono energia alla ruota. Nel ferro di un motore la stessa energia diventa calore indesiderato.","ask":"Le fessure interrompono i grandi percorsi di corrente nel disco. Nei motori, lamierini isolati tra loro riducono le correnti parassite lasciando al flusso magnetico il percorso necessario.","u":"https://ocw.mit.edu/courses/6-061-introduction-to-electric-power-systems-spring-2011/c26f6204e05bd4c47875a96452982b6f_MIT6_061S11_ch8.pdf#page=21","proj":"lenz"},
{"g":"homo","t":"Un generatore può fare da motore?","tag":"Conversione","w":"Nel disco di Faraday una corrente radiale, immersa in un campo perpendicolare al rame, produce una forza tangenziale. Fai il contrario e il disco in rotazione produce tensione fra asse e bordo.","ask":"Inverti mentalmente il campo. Ora inverti anche la corrente. Dopo due inversioni, in che verso gira il disco?","u":"https://commons.princeton.edu/josephhenry/faraday-motor/","proj":"omopolare"},
{"g":"earn","t":"Come si tiene un albero sospeso?","tag":"Cuscinetti magnetici","w":"Con soli magneti permanenti fissi e un rotore a magneti permanenti fermo, una posizione stabile lungo un asse può essere instabile lungo un altro. Nei cuscinetti attivi un sensore misura lo spostamento e la corrente lo corregge.","ask":"Una correzione troppo tardiva può aumentare l’oscillazione. Immagina un albero che ha già superato il centro mentre il comando lo spinge ancora nella vecchia direzione.","u":"https://objects.lib.uidaho.edu/etd/pdf/Wimer_idaho_0089M_10208.pdf#page=53"},
{"g":"pend","t":"Dove si fermerà il pendolo?","tag":"Dinamica caotica","w":"Sopra tre magneti il pendolo può terminare la corsa in tre zone diverse. Vicino al confine tra due zone di attrazione, partenze vicinissime possono avere esiti diversi.","ask":"È un esempio di sensibilità alle condizioni iniziali. Non permette di calcolare la coppia di una ruota.","u":"https://annex.exploratorium.edu/xref/exhibits/strange_attractor.html"},
{"g":"ferro","t":"Come fa un liquido a sigillare un albero?","tag":"Tenute rotanti","w":"Le punte del ferrofluido sono la parte spettacolare. In una tenuta magnetica, invece, il campo trattiene sottili anelli di liquido nello spazio fra l’albero e le parti fisse.","ask":"L’albero può ruotare mentre il liquido tiene separate due pressioni. Rimane l’attrito viscoso. Che cosa succede se il fluido diventa più denso?","u":"https://education.mrsec.wisc.edu/ferrofluids-background/"},
{"g":"fieldwire","t":"Come conti i giri a motore spento?","tag":"Sensore Wiegand","w":"Quando il campo supera una soglia, una parte della magnetizzazione del filo si inverte bruscamente. La bobina raccoglie un breve impulso anche se il magnete passa lentamente.","ask":"In un contatore progettato per questo scopo, l’impulso può fornire l’energia per aggiornare la memoria. L’albero si è mosso anche a quadro spento. Alla riaccensione, il conteggio è già aggiornato.","u":"https://pmc.ncbi.nlm.nih.gov/articles/PMC7412004/"},
{"g":"domains","t":"Perché il ferro crepita?","tag":"Effetto Barkhausen","w":"Anche se vari la corrente in modo continuo, le pareti tra regioni magnetizzate del ferro possono restare bloccate e poi spostarsi di colpo. Una bobina rileva questi piccoli salti di flusso.","ask":"Amplifica il segnale e senti degli scatti. Qui vedi al microscopio, in forma schematica, uno dei processi che contribuiscono all’isteresi del nucleo.","u":"https://maglabweb.magnet.fsu.edu/magnet-academy/watch-play/interactive-tutorials/barkhausen-effect/"},
{"g":"spin","t":"Perché un motore da 1.500 giri ne fa 1.440?","tag":"Motore asincrono","w":"A 50 Hz il campo di uno statore a quattro poli gira a 1.500 giri al minuto. Se il rotore gira a 1.440, il campo lo supera di 60 giri al minuto. Lo scorrimento è il 4%.","ask":"Proprio quella differenza induce corrente nella gabbia. Se il rotore raggiungesse esattamente il campo in regime stabile, verrebbe meno la coppia di induzione. Ecco perché sotto carico rimane indietro.","u":"https://weh.maritime.edu/stcw/2018/courses/images/EN-3111L-lab_manual.pdf#page=55"},
{"g":"balance","t":"Perché undici può battere dodici?","tag":"Coppia di impuntamento","w":"Con dodici magneti contro dodici, i picchi di coppia dei diversi magneti possono arrivare insieme. Con undici contro dodici si distribuiscono lungo il giro.","ask":"Un picco minore rende più facile superare certi punti. La potenza utile è un’altra misura. Prova entrambe le configurazioni nella ruota in apertura.","u":"https://digicoll.lib.berkeley.edu/nanna/record/269522/files/EECS-2022-197.pdf?registerDownload=1&version=1&withMetadata=0&withWatermark=0#page=35"}
];
window.STUDIES.forEach((g,i)=>{g.p=SEGRETI[i]?.p||''});
window.SEGRETI=window.STUDIES;
window.renderStudies=function(){
 const $=id=>document.getElementById(id);
 const groups=[['Dalla rotazione alla corrente','Coppia, rotore, statore e trasmissione.',[13,2,12,6,0,4]],['Che cosa succede nel ferro?','Percorsi del flusso, riscaldamento e piccoli salti di magnetizzazione.',[3,5,11]],['Attorno all’albero','Tre problemi di una macchina reale. Sostenere l’albero, sigillarlo e contarne i giri.',[7,9,10]],['Per pura curiosità','Due fenomeni che vale la pena vedere anche senza un motore.',[1,8]]];
 const html=groups.map(([heading,sub,ids],ix)=>`<section class="subject" id="sg${ix}"><h3>${heading}</h3><p>${sub}</p><div class="rules">${ids.map(i=>{
 const g=STUDIES[i];
 const link=g.proj?`<a href="#officina" data-open-project="${g.proj}">Progetto in officina</a>`:g.g==='balance'?'<a href="#">Prova sulla ruota</a>':'';
 return `<article id="study${i}"><span class="topic">${g.tag}</span><h4>${g.t}</h4>${plate(({balance:'stagger',lenz:'laminations'})[g.g]||g.g)}<p>${g.w}</p><p class="thinking">${g.ask}</p>
 ${g.p?'<details><summary>Una prova da fare</summary><p>'+g.p+'</p></details>':''}
 <div class="clinks">${link}<a target="_blank" rel="noopener noreferrer" href="${g.u}">Approfondisci</a></div></article>`;
 }).join('')}</div></section>`).join('');
 $('rules').innerHTML=html;
 $('rules').onclick=e=>{const b=e.target.closest('[data-open-project]');if(b)setTimeout(()=>window.openWorkshop(b.dataset.openProject),90)};
 document.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>$(b.dataset.jump).scrollIntoView({block:'start'}));
};
window.startIron=()=>{
 const $=id=>document.getElementById(id);
 let hard=false;
 function point(i){
  const h= i<=200 ? 1-i/100 : i/100-3;
  const b=Math.tanh(3.2*(h+(i<200?1:-1)*(hard?.48:.12)*(1-h*h)));
  return [240+185*h,161-107*b,h,b];
 }
 function draw(){
  const phase=Number($('phase').value);
  const [x,y,h,b]=point(phase);
  const path=Array.from({length:401},(_,i)=>point(i).slice(0,2).map(x=>x.toFixed(2)).join(' '));
  const grid=Array.from({length:9},(_,i)=>'<path d="M'+(60+45*i)+' 44v234M55 '+(53+i*27)+'H425"/>').join('');
  $('bh').innerHTML=`<g stroke="#ffffff22">${grid}</g><path d="M55 161H435M240 287V35" stroke="#d1dfec" fill="none"/>
   <path d="M${path.join('L')}Z" fill="#ecaf4a27" stroke="#ecad55" stroke-width="3"/>
   <path d="M${path.slice(0,phase+1).join('L')}" stroke="#ffdfa1" stroke-width="4" fill="none"/>
   <path d="M240 ${y}H${x}V161" fill="none" stroke="#ecf1ff" stroke-dasharray="4 4"/>
   <g font-size="16" font-family="system-ui" fill="#f3f7fa"><text x="240" y="24" text-anchor="middle">B · Induzione</text><text x="240" y="315" text-anchor="middle">H · Campo applicato</text>
   <text x="32" y="167">−</text><text x="441" y="167">+</text><text x="248" y="178">0</text></g>
   <circle cx="${x}" cy="${y}" r="8" fill="#fc584b" stroke="white" stroke-width="3"/>`;
  $('percentage').textContent=Math.round(phase/4)+'%';
  $('ironRead').textContent=h===0?'Corrente nulla. Il ferro conserva un’induzione '+(b>0?'positiva':'negativa')+'. La storia del materiale cambia il risultato.':(h>0?'Campo positivo. ':'Campo negativo. ')+(Math.abs(b)<.04?'L’induzione è quasi nulla.':h*b<0?'Il campo è già invertito, ma l’induzione ha ancora il segno precedente.':'L’induzione è orientata come il campo applicato.');
  for(const btn of document.querySelectorAll('[data-metal]')){const active=(btn.dataset.metal==='hard')===hard;btn.classList.toggle('on',active);btn.setAttribute('aria-pressed',String(active));}
 }
 $('substance').onclick=e=>{if(e.target.dataset.metal){hard=e.target.dataset.metal==='hard';draw()}};
 $('plusZ').onclick=()=>{$('phase').value=100;draw()};$('minusZ').onclick=()=>{$('phase').value=300;draw()};$('phase').oninput=draw;draw();
};
