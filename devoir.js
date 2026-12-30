// Devoir blanc : une copie, une horloge, une note sur 20. Rien n'est corrigé avant de rendre.
// La copie est gardée à chaque réponse : fermer la page n'arrête pas l'horloge et ne perd rien.
addEventListener('DOMContentLoaded',()=>{const ID=D.dv,K='capl1:copie:'+ID,SE=$$('section.etape'),Z=$('#devoir'),barre=$('.barre'),RUN=D.duree*6e4;
const btn_=(t,f,c)=>h('button',{type:'button',class:c||null,onclick:f},t),n20=n=>nb(n/4)+' sur 20',pt=n=>`${nb(n)} point${n>1?'s':''}`;
const nombre=s=>parseFloat(String(s).replace(/[\s\u00a0\u202f']/g,'').replace(',','.').replace(/[−–]/,'-')),juste=(n,r)=>Math.abs(n-r)<=(Number.isInteger(r)?1e-9:Math.abs(r)*.01+1e-9);
const total=D.ex.reduce((s,x)=>s+(x.code?1:x.q.length),0),notes=()=>range('capl1:devoirs',{}),cleCode=(i,e)=>`capl1:code:dv/${ID}/${i}:${e}`;
let E_=range('capl1:ecriture',null)||(SEC==='tr'?'tr':'inf'),C=range(K,null),minuteur=0,sur=false;
const ecrire=()=>document.body.classList.toggle('en-inf',E_==='inf'),sauve=()=>garde(K,C),zoneEx=[];ecrire();
const montrer=ex=>{SE.forEach(s=>s.classList.toggle('ici',ex));document.body.classList.toggle('dedans',ex&&!C?.rendu);barre.classList.toggle('on',!!ex&&!C?.rendu)};
// ---------- avant
function accueil(){clearInterval(minuteur);montrer(false);const m=notes()[ID];Z.replaceChildren(h('div',{class:'w'},titre('Avant de commencer'),h('ul',{},h('li',{},`Tu as ${D.duree} minutes. L’horloge continue même si tu fermes la page.`),h('li',{},'Rien n’est corrigé pendant le Hint. La note et la correction arrivent quand tu rends ta copie.'),h('li',{},'Prépare une feuille, un stylo et une calculatrice.'),h('li',{},m==null?`Ta première note compte pour le classement : jusqu’à ${BAREME.devoir} points.`:`Ta première note reste ${n20(m)}. Cette fois, c’est pour t’entraîner.`)),
 D.code?[h('p',{class:'nomchamp'},'Écriture du pseudo-code'),rang(['Comme en INF','Comme en TR'],i=>{E_=i?'tr':'inf';garde('capl1:ecriture',E_);ecrire()},E_==='tr'?1:0)]:null,h('div',{class:'actions'},btn_('Commencer le Hint',debut,'fort'))))}
function debut(){D.ex.forEach((x,i)=>['inf','tr'].forEach(e=>localStorage.removeItem(cleCode(i+1,e))));C={fin:Date.now()+RUN,e:E_,rep:{}};sauve();composer();scrollTo({top:0,behavior:'instant'})}
// ---------- pendant
const nbRep=()=>D.ex.reduce((s,x,i)=>s+(x.code?(code(i)!==x.code.src[C.e]?1:0):x.q.filter((_,k)=>{const r=C.rep[`${i}-${k}`];return r!=null&&r!==''}).length),0);
const code=i=>{const t=zoneEx[i]&&$('textarea.code',zoneEx[i]);return t?t.value:C.rep[i+'-c']??D.ex[i].code.src[C.e]};
function composer(){E_=C.e;ecrire();sur=false;
 SE.forEach((s,i)=>{const x=D.ex[i];zoneEx[i]?.remove();const z=zoneEx[i]=h('div',{class:'w'});
  if(x.code)atelierDe(x.code)(z,{src:x.code.src[C.e],sql:x.code.sql,linux:x.code.linux,c:x.code.c,touches:x.code.touches,web:x.code.web,html:x.code.html,ecrans:x.code.ecrans,tr:D.code?C.e==='tr':undefined},`dv/${ID}/${i+1}:${C.e}`);
  else x.q.forEach((q,k)=>{const c=`${i}-${k}`,g=v=>{C.rep[c]=v;sauve();compter()};let e;
   if(q.c){e=h('div',{class:'rang options'});melange(q.c.map((t,j)=>({t,j}))).forEach(({t,j})=>{const b=h('button',{type:'button','aria-pressed':C.rep[c]===j,html:t,onclick:()=>{const v=C.rep[c]===j?null:j;$$('button',e).forEach(y=>y.setAttribute('aria-pressed',y===b&&v!=null));g(v)}});b.j=j;e.append(b)})}
   else{const n=h('input',{type:'text',autocomplete:'off',autocapitalize:'none',autocorrect:'off',spellcheck:'false',class:q.t?'mot':null,'aria-label':'Réponse'+(q.u?' en '+q.u:'')});n.value=C.rep[c]??'';n.oninput=()=>g(n.value);e=h('div',{class:'rep-n'},n,q.u?h('span',{},q.u):null)}
   z.append(h('div',{class:'quest',role:'group','aria-label':'Question '+(k+1)},h('p',{},h('strong',{html:q.q})),e))});
  s.append(z)});
 const d=h('p',{class:'dit',id:'dv-dit','aria-live':'polite'});Z.replaceChildren();$('#fin-devoir').replaceChildren(btn_('Rendre ma copie',rendreOuPrevenir,'fort'),d);
 montrer(true);compter();clearInterval(minuteur);minuteur=setInterval(tic,1000);tic()}
function compter(){$('.ou').textContent=`${nbRep()} sur ${total}`;if(sur){sur=false;dire($('#dv-dit'),'')}}
function tic(){const r=C.fin-Date.now();if(r<=0){corriger(true);return}const m=Math.ceil(r/6e4),t=$('.temps');t.textContent=r<6e4?`${Math.ceil(r/1000)} s`:`${m} min`;t.classList.toggle('presse',m<=5);$('.route i').style.width=Math.min(100,(1-r/RUN)*100)+'%';$('.ou').textContent=`${nbRep()} sur ${total}`}
function rendreOuPrevenir(){const m=total-nbRep();if(m>0&&!sur){dire($('#dv-dit'),`Il te reste ${m} réponse${m>1?'s':''} vide${m>1?'s':''}. Touche encore une fois pour rendre quand même.`,'ko');sur=true;return}corriger(false)}
// ---------- après
const PL=x=>x.code.c?LangC:Pseudo,seul=x=>x.code.sql||x.code.linux||x.code.web,juge=(x,src)=>x.code.web?C.web?.[D.ex.indexOf(x)]||{ok:false,n:0,m:''}:x.code.linux?moteur(D.linux[x.code.linux]).corriger(D.linux[x.code.linux],src,x.code.sol.tr):Sql.corriger(D.bases[x.code.sql],src,x.code.sol.tr);
const nbEssais=x=>x.code.web?x.code.v.length:seul(x)?1:x.code.tests.length;
function essais(x,src){let n=0;if(src===x.code.src[C.e])return 0;if(x.code.web)return juge(x,src).n;if(seul(x)){try{return juge(x,src).ok?1:0}catch(e){if(x.code.linux||!(e instanceof Sql.Erreur))console.error(e);return 0}}for(const[i,a]of x.code.tests){try{if(PL(x).attendu(PL(x).tester(src,i).sortie,a))n++}catch(e){if(!(e instanceof PL(x).Erreur))console.error(e)}}return n}
const bonne=(q,r)=>q.c?r===0:q.t?memeMot(r,q.t):juste(nombre(r),q.r);
let enCours=false;
async function corriger(temps){if(enCours)return;enCours=true;clearInterval(minuteur);D.ex.forEach((x,i)=>{if(x.code)C.rep[i+'-c']=code(i)});
 // le code web se corrige dans une page à part : on attend sa réponse
 if(D.ex.some(x=>x.code?.web)){dire($('#dv-dit'),'Correction en cours…');C.web={};for(const[i,x]of D.ex.entries())if(x.code?.web)C.web[i]=C.rep[i+'-c']===x.code.src[C.e]?{ok:false,n:0,m:''}:await Web.corriger(x.code,C.rep[i+'-c'])}
 enCours=false;
 C.pts=D.ex.map((x,i)=>x.code?Math.round(x.n*4*essais(x,C.rep[i+'-c'])/nbEssais(x)):x.q.reduce((s,q,k)=>s+(bonne(q,C.rep[`${i}-${k}`])?1:0),0)*x.n*4/x.q.length);
 C.note=Math.round(C.pts.reduce((a,b)=>a+b,0));C.rendu=true;C.temps=!!temps;const m=notes();C.prem=!(ID in m);sauve();if(C.prem){m[ID]=C.note;garde('capl1:devoirs',m);dispatchEvent(new Event('capl1'))}resultat();scrollTo({top:0,behavior:'instant'})}
function resultat(){E_=C.e;ecrire();montrer(true);$('#fin-devoir').replaceChildren();const n=C.note/4;
 Z.replaceChildren(h('div',{class:'w'},titre(C.temps?'Le temps est écoulé, ta copie est rendue':'Ta note'),h('p',{class:'note20'},h('b',{},nb(n)),' sur 20'),h('p',{},n>=16?'Excellent travail. Regarde quand même la correction.':n>=12?'C’est solide. Revois les exercices où tu as perdu des points.':n>=10?'C’est passé. La correction te dit où gagner les points suivants.':'Ce n’est qu’un entraînement. Lis la correction, revois les leçons, puis recommence.'),h('p',{class:'legende'},C.prem?`Pour le classement : ${pt(Math.round(BAREME.devoir*C.note/80))}.`:`Entraînement : ta première note, ${n20(notes()[ID]??C.note)}, reste celle du classement.`),h('div',{class:'actions'},btn_('Refaire ce Hint',()=>{localStorage.removeItem(K);C=null;SE.forEach((s,i)=>zoneEx[i]?.remove());accueil();scrollTo(0,0)}),h('a',{class:'bouton',href:'../'},'Les autres Hints'))));
 SE.forEach((s,i)=>{const x=D.ex[i];zoneEx[i]?.remove();const z=zoneEx[i]=h('div',{class:'copie'},h('p',{class:'pts'},`${nb(C.pts[i]/4)} sur ${x.n}`));
  if(x.code){const src=C.rep[i+'-c'],k=essais(x,src),vide=src===x.code.src[C.e];z.append(h('p',{class:k===nbEssais(x)?'v':'f'},vide?'Tu n’as rien écrit.':x.code.web?(k===nbEssais(x)?'Ton code est juste.':'Ton code n’est pas encore complet.'):x.code.linux?(k?'Tes commandes sont justes.':'Tes commandes ne donnent pas le résultat attendu.'):x.code.sql?(k?'Ta requête est juste.':'Ta requête ne donne pas le résultat attendu.'):`${k} essai${k>1?'s':''} juste${k>1?'s':''} sur ${x.code.tests.length}.`),h('details',{},h('summary',{},x.code.linux?'Tes commandes':x.code.sql?'Ta requête':x.code.web?'Ton code':'Ton programme'),h('pre',{},src)));
   // le premier essai raté, pour comprendre où ça coince
   const rate=vide||seul(x)?null:x.code.tests.find(([a,b])=>{try{return!PL(x).attendu(PL(x).tester(src,a).sortie,b)}catch(e){return true}});if(seul(x)&&!vide&&k<nbEssais(x)){let m='';try{m=juge(x,src).m}catch(e){m=e.message}z.append(h('p',{},m))}if(rate){let o;try{const r=PL(x).tester(src,rate[0]).sortie.join(' ').trim().replace(/\s*\n\s*/g,' / ');o=r?`il affiche « ${r} ».`:'il n’affiche rien.'}catch(e){o=e instanceof PL(x).Erreur?`ligne ${e.ligne}, ${e.message}`:'il s’arrête.'}z.append(h('p',{},`${rate[0].length?`Avec ${rate[0].join(', ')}, on`:'On'} attend ${x.code.c?LangC.veut(rate[1],', puis '):rate[1].split('&').map(t=>t.trim()).join(', puis ')}. Ton programme : ${o}`))}}
  else z.append(h('ul',{class:'reps'},x.q.map((q,k)=>{const r=C.rep[`${i}-${k}`],ok=bonne(q,r),vide=r==null||r==='',p=!ok&&q.p?.find(([v])=>q.t?memeMot(r,[v]):juste(nombre(r),v));return h('li',{class:ok?'juste':'rate'},h('div',{html:q.q}),h('p',{},ok?'Juste : ':vide?'Pas de réponse.':'Ta réponse : ',vide?null:q.c?h('span',{html:q.c[r]}):h('span',{},r)),ok?null:h('p',{},'Il fallait : ',q.c?h('b',{html:q.c[0]}):q.t?h('b',{},q.t[0]):h('b',{},`${nb(q.r,3)} ${q.u}`)),p?h('p',{html:p[1]}):null)})));
  z.append(h('h3',{},'Correction'),h('ol',{class:'corr'},x.c.map(t=>h('li',{html:t})),x.code?h('li',{class:'sol'},'Une solution possible :',['tr','inf'].map(e=>h('pre',{class:'e-'+e},x.code.sol[e]))):null));s.append(z)})}
if(C?.rendu)resultat();else if(C?.fin)composer();else accueil();
document.addEventListener('visibilitychange',()=>{if(C&&!C.rendu&&document.visibilityState==='visible')tic()})});
