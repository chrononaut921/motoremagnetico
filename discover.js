(() => {
 const $=id=>document.getElementById(id);
 const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const gcd=(a,b)=>b?gcd(b,a%b):a;
 const at=(a,body)=>'<g transform="rotate('+a+')">'+body+'</g>';
 const mag='<rect x="-16" y="-10" width="32" height="20" rx="3" fill="#222c35"/><path d="M-14 -8h14v16h-14Z" fill="#235395"/><path d="M0 -8h14v16h-14Z" fill="#e24429"/><path d="M-14 -7h28" stroke="#fff9" stroke-width="2"/>';
 const bolt='<circle r="5" fill="#693e22"/><circle r="4" fill="url(#chrome)"/><path d="M-2 2L2 -2" stroke="#322a25" stroke-width="1.5"/>';
 const wheel=$('rotorPlate');
 wheel.innerHTML=`<defs>
 <linearGradient id="oak" x2=".6" y2="1"><stop stop-color="#fff0bd"/><stop offset=".55" stop-color="#e6b874"/><stop offset="1" stop-color="#b6773a"/></linearGradient>
 <linearGradient id="chrome" x2=".7" y2=".8"><stop stop-color="#818993"/><stop offset=".32" stop-color="#fffefa"/><stop offset=".7" stop-color="#adb5ba"/><stop offset="1" stop-color="#626e77"/></linearGradient>
 <radialGradient id="brass"><stop stop-color="#ffebb4"/><stop offset=".85" stop-color="#bc7f38"/><stop offset="1" stop-color="#ffdf94"/></radialGradient>
 <pattern id="grain" width="80" height="35" patternUnits="userSpaceOnUse" patternTransform="rotate(-27)"><path d="M0 5Q19 2 40 5T80 5M0 12Q18 14 40 12T80 12M0 25Q20 21 40 25T80 25M0 28H80" fill="none" stroke="#80512d" stroke-width=".7" opacity=".34"/></pattern>
 </defs>
 <circle r="224" fill="none" stroke="#fddcb5" opacity=".6"/>
 ${times(120,i=>at(i*3,'<path stroke="#ffe0bd" d="M0 -223v'+(i%5?4:10)+'" opacity=".75"/>'))}
 <circle r="194" fill="#71180f" stroke="#582719" stroke-width="30"/>
 <circle r="194" fill="none" stroke="url(#chrome)" stroke-width="25"/>
 <circle r="194" fill="none" stroke="#5d483d" stroke-dasharray="2 4"/>
 ${times(12,i=>at(30*i,'<g transform="translate(0 -194)"><rect x="-24" y="-16" width="48" height="32" rx="4" fill="url(#brass)" stroke="#663921" stroke-width="2"/><g transform="rotate(45)">'+mag+'</g></g>')+at(i*30+15,'<g transform="translate(0 -194)">'+bolt+'</g>'))}
 <g id="disc"><circle r="157" cy="4" fill="#572e1a"/><circle r="155" fill="url(#oak)" stroke="#8d592b" stroke-width="2"/><circle r="155" fill="url(#grain)"/>
 <circle r="149" fill="none" stroke="#855426"/><circle r="114" fill="none" stroke="#8a572f" stroke-dasharray="3 4"/>
 ${times(6,i=>at(60*i+30,'<circle cy="-82" r="25" fill="#642317" stroke="#97592c" stroke-width="3"/><circle cy="-79" r="22" fill="#902419"/><path d="M-21 -69Q0 -43 21 -69" stroke="#f7cf8b" fill="none"/>'))}
 <g id="rm"></g><circle r="42" fill="#7c4c30"/><circle r="40" fill="url(#chrome)"/>
 ${times(6,i=>at(60*i,'<g transform="translate(0 -31)">'+bolt+'</g>'))}
 <circle r="23" fill="#343a40"/><circle r="18" fill="url(#brass)"/><path d="M-11 0l6 -10h10l6 10l-6 10h-10Z" fill="#373331"/>
 <path d="M0 -115l-5 10h10Z" fill="#8f2012"/></g><g id="pairs"></g>`;
 let n=12, step=0;
 function render(){
  $('homeAgain').hidden=n===12&&step===0;
  const group=gcd(n,12), phases=n*12/group, angle=step*360/phases;
  $('rm').innerHTML=times(n,i=>at(360*i/n,'<g transform="translate(0 -132) rotate(-45)">'+mag+'</g>'));
  $('disc').setAttribute('transform','rotate('+angle+')');
  $('pairs').innerHTML=times(n,i=>{
   const a=angle+i*360/n;
   return Math.abs(a/30-Math.round(a/30))<1e-7 ? at(a,'<path d="M0 -150V-176" stroke="#663817" stroke-width="6"/><path d="M0 -150V-176" stroke="#ffe68f" stroke-width="4"/><circle cy="-165" r="5" fill="#fff5c9" stroke="#e8a535"/>'):'';
  });
  const units=group===1?'Una coppia alla volta':group+' coppie insieme';
  $('answer').textContent=units+', '+phases+' volte per giro.';
  $('reveal').textContent=({12:'Guarda i dodici segni dorati. Ogni calamita della ruota passa davanti a una calamita fissa nello stesso istante. Ora prova con undici.',11:'In questa configurazione le spinte si compensano in parte e la ruota gira più libera nel modello. Fai avanzare la ruota di appena 2,73° e osserva dove ricompare il segno dorato.',10:'I due allineamenti sono sempre diametralmente opposti. Ogni 6° tocca a una nuova coppia di punti. Che cosa succederà con nove?',9:'I tre segni dorati formano un triangolo equilatero. A ogni scatto la ruota avanza di 10°. Riesci a prevedere la posizione del prossimo triangolo?'})[n];
  wheel.setAttribute('aria-label',n+' magneti sulla ruota e 12 fissi. '+units+'. Rotazione di '+(angle%360).toFixed(2)+' gradi.');
  for(const b of document.querySelectorAll('[data-count]'))b.setAttribute('aria-pressed',String(+b.dataset.count===n));
 }
 for(const b of document.querySelectorAll('[data-count]'))b.onclick=()=>{n=+b.dataset.count;step=0;render();window.BENCH.hush()};
 $('perche').onclick=e=>{e.preventDefault();$('suono').open=true;$('suono').scrollIntoView({block:'center',behavior:'smooth'})};
 $('hearHome').onclick=()=>window.BENCH.listen(n,$('hearHome'));
 $('homeAgain').onclick=()=>{n=12;step=0;render();window.BENCH.hush()};
 $('advance').onclick=()=>{step=(step+1)%(n*12/gcd(n,12));render()};
 $('tryIt').onclick=()=>{window.BENCH.compare(n);location.hash='banco';};
 render();
})();
(()=>{
 const $=id=>document.getElementById(id);
 let mode='d', sign=1;
 const spin=['diskSpin','magSpin'].map(id=>$(id).animate([{transform:'rotate(0deg)'},{transform:'rotate(-360deg)'}],{iterations:Infinity,duration:4500}));
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const fmt=v=>Math.abs(v).toLocaleString('it-IT',{minimumFractionDigits:1,maximumFractionDigits:1});
 function refresh(){
  const speed=Number($('speed').value),disk=mode.includes('d'),mag=mode.includes('m');
  const mv=disk?sign*.5*.20*.10**2*speed*Math.PI/30*1000:0;
  $('volts').textContent=(mv>0?'+':mv<0?'−':'')+fmt(mv);
  $('rpm').textContent=speed+' giri/min';
  spin.forEach((s,i)=>{const dir=sign>0?'normal':'reverse';
    if(s.effect.getTiming().direction!==dir){
      const phase=((s.currentTime||0)%4500);
      s.effect.updateTiming({direction:dir});s.currentTime=4500-phase;
    }
    s.playbackRate=motion.matches?0:((i?mag:disk)?speed/600:0)});
  $('moving').textContent=speed===0?'Tutto fermo':(sign>0?'Antiorario':'Orario')+' visto dall’alto · '+(motion.matches?'animazione sospesa':'moto rallentato');
  $('result').textContent=!speed?'Tutto fermo. Prova a far salire i giri.':(!disk?'Zero. Il magnete si muove sotto il disco, eppure non succede niente. Ora falli girare insieme.':$('volts').textContent+' mV. '+(mag?'La stessa tensione di quando gira solo il disco, anche se disco e magnete sono fermi uno rispetto all’altro.':'Il disco gira sopra il magnete fermo e fra centro e bordo nasce una tensione. Ora prova a far girare solo il magnete.'));
  for(const b of document.querySelectorAll('[data-motion]')){const active=b.dataset.motion===mode;b.classList.toggle('on',active);b.setAttribute('aria-pressed',String(active));}
  for(const t of document.querySelectorAll('[data-row]')){const on=speed>0&&t.dataset.row===mode,c=t.querySelector('td');t.classList.toggle('on',on);if(on)c.textContent=c.dataset.v;}
 }
 for(const b of document.querySelectorAll('[data-motion]'))b.onclick=()=>{mode=b.dataset.motion;refresh()};
 $('speed').oninput=refresh;$('reverse').onclick=()=>{sign*=-1;refresh()};motion.addEventListener('change',refresh);refresh();
})();
