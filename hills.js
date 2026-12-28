/* La pista con le colline: perché una ruota con sole calamite si ferma */
(()=>{
 const $=id=>document.getElementById(id), K=8, G=9.81, X0=20, YB=232, PX=620; // PX = pixel per metro in altezza
 let W=640, XW=600;
 const small=matchMedia('(max-width:600px)');
 function size(){W=small.matches?360:640;XW=W-40;$('hSvg').setAttribute('viewBox',`0 0 ${W} 262`);$('hMarks').setAttribute('d',`M20 12V246M${W-20} 12V246`);$('hEnd').setAttribute('x',W-26);}
 const SHAPES={
  smot:[.30,.26,.22,.17,.12,.07,.03,.16],
  dolci:[.18,.08,.20,.07,.24,.09,.17,.06],
  tante:[.20,.05,.20,.05,.20,.05,.20,.05]
 };
 let h=SHAPES.smot.slice(), x=0, v=0, run=false, rub=true, coil=false, laps=[], turns=0, raf=0, last=0, grab=-1;
 const wrap=a=>((a%1)+1)%1;
 // altezza e pendenza: raccordo a coseno tra i punti, chiuso ad anello
 function at(p){const q=wrap(p)*K,i=Math.floor(q)%K,f=q-Math.floor(q),a=h[i],b=h[(i+1)%K];return [a+(b-a)*(1-Math.cos(Math.PI*f))/2,(b-a)*Math.PI*Math.sin(Math.PI*f)/2*K];}
 const px=p=>X0+p*XW, py=u=>YB-u*PX, n1=(q,d=2)=>q.toLocaleString('it-IT',{minimumFractionDigits:d,maximumFractionDigits:d});
 function sums(){let up=0,dn=0;for(let i=0;i<K;i++){const d=h[(i+1)%K]-h[i];d>0?up+=d:dn-=d;}return [up,dn];}
 function track(){
  let d='';for(let i=0;i<=160;i++){const p=i/160;d+=(i?'L':'M')+px(p).toFixed(1)+' '+py(at(p===1?0:p)[0]).toFixed(1);}
  $('hTrack').setAttribute('d',d);$('hFill').setAttribute('d',d+`L${px(1)} ${YB+14}L${px(0)} ${YB+14}Z`);
  document.querySelectorAll('[data-h]').forEach(c=>{const i=+c.dataset.h;c.setAttribute('cx',px(i/K));c.setAttribute('cy',py(h[i%K]));c.setAttribute('aria-valuenow',Math.round(h[i%K]*100));});
  const [up,dn]=sums();$('hDown').textContent=n1(dn*100,0)+' cm';$('hUp').textContent=n1(up*100,0)+' cm';$('hNet').textContent='0';
  ball();
 }
 function ball(){const p=wrap(x);$('hBall').setAttribute('cx',px(p));$('hBall').setAttribute('cy',py(at(p)[0])-11);}
 function table(){$('hLaps').innerHTML=laps.length?laps.slice(-5).map(l=>`<li>${l[0]?'dopo '+l[0]+(l[0]===1?' giro':' giri'):'alla partenza'} <b>${n1(l[1])} m/s</b></li>`).join(''):'<li>Lascia andare la pallina.</li>';}
 function say(t){$('hSay').textContent=t;}
 function stop(){run=false;cancelAnimationFrame(raf);raf=0;}
 function go(){
  stop();let t=0;for(let i=1;i<K;i++)if(h[i]>h[t])t=i; // parte dalla cima più alta, con una spintarella
  x=t/K;v=V0;turns=0;laps=[[0,v]];run=true;last=0;table();say('Guarda la velocità ogni volta che ripassa dal punto di partenza.');start0=x;raf=requestAnimationFrame(loop);
 }
 let start0=0;const V0=.8;
 function step(dt){
  const mu=rub?.012:0, a0=-G*at(x)[1]-(v?Math.sign(v)*mu*G:0), v1=v+a0*dt/2, nx=x+v1*dt;
  let v2=v1+(-G*at(nx)[1]-(v1?Math.sign(v1)*mu*G:0))*dt/2;
  if(mu&&v*v2<0&&Math.abs(G*at(nx)[1])<=mu*G)v2=0;
  x=nx;v=v2;
  const done=Math.floor(x-start0+1e-9);
  if(done>turns){turns=done;
   if(coil){v=Math.max(v,V0);}
   laps.push([turns,Math.abs(v)]);table();}
  return !(mu&&v===0);
 }
 function loop(ts){
  if(!run)return;const dt=last?Math.min(.033,(ts-last)/1000):.016;last=ts;let ok=true;
  const fast=!coil&&rub&&v*v/2+G*at(x)[0]<G*Math.max(...h)?6:1; // in valle scorre più veloce solo il tempo
  for(let i=0;i<24*fast&&ok;i++)ok=step(dt/24*.55);
  ball();
  const trapped=!coil&&rub&&v*v/2+G*at(x)[0]<G*Math.max(...h);
  if(trapped&&ok)say('Non ha più abbastanza velocità per superare la cima più alta. È rimasta in una valle. Da qui il tempo scorre più veloce, per non farti aspettare.');
  if(!ok||(trapped&&Math.abs(v)<.02&&Math.abs(at(x)[1])<.05)){stop();say(turns?`Si è fermata in una valle dopo ${turns} ${turns===1?'giro':'giri'}. L’attrito si è mangiato la spinta, e le colline non gliel’hanno restituita.`:'Non ha finito nemmeno un giro: con l’attrito, per risalire fin dove è partita le manca sempre qualcosa.');return;}
  if(coil&&turns>=3)say(rub?'Con la bobina continua a girare: a ogni giro la corrente rimette quello che l’attrito toglie. L’energia viene dalla pila.':'Senza attrito la pallina non perde niente, e la bobina non ha niente da rimettere. Rimetti l’attrito e guarda la differenza.');
  else if(!rub&&!coil&&turns>=2)say('Senza attrito gira per sempre, ma guarda i numeri: ripassa sempre alla stessa velocità. Non avanza niente da usare.');
  raf=requestAnimationFrame(loop);
 }
 function shape(k){stop();h=SHAPES[k].slice();x=0;laps=[];table();track();say('Adesso lasciala andare.');document.querySelectorAll('[data-shape]').forEach(b=>{const on=b.dataset.shape===k;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});}
 function setH(i,u){h[i%K]=Math.max(.01,Math.min(.33,u));stop();laps=[];table();x=0;track();document.querySelectorAll('[data-shape]').forEach(b=>{b.classList.remove('on');b.setAttribute('aria-pressed',false);});say('Hai cambiato la pista. La somma delle discese e quella delle salite sono ancora uguali.');}
 window.startHills=()=>{
  const svg=$('hSvg');size();small.addEventListener('change',()=>{size();track();});
  $('hDots').innerHTML=Array.from({length:K+1},(_,i)=>`<circle data-h="${i}" r="11" tabindex="${i<K?0:-1}" role="slider" aria-label="Altezza del punto ${i%K+1}" aria-valuemin="1" aria-valuemax="33"/>`).join('');
  svg.addEventListener('pointerdown',e=>{const c=e.target.closest('[data-h]');if(!c)return;grab=+c.dataset.h;svg.setPointerCapture(e.pointerId);e.preventDefault();});
  svg.addEventListener('pointermove',e=>{if(grab<0)return;const r=svg.getBoundingClientRect();setH(grab,(YB-(e.clientY-r.top)*W/r.width)/PX);});
  for(const n of ['pointerup','pointercancel'])svg.addEventListener(n,()=>grab=-1);
  svg.addEventListener('keydown',e=>{const c=e.target.closest('[data-h]');if(!c||!['ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();setH(+c.dataset.h,h[+c.dataset.h%K]+(e.key==='ArrowUp'?.01:-.01));});
  document.querySelectorAll('[data-shape]').forEach(b=>b.onclick=()=>shape(b.dataset.shape));
  $('hGo').onclick=go;
  $('hRub').onclick=()=>{rub=!rub;$('hRub').textContent='Attrito: '+(rub?'c’è':'tolto');$('hRub').setAttribute('aria-pressed',!rub);go();};
  $('hCoil').onclick=()=>{coil=!coil;$('hCoil').textContent='Bobina: '+(coil?'accesa':'spenta');$('hCoil').classList.toggle('on',coil);$('hCoil').setAttribute('aria-pressed',coil);go();};
  addEventListener('hashchange',stop);shape('smot');
 };
})();
