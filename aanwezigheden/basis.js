/* Gedeeld door de lijst (aanwezigheden) en de ledenpagina (leden). Met ?proef werkt alles met verzonnen mensen, enkel in deze browser. */
const URL_='https://zgwpvryzfibbzrxyhfee.supabase.co',KEY='sb_publishable_t702LIH3iFqfLKRoTGkNHA__DkBMgl_',PROEF=new URLSearchParams(location.search).has('proef');
const G={HM:['Harmonie','#651D32'],DB:['Drumband','#BA0C2F'],MF:['Muziekfabriek','#0076A8']};
const DG=['zondag','maandag','dinsdag','woensdag','donderdag','vrijdag','zaterdag'],MD=['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december'];
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const D=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)},iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const nu=()=>iso(new Date()),lang=k=>`${DG[D(k).getDay()]} ${D(k).getDate()} ${MD[D(k).getMonth()]}`,wanneer=k=>k===nu()?'vandaag':k===iso(plus(new Date(),1))?'morgen':lang(k),groot=s=>s[0].toUpperCase()+s.slice(1);
const heet=m=>m.titel||(m.soort==='repetitie'?'Repetitie':'Optreden');
/* wie bij starters én gevorderden speelt: "Starters, Gevorderden" */const dl=s=>(s||'').split(', ');
const hoort=(l,m)=>(!l.gestopt||m.dag<=l.gestopt)&&m.groepen.some(k=>k in l.groepen&&(!m.voor||(m.groepen.length>1&&k!=='DB')||dl(l.groepen[k]).some(x=>m.voor.includes(x))));/* zelfde regel als kva_hoort in de databank: samen met een ander orkest telt de deelgroep enkel voor de drumband */
const PD={info:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v6M12 7.5v.1',ok:'M5 12.5l4.5 4.500L19 7.500',x:'M6 6l12 12M18 6L6 18',back:'M15 5l-7 7 7 7',vr:'M9 5l7 7-7 7',plus:'M12 5v14M5 12h14',deel:'M8 12h11M14 6l6 6-6 6M4 5v14',pen:'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3'};
const I=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${PD[n]}"/></svg>`;
let tt=0;const toast=t=>{const e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,4200)};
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
/* ---------- proef: verzonnen mensen, bewaard in deze browser ---------- */
const PR={sl:'kva-proef-4',lees(){let d;try{d=JSON.parse(localStorage.getItem(PR.sl))}catch{}if(d?.op===nu())return d;return PR.maak()},
 schrijf(d){PR.d=d;try{localStorage.setItem(PR.sl,JSON.stringify(d))}catch{}return d},
 maak(){let n=0;const id=()=>'p'+(++n),leden=[],momenten=[],aanwezig=[];
  const zet=(g,l)=>l.split(',').forEach(x=>{const[naam,s]=x.split(':');leden.push({id:id(),naam:naam+' (proef)',groepen:{[g]:s},code:String(n).padStart(32,'0')})});
  zet('DB','Lien:Starters,Tuur:Starters,Noor:Starters,Jef:Starters,Mila:Starters,Kobe:Gevorderden,Fien:Gevorderden,Wannes:Gevorderden,Roos:Gevorderden,Bas:Gevorderden,Hanne:Gevorderden,Stan:Gevorderden');
  zet('MF','Ella:Klarinet,Sam:Klarinet,Lotte:Dwarsfluit,Vic:Trompet,Marie:Trompet,Seppe:Saxofoon,Jade:Saxofoon,Lars:Slagwerk');
  zet('HM',['An','Bert','Carla','Dirk','Els','Frank','Greet','Hugo','Ilse','Johan','Katrien','Luc','Mia','Nico','Olga','Patrick','Rita','Stijn','Tine','Urbain','Veerle','Wim','Yves','Zita','Bram','Celine','Daan','Elise','Gust','Hilde D.','Ines','Joris','Karel','Lies','Marc','Nele','Oscar','Pol','Reinhilde','Sofie D.','Tom','Ward'].map((x,i)=>x+':'+['Klarinet','Dwarsfluit','Trompet','Saxofoon','Hoorn','Trombone','Slagwerk'][i%7]).join(','));
  for(const[n,g,s]of[['Lien','MF','Slagwerk'],['Kobe','HM','Slagwerk'],['Fien','HM','Dwarsfluit'],['Noor','MF','Klarinet']])leden.find(l=>l.naam===n+' (proef)').groepen[g]=s;
  const v=plus(new Date(),0),dag=(w,k)=>iso(plus(v,((w-v.getDay()+7)%7)+7*k));
  for(const[g,w,u]of[['DB',v.getDay(),'16u30'],['MF',0,'9u'],['HM',0,'10u15']])for(let k=-5;k<7;k++)momenten.push({id:id(),groepen:[g],dag:dag(w,k),uur:u,soort:'repetitie',titel:'',plaats:'Repetitielokaal',voor:null,afgelast:k===4});
  for(const[gr,n,k,t,u,p]of[[['HM','DB','MF'],7,2,'Voorbeeldreceptie','11u30','Cultuurfabriek'],[['HM','DB'],6,5,'Voorbeeldconcert','20u','Evenementenhal'],[['MF'],6,4,'Voorbeeldoptreden jeugd','15u','Cultuurfabriek'],[['HM','DB','MF'],0,-5,'Vorig voorbeeldconcert','16u','Cultuurfabriek']])momenten.push({id:id(),groepen:gr,dag:dag(n%7,k),uur:u,soort:'optreden',titel:t,plaats:p,voor:null,afgelast:false,tegen:k>0?iso(plus(D(dag(n%7,k)),-7)):null});
  const kal=[{id:'k1',d:dag(6,9),t:'Voorbeeldstoet',h:'14u',p:'Marktplaats',g:['DB']},{id:'k2',d:dag(0,12),t:'Voorbeelduitstap',h:'',p:'',g:['HM','DB','MF']}];
  let z=7;const r=()=>(z=z*16807%2147483647)/2147483647;
  for(const m of momenten)leden.forEach((l,i)=>{if(!hoort(l,m))return;const x=r(),vast=i%11===3;if(m.dag<nu())aanwezig.push({moment:m.id,lid:l.id,antwoord:x<.1?'nee':null,er:!(x<.17||(vast&&x<.95))});else if(m.soort!=='repetitie'){if(x<.65)aanwezig.push({moment:m.id,lid:l.id,antwoord:x<.12?'nee':'ja',er:null})}else if(x<.12)aanwezig.push({moment:m.id,lid:l.id,antwoord:'nee',er:null})});
  return PR.schrijf({op:nu(),leden,momenten,aanwezig,kal,n})}};
