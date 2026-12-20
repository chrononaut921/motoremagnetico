(()=>{
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const ink='#283439',wood='#dbad69',cu='#ac562a',steel='#aebeca',red='#c43a25',blue='#26538b',paper='#fbf5e7';
 const box=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${c}"/>`;
 const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 const line=(d,stroke=ink,fill='none')=>`<path d="${d}" stroke="${stroke}" fill="${fill}"/>`;
 const group=(x,y,a,v)=>`<g transform="translate(${x} ${y}) rotate(${a})">${v}</g>`;
 const m=(x,y,a)=>group(x,y,a,box(-14,-7,14,14,blue)+box(0,-7,14,14,red));
 const txt=(x,y,t)=>`<text x="${x}" y="${y}" fill="${ink}" font-family="system-ui,sans-serif" font-size="16" font-weight="600" stroke="none">${t}</text>`;
 const coil=(x,y)=>group(x,y,0,box(-26,-6,52,12,steel)+repeat(9,i=>box(-17+4*i,-17,4,34,'#cb7439')));
 const rotor=(n,r,a,bike=false)=>dot(0,0,r,bike?steel:wood)+dot(0,0,r-9,bike?paper:'none')+repeat(n,i=>group(0,0,i*360/n,(bike?line('M0 0V-'+(r-8)):line('M0 -14V-'+(r-17),'#896638'))+m(0,-r+6,a)))+dot(0,0,13,steel)+dot(0,0,5,ink);
 const figures={
 wilkins:()=>line('M52 149L277 59L284 63L56 158Z',ink,wood)+line('M52 185L278 125V135L52 195Z',ink,wood)+box(277,42,10,158,steel)+box(259,29,45,20,red)+dot(115,110,13,steel)+dot(242,74,6,ink)+txt(38,35,'Pallina')+line('M88 42L110 94')+txt(312,41,'Magnete')+line('M245 78L308 107')+txt(312,115,'Foro')+txt(256,189,'Ritorno')+line('M246 182L202 153'),
 perendev:()=>box(133,10,13,201,steel)+repeat(3,i=>group(139,162-54*i,0,`<ellipse cy="9" rx="100" ry="31" fill="${wood}"/><ellipse rx="100" ry="31" fill="#efd29c"/><g transform="scale(1 .32) rotate(${i*12})">${repeat(10,j=>group(0,0,j*36,m(0,-83,-54)))}</g>`))+dot(139,54,9,steel)+line('M142 49L263 20H294')+txt(299,25,'Albero')+line('M199 119L263 96H281')+txt(285,101,'Dischi')+txt(285,121,'sfalsati')+line('M146 189L260 173H278')+txt(282,178,'Magneti'),
 johnson:()=>box(26,158,368,12,steel)+repeat(10,i=>m(48+i*36,141,-90))+line('M115 103Q177 -16 289 99L265 117Q198 46 138 119Z',ink,steel)+line('M115 103L129 81L153 103L138 119Z',ink,red)+line('M289 99L268 80L248 101L265 117Z',ink,blue)+txt(24,30,'Magnete curvo')+line('M135 37L166 65')+txt(251,201,'Binario fisso')+line('M244 195L207 160'),
 minato:()=>group(122,110,0,rotor(10,82,-48))+coil(246,110)+line('M246 93V53H288M245 127V165H282')+txt(294,59,'Bobina')+txt(292,169,'Impulso')+line('M274 111H305V84H318V111H360',cu),
 bedini:()=>group(116,107,0,rotor(12,86,-90,true))+coil(240,106)+line('M240 89V45H299M240 123V171H299')+box(299,30,51,30,steel)+box(299,155,51,30,steel)+txt(359,51,'A')+txt(359,177,'B')+txt(275,109,'Bobina'),
 searl:()=>group(136,110,0,repeat(3,i=>dot(0,0,97-i*31,[steel,wood,steel][i])+repeat(18-i*5,j=>group(0,0,j*360/(18-i*5),dot(0,-85+i*31,9,paper)+dot(0,-85+i*31,4,red))))+dot(0,0,10,ink))+txt(283,58,'Rulli')+line('M210 71L274 52')+txt(283,159,'Anelli')+line('M184 128L274 153'),
 single:()=>group(145,110,0,dot(0,0,77,wood)+repeat(16,i=>group(0,0,i*22.5,box(-6,-88,12,20,steel)))+dot(0,0,10,ink))+m(255,110,180)+txt(280,114,'Magnete')+txt(284,55,'Denti')+line('M202 53H278'),
 vgate:()=>repeat(9,i=>m(55+i*38,50+i*5,90)+m(55+i*38,170-i*5,-90))+dot(133,110,14,steel)+line('M154 110H294M282 103L294 110L282 117',cu)+txt(134,26,'Rampa magnetica')
 };
 const path=(x,y,r,d)=>group(x,y,r,line(d));
 const ring=(x,y,r,n,body)=>group(x,y,0,repeat(n,i=>group(0,0,i*360/n,group(0,-r,0,body))));
 const wire=d=>`<path d="${d}" stroke="${cu}" stroke-width="3" fill="none"/>`;
 const arrows=(x,y,deg,l=34,col=ink)=>group(x,y,deg,line('M0 0H'+l,col)+line('M'+(l-7)+' -4l7 4 -7 4Z',col,col));
 const cell=(x,y)=>group(x,y,0,box(-14,-29,28,58,ink)+box(-13,-28,26,13,'#dc8948')+box(-5,-33,10,4,steel)+line('M-6 15H6M-6 -5H6M0 -11V1',paper));
 const lamp=(x,y)=>group(x,y,0,dot(0,-6,16,'#ffe098')+box(-8,7,16,10,steel)+line('M-4 6l-3 -14L0 -2L7 -8L4 6')+ring(0,-5,24,8,line('M0 0v-6',cu)));
 const terminal=(x,y)=>dot(x,y,4,'#e1a953');
 const arrowsRing=(x,y,r)=>group(x,y,0,line(`M${-r} 0A${r} ${r} 0 0 1 0 ${-r}`,cu)+arrows(0,-r,5,16,cu));
 const flame=(x,y)=>group(x,y,0,line('M0 0Q-22 -8 -2 -38Q-3 -24 7 -20Q20 -5 0 0Z',red,'#e76724')+line('M0 -4Q-7 -8 0 -18Q9 -9 0 -4Z','#ffd774','#ffd774'));
 const flask=(x,y)=>group(x,y,0,line('M-25 -60H-13V-22L-43 32Q-50 47 -34 48H34Q50 47 43 32L13 -22V-60H25',ink,'#f9fcff')+line('M-30 14Q-15 10 0 15T30 14L42 35Q45 44 31 44H-31Q-45 44 -42 35Z',blue,'#baddec')+dot(5,25,4,paper)+dot(-9,33,3,paper));
 const plateWheel=(x,y,r)=>dot(x,y,r,wood)+dot(x,y,r-7,paper)+ring(x,y,r-7,8,line('M0 0v'+(r-7)))+dot(x,y,9,steel)+dot(x,y,3,ink);
 const waves=(x,y,n)=>repeat(n,i=>group(x+i*18,y,0,line('M0 0q-10 -12 0 -24t0 -24',red)));
 const core=(x,y)=>group(x,y,0,box(-65,-50,130,100,steel)+box(-48,-34,96,68,paper)+group(-56,0,90,coil(0,0))+group(56,0,90,coil(0,0)));
 const disc=(x,y)=>group(x,y,0,box(-60,6,120,18,blue)+box(-60,-9,120,15,red)+`<ellipse cy="-9" rx="60" ry="17" fill="#d76654"/><ellipse cy="-40" rx="68" ry="20" fill="#d4904d"/>`+dot(0,-40,6,ink)+line('M0 -40V-85H102V-40H66')+terminal(65,-40)+arrows(-30,-67,0,55,cu));
 const impulse=(x,y)=>group(x,y,0,line('M0 0H13V-32H28V0H52V-32H67V0H81',red));
 const fastener=(x,y)=>dot(x,y,7,steel)+line('M'+(x-4)+' '+y+'h8');
 const pipe=(x,y)=>group(x,y,0,box(-28,-62,56,124,'#d58a55')+repeat(4,i=>line('M-22 '+(-42+26*i)+'q22 15 44 0',paper))+m(0,-10,90)+arrows(0,12,90,33,ink));
 const rotorCoil=()=>group(115,106,0,rotor(8,75,-90))+coil(225,106)+wire('M225 89V50H291M225 123V163H291')+cell(305,106)+impulse(325,124);
 const alternating=(n,r,offset=0)=>dot(0,0,r,wood)+repeat(n,i=>group(0,0,i*360/n,m(0,-r+10,(i+offset)%2?90:-90)))+dot(0,0,8,ink);
 const cutaway=(n)=>group(137,109,0,dot(0,0,87,wood)+dot(0,0,77,paper)+repeat(n,i=>group(0,0,i*360/n,line('M0 -8Q-51 -45 0 -76',ink,'#d0dbe1')+dot(-11,-54,5,steel)))+dot(0,0,8,ink));
 Object.assign(figures,{
  curie:()=>plateWheel(137,95,78)+m(241,114,10)+flame(188,190)+line('M228 107L200 94M231 120L199 132',cu)+arrowsRing(137,95,89)+txt(260,49,'Nichel')+line('M252 43L195 43')+txt(270,119,'Magnete')+txt(240,190,'Calore')+line('M232 183H205'),
  gear:()=>group(110,110,0,alternating(8,51))+group(267,110,0,alternating(16,93,1))+arrows(65,40,0,75,cu)+arrows(307,213,0,79,cu),
  diamag:()=>group(194,145,0,`<g transform="matrix(.95 .32 -.95 .32 0 0)">${repeat(4,i=>box((i%2-1)*65,(Math.floor(i/2)-1)*65,64,64,[red,blue,blue,red][i]))}</g>`)+line('M135 82l59 -19 59 19 -59 19Z',ink,'#343c42')+line('M135 82v6l59 19 59 -19v-6l-59 19Z',ink,steel)+arrows(194,131,-90,23,cu)+txt(262,57,'Grafite')+line('M255 52L215 71')+txt(15,188,'N · S')+line('M57 181L113 158'),
  halbach:()=>repeat(5,i=>group(96+57*i,121,-90*i,box(-26,-26,52,26,red)+box(-26,0,52,26,blue)+arrows(0,16,-90,32,paper)))+repeat(2,j=>repeat(4,i=>group(97+j*114,95,0,line('M'+i*5+' 0C0 '+(-45-i*8)+' 115 '+(-45-i*8)+' '+(114-i*5)+' 0',cu))))+txt(146,24,'Campo forte')+txt(133,186,'Campo debole'),
  lenz:()=>pipe(95,115)+txt(49,33,'Rame')+group(282,110,0,dot(0,0,78,steel)+ring(0,0,78,12,box(-2,0,4,48,paper))+dot(0,0,10,ink)+m(54,-14,5))+arrowsRing(282,110,88),
  yoke:()=>box(70,148,275,26,steel)+box(81,81,61,67,red)+box(274,81,61,67,blue)+repeat(4,i=>line('M'+(89+i*12)+' 90C'+(89+i*12)+' '+(-6+i*15)+' '+(327-i*12)+' '+(-6+i*15)+' '+(327-i*12)+' 90V'+(169-i*5)+'H'+(89+i*12)+'Z',cu))+txt(143,202,'Ferro dolce'),
  earn:()=>box(70,153,280,20,steel)+coil(210,163)+group(210,79,90,m(0,0,0))+line('M190 79H98V125H202',blue)+box(65,63,76,33,paper)+txt(69,85,'Sensore')+arrows(210,142,-90,38,cu)+arrows(210,34,90,22,ink)+line('M210 125V140',blue)+txt(258,85,'Rotore')+line('M250 80H224'),
  pend:()=>line('M70 25H350M210 25L255 131M210 25L244 138')+dot(210,25,5,ink)+dot(255,131,12,steel)+dot(115,176,15,red)+dot(210,176,15,blue)+dot(306,176,15,red)+line('M255 131Q126 48 103 110T207 152',cu)+line('M247 137Q144 62 148 111T301 154',blue),
  ferro:()=>box(55,95,306,30,steel)+repeat(2,i=>group(120+i*184,110,0,box(-27,-84,54,60,red)+box(-27,24,54,60,blue)+box(-25,-24,50,9,ink)+box(-25,15,50,9,ink)))+txt(162,49,'Fluido')+line('M204 54L139 91')+txt(165,175,'Albero')+line('M202 158V116'),
  homo:()=>disc(168,143)+cell(270,80)+txt(284,169,'Magnete')+line('M276 164L215 153')+txt(24,56,'Disco')+line('M70 51L115 92'),
  impulses:rotorCoil,
  beams:()=>plateWheel(168,113,80)+ring(168,113,76,8,line('M0 0l32 -26')+dot(32,-26,8,steel))+arrowsRing(168,113,101)+txt(286,62,'Pesi')+line('M277 58L240 60'),
  water:()=>plateWheel(120,115,67)+box(205,27,149,18,steel)+box(53,184,309,14,blue)+wire('M210 42H174V88')+group(258,114,28,box(-15,-80,30,160,steel)+repeat(7,i=>line('M-14 '+(-78+i*22)+'l28 18',blue)))+arrows(290,160,-63,92,blue),
  liquid:()=>cutaway(8)+txt(258,101,'Raggi cavi')+line('M248 94L184 73')+txt(255,172,'Liquido')+line('M247 166L183 145'),
  enclosed:()=>dot(147,109,88,wood)+dot(147,109,80,'none')+ring(147,109,72,16,dot(0,0,3,ink))+box(130,100,173,18,steel)+dot(147,109,13,ink)+txt(267,65,'Involucro')+line('M254 59L210 49')+txt(274,161,'Asse')+line('M267 154L248 118'),
  air:()=>box(40,166,337,16,wood)+box(63,80,95,50,steel)+box(125,99,104,11,steel)+plateWheel(279,106,56)+line('M83 80V52H41V204H210',cu)+arrows(40,151,-90,36,cu)+txt(73,35,'Aria compressa'),
  radiant:()=>box(71,57,195,13,steel)+repeat(5,i=>arrows(112+31*i,16,109,30,cu))+wire('M169 70V118M169 132V181M169 97H319V113M319 148V165H169')+lamp(319,131)+line('M138 118H200M138 132H200M138 181H200M148 188H190M158 195H180')+txt(24,128,'Condensatore'),
  antenna:()=>line('M46 35H182M112 35V107H160M249 108H347V159M317 159H377M327 166H367M337 173H357')+box(160,73,92,68,wood)+coil(206,107)+txt(60,22,'Antenna')+txt(317,202,'Terra'),
  disks:()=>repeat(2,i=>group(129+i*140,111,0,dot(0,0,75,'#dfdfcd')+ring(0,0,53,12,box(-6,-14,12,28,steel))+dot(0,0,12,ink)+arrowsRing(0,0,85)))+box(195,41,9,136,cu),
  generator:()=>disc(165,151)+txt(292,73,'Bordo')+txt(73,32,'Asse')+line('M111 27L162 66')+arrows(280,192,180,103,cu),
  flux:()=>core(158,112)+m(158,62,0)+impulse(258,136)+txt(265,79,'Impulsi')+arrows(130,161,0,56,cu),
  tubes:()=>box(120,58,180,124,'#cfdee5')+repeat(7,i=>box(138+21*i,71,7,90,i%2?steel:wood))+dot(169,94,5,paper)+dot(217,133,4,paper)+dot(236,103,6,paper)+line('M141 71V30H287V71')+cell(72,113)+wire('M72 80V30H141M72 142V166H120')+txt(308,123,'Cella'),
  gas:()=>flask(139,113)+flask(268,113)+wire('M139 55V35H268V55')+txt(116,192,'Separazione dei gas'),
  oscill:()=>plateWheel(261,105,66)+plateWheel(82,121,34)+line('M73 87L246 40M82 155L258 171')+arrowsRing(261,105,87),
  pendulum:()=>line('M39 110H379M160 111L130 178H190ZM290 110L352 38',ink,wood)+dot(290,110,6,ink)+dot(352,38,17,steel)+box(43,83,56,27,wood)+arrows(70,118,90,45,cu),
  heat:()=>flask(206,111)+waves(135,130,2)+waves(267,130,2)+flame(207,206)+line('M206 52V24H319V118')+terminal(319,118),
  vortex:()=>group(177,111,0,dot(0,0,89,steel)+ring(0,0,0,9,line('M0 -13Q-68 -53 0 -79Q-23 -52 0 -13',ink,paper))+dot(0,0,14,ink))+arrows(282,110,0,69,blue)+arrows(37,111,0,40,blue),
  jet:()=>box(70,51,20,118,steel)+line('M90 62L254 26V193L90 158Z',ink,wood)+coil(173,112)+arrows(271,111,0,88,red),
  clock:()=>dot(146,107,89,paper)+ring(146,107,81,12,line('M0 0v13'))+line('M100 77L146 107L182 54')+dot(146,107,7,steel)+line('M250 55H285V172H250')+group(284,109,90,coil(0,0))+arrows(322,74,90,64,cu),
  vacuum:()=>repeat(2,i=>group(137+145*i,98,0,box(-10,-65,20,130,steel)+arrows(i?-20:20,0,i?180:0,32,red)))+repeat(4,i=>line('M154 '+(53+i*31)+'q13 -21 27 0t27 0t27 0t27 0',blue))+txt(142,196,'Intercapedine'),
  wire:()=>core(149,108)+impulse(265,131)+line('M221 108H255')+txt(262,70,'Segnale'),
  impulse:()=>group(125,110,0,rotor(8,76,-90))+coil(239,110)+line('M238 93V53H318V80M238 127V169H318V139')+cell(318,110)+txt(269,33,'Comando')
 });
 Object.assign(figures,{
   heads:()=>dot(129,109,88,steel)+dot(129,109,58,paper)+dot(129,109,37,wood)+dot(129,109,11,ink)+ring(129,109,72,12,m(0,0,90))+ring(129,109,43,8,m(0,0,-90))+arrows(235,110,0,75,cu)+txt(242,79,'Rotore')+txt(238,151,'e statore'),
   stagger:()=>repeat(2,j=>group(110+202*j,99,0,dot(0,0,91,steel)+dot(0,0,69,paper)+dot(0,0,56,wood)+dot(0,0,9,ink)+repeat(12,i=>group(0,0,30*i,m(0,-81,90)))+repeat(12-j,i=>group(0,0,360*i/(12-j),m(0,-46,90)))+txt(-43,115,(12-j)+' contro 12'))),
   balance:()=>group(122,111,0,rotor(8,70,-90))+m(225,110,0)+arrows(267,110,0,53,cu)+arrows(317,129,180,51,cu)+txt(250,79,'Forze'),
   engine:()=>group(112,114,0,plateWheel(0,0,55))+box(199,66,156,98,steel)+box(210,77,145,76,paper)+box(236,78,15,74,wood)+line('M113 88L243 116')+terminal(112,88)+terminal(243,116)+arrows(316,116,180,51,cu)+txt(202,48,'Pistone'),
   gasline:()=>box(39,93,339,33,steel)+box(138,53,144,40,red)+box(138,126,144,40,blue)+arrows(65,110,0,274)+txt(126,36,'Magnete sul tubo'),
   discharge:()=>wire('M82 112V49H208M221 49H327V94M327 126V169H82V129')+line('M50 112H114M50 129H114')+coil(327,110)+line('M202 55L216 33L214 49L226 42L212 66',cu)+txt(145,104,'Scarica')+txt(275,203,'Bobina'),
   fieldwire:()=>group(110,75,0,box(-39,-17,39,34,blue)+box(0,-17,39,34,red))+arrows(154,75,0,55,cu)+group(144,121,0,box(-81,-4,162,8,steel)+repeat(14,i=>box(-41+6*i,-18,6,36,'#cf7340')))+line('M103 139V175H345V145')+line('M251 96H289L296 47L302 126L308 92H371',red)+txt(256,28,'Impulso')+txt(113,200,'Filo e bobina'),
   domains:()=>box(22,31,190,154,steel)+repeat(30,i=>group(42+(i%6)*30,47+Math.floor(i/6)*30,i%6<2+(Math.floor(i/6)%3)?180:0,arrows(-10,0,0,20,i%6<2+(Math.floor(i/6)%3)?blue:red)))+line('M226 130H248L255 82L266 147L271 130H298L305 42L311 157L316 130H334L341 100L350 130H386',cu)+txt(242,185,'Salti del flusso'),
   laminations:()=>repeat(7,i=>group(53+i*13,91-i*5,0,line('M0 0L45 22V88L0 66Z',ink,steel)))+dot(293,108,74,steel)+ring(293,108,73,10,box(-2,0,4,49,paper))+dot(293,108,10,ink)+arrowsRing(293,108,88),
   spin:()=>group(147,112,0,dot(0,0,94,steel)+dot(0,0,59,paper)+ring(0,0,77,6,group(0,0,0,coil(0,0)))+dot(0,0,46,wood)+ring(0,0,36,14,dot(0,0,5,cu))+dot(0,0,10,ink))+arrowsRing(147,112,48)+txt(250,43,'Campo')+txt(250,65,'rotante')+arrows(332,145,180,114,cu)+txt(250,170,'Gabbia')
 });
 const map={
  liquid:[1,31,32],single:[2],wilkins:[3],radiant:[4,83],antenna:[5,6,29,84],searl:[7],impulse:[8,13,20,87],disks:[9],generator:[10,16,76],johnson:[11],impulses:[12,24,73,75],bedini:[14],flux:[15,22,25,72,74,77,78,79,80,85,86],minato:[17,71],vgate:[18],tubes:[19,54,55,56,57,58,59,60],perendev:[21,26],gear:[23,30,69,70],enclosed:[27,40],air:[28,52,53,61],beams:[33,34,37,39,97],water:[35,36,106],clock:[38,89,90,91,92,93],oscill:[41,43,65,66,67,88,94],pendulum:[42,44],vortex:[45,46,47,48,96],heat:[49,50,51,103,107],jet:[62,63,64],wire:[68,81,82],curie:[95],yoke:[98,99,100,101,102],vacuum:[104,105]};
 const lookup=Object.fromEntries(Object.entries(map).flatMap(([k,ids])=>ids.map(id=>[id,k])));
 Object.assign(lookup,{8:'discharge',12:'impulses',14:'bedini',23:'balance',26:'heads',30:'balance',52:'engine',53:'engine',61:'engine',69:'balance',70:'balance',98:'gasline',99:'gasline',100:'gasline',101:'gasline',102:'gasline'});
 Object.assign(figures,{
  newman:()=>repeat(2,j=>group(141,44+131*j,0,box(-93,-16,186,32,wood)+repeat(26,i=>box(-90+7*i,-19,5,38,'#d58852'))))+group(141,109,-14,box(-66,-15,66,30,blue)+box(0,-15,66,30,red)+dot(0,0,9,steel))+arrows(196,128,-120,28,ink)+txt(260,42,'Avvolgimento')+line('M256 37H233')+txt(267,105,'Magnete')+line('M255 99L205 94')+txt(260,184,'Commutatore')+dot(301,150,18,cu)+line('M296 132L306 168',paper),
  coils:()=>ring(145,111,63,8,dot(0,0,23,cu)+dot(0,0,17,wood)+dot(0,0,11,steel))+dot(145,111,36,cu)+dot(145,111,27,wood)+dot(145,111,21,steel)+line('M146 110L270 74')+txt(279,79,'Nucleo')+line('M192 155L270 145')+txt(279,151,'Bobine'),
  vapour:()=>box(43,83,147,97,steel)+box(50,90,133,81,paper)+box(50,136,133,35,'#ebc471')+line('M70 133q-12 -12 0 -24t0 -15M100 133q-12 -12 0 -24t0 -15M130 133q-12 -12 0 -24t0 -15',cu)+line('M166 90V52H311M166 117H242V78H311')+arrows(273,65,0,84,cu)+arrows(116,65,0,42,blue)+txt(54,69,'Aria')+txt(68,160,'Benzina')+txt(269,109,'Miscela'),
  lifter:()=>line('M47 54H368')+box(47,124,321,36,steel)+repeat(7,i=>arrows(70+46*i,67,90,45,blue))+txt(70,36,'Filo')+txt(143,149,'Lamina')+txt(112,191,'Flusso d’aria'),
  piezo:()=>box(51,58,66,104,steel)+box(281,58,28,104,steel)+repeat(12,i=>box(119+i*13,74,12,72,i%2?wood:cu))+line('M83 58V29H246V74M83 162V189H246V146')+arrows(313,90,0,63,cu)+arrows(376,135,180,63,cu)+txt(118,213,'Pila piezoelettrica'),
  earth:()=>box(33,96,354,96,wood)+box(85,139,220,17,steel)+repeat(20,i=>box(106+i*9,121,8,52,i%2?cu:steel))+wire('M106 121V60H209M232 60H277V121')+terminal(209,60)+terminal(232,60)+txt(124,32,'Metalli diversi')+txt(303,123,'Terra'),
  bell:()=>repeat(2,j=>group(129+j*162,0,0,repeat(13,i=>box(-20,25+7*i,40,7,i%2?cu:steel))+line('M-42 170Q-25 168 -23 143Q-22 121 0 121Q22 121 23 143Q25 168 42 170Z',ink,wood)))+line('M129 25H291M210 25L195 155')+dot(195,155,8,ink)+arrows(199,180,0,28,cu)+arrows(226,189,180,28,cu)+txt(323,75,'Pile')+line('M318 70H305'),
  minto:()=>dot(192,104,8,steel)+ring(192,104,76,10,line('M0 0v76')+box(-12,-19,24,38,steel)+box(-9,-7,18,22,blue))+box(68,201,248,9,red)+txt(303,178,'Calore')+arrows(324,186,155,23,red),
  crookes:()=>dot(163,98,84,'#e0e8e7')+line('M163 95V194M110 194H216')+box(103,77,59,45,paper)+box(164,77,59,45,ink)+dot(163,99,5,cu)+arrowsRing(163,98,61)+txt(262,81,'Palette')+txt(262,133,'Gas rarefatto')+line('M256 75L216 88M256 127L206 141'),
  float:()=>box(89,41,169,155,'#adcede')+line('M135 47A38 38 0 0 1 211 47V153A38 38 0 0 1 135 153Z')+dot(173,47,19,steel)+dot(173,153,19,steel)+repeat(4,i=>box(116,45+29*i,38,23,wood)+box(192,45+29*i,38,23,paper))+dot(208,170,6,paper)+dot(212,158,4,paper)+line('M211 178H331V153',blue)+txt(302,139,'Aria')+arrows(275,106,-90,54,cu)+arrows(68,56,90,53,cu),
  molecule:()=>box(44,59,293,108,steel)+box(53,68,284,90,paper)+box(194,68,14,90,wood)+box(208,107,164,9,steel)+dot(92,112,7,red)+arrows(99,111,-25,59,cu)+arrows(251,90,0,54,ink)+txt(48,198,'Molecola')+line('M83 181L91 126')+txt(180,35,'Pistone')+line('M201 40V68')
 });
 Object.assign(lookup,{12:'newman',29:'coils',53:'vapour',62:'lifter',64:'piezo',84:'earth',91:'bell',92:'bell',94:'minto',96:'crookes',106:'float',107:'molecule'});
 window.catalogFigure=id=>window.plate(lookup[id]);
 window.plate=(key)=>{
  const k=key?.split(':').pop(); if(!figures[k])return '';
  return `<svg role="img" aria-label="Schema di principio della macchina. Disegno illustrativo fuori scala." class="plate" viewBox="0 0 420 220" xmlns="http://www.w3.org/2000/svg"><rect width="420" height="220" fill="${paper}"/><g stroke="#d7ccb7" opacity=".58" stroke-width=".6">${repeat(21,i=>line('M'+i*20+' 0v220','#d7ccb7'))}${repeat(11,i=>line('M0 '+i*20+'h420','#d7ccb7'))}</g><g stroke="${ink}" stroke-width="1.5" stroke-linejoin="round">${figures[k]()}</g></svg>`;
 };
})();
