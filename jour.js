// Ce qui fait revenir : la flamme (jours de suite), l'accueil du jour, le défi, le programme avant un Hint, INF contre TR.
(()=>{const ADMIN=document.body.classList.contains('admin'),A=()=>range('capl1:jours',[]),lundi=j=>j-(j+3)%7,pl=(n,m)=>`${nb(n)} ${m}${n>1?'s':''}`,MAT=k=>NOMS_MAT[k];
const jourDit=(j,o={weekday:'long',day:'numeric',month:'long'})=>new Date(j*864e5).toLocaleDateString('fr-FR',{...o,timeZone:'UTC'}),dans=n=>n===0?'aujourd’hui':n===1?'demain':`dans ${n} jours`;
const flamme=(c='')=>h('span',{class:'flamme '+c,'aria-hidden':'true',html:'<svg viewBox="0 0 24 24"><path class="ext" d="M12.4 1.6c.5 3.5 2.5 5.2 4.2 7.2 1.6 1.9 2.9 3.800 2.900 6.300a7.500 7.500 0 0 1-15 0c0-2.600 1.200-4.700 2.900-6.400.1 1.500.6 2.600 1.700 3.300C8.700 8.200 9.800 4.400 12.400 1.600z"/><path class="int" d="M12.200 11.200c.3 1.700 1.300 2.400 2.100 3.400.6.7 1 1.500 1 2.500a3.300 3.300 0 0 1-6.600 0c0-1.300.6-2.200 1.300-3 .3.6.6.9 1.100 1.100-.1-1.500.2-2.900 1.100-4z"/></svg>'});

// ---------- la flamme : les jours où l'élève a avancé, avec un jour manqué pardonné par semaine (du lundi au dimanche)
function serie(jours=A(),auj=jour()){const S=new Set(jours),debut=Math.min(...jours,auj),fait=S.has(auj),pris=new Map();let n=0;
 for(let j=fait?auj:auj-1;j>=debut;j--){if(S.has(j))n++;else if(!pris.has(lundi(j)))pris.set(lundi(j),j);else break}
 if(!n)pris.clear();return{n,fait,pris:new Set(pris.values()),auj}}
window.serieDe=serie; // le suivi affiche la même flamme que l'élève
const record=()=>{const l=A();return Math.max(0,...l.map(j=>serie(l.filter(x=>x<=j),j).n))};
const semaine_=s=>{const L=lundi(s.auj),S=new Set(A());return h('ol',{class:'sem'},['lundi','mardi','mercredi','jeudi','vendredi','samedi','dimanche'].map((t,i)=>{const j=L+i,e=S.has(j)?'oui':j===s.auj?'ici':j>s.auj?'':s.pris.has(j)?'pardon':'non';
 return h('li',{class:e,'aria-label':`${t} : ${{oui:'fait',ici:'à faire',pardon:'jour pardonné',non:'manqué'}[e]||'à venir'}`},h('small',{'aria-hidden':'true'},t[0].toUpperCase()),e==='oui'?flamme():h('i',{'aria-hidden':'true'}))}))};
const carteSerie=()=>{const s=serie(),r=record(),L=lundi(s.auj),joker=[...s.pris].some(j=>j>=L);
 return h('section',{class:'serie'+(s.fait?' allumee':''),'aria-label':'Ma flamme'},h('div',{class:'tison'},flamme('grande'),h('p',{},h('b',{},s.n),s.n>1?'jours de suite':'jour de suite',r>s.n?h('small',{},`Record : ${r}`):null)),semaine_(s),
 h('p',{class:'legende'},s.fait?(joker?'Ton jour pardonné de la semaine est utilisé.':'C’est fait pour aujourd’hui. Un jour manqué par semaine est pardonné.'):s.n?(joker?'Avance aujourd’hui : ton jour pardonné est déjà utilisé.':'Avance un peu aujourd’hui pour garder ta flamme.'):'Fais le défi pour allumer ta flamme.'))};
const haut=h('a',{class:'feu',href:RAC,'data-mes':'Flamme (en haut)',hidden:true});if(!ADMIN)pastille.before(haut);
function feu(){const s=serie();haut.hidden=!s.n;haut.classList.toggle('allumee',s.fait);haut.setAttribute('aria-label',pl(s.n,'jour')+' de suite'+(s.fait?'':', pas encore aujourd’hui'));haut.replaceChildren(flamme(),String(s.n))}
const annonce=h('p',{class:'annonce',role:'status'});document.body.append(annonce);
// un jour compte dès que quelque chose avance : une étape, un exercice, une carte ou le défi
const trace=()=>JSON.stringify({...recolte(),jours:0,hints:0});let avant=trace();
addEventListener('capl1',()=>{const t=trace();if(t===avant)return;avant=t;const l=A(),j=jour();if(!l.includes(j)){garde('capl1:jours',[...l,j]);const n=serie().n;if(!$('#defi')){annonce.replaceChildren(flamme(),n>1?`${n} jours de suite !`:'Ta flamme est allumée !');annonce.classList.add('on');setTimeout(()=>annonce.classList.remove('on'),3600)}}feu()});
addEventListener('capl1recu',()=>{avant=trace();feu()});feu();

// ---------- INF contre TR : moyenne des points de la semaine par élève actif ; il faut 3 élèves actifs de chaque côté
const MINI=3,moy=x=>x.eleves?Math.round(x.points/x.eleves):0,gagne=d=>d.inf.eleves<MINI||d.tr.eleves<MINI?null:moy(d.inf)===moy(d.tr)?'egal':moy(d.inf)>moy(d.tr)?'inf':'tr';
async function duel(z,frais){if(!z||!API)return;const auj=jour(),sem=Math.floor((auj+3)/7);let c=range('capl1duel',null);
 const dessine=()=>{if(!c||c.semaine!==sem)return;const m={inf:moy(c.ici.inf),tr:moy(c.ici.tr)},max=Math.max(m.inf,m.tr,1),manque=['inf','tr'].filter(k=>c.ici[k].eleves<MINI),g=c.avant&&gagne(c.avant),reste=lundi(auj)+7-auj;
  z.hidden=false;z.replaceChildren(h('h2',{},'INF contre TR'),h('ul',{class:'barres'},['inf','tr'].map(k=>h('li',{class:k===SEC?'nous':''},h('span',{},h('b',{},k.toUpperCase()),' '+pl(c.ici[k].eleves,'élève')),h('b',{},pl(m[k],'point')),h('i',{style:`width:${m[k]/max*100}%`})))),
  h('p',{class:'legende'},'Points par élève cette semaine. '+(manque.length?`Pour gagner, il faut ${MINI} élèves dans chaque filière : il en manque ${manque.map(k=>`${MINI-c.ici[k].eleves} en ${k.toUpperCase()}`).join(' et ')}.`:reste===1?'Ça se termine ce soir.':`Encore ${reste} jours.`)),
  g?h('p',{class:'dernier'},g==='egal'?'La semaine dernière : égalité.':`La semaine dernière, les ${g.toUpperCase()} ont gagné.`):'')};
 dessine();if(!frais&&c&&c.semaine===sem&&Date.now()-c.quand<3e5)return;try{const r=await appel('/duel');c={...r,quand:Date.now()};garde('capl1duel',c);dessine()}catch(e){}}

// ---------- mon prochain Hint : [matière, jour]
const tousH=()=>{const x=range('capl1:hints',{});return(Array.isArray(x.l)?x.l:[]).filter(y=>y[1]>=jour())},HL=()=>tousH().filter(x=>dansSec(x[0])).sort((a,b)=>a[1]-b[1]);
const ecrireH=l=>{garde('capl1:hints',{q:Date.now(),l});dispatchEvent(new Event('capl1'))};
const nbTD=id=>Object.keys(range('capl1:td',{})).filter(k=>k.startsWith(id+'/')).length;
// une tâche : l:leçon, t:série/1 ou 2 (moitié de TD), d:Hint complet, r:matière (cartes et quiz, sans case à cocher)
const tache=c=>{const k=c[0],id=c.slice(2);if(k==='l'){const l=LECONS.find(x=>x.id===id);return l&&{t:'Leçon : '+l.t,u:l.u,fait:avance_(l)>=1}}
 if(k==='t'){const[s,p]=id.split('/'),t=TDS.find(x=>x.id===s);return t&&{t:`TD : ${t.t}, ${p==='1'?'première':'deuxième'} moitié`,u:t.u,fait:nbTD(s)>=(p==='1'?Math.ceil(t.n/2):t.n)}}
 if(k==='d'){const d=DEVOIRS.find(x=>x.id===id);return d&&{t:'Un Hint complet : '+d.t,u:d.u,fait:range('capl1:devoirs',{})[id]!=null}}
 return{t:'Tes cartes et un quiz',u:`entrainement/?m=${id}&v=cartes`,fait:null}};
// chaque TD vient après la dernière leçon dont il a besoin
function reste(m){const L=LECONS.filter(l=>l.m===m),T=TDS.filter(t=>t.m.includes(m)),ids=[],td=t=>ids.push(`t:${t.id}/1`,`t:${t.id}/2`),fin=t=>Math.max(-1,...t.l.map(x=>L.findIndex(l=>l.id===x)));
 L.forEach((l,i)=>{ids.push('l:'+l.id);T.filter(t=>fin(t)===i).forEach(td)});T.filter(t=>fin(t)<0).forEach(td);const f=c=>!tache(c).fait;
 return{main:ids.filter(f),hb:DEVOIRS.filter(d=>d.m.includes(m)).map(d=>'d:'+d.id).filter(f)}}
// D jours de travail : leçons et TD, un Hint complet l'avant-veille, une révision légère la veille. Trop de travail : on garde l'essentiel.
function repartir(m,D,main,hb){const J=Array.from({length:D},()=>[]),R=Math.max(1,D-2);let T=[...main,...hb.slice(1)];
 if(T.length>R*4)T=T.filter(c=>!/^t:.*\/2$/.test(c));if(T.length>R*4)T=T.filter(c=>c[0]==='l');if(D===1)T=T.slice(0,3);
 for(let i=0;i<R;i++)J[i].push(...T.slice(Math.ceil(i*T.length/R),Math.ceil((i+1)*T.length/R)));
 if(D>1&&hb[0])J[D-2].push(hb[0]);J.forEach((l,i)=>{if(!l.length||i===D-1)l.push('r:'+m)});return J}
// la part d'aujourd'hui est fixée une fois par jour : finir une leçon ne fait pas venir celle de demain. Un jour sauté se répartit sur les suivants.
function programme([m,j]){const auj=jour(),D=j-auj;if(D<=0)return[];const{main,hb}=reste(m),k=m+'|'+j;let p=range('capl1:plan',{});if(p.auj!==auj)p={auj,l:{}};
 if(!p.l[k]){p.l[k]=repartir(m,D,main,hb)[0];garde('capl1:plan',p)}const a=p.l[k].filter(tache),X=c=>!a.includes(c);return[a,...(D>1?repartir(m,D-1,main.filter(X),hb.filter(X)):[])]}

// ---------- le défi : 5 questions tirées avec la date et la filière, donc les mêmes pour tous, de 5 matières différentes si possible
const melo=s=>{let x=2166136261;for(let i=0;i<s.length;i++)x=Math.imul(x^s.charCodeAt(i),16777619);x=Math.imul(x^x>>>15,2246822507);x=Math.imul(x^x>>>13,3266489909);return(x^x>>>16)>>>0};
const tirer=(sec,j)=>{const T=LECONS.filter(l=>SECS[sec].m.includes(l.m)).flatMap(l=>TOUT[l.id].quiz.map(q=>[melo(`${j}|${sec}|${q.q}`),l.m,q])).sort((a,b)=>a[0]-b[0]),m=new Set(),d=T.filter(x=>!m.has(x[1])&&m.add(x[1])).slice(0,5);return[...d,...T.filter(x=>!d.includes(x))].slice(0,5).map(x=>x[2])};
function defi(){const z=$('#defi'),j=jour();if(!choisi){z.hidden=true;return}z.hidden=false;let e=range('capl1:defi',null);if(!e||e.j!==j)e={j,s:SEC,r:[]};const Q=tirer(e.s,j),note=()=>range('capl1:defis',{})[j];
 const fin=()=>{const n=note(),r=e.r.length===5?e.r:null,rate=r?Q.filter((_,i)=>!r[i]):[],msg=`${n}/5 au défi du jour ${e.s.toUpperCase()}, et toi ?\n${r?r.map(x=>x?'🟩':'🟥').join('')+'\n':''}${new URL(RAC+'defi/?s='+e.s,location.href).href}`;
  z.replaceChildren(h('p',{class:'score'},h('b',{},n),' sur 5'),r?h('p',{class:'pastilles',role:'img','aria-label':r.map((x,i)=>`question ${i+1} ${x?'juste':'ratée'}`).join(', ')},r.map(x=>h('i',{class:x?'bon':'faux'}))):'',
   h('div',{class:'actions'},h('a',{class:'bouton fort',href:'https://wa.me/?text='+encodeURIComponent(msg),target:'_blank',rel:'noopener'},'Partager sur WhatsApp'),h('a',{class:'bouton',href:RAC},'Accueil')),carteSerie(),
   API&&!compte()?h('p',{},h('a',{class:'bouton',href:RAC+'classement/#inscription'},'Créer mon compte pour garder ma flamme')):'',
   rate.length?h('div',{},h('h2',{},'À revoir'),h('ul',{},rate.map(q=>h('li',{},h('a',{href:RAC+q.u,html:q.q}))))):'',h('p',{class:'legende'},'Prochain défi demain.'))};
 const pose=()=>{const i=e.r.length;if(i>=5){if(note()==null){garde('capl1:defis',{...range('capl1:defis',{}),[j]:e.r.filter(Boolean).length});dispatchEvent(new Event('capl1'))}return fin()}
  z.replaceChildren(h('p',{},`Question ${i+1} sur 5`),h('div',{class:'jauge'},h('i',{style:`width:${i*20}%`})),...qcm(Q[i],ok=>{e.r.push(ok);garde('capl1:defi',e);const b=btn(i<4?'Question suivante':'Voir mon score',()=>{pose();z.scrollIntoView({block:'nearest'})},'fort');z.append(b);b.focus({preventScroll:true})}))};
 note()!=null?fin():pose()}

// ---------- page « Mon prochain Hint »
function pageHint(){const z=$('#programmes'),a=$('#ajout');z.hidden=a.hidden=!choisi;if(!choisi)return;const auj=jour(),L=HL(),iso=j=>new Date(j*864e5).toISOString().slice(0,10);
 const jours=P=>h('ol',{class:'agenda'},P.map(([l,i])=>h('li',{class:i?'':'ici'},h('b',{},i<2?['Aujourd’hui','Demain'][i]:jourDit(auj+i,{weekday:'long',day:'numeric',month:'short'})),h('ul',{},l.map(c=>{const t=tache(c);return h('li',{class:t.fait?'fait':''},h('a',{href:RAC+t.u},t.t),t.fait?h('small',{},'Fait'):null)})))));
 z.replaceChildren(...L.map(x=>{const[m,j]=x,P=programme(x).map((l,i)=>[l,i]);return h('section',{class:'prog m-'+m},h('h2',{},`${MAT(m)}, ${dans(j-auj)}`),h('p',{class:'legende'},jourDit(j)),
  P.length?jours(P.slice(0,7)):h('p',{},'C’est le jour J. Relis tes cartes, puis vas-y tranquille.'),P.length>7?h('details',{},h('summary',{},P.length>8?`Les ${P.length-7} jours suivants`:'Le jour suivant'),jours(P.slice(7))):null,
  h('button',{type:'button',onclick:()=>{ecrireH(tousH().filter(y=>y[0]!==m||y[1]!==j));pageHint()}},'Retirer ce Hint'))}));
 const s=h('select',{},SECS[SEC].m.map(k=>h('option',{value:k},MAT(k)))),d=h('input',{type:'date',min:iso(auj+1),max:iso(auj+120)}),r=dit();
 const f=h('form',{class:'porte',novalidate:true},h('label',{class:'champ'},'Matière',s),h('label',{class:'champ'},'Date du Hint',d),h('div',{class:'actions'},h('button',{class:'fort'},'Faire mon programme')),r);
 f.onsubmit=e=>{e.preventDefault();const j=Date.parse(d.value+'T00:00:00Z')/864e5,m=s.value;if(!Number.isInteger(j))return dire(r,'Choisis la date du Hint.','ko');if(j<=auj)return dire(r,'Choisis un jour à partir de demain.','ko');if(j>auj+120)return dire(r,'Cette date est trop loin : 4 mois au plus.','ko');
  const l=tousH().filter(y=>y[0]!==m);if(l.length>=6)return dire(r,'Tu as déjà 6 Hints prévus. Retires-en un d’abord.','ko');ecrireH([...l,[m,j]]);pageHint();$('.prog.m-'+m).scrollIntoView({block:'start'})};
 a.replaceChildren(L.length?h('h2',{},'Ajouter un Hint'):'',f)}

// ---------- accueil du jour
function accueil(){const z=$('#jour'),une=$('.une');z.hidden=!choisi;une.hidden=!!choisi;const act=$('#suite').closest('.actions');if(!choisi){$('.chapo').after(act);return}
 const c=compte(),auj=jour(),n=range('capl1:defis',{})[auj],e=range('capl1:defi',null),nc=e&&e.j===auj?e.r.length:0,M=range('capl1:cartes',{}),cartes=[...new Set(SECS[SEC].m.flatMap(k=>CARTES[k].split(' ')))].filter(k=>M[k]&&M[k][1]<=auj).length,H=HL()[0];
 const ligne=(cl,u,t,s,et,mes)=>h('li',{class:cl},h('a',{href:u,'data-mes':'Accueil : '+mes},h('i',{'aria-hidden':'true'}),h('span',{},h('b',{},t),h('small',{},s)),et?h('small',{class:'etat'},et):null));
 const L=[ligne(n!=null?'fini':nc?'encours':'afaire','defi/','Défi du jour',n!=null?'Prochain défi demain.':'5 questions, 2 minutes.',n!=null?`${n} sur 5`:nc?`Question ${Math.min(nc+1,5)}`:'À faire','défi')];
 if(cartes)L.push(ligne('afaire','entrainement/?v=cartes',`${pl(cartes,'carte')} à revoir`,'Avant de les oublier.','','cartes'));
 if(H){const p=(programme(H)[0]||[]).map(tache),t=p.filter(x=>x.fait!==null),f=t.filter(x=>x.fait).length,tout=t.length&&f===t.length,r=p.find(x=>!x.fait);
  L.push(ligne(tout?'fini':f?'encours':'afaire','prochain-hint/',`Hint ${MAT(H[0])}, ${dans(H[1]-auj)}`,tout?'C’est fait pour aujourd’hui.':r?r.t+'.':'Relis tes cartes, puis vas-y tranquille.',t.length?`${f} sur ${t.length}`:'','prochain Hint'))}
 else L.push(ligne('afaire','prochain-hint/','Mon prochain Hint','Donne la date, tu auras un programme par jour.','','prochain Hint'));
 const d=$('.duel',z)||h('section',{class:'duel',hidden:true});
 z.replaceChildren(h('h1',{},c?`Bonjour ${c.pseudo}`:'Bonjour'),carteSerie(),h('div',{class:'dujour'},h('ol',{class:'ligne'},L),act),d);duel(d)}
let vu=jour();const page=$('#jour')?accueil:$('#defi')?defi:$('#programmes')?pageHint:null;
if(page){suivre.push(page);page();const neuf=()=>{if(page!==defi){page();feu()}else if(vu!==jour()){defi();feu()}vu=jour()};if(page!==defi)addEventListener('capl1recu',()=>{if(!document.activeElement?.closest('#ajout'))page()});else addEventListener('capl1recu',()=>{if(range('capl1:defis',{})[jour()]!=null&&!$('.score'))defi()});
 addEventListener('pageshow',e=>{if(e.persisted)neuf()});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&vu!==jour())neuf()})}
else if($('.duel'))duel($('.duel'));
})();
