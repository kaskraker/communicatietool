'use strict';
{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const P={info:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v6M12 7.500v.1',pen:'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3',sj:'M5 3h14v18H5zM8 8h8M8 12h8M8 16h5',lez:'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 20c0-4 3-6 7-6s7 2 7 6M16 3.500a4 4 0 0 1 0 7M18 14.500c3 .7 4 2.700 4 5.500',web:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',mail:'M3 6h18v12H3zM3 7l9 7 9-7',cal:'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',plus:'M12 5v14M5 12h14',back:'M15 5l-7 7 7 7',undo:'M8 5L4 9l4 4M4 9h10a6 6 0 0 1 0 12h-3',pc:'M4 5h16v11H4zM2 20h20',gsm:'M8 3h8v18H8zM11 18h2',up:'M12 19V5M6 11l6-6 6 6',down:'M12 5v14M6 13l6 6 6-6',del:'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',text:'M5 6h14M12 6v13',foto:'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4',mega:'M4 10v4h3l8 4V6l-8 4zM18 9v6',x:'M6 6l12 12M18 6L6 18',ok:'M5 13l4 4L19 7',let:'M12 4L3 20h18zM12 10v5M12 17.5v.1'};
const I=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const G={HM:['Harmonie','#651D32','kv'],DB:['Drumband','#BA0C2F','db'],MF:['Muziekfabriek','#0076A8','mf'],F:['Fans','#651D32','kv']};
const LT={tickets:['Tickets','Koop je tickets','Tickets volgen snel'],in:['Inschrijven','Schrijf je in','Inschrijven kan binnenkort'],info:['Meer info','Meer info','Meer info volgt']};
const KF={ttc:["TT Commons",[600],0,-0.03,0.98,1]},KW={400:'Gewoon',500:'Medium',600:'DemiBold',700:'Bold',800:'ExtraBold',900:'Black'};
/* lettertype van de kop: per brief, anders voor alle brieven */
const kp=l=>{const x=l.kop?l:S,id=x.kop||'ttc-600',i=id.lastIndexOf('-'),f=id.slice(0,i),k=KF[f]||KF.ttc;return{id,f,w:+id.slice(i+1),k,up:x.kc??!!k[2]}};
const kl=l=>document.fonts.load(`20px "K-${kp(l).id}"`);
const GL={A:['Alle leden','#272727','kv','a'],...G},FK='#2F6B4F',kleur=g=>g==='F'?FK:GL[g][1];
const url=x=>x[6],ST={z:'Zeker',v:'Onder voorbehoud',t:'Nog te bepalen'};
let PH={},FU={},SITE=[],BR=null;
const LEEG="data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect width="600" height="400" fill="#EFEAE1"/></svg>');
const CT={website:"Website",concert:"Concert",koers:"Koers",drumband:"Drumband",jeugd:"Muziekfabriek",repetitie:"Repetitie",stoet:"Stoet",samen:"Samen",eigen:"Eigen foto’s"};
const DG=['zondag','maandag','dinsdag','woensdag','donderdag','vrijdag','zaterdag'],MD=['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december'];
const MS=['jan','feb','mrt','apr','mei','jun','jul','aug','sep','okt','nov','dec'];
const D=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)},iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const now=new Date(),today=iso(now),A=['HM','DB','MF'];
const E=(id,d,e,t,h,p,n,g,s='z')=>({id,d,e,t,h,p,n,g,s});
const T=t=>({k:'tekst',t}),F=f=>({k:'foto',f}),X=(e,t,f='',z='groot',c='')=>({k:'act',e,t,f,z,c}),ST_=(h,t='')=>({k:'tekst',h,t}),O=(h,t,c='')=>({k:'oproep',h,t,c}),AG=(m=4)=>({k:'agenda',h:'In je agenda',m,skip:[]});

let S,sel=-1,hist=[],last='',look=false,tm=0;
const cur=()=>S?.L?.find(l=>l.id===S.open),ev=i=>S.ev.find(e=>e.id===i);
const dn=e=>D(e.d).getDate()+(e.e?'–'+D(e.e).getDate():''),mi=e=>D(e.d).getMonth();
const wd=e=>DG[D(e.d).getDay()].slice(0,2)+(e.e?' – '+DG[D(e.e).getDay()].slice(0,2):'');
const sorted=()=>[...S.ev].sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0),mine=g=>sorted().filter(e=>(g==='A'?e.g.some(x=>x!=='F'):e.g.includes(g))&&(e.e||e.d)>=today);
/* de dag waarop een brief vertrekt: maand bovenaan en agenda volgen die dag */
let OP=0;
const vd=l=>new Date(OP||l.verz||l.plan||(l.wil>today?D(l.wil):now));
const win=(l,b)=>{const v=vd(l),a=iso(v),x=new Date(v.getFullYear(),v.getMonth()+ +b.m+1,0);return sorted().filter(e=>(l.g==='A'?e.g.some(y=>y!=='F'):e.g.includes(l.g))&&(e.e||e.d)>=a&&D(e.d)<=x)};
const save=()=>{if(!S)return;try{const{v,f,lf,pc,open,k,m}=S;localStorage.setItem('kv-ui',JSON.stringify({v,f,lf,pc,open,k,m}))}catch{}DB.bewaar(S.ev,S.L)};
const mark=()=>{const s=JSON.stringify(S.L);if(last&&s!==last){hist.push(last);if(hist.length>60)hist.shift();const c=cur();if(c){c.by=DB.ik.naam;c.at=Date.now()}}last=JSON.stringify(S.L);$('undo').disabled=!hist.length;save()};
const src=(f,t)=>FU[f]?FU[f][t?1:0]:LEEG,/* uitgeknipte beelden (id begint met p) houden hun doorzichtige achtergrond */
knip=f=>/^p\d/.test(f||''),py=b=>b.y??parseInt((PH[b.f]?.[1]||'50% 45%').split(' ')[1]),img=(f,b)=>`<img class="p" src="${esc(src(f))}" alt="${esc(PH[f]?.[0]||'Eigen foto')}" style="object-position:50% ${b?py(b):45}%${b&&b.z!=='klein'?`;aspect-ratio:${b.r==='heel'?'auto':b.r==='hoog'?'3/2':'2/1'}`:''}${b?.a?`;background:${b.a}`:''}">`;
const toast=(t,u)=>{$('toast').innerHTML=`<span>${esc(t)}</span>${u?'<button data-undo>Ongedaan maken</button>':''}`;$('toast').hidden=false;clearTimeout(tm);tm=setTimeout(()=>$('toast').hidden=true,4500)};

/* titelgrootte: het langste woord moet op de regel passen */
let LK={};const cx=document.createElement('canvas').getContext('2d');
const lu=(t,w,max,K)=>{const k=[t,w,max,K?.id,K?.up].join('|');if(LK[k])return LK[k];const cap=!K||K.up,sp=K?-K.k[3]*100:13.5;cx.font=K?`100px "K-${K.id}",TTC`:'100px Lulo,"Arial Black"';const m=Math.max(1,...(cap?String(t||'').toUpperCase():String(t||'')).split(/\s+/).map(x=>cx.measureText(x).width-sp*x.length));return LK[k]=Math.max(11,Math.min(max*(K?K.k[5]:1),Math.floor(w/m*97)))+'px'};
const long=e=>[e.e?`${DG[D(e.d).getDay()]} ${D(e.d).getDate()} tot ${DG[D(e.e).getDay()]} ${D(e.e).getDate()} ${MD[D(e.e).getMonth()]}`:`${DG[D(e.d).getDay()]} ${dn(e)} ${MD[mi(e)]}`,e.h,e.p].filter(Boolean).join(', ');
const maand=l=>`${MD[vd(l).getMonth()]} ${vd(l).getFullYear()}`;
function mail(l,ed,pc){
 const fan=l.g==='F',W=pc?512:342,aut=(k,x)=>ed?`<button class="aut" data-uit="${k}" title="Gaat vanzelf">${x}</button>`:x;
 const ce=(i,p,v,ph,f)=>`${f?`style="font-size:${lu(v||ph,f[0],f[1],f[2]&&kp(l))}" data-lu="${f}"`:''} ${ed?`contenteditable="plaintext-only" data-i="${i}" data-p="${p}" data-ph="${ph}" spellcheck="true"`:''}>${esc(v)}`,g=GL[l.g];let half=0;
 const pw=(i,x)=>ed?`<div class="pw">${x}<div class="pbs"><button class="pb" data-lib="${i}">${I('foto')}${x.startsWith('<img')?'Foto wijzigen':'Foto toevoegen'}</button>${x.startsWith('<img')?`<button class="pb pz" data-weg="${i}" aria-label="Foto weghalen" title="Foto weghalen">${I('x')}</button>`:''}</div></div>`:`<div class="pw">${x}</div>`;
 const body=l.b.map((b,i)=>{let c='',h='';const e=b.k==='act'&&ev(b.e);
  const sm=x=>x?.k==='act'&&x.z==='klein';
  if(sm(b)){if(half){half=0;c='h r'}else if(sm(l.b[i+1])){half=1;c='h l'}}else half=0;
  const hw=c&&pc?(fan?224:244):W-(fan?30:0);
  if(b.k==='foto'){c='full foto';h=pw(i,img(b.f,b))}
  if(b.k==='titel')h=`<div class="kop t1" ${ce(i,'t',l.t,'Titel',[W,pc?60:46,1])}</div>${ed||l.t2?`<div class="kop t2" ${ce(i,'t2',l.t2,'Tweede regel',[W,pc?60:46,1])}</div>`:''}`;
  if(b.k==='tekst'&&'h'in b){if(!ed&&!b.t)return'';h=`<div class="stk"><h3 class="lu" ${ce(i,'h',b.h,'Titel van dit stuk',[W,pc?20:18])}</h3><div class="tx" ${ce(i,'t',b.t,'Schrijf hier je tekst. Laat je dit leeg, dan valt het stuk weg.')}</div></div>`}
  else if(b.k==='komt')h=`<div class="kmt">${I('cal')}<span>Hier ${b.n==1?'komt vanzelf de eerstvolgende activiteit':`komen vanzelf de ${b.n} eerstvolgende activiteiten`} uit de kalender</span></div>`;
  else if(b.k==='tekst')h=`<div class="tx" ${ce(i,'t',b.t,'Schrijf hier je tekst')}</div>`;
  if(b.k==='groet')h=`<div class="si" ${ce(i,'t',b.t,'Groeten')}</div>`;
  if(b.k==='act'){const kl=c&&pc;c+=' a';h=e?`<div class="ev1">${b.f?pw(i,img(b.f,b)):sm(b)&&c.startsWith('h')&&!l.b[i+(c.startsWith('h l')?1:-1)]?.f?`<div class="tile laag"><b class="lu ${e.e?'s':''}">${dn(e)}</b><span class="lu">${e.e?MS[mi(e)]:MD[mi(e)]}</span>${ed?`<button class="pb kl_" data-lib="${i}" aria-label="Foto toevoegen" title="Foto toevoegen">${I('foto')}</button>`:''}</div>`:sm(b)&&c.startsWith('h')?pw(i,`<div class="tile"><b class="lu ${e.e?'s':''}">${dn(e)}</b><span class="lu">${MD[mi(e)]}</span></div>`):ed?`<button class="pe" data-lib="${i}">${I('foto')}Foto toevoegen</button>`:''}<div class="dl">${esc(long(e))}</div><h3 class="lu" style="font-size:${lu(e.t,hw,kl?16:24)}">${esc(e.t)}</h3>${flag(e)}${ed||b.t?`<div class="d" ${ce(i,'t',b.t,'Wat moeten mensen weten?')}</div>`:''}${e.lt&&!b.nob?e.l?`<span class="bt ${e.lt==='info'?'o':''}" title="${esc(e.l)}">${LT[e.lt][1]}</span>`:`<div class="sn">${LT[e.lt][2]}</div>`:''}</div>`:'<div class="ev1 q">Kies een datum uit de kalender.</div>'}
  if(b.k==='oproep'){c='full';h=`<div class="op"><h3 class="lu" ${ce(i,'h',b.h,'Titel van je oproep',[W-(fan?40:0),pc?22:20])}</h3><div class="d" ${ce(i,'t',b.t,'Wat vraag je?')}</div>${b.c?`<span class="bt" ${ce(i,'c',b.c,'Knop')}</span>`:''}</div>`}
  if(b.k==='agenda'){const r=win(l,b).filter(e=>!b.skip.includes(e.id));h=`<div class="ag"><h3 class="lu" ${ce(i,'h',b.h,'Titel',[W,pc?24:21])}</h3>${r.map(e=>`<div class="ar" data-ar="${e.id}"><b>${wd(e).length>2?'':wd(e)+' '}${dn(e)} ${MS[mi(e)]}</b><div><b>${esc(e.t)}</b>${[e.h,e.p,e.n].some(Boolean)?`<div>${esc([e.h,e.p,e.n].filter(Boolean).join(', '))}</div>`:''}${enkel(l,e)?`<div>${enkel(l,e)}</div>`:''}${flag(e)}</div>${e.l&&e.lt?`<u title="${esc(e.l)}">${LT[e.lt][0]}</u>`:''}</div>`).join('')||'<p class="q">Nog geen data in deze periode.</p>'}</div>`}
  return`<div class="w ${c} ${ed&&sel===i?'sel':''}" data-w="${i}">${h}${ed?`<div class="tools"><button data-mv="-1" aria-label="Omhoog" ${i?'':'disabled'}>${I('up')}</button><button data-mv="1" aria-label="Omlaag" ${i<l.b.length-1?'':'disabled'}>${I('down')}</button>${b.k==='titel'?'':`<button data-rm aria-label="Verwijderen">${I('del')}</button>`}</div><button class="plus" data-plus="${i}" aria-label="Blok toevoegen">${I('plus')}</button>`:''}</div>`}).join('');
 return`<div class="m ${ed?'ed':''} ${fan?'fan':''} ${pc?'':'gsm'}" style="--g:${g[1]};--kf:'K-${kp(l).id}';--ks:${kp(l).k[3]}em;--kl:${kp(l).k[4]};--kt:${kp(l).up?'uppercase':'none'}"><div class="hd">${aut('logo',`<img src="logo-${g[2]}-${g[3]||'c'}.png" alt="${g[2]==='kv'?'Kunst Veredelt':g[0]}">`)}<span>${aut('maand',maand(l))}</span></div><div class="bs">${body}</div><div class="ft ${ed&&sel===99?'sel':''}" data-w="99"><img src="logo-kv-${fan?'c':'w'}.png" alt="Kunst Veredelt">Timmermanstraat 16, 8770 Ingelmunster<br>info@kunst-veredelt.be<br><u>Voorkeuren</u><u>Uitschrijven</u>${S.free?'<br><span class="sib">Sent with<b>Brevo</b></span>':''}</div></div>`}

/* in een brief aan iedereen: voor wie is deze datum? */
const enkel=(l,e)=>l.g==='A'&&A.some(x=>!e.g.includes(x))?'Enkel '+e.g.filter(x=>x!=='F').map(x=>G[x][0]).join(' en '):'';
const flag=e=>(e.s!=='z'?`<div class="q">${e.s==='v'?'onder voorbehoud':'nog te bepalen'}</div>`:'')+(e.was?`<div class="nw">Gewijzigd, was ${esc(e.was)}</div>`:'');

const mk=(k,c)=>`<button class="gkn ${c}" data-mk="${k}" style="--c:${kleur(k)};--t:#fff">${GL[k][0]}</button>`;
const tl=l=>[l.t,l.t2].filter(Boolean).join(' ')||'Zonder titel';
const wn=t=>{const n=Math.round((D(today)-D(iso(new Date(t))))/864e5),d=new Date(t);return n<1?'vandaag':n===1?'gisteren':n<7?DG[d.getDay()]:d.getDate()+' '+MD[d.getMonth()]};
const wie=l=>`<em class="pil" style="--c:${kleur(l.g)};--t:#fff">${GL[l.g][0]}</em>`,vast=l=>!!(l.verz||l.plan);
const uur=t=>{const d=new Date(t);return d.getHours()+'u'+(d.getMinutes()?String(d.getMinutes()).padStart(2,'0'):'')},dgn=(a,b)=>Math.round((D(iso(new Date(a)))-D(iso(new Date(b))))/864e5);
const dag=t=>{const n=dgn(t,Date.now()),d=new Date(t);return n===0?'vandaag':n===1?'morgen':n===-1?'gisteren':DG[d.getDay()]+' '+d.getDate()+' '+MD[d.getMonth()]};
const aan=g=>({A:'alle leden',F:'de fans'})[g]||'de '+GL[g][0];
/* te veel mails kort na elkaar: brieven voor dezelfde mensen binnen drie dagen */
let VM=[];
const zelfde=(a,b)=>a===b||(a==='A'&&b!=='F')||(b==='A'&&a!=='F');
const druk=(l,t)=>[...VM,...S.oud||[]].filter(x=>x.id!==l.id&&(x.verz||x.plan)&&zelfde(x.g,l.g)&&Math.abs(dgn(x.verz||x.plan,t))<=3).sort((a,b)=>+new Date(a.verz||a.plan)-new Date(b.verz||b.plan));
const rustig=(l,t)=>{const d=new Date(t);d.setHours(10,0,0,0);for(let i=0;i<60;i++){if(+d>Date.now()&&!druk(l,+d).length)return+d;d.setDate(d.getDate()+1)}return 0};
let CF=null,VT=false;
async function cijfers(){if(CF)return;CF={};try{CF=(await DB.functie('kv-brevo',{actie:'cijfers'})).cijfers||{};if(S.v==='home'&&!S.open)home()}catch{}}
/* vaste opbouw per groep, naar de gewoontes in de nieuwsbrieven van 2025 en 2026 */
const SJ=g=>{const ph=(so,...i)=>i.find(f=>PH[f])||kies(so),b={
 A:[F(ph('samen','sam236','web-1728-1867')),{k:'titel'},T('Dag allemaal,\n\n'),{k:'komt',n:2},ST_('Praktisch'),ST_('Wist je dat'),{...AG(12),h:'Jaarkalender'},{k:'groet',t:'Muzikale groeten,\nHet bestuur'}],
 HM:[F(ph('concert','con246','web-1694-1864')),{k:'titel'},T('Beste muzikanten,\n\n'),{k:'komt',n:2},ST_('Praktische afspraken'),ST_('Wist je dat'),{...AG(12),h:'Jaarkalender'},{k:'groet',t:'Muzikale groeten,\nHet bestuur'}],
 DB:[F(ph('drumband','dru51','web-1852-1859')),{k:'titel'},T('Dag drummers,\n\n'),{k:'komt',n:2},ST_('Praktisch'),ST_('Weetjes'),{...AG(4),h:'Nog even alles op een rij'},{k:'groet',t:'Tot op de volgende nieuwsbrief!\nWerkgroep drumband:\nKasper, Kristof, Lore en Vincent'}],
 MF:[F(ph('jeugd','jeu95','web-1854-1868')),{k:'titel'},T('Dag Muziekfabrikanten,\n\n'),{k:'komt',n:2},ST_('Goed om te weten'),ST_('Tip van de maand'),{...AG(4),h:'Wat staat er op de planning?'},{k:'groet',t:'Tot de volgende!\nWerkgroep Jeugd\nKasper D., Wout, Danitza, Zoë, Merel, Michiel, Kasper V., Rhine en Louis'}],
 F:[{k:'titel'},F(ph('koers','web-1694-1864')),T('Dag vriend van Kunst Veredelt,\n\n'),{k:'komt',n:1},{...AG(12),h:'Kom eens luisteren'},{k:'groet',t:'Tot dan,\nKasper'}]}[g];
 return{id:'sj-'+g,sj:1,g,sub:'',t:g==='MF'?'Fabrieksnieuws':'',t2:'',b}};
const sjb=g=>S.L.find(l=>l.id==='sj-'+g)||SJ(g);
const sjablonen=()=>box(`<h2>Sjablonen</h2><p class="sub">Zo begint een nieuwe nieuwsbrief voor elke groep: met de juiste aanspreking, vaste stukken en afsluiting.</p><div class="sjl">${Object.keys(GL).map(g=>{const l=sjb(g),a=l.b.find(b=>b.k==='tekst')?.t.trim().split('\n')[0]||'';return`<button data-sj="${g}">${wie(l)}<span>${esc(a)}</span>${I('pen')}</button>`}).join('')}</div><div class="act"><button class="btn" data-x>Sluiten</button></div>`);
/* ---------- profiel ---------- */
const init=n=>n.trim().split(/\s+/).map(x=>x[0]).slice(0,2).join('').toUpperCase();
const wieben=()=>{const k=DB.ik;$('wie').innerHTML=`<button data-prof aria-label="Profiel en voorkeuren van ${esc(k.naam)}"><i style="background:${kleur(k.groep)}">${esc(init(k.naam))}</i><span><b>${esc(k.naam)}</b><small>Profiel en voorkeuren</small></span></button>`};
function profiel(){const k=DB.ik;box(`<h2>Profiel en voorkeuren</h2><form id="pf"><label class="fd">Naam<input id="pn" required maxlength="60" value="${esc(k.naam)}"></label><p class="sub" style="margin:-10px 0 18px;font-size:15px">Zo zien de anderen wie een brief bewerkte of verstuurde.</p><label class="fd">Ik schrijf meestal voor<select id="pg">${Object.entries(GL).map(([g,v])=>`<option value="${g}" ${g===k.groep?'selected':''}>${v[0]}</option>`).join('')}</select></label><p class="sub" style="margin:-10px 0 18px;font-size:15px">Deze groep staat groot bij een nieuwe nieuwsbrief en is al aangeduid als je een datum toevoegt.</p><div class="act"><button class="btn pri">Bewaren</button><button type="button" class="btn" data-x>Sluiten</button></div></form><div class="pfl"><p>Aangemeld met ${esc(k.email)}</p>${k.beheer?'<button data-team>Team beheren</button>':''}<button data-ww>Wachtwoord wijzigen</button><button data-uit>Afmelden</button></div>`);
 $('pf').onsubmit=async e=>{e.preventDefault();const naam=$('pn').value.trim(),groep=$('pg').value,b=e.submitter;if(!naam)return;b.disabled=true;try{await DB.profiel(naam,groep)}catch{b.disabled=false;return toast('Dat lukte niet. Probeer het opnieuw.')}
  for(const l of S.L)if(l.by===k.naam)l.by=naam;k.naam=naam;k.groep=groep;S.who=groep;QG=null;LG='';wieben();$('dlg').close();all();toast('Voorkeuren bewaard')}}
/* ---------- samen werken: wie zit in welke brief? ---------- */
let AND=[],dicht='',plek='',ververs=0;
const werkt=id=>AND.filter(a=>a.brief===id&&a.werkt);
function zit(){const l=cur(),m={naam:DB.ik.naam,groep:DB.ik.groep,brief:l?.id||'',werkt:!!l&&!look&&!vast(l)},k=JSON.stringify(m);if(k!==plek){plek=k;DB.zit(m)}
 const w=l?werkt(l.id):[],n=w.map(x=>x.naam).join(' en ');$('bez').hidden=!w.length;if(w.length)$('bez').innerHTML=`<span>${I('pen')}<b>${esc(n)} ${w.length>1?'werken':'werkt'} nu in deze ${l.sj?'sjabloon':'nieuwsbrief'}.</b> ${look?'Je kijkt mee.':'Let op dat jullie elkaars tekst niet overschrijven.'}</span>${look&&!vast(l)?'<button class="btn" data-toch>Toch bewerken</button>':''}`}
async function vers(){if(DB.open()||$('dlg').open||S.v==='lez'||(S.open&&!look))return;try{await haal();all()}catch{}}
const seintje=()=>{clearTimeout(ververs);ververs=setTimeout(vers,600)};
const samen=w=>{AND=w;const l=cur();if(l&&dicht===l.id&&!werkt(l.id).length){dicht='';look=false;seintje();setTimeout(()=>{if(cur()===undefined)return;all();toast('Je kan nu verder in deze brief')},900)}else if(!S.open&&S.v==='home')home();zit()};
function home(){for(const l of S.L)if(l.plan&&new Date(l.plan)<=new Date()){l.verz=l.plan;delete l.plan}
 const f=S.lf||'',in_=l=>!f||l.g===f,L=S.L.filter(l=>!l.sj&&!vast(l)&&in_(l)).sort((a,b)=>(a.wil||'9')<(b.wil||'9')?-1:(a.wil||'9')>(b.wil||'9')?1:new Date(b.at||0)-new Date(a.at||0)),Q=S.L.filter(l=>l.plan&&in_(l)).sort((a,b)=>new Date(a.plan)-new Date(b.plan)),V=[...S.L.filter(l=>l.verz),...(S.oud||[]).map(x=>({...x,oud:1}))].filter(in_).sort((a,b)=>new Date(b.verz)-new Date(a.verz));
 $('sub-home').textContent=S.L.length?'Iedereen in het team ziet en bewerkt dezelfde nieuwsbrieven.':'Begin een nieuwsbrief: de data uit de kalender staan er meteen in.';
 $('lf').innerHTML=[['','Alles'],...Object.entries(GL).map(([k,v])=>[k,v[0]])].map(([k,n])=>`<button class="${f===k?'on':''}" aria-pressed="${f===k}" data-lf="${k}">${n}</button>`).join('');
 $('cards').innerHTML=L.map(l=>{const n=doe(l);return`<button class="card" data-open="${l.id}"><span class="th"><div inert>${mail(l,false,true)}</div></span><b>${esc(tl(l))}</b><small>${wie(l)}</small>${l.wil?`<span class="rg">${I('cal')}<span>${l.wil<today?'Was voorzien op':'Voorzien op'} ${DG[D(l.wil).getDay()]} ${D(l.wil).getDate()} ${MD[D(l.wil).getMonth()]}</span></span>`:''}${l.at?`<span class="rg">${I('pen')}<span>Bewerkt ${l.by?'door '+esc(l.by)+', ':''}${wn(l.at)}</span></span>`:''}${werkt(l.id).map(a=>`<span class="rg nu_"><i style="background:${kleur(a.groep)}">${esc(init(a.naam))}</i><span>${esc(a.naam)} is hier nu bezig</span></span>`).join('')}${n.length?`<span class="rg let">${I('let')}<span>${esc(n[0].m)}${n.length>1?`, en nog ${n.length-1}`:''}</span></span>`:''}</button>`}).join('')||'<p class="leegt">Niemand is hier met een nieuwsbrief bezig.</p>';
 const rij=(l,t,x,k)=>{const d=new Date(t);return`<div class="br"><div class="dd">${d.getDate()}<small>${MS[d.getMonth()]}</small></div><button class="vt" ${l.oud?'data-oud':'data-open'}="${l.id}"><b>${esc(tl(l))}</b><small>${wie(l)}${l.by?`<span>${l.plan?'Ingepland':'Verstuurd'} door ${esc(l.by)}</span>`:''}</small></button><span class="gz">${x}</span>${k}</div>`};
 $('ipv').hidden=!Q.length;$('ip').innerHTML=Q.map(l=>rij(l,l.plan,`vertrekt ${dag(l.plan).replace(/ \d.*/,'')} om ${uur(l.plan)}`,`<button class="btn" data-vrij="${l.id}">Toch aanpassen</button>`)).join('');
 $('vzv').hidden=!V.length;const vj=t=>new Date(t).getFullYear();let jr=now.getFullYear();$('vz').innerHTML=V.slice(0,VT?1e3:10).map(l=>{const c=CF?.[l.id],y=vj(l.verz),j=y!==jr?`<h3 class="vj">${y}</h3>`:'';jr=y;return j+rij(l,l.verz,c?`${c.geopend} van ${c.aangekomen} geopend`:'',l.oud?`<button class="btn" data-oud="${l.id}">Bekijken</button>`:`<button class="btn" data-kopie="${l.id}">Opnieuw gebruiken</button>`)}).join('')+(V.length>10&&!VT?`<button class="btn" data-meer style="margin-top:20px">Toon alle ${V.length} nieuwsbrieven</button>`:'');
 scale();if(V.some(l=>!l.oud))cijfers()}
/* oude brief: eigen kader zonder scripts, zodat de opmaak van toen niets van de app raakt */
async function oud(id){const l=S.oud.find(x=>x.id===id);box(`<h2>${esc(l.t)}</h2><p class="sub">Verstuurd op ${new Date(l.verz).getDate()} ${MD[new Date(l.verz).getMonth()]} ${new Date(l.verz).getFullYear()}${l.by?' door '+esc(l.by):''}, naar ${aan(l.g)}.</p><iframe id="ob" class="ob" sandbox="allow-popups allow-popups-to-escape-sandbox" referrerpolicy="no-referrer" title="${esc(l.t)}"></iframe><div class="act"><button class="btn" data-x>Sluiten</button></div>`);$('dlg').className='big';
 try{const h=await DB.oud(id);if($('ob'))$('ob').srcdoc='<base target="_blank">'+h}catch{toast('Deze nieuwsbrief kon niet geladen worden')}}
async function oudInladen(f){box('<h2>Oude nieuwsbrieven inladen</h2><p id="ft">Even geduld, de foto’s worden overgenomen…</p>');
 try{const j=JSON.parse(await f.text());if(j.soort!=='kv-archief'||!Array.isArray(j.brieven))throw new Error('Dit is niet het juiste bestand.');
  const re=/<img[^>]*?src="(https:[^"]+)"/g,b=j.brieven,u=[...new Set(b.flatMap(x=>[...x.html.matchAll(re)].map(m=>m[1])))],r=u.length?(await DB.functie('kv-archief',{beelden:u.map(x=>x.replace(/&amp;/g,'&'))})).beelden:{};
  for(const x of b)x.html=x.html.replace(re,(m,s)=>{const n=r[s.replace(/&amp;/g,'&')];return n?m.replace(s,n):m});
  $('ft').textContent='De nieuwsbrieven worden bewaard…';await DB.oudBij(b.map(({id,datum,titel,groep,door,html})=>({id,datum,titel,groep,door,html})));await haal();$('dlg').close();S.v='home';S.open='';all();toast(`${b.length} oude nieuwsbrieven ingeladen`)}
 catch(e){if($('ft'))$('ft').outerHTML=`<p>${esc(e.message||'Dat lukte niet.')}</p><div class="act"><button class="btn" data-x>Sluiten</button></div>`}}
const scale=()=>document.querySelectorAll('.th').forEach(t=>{if(t.clientWidth)t.firstChild.style.transform=`scale(${t.clientWidth/600})`});addEventListener('resize',scale);

const gk=(on,at)=>Object.entries(G).map(([k,v])=>`<button type="button" class="gk" ${at} data-k="${k}" aria-pressed="${on.includes(k)}" style="--c:${kleur(k)};--t:#fff">${v[0]}</button>`).join('');
let QG=null;
/* ---------- feestdagen en schoolvakanties (Vlaanderen), berekend voor elk jaar ---------- */
const pasen=y=>{const a=y%19,b=y/100|0,c=y%100,h=(19*a+b-(b>>2)-((b-((b+8)/25|0)+1)/3|0)+15)%30,l=(32+2*(b%4)+2*(c>>2)-h-c%4)%7,m=(a+11*h+22*l)/451|0,n=h+l-7*m+114;return new Date(y,(n/31|0)-1,n%31+1)};
const plus=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n),maandag=d=>plus(d,-((d.getDay()+6)%7)),DV={};
function dagen(y){if(DV[y])return DV[y];const f={},v={},z=(d,t,s)=>{const k=iso(d);f[k]=f[k]?{t:f[k].t+', '+t,s:f[k].s||s}:{t,s}},P=pasen(y),D_=(m,d)=>new Date(y,m-1,d),vak=(s,n,t)=>{for(let i=0;i<n;i++)v[iso(plus(s,i))]=t};
 const nde=(m,n)=>{const e=D_(m,1);return plus(e,(7-e.getDay())%7+7*(n-1))};
 z(D_(1,1),'Nieuwjaar',1);z(P,'Pasen',1);z(plus(P,1),'Paasmaandag',1);z(D_(5,1),'Dag van de Arbeid',1);z(plus(P,39),'O.L.H.-Hemelvaart',1);z(plus(P,40),'Brugdag');z(plus(P,49),'Pinksteren',1);z(plus(P,50),'Pinkstermaandag',1);z(D_(7,11),'Vlaamse feestdag');z(D_(7,21),'Nationale feestdag',1);z(D_(8,15),'O.L.V.-Hemelvaart',1);z(D_(11,1),'Allerheiligen',1);z(D_(11,11),'Wapenstilstand',1);z(D_(12,25),'Kerstmis',1);
 z(nde(5,2),'Moederdag');z(nde(6,2),'Vaderdag');z(D_(12,6),'Sinterklaas');z(D_(12,24),'Kerstavond');z(D_(12,31),'Oudejaar');
 const h=D_(11,1);vak(h.getDay()===0?D_(11,2):maandag(h),7,'Herfstvakantie');
 for(const j of[y-1,y]){const k=new Date(j,11,25);vak([0,6].includes(k.getDay())?plus(maandag(k),7):maandag(k),14,'Kerstvakantie')}
 vak(plus(P,-48),7,'Krokusvakantie');const a=D_(4,1);vak(P.getMonth()===2?plus(P,1):P>D_(4,15)?plus(P,-13):plus(a,(8-a.getDay())%7),14,'Paasvakantie');vak(D_(7,1),62,'Zomervakantie');
 return DV[y]={f,v}}
const feest=k=>dagen(+k.slice(0,4)).f[k],vakantie=k=>dagen(+k.slice(0,4)).v[k];
const opdag=k=>sorted().filter(e=>(!S.f||e.g.includes(S.f))&&e.d<=k&&(e.e||e.d)>=k);
const gkl=e=>{const g=S.f||(e.g.length===1?e.g[0]:e.g.filter(x=>x!=='F').length===1?e.g.find(x=>x!=='F'):'');return g?kleur(g):'#272727'},gkt=()=>'#fff';
const cellen=(y,m)=>{const a=maandag(new Date(y,m,1)),n=Math.ceil(((new Date(y,m,1).getDay()+6)%7+new Date(y,m+1,0).getDate())/7)*7;return Array.from({length:n},(_,i)=>plus(a,i))};
function weergave(){const w=S.k||'lijst',[y,m]=(S.m||today.slice(0,7)).split('-').map(Number);
 const kop=w==='lijst'?'':`<div class="kn"><button class="ico" data-km="-1" aria-label="Vorige">${I('back')}</button><h2>${w==='jaar'?y:MD[m-1]+' '+y}</h2><button class="ico om" data-km="1" aria-label="Volgende">${I('back')}</button><button class="btn" data-km="0">Vandaag</button></div>`;
 $('kw').innerHTML=`<div class="chs">${[['lijst','Lijst'],['maand','Maand'],['jaar','Jaar']].map(([k,n])=>`<button data-kv="${k}" class="${k===w?'on':''}">${n}</button>`).join('')}</div>${kop}`;
 if(w==='lijst')return;
 if(w==='maand'){const M=y+'-'+String(m).padStart(2,'0');let vv='';
  $('months').innerHTML=`<div class="mk">${['maandag','dinsdag','woensdag','donderdag','vrijdag','zaterdag','zondag'].map(d=>`<div class="wdk"><span>${d.slice(0,2)}</span><i>${d.slice(2)}</i></div>`).join('')}${cellen(y,m-1).map((d,i)=>{const k=iso(d),f=feest(k),v=vakantie(k),l=opdag(k),toon=v&&(v!==vv||i%7===0);vv=v;
   return`<div class="ce ${k.slice(0,7)===M?'':'an'} ${v?'va':''} ${k===today?'nu':''}"><button class="nw_" data-nd="${k}" aria-label="Nieuwe datum op ${d.getDate()} ${MD[d.getMonth()]}"></button><div class="cn"><b class="${f?.s?'fe':''}">${d.getDate()}</b><span>${f?`<em class="${f.s?'fe':''}">${esc(f.t)}</em>`:''}${toon?`<em>${v}</em>`:''}</span></div>${l.map(e=>`<button class="ch ${e.s==='z'?'':'on_'}" data-e="${e.id}" style="--c:${gkl(e)};--t:${gkt(gkl(e))}" title="${esc(e.t)}${e.s==='z'?'':', '+ST[e.s].toLowerCase()}">${e.h&&e.d===k?`<i>${esc(e.h)}</i> `:''}<span>${esc(e.t)}</span></button>`).join('')}</div>`}).join('')}</div>
  <div class="mlijst">${sorted().filter(e=>(!S.f||e.g.includes(S.f))&&e.d.slice(0,7)<=M&&(e.e||e.d).slice(0,7)>=M).map(e=>`<button class="lzr" data-e="${e.id}"><b>${dn(e)}</b><span>${esc(e.t)}${e.h?', '+esc(e.h):''}</span></button>`).join('')||'<p class="sub">Niets gepland deze maand.</p>'}</div>`}
 else $('months').innerHTML=`<div class="jr">${MD.map((n,q)=>`<div class="jm"><button data-kj="${y}-${String(q+1).padStart(2,'0')}">${n}</button><div class="jg">${['m','d','w','d','v','z','z'].map(d=>`<small>${d}</small>`).join('')}${cellen(y,q).map(d=>{const k=iso(d);if(d.getMonth()!==q)return'<s></s>';const l=opdag(k),f=feest(k),c=l.length?(l.length>1&&new Set(l.map(gkl)).size>1?'#272727':gkl(l[0])):'';return`<span class="${vakantie(k)?'va':''} ${f?.s?'fe':''} ${k===today?'nu':''}" title="${esc([...l.map(e=>e.t),f?.t,vakantie(k)].filter(Boolean).join(', '))}">${c?`<b class="${l.every(e=>e.s!=='z')?'on_':''}" style="--c:${c};--t:${gkt(c)}">${d.getDate()}</b>`:d.getDate()}</span>`}).join('')}</div></div>`).join('')}</div>`;
 $('months').insertAdjacentHTML('beforeend',`<div class="leg"><span><i class="va"></i>Schoolvakantie</span><span><b class="fe">1</b>Feestdag</span><span><i class="on_"></i>Nog niet zeker</span></div>`)}
function kalknop(d){if(d.kv){S.k=d.kv;S.m||=today.slice(0,7)}else if(d.kj){S.k='maand';S.m=d.kj}else if(d.km){if(d.km==='0')S.m=today.slice(0,7);else{const[y,m]=S.m.split('-').map(Number),x=new Date(y,m-1+(S.k==='jaar'?12:1)*+d.km,1);S.m=iso(x).slice(0,7)}}else if(d.nd){form(null,{d:d.nd});return true}else return false;cal();save();return true}
function cal(){$('vraag').innerHTML=vragen();QG??=S.who==='A'?[...A]:[S.who];$('qg').innerHTML=gk(QG,'data-qg');$('site').innerHTML=I('web')+'Agenda van de website';
 $('fil').innerHTML=[['','Alles'],...Object.entries(G).map(([k,v])=>[k,v[0]])].map(([k,n])=>`<button class="${S.f===k?'on':''}" data-f="${k}">${n}</button>`).join('');
 const m={};sorted().filter(e=>(e.e||e.d)>=today&&(!S.f||e.g.includes(S.f))).forEach(e=>(m[e.d.slice(0,7)]??=[]).push(e));
 $('months').innerHTML=Object.entries(m).map(([k,l])=>`<div class="mo"><h2>${MD[+k.slice(5)-1]} ${k.slice(0,4)}</h2>${l.map(e=>`<div class="row"><div class="dd">${dn(e)}<small>${wd(e)}</small></div><button class="tt" data-e="${e.id}">${esc(e.t)}<span>${esc([e.h,e.p,e.n].filter(Boolean).join(', ')||'Uur en plaats toevoegen')}${e.was?' (gewijzigd)':''}${e.w?', op de website':''}${e.lt?`, <em>${LT[e.lt][0].toLowerCase()}${e.l?'':', link volgt'}</em>`:''}</span></button><div class="gs">${gk(e.g,'data-tg="'+e.id+'"')}</div><select class="stt" id="st-${e.id}" data-st="${e.id}" data-s="${e.s}" aria-label="Status van ${esc(e.t)}">${Object.entries(ST).map(([a,b])=>`<option value="${a}" ${a===e.s?'selected':''}>${b}</option>`).join('')}</select></div>`).join('')}</div>`).join('')||'<p class="sub">Nog geen data voor deze groep. Typ er hierboven een.</p>';weergave()}
function parse(s){const m=s.trim().match(/^(?:(?:ma|di|wo|do|vr|za|zo)[a-z]*\s+)?(\d{1,2})(?:\s*[\/-]\s*|\s+)(\d{1,2}|[a-z]{3,9})\.?(?:\s+(\d{4}))?(?=\s|$)\s*(.*)$/i);if(!m)return;
 let mo=/^\d/.test(m[2])?+m[2]-1:MD.findIndex((x,i)=>x.startsWith(m[2].toLowerCase())||MS[i]===m[2].toLowerCase());if(mo<0||mo>11)return;
 let y=+m[3]||now.getFullYear(),d=new Date(y,mo,+m[1]);if(d.getMonth()!==mo)return;if(!m[3]&&iso(d)<today)d=new Date(y+1,mo,+m[1]);
 let r=m[4],h='';const u=r.match(/^(?:om\s+)?(\d{1,2})(?:u|:|h)(\d{2})?\s*/i);if(u){h=+u[1]+'u'+(u[2]&&u[2]!=='00'?u[2]:'');r=r.slice(u[0].length)}return{d:iso(d),h,t:r.trim()}}
const hint=()=>{const v=$('qi').value,p=parse(v);$('cal').classList.toggle('typt',!!v);$('qh').textContent=!v?'':p?`${DG[D(p.d).getDay()]} ${D(p.d).getDate()} ${MD[D(p.d).getMonth()]} ${p.d.slice(0,4)}${p.h?', '+p.h:''}${p.t?': '+p.t:'. Wat is er dan te doen?'}`:'Begin met de dag en de maand, bv. 27 maart'};

function insp(){
 const l=cur(),b=l.b[sel],box=$('insp');box.classList.toggle('no',sel<0);const lg=b&&['titel','tekst','groet'].includes(b.k);box.classList.toggle('leeg',!!lg);$('edit').classList.toggle('has',sel>=0&&!lg);
 const e0=b?.k==='act'&&ev(b.e);
 const pics=(p,none)=>`${b[p]?`<div class="now">${img(b[p],b)}</div>`:''}<button class="btn pri wide" data-lib>${I('foto')}${b[p]?'Andere foto kiezen':'Foto toevoegen'}</button><div class="ph">${sug(b,l).slice(0,6).map(f=>`<button data-pic="${f}" class="${b[p]===f?'on':''}" aria-label="${esc(PH[f][0])}"><img src="${esc(src(f,1))}" alt=""></button>`).join('')}</div>${b[p]?`<button class="btn wide" data-weg="${sel}">Foto weghalen</button>${b.z==='klein'?'':`<div class="lb2" style="margin-top:20px">Formaat</div><div class="chs"><button data-r="" class="${b.r==='hoog'||b.r==='heel'?'':'on'}">Smal</button><button data-r="hoog" class="${b.r==='hoog'?'on':''}">Hoger</button><button data-r="heel" class="${b.r==='heel'?'on':''}">Volledig</button></div>`}${knip(b[p])?`<div class="lb2">Achtergrond</div><div class="kls">${[['','Geen'],['#F4D9A0','Champagne'],['#E8E2D5','Zand'],[GL[l.g][1],'Kleur van de groep']].map(([k,n])=>`<button data-ag="${k}" class="${(b.a||'')===k?'on':''}" style="--c:${k||'transparent'}" aria-label="${n}" title="${n}"></button>`).join('')}</div>`:''}${b.r==='heel'&&b.z!=='klein'?'':`<label class="fd" style="margin-top:14px">Uitsnede hoger of lager<input type="range" id="py" min="0" max="100" value="${py(b)}"></label>`}`:''}`;
 const H=(t,s)=>`<h2>${t}<button class="ico x" id="ix" aria-label="Sluiten">${I('x')}</button></h2><p class="sub">${s}</p>`;
 const btn=`<label class="tg"><input type="checkbox" id="hasb" ${b?.c?'checked':''}>Knop tonen</label>`;
 if(dicht===l.id)return box.innerHTML=`<h2>Even wachten</h2><p class="sub">Zodra ${esc(werkt(l.id).map(x=>x.naam).join(' en ')||'je collega')} klaar is, kan jij verder. Je ziet elke wijziging vanzelf verschijnen.</p>`;if(l.verz)return verstuurd(l,box);if(l.plan)return ingepland(l,box);
 if(sel===99)box.innerHTML=H('Onderkant','Adres en uitschrijflink staan er altijd in.')+'<p class="sub">Zolang we het gratis plan van Brevo gebruiken, komt hieronder klein hun logo te staan.</p>';
 else if(!b&&l.sj)box.innerHTML=`<h2>Sjabloon</h2><p class="sub">Elke nieuwe nieuwsbrief voor ${aan(l.g)} begint zo. Pas de aanspreking, de vaste stukken en de afsluiting aan. Wat al geschreven is, verandert niet mee.</p><button class="btn" data-sjweg>Terug naar het oorspronkelijke sjabloon</button>`;
 else if(!b)box.innerHTML=`<h2>Nieuwsbrief</h2>${kijk(l)}<p class="sub">Klik op iets in de mail om het aan te passen, of typ gewoon in de tekst.</p><label class="fd">Onderwerp in de mailbox<input id="sub" value="${esc(l.sub)}" placeholder="${esc([l.t,l.t2].filter(Boolean).join(' '))}"></label><label class="fd">Voorzien om te versturen op<input type="date" id="wil" min="${today}" value="${l.wil||''}"></label><p class="sub" style="margin-top:-8px">Enkel een afspraak onder jullie. De mail vertrekt pas als je hem verstuurt of inplant.</p><button class="btn" id="rmL">Nieuwsbrief verwijderen</button>`;
 else if(b.k==='foto')box.innerHTML=H('Foto','Kies een foto of voeg er zelf een toe.')+pics('f');
 else if(b.k==='act')box.innerHTML=H('Activiteit','Dag, uur en plaats komen uit de kalender.')+`<div class="lb2">Foto</div>${pics('f',true)}<label class="fd" style="margin-top:20px">Datum<select id="acte">${mine(l.g).map(e=>`<option value="${e.id}" ${e.id===b.e?'selected':''}>${dn(e)} ${MS[mi(e)]}: ${esc(e.t)}</option>`).join('')}</select></label>${ev(b.e)?`<button class="btn" data-e="${b.e}" style="margin:-6px 0 20px">Datum aanpassen</button>`:''}<div class="lb2">Grootte</div><div class="chs"><button data-z="groot" class="${b.z==='groot'?'on':''}">Groot</button><button data-z="klein" class="${b.z==='klein'?'on':''}">Klein</button></div><div class="lb2">Knop</div>${e0?.lt?`<label class="tg"><input type="checkbox" id="nob" ${b.nob?'':'checked'}><span>${LT[e0.lt][0]} tonen<br><small>${e0.l?esc(e0.l.replace(/^https?:\/\//,'')):'Er is nog geen link'}</small></span></label>`:'<p class="sub">Zet een link voor tickets of inschrijvingen bij de datum in de kalender.</p>'}`;
 else if(b.k==='oproep')box.innerHTML=H('Oproep','Voor inschrijven, helpen of tickets.')+btn+(b.c?`<label class="fd" style="margin-top:10px">Link van de knop<input id="ol" type="url" value="${esc(b.l||'')}" placeholder="https://"></label>`:'');
 else if(b.k==='komt')box.innerHTML=H('Activiteiten','Bij een nieuwe nieuwsbrief vult de app deze plek met data uit de kalender.')+`<div class="lb2">Hoeveel?</div><div class="chs">${[1,2,3,4].map(n=>`<button data-kn="${n}" class="${+b.n===n?'on':''}">${n}</button>`).join('')}</div>`;
 else if(b.k==='agenda')box.innerHTML=H('Agenda','Vult zich vanzelf met de data van deze groep.')+`<label class="fd">Hoe ver vooruit<select id="agm">${[[2,'2 maanden'],[4,'4 maanden'],[5,'5 maanden'],[12,'Heel het jaar']].map(([v,n])=>`<option value="${v}" ${+b.m===v?'selected':''}>${n}</option>`).join('')}</select></label>${win(l,b).map(e=>`<label class="tg"><input type="checkbox" data-sk="${e.id}" ${b.skip.includes(e.id)?'':'checked'}><span>${esc(e.t)} <small>${dn(e)} ${MS[mi(e)]}</small></span></label>`).join('')}`;
 else box.innerHTML=H({titel:'Titel',tekst:'Tekst',groet:'Groet'}[b.k],b.k==='titel'?'De eerste regel in zwart, de tweede in de kleur van de groep.':'Typ rechtstreeks in de mail.')}
function canvas(){const l=cur(),y=$('cv').scrollTop;$('cv').innerHTML=mail(l,!look,S.pc);merk();zit();$('cv').scrollTop=y;name();$('p-pc').className=S.pc?'on':'';$('p-gsm').className=S.pc?'':'on';$('look').textContent=look?'Verder bewerken':'Voorbeeld';$('look').hidden=$('undo').hidden=vast(l);$('send').hidden=vast(l)||!!l.sj}
const merk=()=>{const l=cur();if(look||vast(l))return;for(const x of doe(l)){if(l.b[x.i]?.k==='titel'&&!l.t&&!l.t2)continue;const w=document.querySelector(`#cv [data-w="${x.i}"]`);if(w&&!w.classList.contains('mis')){w.classList.add('mis');w.insertAdjacentHTML('beforeend',`<span class="mt">${I('let')}${esc(x.m)}</span>`)}}};
const kijk=l=>{const r=checks(l,l.wil>today?l.wil:today),a=r.filter(x=>x.doe),b=r.filter(x=>!x.doe);return(a.length?`<div class="kl"><b>Nog na te kijken</b>${a.map(x=>`<button data-naar="${x.i}">${I('let')}<span>${esc(x.m)}</span></button>`).join('')}</div>`:`<div class="kl ok">${I('ok')}<span>Er ontbreekt niets meer.</span></div>`)+(b.length?`<div class="kl nf"><b>Goed om te weten</b>${b.map(x=>`<p>${esc(x.m)}.</p>`).join('')}</div>`:'')};
const name=()=>{const l=cur();$('nm').innerHTML=`${l.sj?'Sjabloon '+GL[l.g][0]:esc([l.t,l.t2].filter(Boolean).join(' ')||'Nieuwe nieuwsbrief')}<small>${l.sj?'':GL[l.g][0]+', '}<span id="st">${l.verz?'verstuurd':l.plan?'ingepland':'bewaard'}</span></small>`};
function all(){
 zit();
 const l=cur();$('edit').hidden=!l;$('home').hidden=S.v!=='home';$('lez').hidden=S.v!=='lez';$('cal').hidden=S.v!=='cal';for(const v of['home','cal','lez'])S.v===v?$('n-'+v).setAttribute('aria-current','page'):$('n-'+v).removeAttribute('aria-current');
 if(l){canvas();insp()}else S.v==='home'?home():S.v==='lez'?lezers():cal();save()}
const re=()=>{canvas();insp();mark()};
function pick(i){if(sel===i)return;sel=i;document.querySelectorAll('#cv [data-w]').forEach(w=>w.classList.toggle('sel',+w.dataset.w===i));insp()}
const box=h=>{const d=$('dlg');d.className='';d.innerHTML=h;if(!d.open)d.showModal()};

const kies=(so,...id)=>id.find(f=>PH[f])||Object.keys(PH).find(f=>PH[f][2]===so)||'';
const wf=e=>SITE.find(x=>x[3]===e.w)?.[4]||'';
/* welke soort foto past bij deze activiteit? */
const soort=(b,l)=>{const e=b.k==='act'&&ev(b.e),t=e?e.t.toLowerCase():'';return/koers/.test(t)?'koers':/repetitie/.test(t)&&!/drum/.test(t)?'repetitie':/drum/.test(t)?'drumband':/kamp|weekend|lenteconcertje|iztiek/.test(t)?'jeugd':/stoet|braderie|rerum/.test(t)?'stoet':/receptie|vergadering|zomert|cecilia|uitstap/.test(t)?'samen':/concert/.test(t)?'concert':{DB:'drumband',MF:'jeugd',F:'concert',HM:'concert',A:'samen'}[l.g]};
const sug=(b,l)=>{const e=b.k==='act'&&ev(b.e),c=soort(b,l),k=Object.keys(PH);return[...new Set([e&&wf(e),...k.filter(f=>PH[f][2]===c),...k.filter(f=>PH[f][2]==='concert')])].filter(Boolean)};
function lib(c){const l=cur(),b=l.b[sel];c??=soort(b,l);const n=Object.keys(PH).filter(f=>!c||PH[f][2]===c||(c==='eigen'&&!CT[PH[f][2]]));
 box(`<h2>Kies een foto</h2><div class="lt"><label>${I('plus')}Eigen foto<input type="file" id="up" multiple accept="image/*" aria-label="Eigen foto toevoegen"></label>${[['','Alles'],...Object.entries(CT)].map(([k,v])=>`<button data-lc="${k}" class="${k===c?'on':''}">${v}</button>`).join('')}</div><div class="lg">${n.map(f=>`<button data-pic="${f}" class="${b.f===f?'on':''}" aria-label="${esc(PH[f][0])}" title="${esc(PH[f][0])}"><img loading="lazy" src="${esc(src(f,1))}" alt=""></button>`).join('')}</div><div class="act"><button class="btn" data-x>Annuleren</button></div>`);$('dlg').className='big'}
/* ---------- foto's ---------- */
const zetFoto=x=>{PH[x.id]=[x.titel||'Foto','50% '+x.y+'%',x.soort];FU[x.id]=[x.vol,x.mini]};
const zet=(b,f)=>{b.f=f;delete b.y;delete b.a;if(knip(f)&&b.z!=='klein')b.r='heel';else if(b.r==='heel')b.r=''};
const verklein=async(f,m,q)=>{const i=await createImageBitmap(f,{imageOrientation:'from-image'}),teken=(m,t)=>{const k=Math.min(1,m/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.max(1,i.width*k);c.height=Math.max(1,i.height*k);const x=c.getContext('2d');x.drawImage(i,0,0,c.width,c.height);return[c,x]};
 let open=false;if(/png|webp|gif/.test(f.type)){const[c,x]=teken(80),d=x.getImageData(0,0,c.width,c.height).data;for(let n=3;n<d.length;n+=4)if(d[n]<200){open=true;break}}
 for(let g=m;;g*=.8){const b=await new Promise(r=>teken(g)[0].toBlob(r,open?'image/png':'image/jpeg',q));if(b.size<2.8e6||g<300)return b}};
/* bestandsnaam "koers__koe454__Rij trombones.jpg" geeft meteen de soort en de titel mee */
async function fotosBij(fs,b){const l=cur();let n=0,laatste='';box(`<h2>Foto’s toevoegen</h2><p id="ft">Even geduld…</p>`);$('dlg').className='';
 for(const f of fs){$('ft').textContent=`${n+1} van ${fs.length}`;try{const m=f.name.replace(/\.\w+$/,'').split('__'),vast=m.length===3&&CT[m[0]];
   const vol=await verklein(f,1400,.84),x=await DB.foto(vast?m[1].replace(/[^\w-]/g,''):(vol.type==='image/png'?'p':'e')+Date.now()+n,vast?m[0]:'eigen',vast?m[2]:m.join(' ').slice(0,80),vol,await verklein(f,340,.76));zetFoto(x);laatste=x.id;n++}catch{}}
 if(fs.length===1&&laatste&&l&&b){zet(b,laatste);$('dlg').close();re()}else if(l&&b)lib('');else{$('dlg').close();all()}
 toast(n<fs.length?`${fs.length-n} foto’s konden niet toegevoegd worden. Probeer jpg of png.`:n===1?'Foto toegevoegd':n+' foto’s toegevoegd')}

/* ---------- agenda van de website ---------- */
const GEWOON=/^(kunst|veredelt|harmonie|drumband|muziekfabriek|concert|repetitie|ingelmunster)$/;
const woorden=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').split(/[^a-z0-9]+/).filter(w=>w.length>3&&!GEWOON.test(w));
const lijkt=(a,b)=>{const w=woorden(a);return woorden(b).some(x=>w.includes(x))};
const uitSite=x=>({id:'w'+x[3],d:x[0],e:x[7]||'',t:x[1],h:x[2],p:x[8],n:'',g:[...x[5],'F'],s:'z',w:x[3],wd:x[0],wh:x[2],lt:'info',l:url(x)});
const koppel=(e,x)=>{e.w=x[3];e.wd=x[0];e.wh=x[2];if(!e.h)e.h=x[2];if(!e.p)e.p=x[8];if(!e.lt){e.lt='info';e.l=url(x)}};
const VR=()=>SITE.filter(x=>x[0]>=today&&!S.ev.some(e=>e.w===x[3])).map(x=>[x,S.ev.find(e=>!e.w&&(e.d===x[0]||(lijkt(e.t,x[1])&&Math.abs(D(e.d)-D(x[0]))<6e9)))]).filter(v=>v[1]);
function volgSite(){let n=0;for(const x of SITE){const e=S.ev.find(z=>z.w===x[3]);
  if(e){if(e.wd!==x[0]){if(e.d===e.wd){e.was=D(e.d).getDate()+' '+MD[D(e.d).getMonth()];e.d=x[0];e.e=x[7]||''}e.wd=x[0];n++}if(e.wh!==x[2]){if(e.h===(e.wh||''))e.h=x[2];e.wh=x[2];n++}continue}
  if(x[0]<today)continue;
  const zelfde=S.ev.filter(z=>!z.w&&z.d===x[0]);if(zelfde.length===1&&lijkt(zelfde[0].t,x[1])){koppel(zelfde[0],x);n++}
  else if(!S.ev.some(z=>!z.w&&(z.d===x[0]||(lijkt(z.t,x[1])&&Math.abs(D(z.d)-D(x[0]))<6e9)))){S.ev.push(uitSite(x));n++}}
 if(n)save()}
const vragen=()=>VR().map(([x,e])=>`<div class="vr"><p>Op de website staat <b>${esc(x[1])}</b> op ${D(x[0]).getDate()} ${MD[D(x[0]).getMonth()]}. Is dat hetzelfde als <b>${esc(e.t)}</b>${e.d===x[0]?'':` op ${dn(e)} ${MD[mi(e)]}`}?</p><div><button class="btn pri" data-kop="${x[3]}" data-kid="${e.id}">Ja, koppelen</button><button class="btn" data-los="${x[3]}">Nee, apart zetten</button></div></div>`).join('');

/* ---------- lezers (staan in Brevo) ---------- */
let LZ={},LG='',zoek='';
/* adressen nakijken voor ze bij de lezers komen: typfouten hier, het domein via de server */
const DOM='gmail.com hotmail.com hotmail.be hotmail.fr hotmail.nl hotmail.de outlook.com outlook.be outlook.fr outlook.de live.com live.be live.nl live.fr live.de telenet.be skynet.be proximus.be scarlet.be pandora.be icloud.com yahoo.com yahoo.be yahoo.fr yahoo.de msn.com ymail.com mail.com email.com gmx.com gmx.net googlemail.com kunst-veredelt.be'.split(' ');
const scheelt1=(a,b)=>{if(Math.abs(a.length-b.length)>1)return false;let i=0;while(i<a.length&&a[i]===b[i])i++;const x=a.slice(i),y=b.slice(i);return x.slice(1)===y||x===y.slice(1)||x.slice(1)===y.slice(1)||(x[0]===y[1]&&x[1]===y[0]&&x.slice(2)===y.slice(2))};
const typfout=e=>{const[n,d]=e.split('@');if(DOM.includes(d)||d.length<7)return'';const g=d==='gmail.be'?'gmail.com':DOM.find(k=>k.length>6&&scheelt1(d,k));return g?n+'@'+g:''};
let KLOPT=new Set(),REST='';
async function keur(t){const l=t.split(/\n+/).map(r=>r.trim()).filter(Boolean).map(r=>({r,m:mensen(r)[0]})),d=[...new Set(l.filter(x=>x.m).map(x=>x.m.email.split('@')[1]))].filter(x=>!DOM.includes(x));let weg=[];
 if(d.length)try{weg=(await DB.functie('kv-nakijken',{domeinen:d})).weg||[]}catch{}
 for(const x of l){if(!x.m){x.f='Hier staat geen volledig e-mailadres in';continue}const dm=x.m.email.split('@')[1];x.tip=typfout(x.m.email);if(weg.includes(dm))x.f=`${dm} bestaat niet of ontvangt geen mail`;else if(x.tip&&!KLOPT.has(x.m.email)){x.f='Dit lijkt een typfout';x.mag=1}}
 return{goed:l.filter(x=>!x.f),fout:l.filter(x=>x.f)}}
const mensen=t=>t.split(/\n+/).map(r=>{const m=r.match(/[^\s<>,;"'()]+@[^\s<>,;"'()]+\.[^\s<>,;"'()]+/);return m&&{email:m[0].toLowerCase().replace(/\.$/,''),naam:r.replace(m[0],' ').replace(/[<>,;"\t()]+/g,' ').replace(/\s+/g,' ').trim()}}).filter(Boolean);
async function brevo(vers){if(!BR||vers)try{BR=await DB.functie('kv-brevo',{actie:'status'})}catch(e){BR={fout:e.message}}return BR}
async function lezers(){LG||=DB.ik.groep==='A'?'HM':DB.ik.groep;const el=$('lez');
 const kop=`<div class="hdr"><div><h1>Lezers</h1><p class="sub">Wie krijgt welke nieuwsbrief?</p></div></div>`;
 if(!BR){el.innerHTML=kop+'<p class="sub">Laden…</p>';await brevo();if(S.v!=='lez')return}
 if(!BR.gekoppeld){el.innerHTML=kop+`<div class="vr"><p>${BR.fout?esc(BR.fout):'Brevo is nog niet gekoppeld. Daarna staan de lezers van elke groep hier, en kan je versturen.'}</p><button class="btn" data-brevo>Opnieuw kijken</button></div>`;return}
 const teken=()=>{const l=LZ[LG],z=zoek.toLowerCase(),r=(l||[]).filter(x=>!z||(x.naam+x.email).toLowerCase().includes(z));
  $('lzl').innerHTML=!l?'<p class="sub">Laden…</p>':r.map(x=>`<div class="lz"><div><b>${esc(x.naam||x.email)}</b><small>${x.naam?esc(x.email):''}${x.uit?` <span class="uit">${x.uit==='bestaat niet'?'dit adres bestaat niet meer':'uitgeschreven, krijgt niets meer'}</span>`:''}</small></div><button class="ico" data-lweg="${esc(x.email)}" aria-label="${esc(x.naam||x.email)} uit deze groep halen">${I('x')}</button></div>`).join('')||`<p class="sub">${z?'Niemand gevonden.':'Nog niemand in deze groep.'}</p>`};
 el.innerHTML=kop+`<div class="fil">${Object.entries(G).map(([k,v])=>`<button data-lg="${k}" class="${k===LG?'on':''}">${v[0]} ${BR.aantallen?.[k]??''}</button>`).join('')}</div><div class="kol"><div><label class="fd">Zoeken<input id="lzz" value="${esc(zoek)}" autocomplete="off"></label><div id="lzl"></div></div><form id="lzf"><label class="fd">Mensen toevoegen aan ${G[LG][0]}<textarea id="lzt" style="margin-top:6px;font-weight:400" placeholder="Jan Peeters jan@voorbeeld.be">${esc(REST)}</textarea></label><div id="lzw"></div><p class="sub" style="font-size:15px;margin:-8px 0 14px">Eén persoon per lijn. Plakken uit Excel mag ook.${LG==='F'?' Zet hier enkel mensen die zelf om de nieuwsbrief gevraagd hebben.':''}</p><button class="btn pri">Toevoegen</button></form></div>`;teken();$('lzz').oninput=e=>{zoek=e.target.value;teken()};
 const fr=$('lzf'),kn=fr.querySelector('.btn.pri');let gezien=null;
 const toon=async()=>{const t=$('lzt').value,k=await keur(t);gezien={t,k};const n=k.goed.length,f=k.fout;$('lzw').innerHTML=f.length?`<div class="kl" role="status"><b>${f.length===1?'Eén adres om na te kijken':f.length+' adressen om na te kijken'}</b>${f.slice(0,8).map((x,i)=>`<div class="fa"><b>${esc((x.m?x.m.email:x.r).slice(0,80))}</b><p>${esc(x.f)}.</p>${x.tip?`<button type="button" class="btn" data-fx="${i}">Verander in ${esc(x.tip.split('@')[1])}</button>`:''}${x.mag?`<button type="button" class="btn gh" data-fk="${i}">Klopt zo</button>`:''}</div>`).join('')}${f.length>8?`<p>En nog ${f.length-8} andere.</p>`:''}</div>`:'';kn.textContent=f.length&&n?`De ${n===1?'andere':n+' andere'} toevoegen`:'Toevoegen';kn.disabled=false;return k};
 $('lzt').oninput=()=>{gezien=null;$('lzw').innerHTML='';kn.textContent='Toevoegen';kn.disabled=false};
 $('lzw').onclick=e=>{const d=e.target.closest('button')?.dataset;if(!d||!gezien)return;const x=gezien.k.fout[d.fx??d.fk];if(!x)return;if('fx'in d)$('lzt').value=$('lzt').value.split('\n').map(r=>r.trim()===x.r?mensen(r)[0].naam+' '+x.tip:r).join('\n').trim();else KLOPT.add(x.m.email);toon()};
 fr.onsubmit=async e=>{e.preventDefault();const t=$('lzt').value;if(!t.trim())return toast('Zet hier eerst iemand in');kn.disabled=true;let k;if(gezien?.t===t)k=gezien.k;else{kn.textContent='Nakijken…';k=await toon();if(k.fout.length)return;kn.disabled=true}if(!k.goed.length){kn.disabled=false;return toast('Verbeter eerst de adressen')}
  try{const r=await DB.functie('kv-brevo',{actie:'toevoegen',groep:LG,mensen:k.goed.map(x=>x.m)});toast(r.later?`${r.aantal} mensen worden toegevoegd, dat duurt even`:r.aantal===1?'Lezer toegevoegd':r.aantal+' lezers toegevoegd');REST=k.fout.map(x=>x.r).join('\n');delete LZ[LG];await brevo(true);await lezers();REST=''}catch(x){toast(x.message);kn.disabled=false}};
 if(!LZ[LG]){const g=LG;try{LZ[g]=(await DB.functie('kv-brevo',{actie:'lezers',groep:g})).lezers.sort((a,b)=>(a.naam||a.email).localeCompare(b.naam||b.email))}catch(e){toast(e.message);LZ[g]=[]}if(S.v==='lez'&&LG===g&&$('lzl'))teken();const u=LZ[g]?.filter(x=>x.uit).map(x=>x.email)||[];if(u.length)try{const f=(await DB.functie('kv-nakijken',{geblokkeerd:u})).fout||[];LZ[g]?.forEach(x=>{if(f.includes(x.email))x.uit='bestaat niet'});if(f.length&&S.v==='lez'&&LG===g&&$('lzl'))teken()}catch{}}}

/* ---------- versturen ---------- */
let PL={on:false,t:0};
const lz=n=>n===1?'1 lezer':n+' lezers',ondw=l=>l.sub||[l.t,l.t2].filter(Boolean).join(' ');
function zc(){const l=cur();if(!$('zc')||!l)return;const t=PL.on?PL.t:Date.now(),weg=PL.on&&!(PL.t>Date.now()+3e5),r=(()=>{OP=t||Date.now();try{return checks(l,iso(new Date(OP)))}finally{OP=0}})(),q=weg?[]:druk(l,t),v0=q.length?rustig(l,t):0,e1=l.b.map(b=>b.k==='act'&&ev(b.e)).filter(e=>e&&(e.e||e.d)>=iso(new Date(t))).sort((a,b)=>a.d<b.d?-1:1)[0],laat=v0&&e1&&iso(new Date(v0))>=e1.d,v=laat?0:v0;
 $('zc').innerHTML=(weg?`<div class="dr"><b>Dat moment is te vroeg</b>Kies een tijdstip dat nog minstens vijf minuten weg is.</div>`:q.length?`<div class="dr"><b>Veel mails kort na elkaar</b>${q.map(x=>`${esc(x.by||'Iemand')} ${x.verz?'stuurde':'stuurt'} ${dag(x.verz||x.plan)}${x.verz?'':' om '+uur(x.plan)} ook een brief naar ${aan(x.g)}.`).join('<br>')}${v?`<br><button data-rust="${v}">Liever ${dag(v)} om ${uur(v)}</button>`:laat?`<br>Wachten tot het rustiger is kan niet: ${esc(e1.t)} is al op ${D(e1.d).getDate()} ${MD[mi(e1)]}.`:''}</div>`:'')+(r.some(x=>x.doe)?'':`<div class="ck">${I('ok')}<span>Er ontbreekt niets.</span></div>`)+r.sort((a,b)=>b.doe-a.doe).map(x=>`<div class="ck ${x.doe?'w0':'wi'}">${I(x.doe?'let':'info')}<span>${esc(x.m)}.</span></div>`).join('');
 const s=ondw(l),n=BR?.aantallen?.[l.g],k=$('real'),kan=BR?.gekoppeld&&BR.afzender;delete k.dataset.zeker;k.textContent=PL.on?'Inplannen':'Nu versturen';k.disabled=!kan||!s||!n||weg;$('test').disabled=!kan||!s;
 $('aan').textContent=`Naar ${aan(l.g)}${n===undefined?'':', '+lz(n)}`;
 $('vm').textContent=!BR?'':!BR.gekoppeld?BR.fout||'Brevo is nog niet gekoppeld, dus versturen kan nog niet.':!BR.afzender?'Er is in Brevo nog geen bevestigde afzender.':!s?'Vul eerst een titel of onderwerp in.':!n?'Deze groep heeft nog geen lezers.':`Vertrekt vanaf ${BR.afzender}. De test gaat naar ${DB.ik.email}.`}
function zend(){const l=cur(),d=new Date(PL.t||Date.now());box(`<h2>${PL.on?'Later versturen':'Klaar om te versturen?'}</h2><div class="ib"><b>${esc(ondw(l)||'Nog geen onderwerp')}</b><span id="aan"></span></div><div class="lt"><button data-pl="0" class="${PL.on?'':'on'}" aria-pressed="${!PL.on}">Nu</button><button data-pl="1" class="${PL.on?'on':''}" aria-pressed="${PL.on}">Later</button></div>${PL.on?`<div class="wnr"><label class="fd">Dag<input type="date" id="pd" min="${iso(new Date())}" value="${iso(d)}"></label><label class="fd">Uur<input type="time" id="pu" value="${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}"></label></div>`:''}<div id="zc"></div><p id="vm" class="sub" style="margin-top:14px"></p><div class="act"><button class="btn pri" id="real" disabled></button><button class="btn" id="test" disabled>Test naar mezelf</button><button class="btn gh" data-x>Terug</button></div>`);zc()}
async function verzend(l){const m=new Date();m.setDate(m.getDate()+1);m.setHours(10,0,0,0);PL={on:false,t:+m};if(l.wil>today){const w=D(l.wil);w.setHours(10);PL={on:true,t:+w}}VM=S.L;zend();
 await Promise.all([brevo(),DB.mails().then(x=>VM=x,()=>0)]);if(cur()===l)zc()}
async function stuur(l,wat,k){const n=BR.aantallen[l.g],later=PL.on,op=PL.t;if(wat==='real'&&!later&&!k.dataset.zeker){k.dataset.zeker=1;k.textContent=`Ja, nu naar ${lz(n)}`;return}
 $('dlg').querySelectorAll('button:not([data-x]),input').forEach(x=>x.disabled=true);$('vm').textContent='De mail wordt klaargemaakt…';
 try{clearTimeout(DB.timer);await DB.schrijf();if(DB.open())throw new Error('De laatste wijzigingen zijn nog niet bewaard. Probeer zo dadelijk opnieuw.');
  OP=later?op:Date.now();const html=await mailHtml(l).finally(()=>OP=0),r=await DB.functie('kv-brevo',{actie:wat==='test'?'test':later?'plan':'verstuur',groep:l.g,id:l.id,html,onderwerp:ondw(l),voorproef:(l.b.find(b=>b.k==='tekst')?.t||'').replace(/\s+/g,' ').slice(0,140),...(later&&{op:new Date(op).toISOString()})});
  $('dlg').close();if(wat==='test')return toast('Test verstuurd naar '+r.naar);
  l[later?'plan':'verz']=new Date(later?op:Date.now()).toISOString();l.by=DB.ik.naam;S.open='';S.v='home';all();scrollTo(0,0);toast(later?`Ingepland: ${dag(op)} om ${uur(op)}`:`Verstuurd naar ${lz(r.aantal)}`)}
 catch(e){if($('vm')){zend();$('vm').textContent=e.message}else toast(e.message)}}
function ingepland(l,box){box.innerHTML=`<h2>Ingepland</h2><p class="sub">Vertrekt ${dag(l.plan)} om ${uur(l.plan)} naar ${aan(l.g)}. Tot dan ligt de brief vast.</p><button class="btn pri wide" data-vrij="${l.id}">Toch aanpassen</button>`}
async function verstuurd(l,box){const d=new Date(l.verz);box.innerHTML=`<h2>Verstuurd</h2><p class="sub">Op ${d.getDate()} ${MD[d.getMonth()]} om ${d.getHours()}u${String(d.getMinutes()).padStart(2,'0')}, naar ${aan(l.g)}.</p><div id="rs"></div><button class="btn wide" data-kopie="${l.id}">Opnieuw gebruiken</button>`;
 try{const r=await DB.functie('kv-brevo',{actie:'resultaat',id:l.id});if($('rs')&&cur()===l)$('rs').innerHTML=[['Aangekomen',r.aangekomen],['Geopend',r.geopend],['Geklikt',r.geklikt],['Uitgeschreven',r.uitgeschreven]].map(x=>`<div class="lz"><span>${x[0]}</span><b>${x[1]}</b></div>`).join('')+'<br>'}catch{}}

/* ---------- team ---------- */
async function team(){const q=async t=>{const{data,error}=await DB.sb.from(t).select('*').order('naam');if(error)throw error;return data};let a,b;try{[a,b]=[await q('kv_team'),await q('kv_toegelaten')]}catch{return toast('Het team kon niet geladen worden')}
 const w=b.filter(x=>!a.some(y=>y.email===x.email));
 box(`<h2>Team</h2>${a.map(x=>`<div class="lz"><div><b>${esc(x.naam)}</b><small>${esc(x.email)}, ${GL[x.groep][0]}${x.beheer?', beheerder':''}</small></div>${x.user_id===DB.ik.user_id?'':`<button class="ico" data-tweg="${x.user_id}" aria-label="${esc(x.naam)} verwijderen">${I('x')}</button>`}</div>`).join('')}${w.map(x=>`<div class="lz"><div><b>${esc(x.naam)}</b><small>${esc(x.email)}, nog niet aangemeld</small></div><button class="ico" data-uweg="${esc(x.email)}" aria-label="${esc(x.naam)} verwijderen">${I('x')}</button></div>`).join('')}<form id="tf" style="margin-top:26px"><div class="g2"><label class="fd">Naam<input id="tn" required></label><label class="fd">E-mailadres<input id="te" type="email" required></label></div><label class="fd">Schrijft vooral voor<select id="tg">${Object.entries(GL).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('')}</select></label><p class="sub" style="font-size:15px">Daarna maakt die persoon zelf een account op deze pagina, met dit e-mailadres.</p><div class="act"><button class="btn pri">Toegang geven</button><button type="button" class="btn" data-x>Sluiten</button></div></form><div class="lt" style="margin:26px 0 0"><label>${I('mail')}Oude nieuwsbrieven inladen<input type="file" id="oi" accept=".json" aria-label="Oude nieuwsbrieven inladen"></label></div>`);
 $('tf').onsubmit=async e=>{e.preventDefault();const{error}=await DB.sb.from('kv_toegelaten').insert({naam:$('tn').value.trim(),email:$('te').value.trim().toLowerCase(),groep:$('tg').value});if(error)toast(error.code==='23505'?'Dit adres staat al op de lijst':'Dat lukte niet');else{toast('Toegang gegeven');team()}}}

/* knoppen van de nieuwe schermen */
function knop(b,d){
 if(d.kop){koppel(ev(d.kid),SITE.find(x=>x[3]===+d.kop));save();cal();toast('Gekoppeld met de website')}
 else if(d.los){S.ev.push(uitSite(SITE.find(x=>x[3]===+d.los)));save();cal()}
 else if(d.lg){LG=d.lg;zoek='';lezers()}
 else if('brevo'in d){BR=null;lezers()}
 else if(d.lweg){if(!b.dataset.zeker){b.dataset.zeker=1;b.outerHTML=`<button class="btn" data-lweg="${esc(d.lweg)}" data-zeker="1">Weghalen?</button>`}else DB.functie('kv-brevo',{actie:'weg',groep:LG,email:d.lweg}).then(async()=>{LZ[LG]=LZ[LG].filter(x=>x.email!==d.lweg);await brevo(true);lezers();toast('Uit deze groep gehaald')},e=>toast(e.message))}
 else if(d.kn){cur().b[sel].n=+d.kn;re()}
 else if('sjn'in d)sjablonen()
 else if(d.sj){const x=sjb(d.sj);if(!S.L.includes(x))S.L.push(x);$('dlg').close();S.open=x.id;sel=-1;look=false;S.pc=innerWidth>640;hist=[];last=JSON.stringify(S.L);all();$('cv').scrollTop=0}
 else if('sjweg'in d){const l=cur();Object.assign(l,SJ(l.g));sel=-1;re();toast('Het oorspronkelijke sjabloon staat terug',true)}
 else if('prof'in d)profiel()
 else if('ww'in d){$('dlg').close();inlog('zet')}
 else if('kopie'in d){const n=JSON.parse(JSON.stringify(S.L.find(x=>x.id===d.kopie)));delete n.verz;delete n.plan;delete n.wil;Object.assign(n,{id:'l'+Date.now(),by:DB.ik.naam,at:Date.now(),b:n.b.filter(b=>{const e=b.k==='act'&&ev(b.e);return b.k!=='act'||(e&&(e.e||e.d)>=today)})});S.L.unshift(n);S.open=n.id;look=false;sel=-1;hist=[];last=JSON.stringify(S.L);all();$('cv').scrollTop=0;toast('Kopie gemaakt. De agenda is bijgewerkt.')}
 else if(d.vrij){b.disabled=true;DB.functie('kv-brevo',{actie:'los',id:d.vrij}).then(async()=>{await haal();S.open=d.vrij;look=false;sel=-1;hist=[];all();$('cv').scrollTop=0;toast('Niet meer ingepland. Plan hem opnieuw in als je klaar bent.')},e=>{b.disabled=false;toast(e.message)})}
 else if('team'in d)team();else if('uit'in d)DB.uit()
 else if(d.tweg||d.uweg)DB.sb.from(d.tweg?'kv_team':'kv_toegelaten').delete().eq(d.tweg?'user_id':'email',d.tweg||d.uweg).then(({error})=>{error?toast('Dat lukte niet'):team()})
 else return false;return true}

function site(){const nog=sorted().filter(e=>e.g.includes('F')&&e.d>=today&&!e.w);
 box(`<h2>Agenda van de website</h2><p class="sub" style="margin-bottom:16px">Publieke evenementen van kunst-veredelt.be komen hier vanzelf binnen, met foto en link.</p>${SITE.map((x,i)=>{const e=S.ev.find(z=>z.w===x[3]);return`<div class="sr"><img src="${esc(src(x[4],1))}" alt=""><div><b>${esc(x[1])}</b>${D(x[0]).getDate()} ${MD[D(x[0]).getMonth()]}${x[2]?', '+x[2]:''}<br><small>${!e?'Staat nog niet in de kalender':e.d!==x[0]?'Let op: in de kalender staat een andere dag':e.h&&!x[2]?`Op de website ontbreekt het uur (${esc(e.h)})`:e.h!==x[2]?`Let op: in de kalender staat ${esc(e.h||'geen uur')}`:'Gekoppeld'}</small></div>${e?`<button class="btn" data-e="${e.id}">Bekijken</button>`:`<button class="btn pri" data-imp="${i}">Overnemen</button>`}</div>`}).join('')}${nog.length?`<p style="margin:20px 0 0"><b>Voor fans, maar nog niet op de website</b></p>${nog.map(e=>`<div class="lz"><div><b>${esc(e.t)}</b><small>${dn(e)} ${MD[mi(e)]}${e.s==='z'?'':', '+ST[e.s].toLowerCase()}</small></div><a class="btn" style="color:inherit;text-decoration:none" target="_blank" rel="noopener" href="https://kunst-veredelt.be/wp-admin/post-new.php?post_type=tribe_events&post_title=${encodeURIComponent(e.t)}">Op de website zetten</a></div>`).join('')}<p class="sub" style="font-size:15px;margin-top:10px">Zodra het daar gepubliceerd is, stelt de app voor om ze te koppelen.</p>`:''}<div class="act"><button class="btn" data-x>Sluiten</button></div>`)}
/* bewaarde gegevens van vorige versies bijwerken */

function form(id,pre){const n=!id,e=n?{id:'n'+Date.now(),d:'',e:'',t:'',h:'',p:'',n:'',g:[...(QG||(S.who==='A'?A:[S.who]))],s:'z',...pre}:ev(id);
 box(`<h2>${n?'Nieuwe datum':'Datum aanpassen'}</h2><form id="ef"><label class="fd">Wat<input id="x-t" required value="${esc(e.t)}"></label><div class="g2"><label class="fd">Datum<input type="date" id="x-d" required value="${e.d}"></label><label class="fd">Tot en met<input type="date" id="x-e" value="${e.e||''}"></label><label class="fd">Uur<input id="x-h" placeholder="19u30" value="${esc(e.h)}"></label><label class="fd">Plaats<input id="x-p" value="${esc(e.p)}"></label></div><label class="fd">Extra info<input id="x-n" value="${esc(e.n)}"></label><fieldset class="lk"><legend>Knop in de mail</legend><div class="rw"><label class="tg"><input type="radio" name="lt" value="" ${e.lt?'':'checked'}>Geen</label>${Object.entries(LT).map(([k,v])=>`<label class="tg"><input type="radio" name="lt" value="${k}" ${e.lt===k?'checked':''}>${v[0]}</label>`).join('')}</div><label class="fd">Link<input id="x-l" type="url" value="${esc(e.l||'')}" placeholder="Plak hier de link van Stamhoofd, een formulier of de website"></label></fieldset><fieldset><legend>Hoe zeker is het?</legend><div class="rw">${Object.entries(ST).map(([k,v])=>`<label class="tg"><input type="radio" name="s" value="${k}" ${e.s===k?'checked':''}>${v}</label>`).join('')}</div></fieldset><fieldset><legend>Voor wie?</legend><div class="gs" id="x-g" style="padding-top:8px">${gk(e.g,'data-xg')}</div></fieldset><div class="act"><button class="btn pri">Bewaren</button><button type="button" class="btn" data-x>Annuleren</button>${n?'':'<button type="button" class="btn gh" id="del">Verwijderen</button>'}</div></form>`);
 $('ef').onsubmit=q=>{q.preventDefault();const o={...e},v=i=>$(i).value.trim();Object.assign(e,{t:v('x-t'),d:v('x-d'),e:v('x-e')>v('x-d')?v('x-e'):'',h:v('x-h'),p:v('x-p'),n:v('x-n'),s:q.target.elements.s.value,g:[...$('x-g').querySelectorAll('[aria-pressed=true]')].map(c=>c.dataset.k),lt:q.target.elements.lt.value||(v('x-l')?'info':''),l:v('x-l')});
  if(!n&&o.d!==e.d)e.was??=D(o.d).getDate()+' '+MD[D(o.d).getMonth()];else if(!n&&o.h&&o.h!==e.h)e.was??=o.h;
  if(n)S.ev.push(e);$('dlg').close();all();toast(n?'Datum toegevoegd':'Bewaard, ook in alle nieuwsbrieven')};
 if(!n)$('del').onclick=()=>{S.ev=S.ev.filter(z=>z!==e);$('dlg').close();all();toast('Datum verwijderd')}}
/* i = blok, doe = iemand moet hier iets aan doen; anders is het enkel goed om te weten */
function checks(l,t0=today){const r=[],p=(i,m,doe=true)=>r.push({i,m,doe});
 l.b.forEach((b,i)=>{const e=b.k==='act'&&ev(b.e);
  if(b.k==='titel'&&!l.t&&!l.t2)p(i,'De brief heeft nog geen titel');
  if((b.k==='foto'||b.f)&&!PH[b.f])p(i,b.f?'Deze foto is niet meer gevonden':'Hier is nog geen foto gekozen');
  if(b.k==='act'&&!e)p(i,'Deze activiteit heeft geen datum');
  if(e&&(e.e||e.d)<t0)p(i,`${e.t} is ${t0>today?'dan al':'al'} voorbij`);
  if(e&&e.lt&&!e.l&&!b.nob)p(i,`${e.t} heeft nog geen link. In de mail staat "${LT[e.lt][2]}"`,false);
  if(b.k==='oproep'&&b.c&&!b.l)p(i,`De knop "${b.c}" heeft nog geen link en komt zo niet in de mail`);
  const tx=[b.t,b.h,...(b.k==='titel'?[l.t,l.t2,l.sub]:[])].join('\n');
  for(const m of tx.matchAll(new RegExp(`(${DG.join('|')})\\s+(\\d{1,2})\\s+(${MD.join('|')})`,'gi'))){const mo=MD.indexOf(m[3].toLowerCase());let d=new Date(now.getFullYear(),mo,+m[2]);if(d<new Date(now.getFullYear(),now.getMonth()-2,1))d=new Date(now.getFullYear()+1,mo,+m[2]);
   if(DG[d.getDay()]!==m[1].toLowerCase())p(i,`Je schrijft "${m[0]}", maar dat is een ${DG[d.getDay()]}`);else if(d<D(t0))p(i,`Je schrijft "${m[0]}", maar die dag is ${t0>today?'dan al ':''}voorbij`)}});
 const seen=new Set(l.b.flatMap(b=>b.k==='act'?[b.e]:b.k==='agenda'?win(l,b).filter(e=>!b.skip.includes(e.id)).map(e=>e.id):[])),vaag=[...seen].map(ev).filter(e=>e&&e.s!=='z');
 if(vaag.length)p(-1,`${vaag.map(e=>e.t).join(' en ')} ${vaag.length>1?'zijn':'is'} nog niet zeker. Dat staat er in de mail bij`,false);
 const leeg=l.b.filter(b=>'h'in b&&b.k==='tekst'&&!b.t).map(b=>b.h).filter(Boolean);if(leeg.length)p(-1,`${leeg.map(x=>`"${x}"`).join(' en ')} ${leeg.length>1?'zijn':'is'} leeg en ${leeg.length>1?'vallen':'valt'} weg in de mail`,false);
 return r}
const doe=l=>l.sj?[]:checks(l,l.wil>today?l.wil:today).filter(x=>x.doe);
const KN=[['tekst','text','Tekst','Een gewoon stuk tekst'],['act','cal','Activiteit','Met dag en uur uit de kalender'],['stuk','text','Stuk met titel','Zoals Praktisch of Wist je dat'],['foto','foto','Foto','Over de volle breedte'],['oproep','mega','Oproep','Inschrijven, helpen, tickets'],['agenda','mail','Agenda','Alle komende data van de groep']];
const add=(k,at)=>{const l=cur(),e=mine(l.g)[0];l.b.splice(at+1,0,{tekst:T(''),stuk:ST_(''),komt:{k:'komt',n:2},act:X(e?.id||'','',e?wf(e):''),foto:F(kies('concert','handen')),oproep:O('Kom je helpen?','','Ik help mee'),agenda:AG()}[k]);sel=at+1;re();const w=document.querySelector(`#cv [data-w="${sel}"]`);w?.scrollIntoView({block:'center'});w?.querySelector('[contenteditable]')?.focus()};
const undo=()=>{if(!hist.length)return;last=hist.pop();S.L=JSON.parse(last);if(!cur())S.open='';sel=-1;$('toast').hidden=true;$('undo').disabled=!hist.length;all()};

/* uitleg bij wat vanzelf ingevuld wordt: verschijnt waar je klikt, met de plek waar je het wel aanpast */
let uitY=0;
const waarom=l=>l.sj?'Bij elke nieuwe nieuwsbrief komt hier de maand waarin hij vertrekt.':l.wil>today?`De mail is voorzien op ${DG[D(l.wil).getDay()]} ${D(l.wil).getDate()} ${MD[D(l.wil).getMonth()]}, dus staat hier ${maand(l)}. Kies je een andere dag, dan verandert dit mee.`:`Er is nog geen dag gekozen, dus staat hier de maand van vandaag. Zodra je een dag kiest, verandert dit mee.`;
function uitleg(k,el,id){const l=cur(),p=$('pop'),kn=id&&ev(id)?`<button class="btn" data-e="${id}">Aanpassen in de kalender</button>`:'';
 const [h,x]={maand:['De maand past zich vanzelf aan',`<p id="uitw">${waarom(l)}</p>${l.sj?'':`<label class="fd">Voorzien om te versturen op<input type="date" id="wil2" min="${today}" value="${l.wil||''}"></label>`}`],
  logo:['Het logo staat er vanzelf',`<p>Het hoort bij de groep waarvoor je schrijft: ${GL[l.g][0]}. Ook de kleuren volgen die groep.</p>`],
  act:['Dit komt uit de kalender',`<p>Pas je de titel, dag, plaats of link daar aan, dan klopt het meteen in alle nieuwsbrieven waar jullie nog aan werken.</p>${kn}`],
  agenda:['De agenda vult zichzelf',`<p>Hier staan de komende data uit de kalender. Verandert er daar iets, dan verandert het hier mee.</p>${kn}`],
  voet:['Dit staat onder elke nieuwsbrief','<p>Het adres en de link om uit te schrijven horen in elke mail. Je hoeft hier niets aan te doen.</p>']}[k];
 p.innerHTML=`<div class="uitl"><h3>${h}</h3>${x}</div>`;p.hidden=false;const r=el.getBoundingClientRect(),o=r.bottom+10+p.offsetHeight>innerHeight-8?r.top-p.offsetHeight-10:r.bottom+10;
 p.style.left=Math.max(8,Math.min(innerWidth-p.offsetWidth-8,r.left+r.width/2-p.offsetWidth/2))+'px';p.style.top=Math.max(8,o)+'px';uitY=$('cv').scrollTop}
$('cv').addEventListener('scroll',()=>{if(!$('pop').hidden&&$('pop').querySelector('.uitl')&&Math.abs($('cv').scrollTop-uitY)>30)$('pop').hidden=true});
document.addEventListener('click',q=>{const t=q.target,b=t.closest('button'),d=b?.dataset||{},l=S&&cur();
 if(!t.closest('#pop')&&!('plus'in d))$('pop').hidden=true;
 if(b){
  if(d.v){S.v=d.v;all();scrollTo(0,0)}else if(d.open){$('toast').hidden=true;S.open=d.open;sel=-1;look=vast(cur())||!!werkt(d.open).length;dicht=look&&!vast(cur())?d.open:'';S.pc=innerWidth>640;hist=[];last=JSON.stringify(S.L);$('undo').disabled=true;all();$('cv').scrollTop=0}
  else if(kalknop(d)){}else if(d.oud){oud(d.oud)}else if('meer'in d){VT=true;home()}else if('lf'in d){S.lf=d.lf;home();save()}else if('pl'in d){PL.on=d.pl==='1';zend()}else if(d.rust){PL={on:true,t:+d.rust};zend()}else if('f'in d){S.f=d.f;all()}else if(d.e){$('pop').hidden=true;form(d.e)}
  else if(b.id==='new')box(`<h2>Voor wie schrijf je?</h2>${mk(S.who,'mijn')}<p class="of">Of voor een andere groep</p><div class="pick">${Object.keys(GL).filter(k=>k!==S.who).map(k=>mk(k,'')).join('')}</div><div class="act"><button class="btn" data-x>Annuleren</button></div>`);
  else if(d.mk){const g=d.mk,x=JSON.parse(JSON.stringify(sjb(g))),n={id:'l'+Date.now(),by:DB.ik.naam,at:Date.now(),g,sub:x.sub||'',t:x.t,t2:x.t2,b:x.b.flatMap(b=>{if(b.k!=='komt')return[b];const es=mine(g).slice(0,b.n);return es.map((e,i)=>X(e.id,'',wf(e),es.length>1&&!(es.length%2&&i===es.length-1)?'klein':'groot'))})};S.L.unshift(n);S.open=n.id;sel=-1;look=false;hist=[];last=JSON.stringify(S.L);$('dlg').close();all();$('cv').scrollTop=0;{const t=document.querySelector(n.t?'#cv .t2':'#cv .t1');t?.focus()}}
  else if(d.naar){const w=document.querySelector(`#cv [data-w="${d.naar}"]`);w?.scrollIntoView({block:'center',behavior:'smooth'});pick(+d.naar)}
  else if('x'in d)$('dlg').close();else if('undo'in d||b.id==='undo')undo();
  else if(b.id==='back'){S.open='';S.v='home';all()}else if(b.id==='p-pc'||b.id==='p-gsm'){S.pc=b.id==='p-pc';canvas();save()}
  else if(b.id==='look'||'toch'in d){look=!look;dicht='';sel=-1;canvas();insp()}
  else if(d.mv){const i=+b.closest('[data-w]').dataset.w,j=i+ +d.mv;[l.b[i],l.b[j]]=[l.b[j],l.b[i]];sel=j;re();document.querySelector(`#cv [data-w="${j}"]`).scrollIntoView({block:'nearest'})}
  else if('rm'in d){l.b.splice(+b.closest('[data-w]').dataset.w,1);sel=-1;re();toast('Blok verwijderd',true)}
  else if(d.uit){pick(-1);uitleg(d.uit,b)}
  else if('plus'in d){const p=$('pop'),r=b.getBoundingClientRect();p.innerHTML=[...KN,...(l.sj?[['komt','cal','Activiteiten uit de kalender','Vult zich bij elke nieuwe brief']]:[])].filter(k=>!(l.sj&&k[0]==='act')).map(k=>`<button data-add="${k[0]}" data-at="${d.plus}">${I(k[1])}<span>${k[2]}<small>${k[3]}</small></span></button>`).join('');p.hidden=false;p.style.left=Math.max(8,Math.min(innerWidth-318,r.left+20-155))+'px';p.style.top=Math.max(8,Math.min(innerHeight-p.offsetHeight-8,r.bottom+8))+'px';p.querySelector('button').focus()}
  else if(d.add){$('pop').hidden=true;add(d.add,+d.at)}
  else if(d.weg){const i=+d.weg,x=l.b[i];if(x.k==='foto'){l.b.splice(i,1);sel=-1}else{x.f='';delete x.y;sel=i}re();toast('Foto weggehaald',true)}else if('r'in d){l.b[sel].r=d.r;re()}else if('ag'in d){if(d.ag)l.b[sel].a=d.ag;else delete l.b[sel].a;re()}else if('pic'in d){zet(l.b[sel],d.pic);$('dlg').close();re()}else if('lib'in d){if(d.lib)pick(+d.lib);lib(d.lc)}else if('lc'in d){lib(d.lc)}else if(d.tg||'qg'in d||'xg'in d){const on=b.getAttribute('aria-pressed')!=='true',ls=d.tg?ev(d.tg).g:'qg'in d?QG:[...$('x-g').querySelectorAll('[aria-pressed=true]')].map(c=>c.dataset.k);if(!on&&ls.length===1)return toast('Kies minstens één groep');b.setAttribute('aria-pressed',on);if(!('xg'in d)){on?ls.push(d.k):ls.splice(ls.indexOf(d.k),1);if(d.tg){save();toast(`${ev(d.tg).t} ${on?'staat nu ook':'staat niet meer'} bij ${G[d.k][0]}`)}}}else if(b.id==='site')site();else if(d.imp){const x=SITE[+d.imp];S.ev.push({id:'n'+Date.now(),d:x[0],e:'',t:x[1],h:x[2],p:'',n:'',g:[...x[5]],s:'z',w:x[3],lt:'info',l:url(x)});all();site()}else if(d.z){l.b[sel].z=d.z;re()}
  else if(b.id==='ix'){pick(-1)}else if(b.id==='rmL'){const i=S.L.indexOf(l);S.L.splice(i,1);S.open='';S.v='home';mark();all();toast('Nieuwsbrief verwijderd',true)}
  else if(b.id==='send')verzend(l)
  else if(b.id==='test'||b.id==='real')stuur(l,b.id,b)
  else if(knop(b,d))return
  return}
 const w=t.closest('#cv [data-w]');if(w&&!look){pick(+w.dataset.w);/* op gsm staat dezelfde uitleg al in het paneel onderaan */if(innerWidth>940){const ar=t.closest('.ar'),x=t.closest('.dl,.ev1>h3,.tile,.ev1>.bt,.ev1>.sn'),k=l.b[+w.dataset.w];if(ar)uitleg('agenda',ar,ar.dataset.ar);else if(x&&k?.k==='act')uitleg('act',x,k.e);else if(w.dataset.w==='99')uitleg('voet',w.querySelector('u')||w)}}else if(t.id==='cv'&&sel>=0)pick(-1)});
document.addEventListener('focusin',q=>{const w=q.target.closest?.('#cv [contenteditable]')?.closest('[data-w]');if(w)pick(+w.dataset.w)});
let deb=0;const b0=()=>cur().b[sel];
document.addEventListener('input',q=>{const t=q.target,d=t.dataset,l=cur();
 if(t.isContentEditable){const v=t.innerText.replace(/\n$/,''),b=l.b[+d.i];if(!v)t.textContent='';if(b.k==='titel')l[d.p]=v.replace(/\n/g,' ');else b[d.p]=v;if(t.dataset.lu){const f=t.dataset.lu.split(',').map(Number);t.style.fontSize=lu(v,f[0],f[1],f[2]&&kp(l))};name();clearTimeout(deb);deb=setTimeout(mark,500)}
 else if(t.id==='ol'){b0().l=t.value.trim();clearTimeout(deb);deb=setTimeout(mark,500)}else if(t.id==='py'){b0().y=+t.value;canvas();const q=document.querySelector('.now img');if(q)q.style.objectPosition=`50% ${t.value}%`;clearTimeout(deb);deb=setTimeout(mark,400)}else if(t.id==='sub'){l.sub=t.value;clearTimeout(deb);deb=setTimeout(mark,500)}else if(t.id==='qi')hint()});
document.addEventListener('change',q=>{const t=q.target,d=t.dataset,l=cur(),b=l?.b[sel];
 if(t.id==='pd'||t.id==='pu'){PL.t=+new Date($('pd').value+'T'+$('pu').value)||0;zc()}
 else if(d.st){ev(d.st).s=t.value;t.dataset.s=t.value;save();toast('Status bewaard, ook in alle nieuwsbrieven')}
 else if(t.id==='wil'||t.id==='wil2'){if(t.value)l.wil=t.value;else delete l.wil;mark();canvas();insp();if(t.id==='wil2')$('uitw').textContent=waarom(l)}
 else if(t.id==='acte'){b.e=t.value;re()}else if(t.id==='agm'){b.m=+t.value;re()}else if(d.sk){b.skip=t.checked?b.skip.filter(i=>i!==d.sk):[...b.skip,d.sk];canvas();mark()}
 else if(t.id==='nob'){b.nob=!t.checked;canvas();mark()}else if(t.id==='hasb'){b.c=t.checked?'Schrijf je in':'';re()}
 else if(t.id==='oi'&&t.files[0])oudInladen(t.files[0])
 else if(t.id==='up'&&t.files[0])fotosBij([...t.files],b)});
$('qf').addEventListener('submit',q=>{q.preventDefault();const p=parse($('qi').value);if(!p)return form(null,{});if(!p.t)return form(null,p);const e={id:'n'+Date.now(),e:'',p:'',n:'',s:'z',g:[...QG],...p};S.ev.push(e);$('qi').value='';hint();cal();save();toast('Datum toegevoegd');$('st-'+e.id).scrollIntoView({block:'center'})});
document.addEventListener('keydown',q=>{if((q.ctrlKey||q.metaKey)&&q.key==='z'&&!q.target.closest('[contenteditable],input')&&S.open){q.preventDefault();undo()}if(q.key==='Escape'&&!$('dlg').open){if(!$('pop').hidden)$('pop').hidden=true;else if(sel>=0){document.activeElement?.blur();pick(-1)}}});
$('n-home').innerHTML=I('mail')+'Nieuwsbrieven';$('n-cal').innerHTML=I('cal')+'Kalender';$('n-lez').innerHTML=I('lez')+'Lezers';$('sjk').innerHTML=I('sj')+'Sjablonen';$('new').innerHTML=I('plus')+'Nieuwe nieuwsbrief';for(const[i,n]of[['back','back'],['undo','undo'],['p-pc','pc'],['p-gsm','gsm']])$(i).innerHTML=I(n);
/* ---------- de echte mail: tabellen, stijlen in de regel zelf, koppen als afbeelding ---------- */
const blobVan=(c,t='image/png')=>new Promise(r=>c.toBlob(r,t,.84));
const beeldVan=u=>new Promise((ok,nee)=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>ok(i);i.onerror=()=>nee(new Error('Een foto kon niet geladen worden. Herlaad de pagina en probeer opnieuw.'));i.src=u});
async function mailfoto(b,ratio,bg='#ffffff'){const i=await beeldVan(src(b.f)),W=1200,H=Math.round(W/(ratio||i.width/i.height)),c=document.createElement('canvas'),x=c.getContext('2d');c.width=W;c.height=H;x.fillStyle=b.a||bg;x.fillRect(0,0,W,H);const k=Math.max(W/i.width,H/i.height),w=i.width*k,h=i.height*k;x.drawImage(i,(W-w)/2,(H-h)*py(b)/100,w,h);return DB.mailbeeld(await blobVan(c,'image/jpeg'))}
/* tekent een titel op dubbele grootte; regels worden evenwichtig verdeeld */
async function mailtitel(t,{K,px,w,kleur,midden,wit}){
 const cap=K?K.up:true,fam=K?`"K-${K.id}"`:'Lulo',sp=(K?K.k[3]:-.135)*px,ws=K?0:.16*px,lh=(K?1.06:1.14)*px,s=cap?t.toUpperCase():t,c=document.createElement('canvas'),x=c.getContext('2d'),f=`${px}px ${fam}`;
 await document.fonts.load(f);x.font=f;const br=r=>[...r].reduce((a,ch,i)=>a+(i?x.measureText(r[i-1]+ch).width-x.measureText(r[i-1]).width:x.measureText(ch).width)+sp+(ch===' '?ws:0),0)-sp;
 const breek=m=>{const o=[];let r='';for(const v of s.trim().split(/\s+/)){const n=r?r+' '+v:v;if(r&&br(n)>m){o.push(r);r=v}else r=n}o.push(r);return o};
 let R=breek(w);if(R.length>1&&midden)for(let m=w;m>w*.5;m-=8){const q=breek(m);if(q.length>R.length)break;R=q}
 const B=Math.ceil(Math.min(w,Math.max(...R.map(br))))+4,H=Math.ceil(R.length*lh+px*.04);c.width=B*2;c.height=H*2;x.scale(2,2);if(wit){x.fillStyle=wit;x.fillRect(0,0,B,H)}x.font=f;x.fillStyle=kleur;x.textBaseline='alphabetic';
 R.forEach((r,n)=>{let p=midden?(B-br(r))/2:0;[...r].forEach((ch,i)=>{if(i)p+=x.measureText(r[i-1]+ch).width-x.measureText(r[i-1]).width-x.measureText(ch).width;x.fillText(ch,p,px*.84+n*lh);p+=x.measureText(ch).width+sp+(ch===' '?ws:0)})});
 return{u:await DB.mailbeeld(await blobVan(c)),B,H}}
async function mailHtml(l){
 const fan=l.g==='F',g=GL[l.g],K=kp(l),ac=g[1],bg=fan?'#F4F1EB':'#ffffff',ln=fan?'#d9d1c1':'#E2E2E2',FF="font-family:TTC,'Google Sans','Helvetica Neue',Helvetica,Arial,sans-serif;",px=v=>parseFloat(v);
 const tx=s=>esc(s).replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)])/g,`<a href="$1" style="color:${ac}">$1</a>`).replace(/\n/g,'<br>');
 const veilig=u=>/^https?:\/\//i.test(u||'')?esc(u):/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(u||'')?'mailto:'+esc(u):/^[\w-]+(\.[\w-]+)+/.test(u||'')?'https://'+esc(u):'';
 const ti=async(t,o,st='')=>{if(!t)return'';const r=await mailtitel(t,o);return`<img src="${r.u}" width="${r.B}" alt="${esc(t)}" style="display:block;${o.midden?'margin:0 auto;':''}width:${r.B}px;max-width:100%;height:auto;border:0;${FF}font-size:${Math.round(o.px*.8)}px;font-weight:bold;color:${o.kleur};${st}">`};
 const kn=(u,t,o)=>`<div style="padding-top:18px"><a href="${veilig(u)}" style="display:inline-block;${FF}font-size:16px;line-height:20px;font-weight:bold;text-decoration:none;border-radius:99px;padding:13px 24px;border:1px solid ${o?'#272727':ac};${o?'color:#272727':`background:${ac};color:#ffffff`}">${esc(t)}</a></div>`;
 const rij=(h,p,st='')=>`<tr><td class="${p==='44px'?'px':''}" style="padding:0 ${p};${st}">${h}</td></tr>`,P=fan?'44px':'44px';
 const vl=e=>(e.s!=='z'?`<div style="font-style:italic;color:#6b6b6b;font-size:15px">${e.s==='v'?'onder voorbehoud':'nog te bepalen'}</div>`:'')+(e.was?`<div style="font-weight:bold;font-size:15px;color:${ac}">Gewijzigd, was ${esc(e.was)}</div>`:'');
 async function act(b,klein){const e=ev(b.e);if(!e)return'';const bi=klein?(fan?224:244):fan?512:512,h=[];
  const foto=b.f?`<img src="${await mailfoto(b,klein?4/3:b.r==='heel'?0:b.r==='hoog'?3/2:2,bg)}" width="${klein?(fan?260:244):fan?560:512}" alt="" style="display:block;width:100%;height:auto;border:0;border-radius:10px">`:'';
  const vak=!b.f&&klein===3?`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${ac};border-radius:10px"><tr><td style="padding:14px 18px"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td valign="middle" style="padding-right:10px">${await ti(dn(e),{px:e.e?24:32,w:200,kleur:'#ffffff',wit:ac})}</td><td valign="middle">${await ti(e.e?MS[mi(e)]:MD[mi(e)],{px:17,w:200,kleur:'#ffffff',wit:ac})}</td></tr></table></td></tr></table>`:!b.f&&klein===2?`<table role="presentation" width="100%" height="183" cellpadding="0" cellspacing="0" style="background:${ac};border-radius:10px"><tr><td valign="top" style="padding:20px 18px">${await ti(dn(e),{px:e.e?32:50,w:200,kleur:'#ffffff',wit:ac})}${await ti(MD[mi(e)],{px:17,w:200,kleur:'#ffffff',wit:ac})}</td></tr></table>`:'';
  h.push(`<div style="font-size:16px;font-weight:bold;color:${ac};padding-bottom:6px">${esc(long(e))}</div>`,await ti(e.t,{px:px(lu(e.t,bi,klein?16:24)),w:bi,kleur:'#272727'}),vl(e));
  if(b.t)h.push(`<div style="font-size:${klein?16:17}px;line-height:1.5;padding-top:10px">${tx(b.t)}</div>`);
  if(e.lt&&!b.nob)h.push(veilig(e.l)?kn(e.l,LT[e.lt][1],e.lt==='info'):`<div style="font-weight:bold;color:#6b6b6b;font-size:16px;padding-top:14px">${LT[e.lt][2]}</div>`);
  return fan?`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" ><tr><td>${foto||vak}</td></tr><tr><td style="padding:18px ${klein?0:24}px 12px">${h.join('')}</td></tr></table>`:(foto||vak)+`<div style="padding-top:18px">${h.join('')}</div>`}
 const uit=[],klein=x=>x?.k==='act'&&x.z==='klein'&&ev(x.e);
 for(let i=0;i<l.b.length;i++){const b=l.b[i];
  if(b.k==='foto')uit.push(rij(`<img src="${await mailfoto(b,b.r==='heel'?0:b.r==='hoog'?3/2:2,bg)}" width="${fan?560:600}" alt="${esc(PH[b.f]?.[0]||'')}" style="display:block;width:100%;height:auto;border:0;${fan?'border-radius:10px':''}">`,fan?'20px':'0'));
  if(b.k==='titel'){const o={K,w:512,midden:fan};uit.push(rij(await ti(l.t,{...o,px:px(lu(l.t,512,60,K)),kleur:'#272727'})+(l.t2?'<div style="font-size:0;line-height:0;height:2px"></div>'+await ti(l.t2,{...o,px:px(lu(l.t2,512,60,K)),kleur:ac}):''),P,`padding-top:${fan?26:36}px;padding-bottom:${fan?26:4}px;${fan?'text-align:center':''}`))}
  if(b.k==='tekst'&&b.h&&b.t)uit.push(rij(await ti(b.h,{px:px(lu(b.h,512,20)),w:512,kleur:'#272727'}),P,'padding-top:26px;padding-bottom:10px')+rij(tx(b.t),P,`${FF}color:#272727;font-size:${fan?18:17}px;line-height:1.6;padding-bottom:20px`));
  else if(b.k==='tekst'&&b.t)uit.push(rij(tx(b.t),P,`${FF}color:#272727;font-size:${fan?18:17}px;line-height:1.6;padding-top:20px;padding-bottom:20px`));
  if(b.k==='groet')uit.push(rij(tx(b.t),P,`${FF}color:#272727;font-size:${fan?18:17}px;line-height:1.6;padding-top:20px;padding-bottom:34px;${fan?'':'font-weight:bold'}`));
  if(b.k==='act'&&ev(b.e)){const st=`${FF}color:#272727;padding-top:${fan?12:26}px;padding-bottom:${fan?12:20}px`;
   if(klein(b)&&klein(l.b[i+1])){const n=l.b[++i],hg=b.f||n.f?2:3,a=await act(b,hg),c=await act(n,hg),k=h=>`<div class="helft" style="display:inline-block;width:100%;max-width:${fan?280:256}px;vertical-align:top;font-size:16px"><div style="padding:0 ${fan?7:6}px 18px">${h}</div></div>`;
    uit.push(rij(`<!--[if mso]><table width="100%"><tr><td width="50%" valign="top"><![endif]-->${k(a)}<!--[if mso]></td><td width="50%" valign="top"><![endif]-->${k(c)}<!--[if mso]></td></tr></table><![endif]-->`,fan?'13px':'38px',st+';font-size:0'))}
   else uit.push(rij(await act(b),fan?'20px':P,st))}
  if(b.k==='oproep')uit.push(rij(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${fan?'#F4D9A0':{HM:'#f4eff0',DB:'#fbeef0',MF:'#edf5f9',A:'#f1f1f1'}[l.g]};${fan?'border-radius:10px':''}"><tr><td class="${fan?'':'px'}" style="padding:32px ${fan?24:44}px;${FF}color:#272727;font-size:17px;line-height:1.5">${await ti(b.h,{px:px(lu(b.h,fan?472:512,22)),w:fan?472:512,kleur:'#272727'})}${b.t?`<div style="padding-top:10px">${tx(b.t)}</div>`:''}${b.c&&veilig(b.l)?kn(b.l,b.c):''}</td></tr></table>`,fan?'20px':'0','padding-top:16px;padding-bottom:16px'));
  if(b.k==='agenda'){const r=win(l,b).filter(e=>!b.skip.includes(e.id));if(r.length)uit.push(rij(`<div style="padding-bottom:16px">${await ti(b.h,{px:px(lu(b.h,512,24)),w:512,kleur:'#272727'})}</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${r.map(e=>`<tr><td valign="top" width="96" style="border-top:1px solid ${ln};padding:14px 10px 14px 0;${FF}font-size:16px;font-weight:bold;color:${ac};line-height:1.35">${wd(e).length>2?'':wd(e)+' '}${dn(e)} ${MS[mi(e)]}</td><td valign="top" style="border-top:1px solid ${ln};padding:14px 0;${FF}font-size:16px;color:#272727;line-height:1.35"><b>${esc(e.t)}</b>${[e.h,e.p,e.n].some(Boolean)?`<div style="color:#6b6b6b;font-size:15px;padding-top:2px">${esc([e.h,e.p,e.n].filter(Boolean).join(', '))}</div>`:''}${enkel(l,e)?`<div style="color:#6b6b6b;font-size:15px;padding-top:2px">${enkel(l,e)}</div>`:''}${vl(e)}${e.lt&&veilig(e.l)?`<div style="padding-top:4px"><a href="${veilig(e.l)}" style="color:#272727;font-size:15px;font-weight:bold">${LT[e.lt][0]}</a></div>`:''}</td></tr>`).join('')}</table>`,P,'padding-top:30px;padding-bottom:10px'))}
 }
 const logo=async(n,h)=>{const b=await(await fetch(n)).blob(),i=await createImageBitmap(b);return`<img src="${await DB.mailbeeld(b)}" width="${Math.round(i.width/i.height*h)}" height="${h}" alt="Kunst Veredelt" style="display:${fan||h<50?'block':'inline-block'};${fan||h<50?'margin:0 auto;':''}border:0">`};
 const kop=fan?`<tr><td align="center" style="padding:34px 20px 6px">${await logo('logo-kv-c.png',62)}</td></tr>`:`<tr><td class="px" style="padding:24px 44px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td>${await logo(`logo-${g[2]}-${g[3]||'c'}.png`,52)}</td><td align="right" style="${FF}font-size:15px;color:#6b6b6b">${MD[vd(l).getMonth()]} ${vd(l).getFullYear()}</td></tr></table></td></tr>`;
 const fk=fan?'#272727':'#ffffff';
 return`<!DOCTYPE html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><title>${esc(l.sub||[l.t,l.t2].filter(Boolean).join(' '))}</title><style>body{margin:0;padding:0}@media(max-width:560px){.px{padding-left:24px!important;padding-right:24px!important}.helft{max-width:100%!important}}u+#mail a[href^="http://maps"],u+#mail .im{color:inherit}a[x-apple-data-detectors]{color:inherit!important;text-decoration:none!important;font:inherit!important}</style><style>${['400','600'].map(w=>`@font-face{font-family:TTC;size-adjust:112%;font-weight:${w==='400'?400:'600 700'};src:url(https://kaskraker.github.io/communicatietool/ttc-${w}.woff2) format("woff2")}`).join('')}</style><!--[if mso]><style>*{font-family:Arial,sans-serif!important}</style><![endif]--></head><body id="mail" style="margin:0;background:${fan?'#F4F1EB':'#ECECEC'}"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${fan?'#F4F1EB':'#ECECEC'}"><tr><td align="center"><table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:${bg}">${kop}${uit.join('')}<tr><td align="center" style="background:${fan?'#E4DED2':ac};padding:36px 24px;${FF}font-size:14px;line-height:1.6;color:${fk}">${await logo(`logo-kv-${fan?'c':'w'}.png`,46)}<div style="padding-top:18px">${[['https://www.google.com/maps/search/?api=1&amp;query=Timmermanstraat+16+8770+Ingelmunster','Timmermanstraat 16, 8770 Ingelmunster'],['mailto:info@kunst-veredelt.be','info@kunst-veredelt.be']].map(([u,t])=>`<a href="${u}" style="color:${fk};text-decoration:none"><span style="color:${fk};text-decoration:none">${t}</span></a><br>`).join('')}<a href="{{ unsubscribe }}" style="color:${fk};text-decoration:underline"><span style="color:${fk}">Uitschrijven</span></a></div></td></tr></table></td></tr></table></body></html>`}
/* ---------- aanmelden ---------- */
function inlog(wat='in',m=''){$('shell').hidden=true;const el=$('in');el.hidden=false;const T={in:['Aanmelden','Aanmelden'],nieuw:['Account maken','Account maken'],vergeten:['Wachtwoord vergeten','Stuur mij een link'],zet:['Nieuw wachtwoord','Bewaren'],geen:['Nog geen toegang','']}[wat];
 el.innerHTML=`<form id="inf"><img src="logo-kv-a.png" alt="Kunst Veredelt"><h1>KV Communicatietool</h1><p class="tt_">${T[0]}</p>${wat==='geen'?'<p>Dit e-mailadres staat nog niet op de lijst. Vraag Kasper om toegang.</p><button type="button" class="btn" id="i-uit">Ander adres gebruiken</button>':`${wat==='nieuw'?'<p class="sub">Gebruik het e-mailadres waarmee je toegang kreeg.</p>':''}${wat==='zet'?'':'<label class="fd">E-mailadres<input id="i-e" type="email" autocomplete="username" required></label>'}${wat==='vergeten'?'':`<label class="fd">Wachtwoord<input id="i-w" type="password" autocomplete="${wat==='in'?'current':'new'}-password" ${wat==='in'?'':'minlength="10"'} required></label>${wat==='in'?'':'<p class="sub" style="font-size:15px;margin-top:6px">Minstens 10 tekens.</p>'}`}<p class="er" id="i-m" role="status">${esc(m)}</p><button class="btn pri">${T[1]}</button>${wat==='in'?'<button type="button" class="lk" data-i="nieuw">Eerste keer hier</button><button type="button" class="lk" data-i="vergeten">Wachtwoord vergeten</button>':wat==='zet'?(DB.ik?'<button type="button" class="lk" id="i-terug">Terug</button>':''):'<button type="button" class="lk" data-i="in">Terug naar aanmelden</button>'}`}</form>`;
 if($('i-terug'))$('i-terug').onclick=()=>{el.hidden=true;$('shell').hidden=false};
 if($('i-uit'))$('i-uit').onclick=()=>DB.uit();el.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>inlog(b.dataset.i));
 $('inf').onsubmit=async e=>{e.preventDefault();const k=e.submitter,z=t=>{$('i-m').textContent=t;k.disabled=false};k.disabled=true;const em=$('i-e')?.value.trim(),w=$('i-w')?.value;
  const{data,error}=await(wat==='in'?DB.in(em,w):wat==='nieuw'?DB.nieuw(em,w):wat==='zet'?DB.wachtwoord(w):DB.vergeten(em));
  if(error)return z(/invalid login/i.test(error.message)?'E-mailadres of wachtwoord klopt niet.':/confirm/i.test(error.message)?'Bevestig eerst je e-mailadres via de mail die je kreeg.':/not authorized|sending|rate/i.test(error.message)?'De bevestigingsmail kon niet verstuurd worden. Vraag Kasper om hulp.':'Dat lukte niet: '+error.message);
  if((wat==='nieuw'&&!data.session)||wat==='vergeten')return z('Kijk in je mailbox en klik op de link.');start()}}
/* ---------- start ---------- */
let wissel=false;
async function haal(){const d=await DB.laad();PH={};FU={};d.fotos.forEach(zetFoto);SITE=d.web.filter(x=>!x.weg).map(x=>[x.d,x.t,x.h,x.id,x.foto,x.groepen,x.url,x.e||'',x.p]);const o=S||{};S={v:'home',f:'',pc:true,open:'',free:true,...o,who:DB.ik.groep,ev:d.ev,L:d.L,oud:d.oud||[]};if(S.open&&!cur())S.open='';volgSite();last=JSON.stringify(S.L)}
async function start(){let s;try{s=await DB.sessie()}catch{return inlog('in','Er is geen verbinding. Herlaad de pagina.')}
 if(wissel)return inlog('zet');if(s!=='ok')return inlog(s==='geen'?'geen':'in');
 $('in').hidden=true;$('shell').hidden=false;wieben();
 try{S={...JSON.parse(localStorage.getItem('kv-ui')||'{}')}}catch{S={}}
 await haal();$('undo').disabled=true;all();Promise.all([document.fonts.load('20px Lulo'),document.fonts.load('20px "K-ttc-600"')]).then(()=>{LK={};all()});
 DB.live(samen,seintje);
 DB.functie('kv-site').then(async r=>{if(r.vers||DB.open()||S.open||$('dlg').open)return;await haal();all()}).catch(()=>{})}
DB.status=t=>{const e=$('st');if(e)e.textContent=t.toLowerCase()};
DB.botsing=async()=>{await haal();sel=-1;all();toast('Iemand anders paste dit net aan. Je ziet nu de laatste versie.')};
DB.sb.auth.onAuthStateChange(e=>{if(e==='PASSWORD_RECOVERY'){wissel=true;inlog('zet')}else if(e==='USER_UPDATED')wissel=false});
document.addEventListener('visibilitychange',async()=>{if(document.visibilityState==='visible'&&S&&DB.ik&&!DB.open()&&!S.open&&!$('dlg').open&&S.v!=='lez')try{await haal();all()}catch{}});
start();

}
