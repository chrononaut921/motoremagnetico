/* Immagini vere: incisioni, brevetti e fotografie da Wikimedia Commons. La chiave è il numero della scheda in catalog.js */
(()=>{
 const C='https://commons.wikimedia.org/wiki/File:', PD='pubblico dominio', S3='CC BY-SA 3.0';
 const F={
  2:[['peregrinus',622,583,'Il disegno di Pietro Peregrino. Al centro la calamita («magnes») sul suo braccio, attorno i denti di ferro.',PD,"Peter_of_Maricourt's_magnetic_perpetual_motion_machine_sketch.jpg"]],
  3:[['wilkins',1100,831,'L’incisione di Wilkins. La sfera C sale verso la calamita A e dovrebbe cadere nel foro sotto E.',PD,'John_Wilkins_-_Magnetic_Perpetual_Motion_Machine_(1648).jpg']],
  27:[['bessler',1100,692,'La ruota di Merseburg, dal libro di Bessler del 1719. In alto a destra, al numero 22, la cassa che la ruota doveva sollevare.',PD,'Orffyreus_Das_Mersseburgische_Perpetuum_Mobile.jpg']],
  28:[['keely',742,918,'Il motore di Keely in un giornale del gennaio 1899.',PD,"Keely_motor's_diagram.jpg"],['keely-sfera',1100,686,'La sfera da tre tonnellate trovata sotto il pavimento del laboratorio dopo la sua morte.',PD,"Sphere_under_Keely's_laboratory.jpg"]],
  4:[['wardenclyffe',888,590,'La torre di Wardenclyffe nel 1904. Doveva trasmettere messaggi ed energia senza fili e non fu mai completata.',PD,'Wardenclyffe_Tower_-_1904.jpg']],
  7:[['searl',1100,790,'Un modello dimostrativo del SEG. I rulli stanno attorno all’anello, attirati dalle calamite.','foto Fdmcentral, '+S3,'SEG_Model.JPG']],
  9:[['wimshurst',750,616,'Una macchina di Wimshurst, la parente da laboratorio della Testatika. Questa si gira a mano.',PD,'Wimshurst.jpg']],
  11:[['johnson-2',394,600,'Il foglio 2 del brevetto. Il magnete curvo 24 corre sopra la fila di magneti 12.',PD,'USPatent4151431-2.png'],['johnson-1',404,612,'Il foglio 1. In basso la versione a ruota, con tre magneti curvi.',PD,'USPatent4151431-1.png']],
  19:[['meyer',857,518,'Il circuito di Meyer. A sinistra si vede da dove entra l’energia: «D.C. power supply».',PD,'Water_fuel_cell_circuit.png']],
  18:[['hartman',311,736,'Una rampa a due file di magneti brevettata da Emil Hartman nel 1980, prima della SMOT.',PD,'SimpleMagneticOverunityToy.png']],
  22:[['meg',838,600,'Il MEG con i suoi circuiti, ridisegnato dal testo del brevetto.','disegno Reddi, '+S3,'MEGcircuit.png']],
  21:[['perendev',621,574,'Disegno d’insieme del Perendev. I dischi con le calamite a sinistra, il generatore a destra.','Llorenzi, '+S3,'Perendev_Magnet_Motor.jpg']],
  23:[['steorn',960,645,'Londra, luglio 2007. Sulla vetrina della galleria l’avviso che la dimostrazione è rinviata.','foto Salim Fadhley, '+S3,'Steorn_cancellation.jpg']],
  33:[['villard',423,436,'La ruota a martelli nel taccuino di Villard, XIII secolo.',PD,'Perpetuum_mobile_villard_de_honnecourt.jpg']],
  34:[['taccola',443,577,'La ruota a bracci pieghevoli del Taccola, XV secolo.',PD,'Taccola_overbalanced_wheel.jpg']],
  40:[['redheffer',1100,825,'Il modello costruito da Isaiah Lukens nel 1812 per imitare la macchina di Redheffer. È al Franklin Institute.','foto Daderot, '+PD,"Redheffer's_perpetual_motion_machine_-_Franklin_Institute_-_DSC06610.jpg"]],
  91:[['oxford',453,600,'Il campanello di Oxford sotto la sua campana di vetro. Le due colonne sono le pile a secco.','foto DavidCWG, '+S3,'Oxford_Electric_Bell.jpg']]
 };
 window.fotoFor=id=>(F[id]||[]).map(([f,w,h,cap,lic],j)=>`<figure class="foto"><button type="button" data-foto="${id}:${j}" aria-label="Ingrandisci l’immagine"><img src="foto/${f}.jpg" width="${w}" height="${h}" loading="lazy" alt="${cap}"></button><figcaption>${cap}</figcaption></figure>`).join('');
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-foto]'); if(!b)return;
  const [id,j]=b.dataset.foto.split(':'), [f,w,h,cap,lic,src]=F[id][j], lens=document.getElementById('lens');
  document.getElementById('lname').textContent=CATALOG[id-1].name;
  document.getElementById('lplate').innerHTML=`<img class="fotoL" src="foto/${f}.jpg" width="${w}" height="${h}" alt="">`;
  document.getElementById('lnote').innerHTML=`${cap} <a href="${C+encodeURIComponent(src)}" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>, ${lic}.`;
  lens.classList.add('isFoto'); lens.showModal();
 });
 document.getElementById('lens').addEventListener('close',e=>e.target.classList.remove('isFoto'));
})();
