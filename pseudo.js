// Interpréteur du pseudo-langage du cours d'algorithmique (chapitres 2 à 7). Utilisable dans la page et sous Node.
// Pseudo.lire(source) -> programme ; Pseudo.jouer(programme) -> générateur d'étapes {type:'ligne'|'lire'|'ecrire'}
const Pseudo=(()=>{'use strict';
const norme=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
class Erreur extends Error{constructor(m,ligne){super(m);this.ligne=ligne}}
const CLES=new Set('algorithme programme constante constantes var variable variables debut fin si alors sinon sinonsi finsi selon finselon cas parmi fincas pour faire finpour tantque fintantque repeter jusqua lire ecrire fonction procedure retourner retourne div mod et ou non vrai faux tableau de'.split(' '));
const TYPES={entier:'ENTIER',entiers:'ENTIER',reel:'REEL',reels:'REEL',caractere:'CARACTERE',caracteres:'CARACTERE',chaine:'CHAINE',chaines:'CHAINE',booleen:'BOOLEEN',booleens:'BOOLEEN'};
function jetons(src){const L=[];let i=0,li=1,deb=0;src=src.replace(/\r/g,'');
 while(i<src.length){const r=src.slice(i),c=r[0],col=i-deb;let m;
  if(c==='\n'){i++;li++;deb=i;continue}
  if(/\s/.test(c)){i++;continue}
  if(m=r.match(/^\(\*[\s\S]*?\*\)/)){for(const x of m[0])if(x==='\n')li++;i+=m[0].length;const k=src.lastIndexOf('\n',i-1);if(k>=deb)deb=k+1;continue}
  if(r.startsWith('(*'))throw new Erreur('Ce commentaire n’est jamais fermé : il manque *).',li);
  if(m=r.match(/^\/\/.*/)){i+=m[0].length;continue}
  const mets=(t,v,n)=>{L.push({t,v,ligne:li,col,txt:r.slice(0,n)});i+=n};
  if(m=r.match(/^jusqu\s?['’]?\s?[àa](?![\wà-ÿ])/i)){mets('cle','jusqua',m[0].length);continue}
  if(m=r.match(/^fintq(?![\wà-ÿ])/i)){mets('cle','fintantque',m[0].length);continue}
  if(m=r.match(/^(fin\s?)?tant\s*que(?![\wà-ÿ])/i)){mets('cle',m[1]?'fintantque':'tantque',m[0].length);continue}
  if(m=r.match(/^var\(iables\)/i)){mets('cle','variables',m[0].length);continue}
  if(L.length&&[']',')','tableau'].includes(L[L.length-1].v)&&(m=r.match(/^d['’]/i))){mets('cle','de',m[0].length);continue}
  if(m=r.match(/^['‘’]((?:[^'‘’\n]|['’]['’])*)['’]/)||r.match(/^["“”]([^"“”\n]*)["”]/)){mets('txt',m[1].replace(/['’]['’]/g,"'"),m[0].length);continue}
  if(/['‘’"“”]/.test(c))throw new Erreur('Ce texte n’est pas fermé : il manque une apostrophe. Pour écrire une apostrophe dans un texte, double-la : \'l\'\'achat\'.',li);
  if(m=r.match(/^\d+(?:\.(?!\.)\d+)?/)){mets('nb',+m[0],m[0].length);if(/^[A-Za-zÀ-ÿ_]/.test(src.slice(i)))throw new Erreur(`Un nom ne peut pas commencer par un chiffre : ${m[0]}${src.slice(i).match(/^[\wÀ-ÿ]+/)[0]}.`,li);continue}
  if(m=r.match(/^[A-Za-zÀ-ÿ_][\wÀ-ÿ]*/)){const n=norme(m[0]);mets(CLES.has(n)?'cle':'id',n,m[0].length);continue}
  if(m=r.match(/^(<-|←|:=|<=|>=|<>|!=|≤|≥|≠|\.\.|[-+*\/^()\[\]{},:;.=<>])/)){const v={'←':'<-',':=':'<-','≤':'<=','≥':'>=','≠':'<>','!=':'<>'}[m[0]]||m[0];mets('op',v,m[0].length);continue}
  throw new Erreur(`Je ne connais pas le signe « ${c} ».`,li)}
 L.push({t:'fin',v:'',ligne:li,col:0,txt:'la fin du texte'});return L}

// Deux écritures : celle du cours INF (Lire, Ecrire, DEBUT … FIN) et celle du cours TR (Saisir, Afficher, FinSi, note(i))
const estTR=J=>J.some((j,i)=>j.t==='id'&&(j.v==='saisir'||j.v==='afficher')&&!J.some((q,n)=>q.t==='cle'&&(q.v==='procedure'||q.v==='fonction')&&J[n+1]&&J[n+1].v===j.v));
const enCase=e=>e.k==='appel'?{k:'ind',de:{k:'var',n:e.n,nom:e.nom,ligne:e.ligne},x:e.a,ligne:e.ligne,rond:true}:e;
const FINS={finsi:'FinSi',finpour:'FinPour',fintantque:'FinTantQue'};
function lire(src){const J=jetons(src),tr=estTR(J);let p=0;const alertes=[];
 const k=()=>J[p],est=v=>(J[p].t==='cle'||J[p].t==='op')&&J[p].v===v,si=v=>est(v)&&!!++p,err=(m,j=k())=>{throw new Erreur(m,j.ligne)};
 const veut=(v,nom)=>{if(!si(v)){const av=J[p-1];throw new Erreur(`Il manque ${nom||v.toUpperCase()} ${av&&av.ligne!==k().ligne?'à la fin de cette ligne':'avant « '+k().txt+' »'}.`,av&&av.ligne!==k().ligne?av.ligne:k().ligne)}return J[p-1]};
 const id=()=>{if(k().t!=='id')err(k().t==='cle'?`« ${k().txt} » est un mot réservé : choisis un autre nom.`:`J’attends un nom ici, pas « ${k().txt} ».`);return J[p++]};
 const pv=()=>{while(si(';'));};
 // expressions, du moins prioritaire au plus prioritaire (tableau de la p. 52)
 const bin=(suiv,ops)=>()=>{let a=suiv();for(;;){const o=ops.find(est);if(!o)return a;const l=k().ligne;p++;a={k:'bin',o,a,b:suiv(),ligne:l}}};
 const atome=()=>{const j=k();
  if(j.t==='nb'||j.t==='txt'){p++;return{k:'val',v:j.v}}
  if(si('vrai'))return{k:'val',v:true};if(si('faux'))return{k:'val',v:false};
  if(si('(')){const e=expr();veut(')','la parenthèse )');return e}
  if(j.t==='id'){p++;if(si('(')){const a=[];if(!est(')'))do a.push(expr());while(si(','));veut(')','la parenthèse )');return{k:'appel',n:j.v,nom:j.txt,a,ligne:j.ligne}}
   let e={k:'var',n:j.v,nom:j.txt,ligne:j.ligne};while(si('[')){const x=[];do x.push(expr());while(si(','));veut(']','le crochet ]');e={k:'ind',de:e,x,ligne:j.ligne}}return e}
  err(j.t==='fin'||J[p-1]&&J[p-1].ligne!==j.ligne?'Cette ligne n’est pas terminée : il manque une valeur à la fin.':`J’attends une valeur ici, pas « ${j.txt} ».`,J[p-1]&&J[p-1].ligne!==j.ligne?J[p-1]:j)};
 const una=()=>{const l=k().ligne;if(si('-'))return{k:'una',o:'-',a:una(),ligne:l};if(si('+'))return una();if(si('non'))return{k:'una',o:'non',a:una(),ligne:l};return atome()};
 const puis=()=>{const a=una(),l=k().ligne;return si('^')?{k:'bin',o:'^',a,b:puis(),ligne:l}:a};
 const mul=bin(puis,['*','/','div','mod']),add=bin(mul,['+','-']);
 const comp=()=>{let a=add();for(;;){const l=k().ligne;if(tr&&l!==J[p-1].ligne)return a;if(si('<-')){a={k:'bin',o:'<',a,b:{k:'una',o:'-',a:add(),ligne:l},ligne:l};continue}const o=['<=','>=','<>','<','>','='].find(est);if(!o)return a;p++;a={k:'bin',o,a,b:add(),ligne:l}}};
 const expr=bin(bin(comp,['et']),['ou']);
 const bornes=()=>{const d=[];do{const a=add();veut(':','les deux-points : entre les deux bornes');d.push([a,add()])}while(si(','));veut(')','la parenthèse )');return d};
 const type=()=>{const j=k();if(si('tableau')){if(si('(')){const d=bornes();veut('de','DE');return{t:'TABLEAU',d,de:type()}}if(si('de'))return{t:'TABLEAU',d:null,de:type()};veut('[','le crochet [');const d=[];do{const a=add();veut('..','les deux points ..');d.push([a,add()])}while(si(','));veut(']','le crochet ]');veut('de','DE');return{t:'TABLEAU',d,de:type()}}
  if(j.t==='id'&&TYPES[j.v]){p++;if(TYPES[j.v]==='CHAINE'&&si('de'))p++;return{t:TYPES[j.v]}}err(`« ${j.txt} » n’est pas un type connu. Essaie ENTIER, REEL, CARACTERE, CHAINE, BOOLEEN ou TABLEAU.`)};
 const vars=()=>{const l=[];while(k().t==='id'){const n=[];do{const x=id();n.push([x,si('(')?bornes():null])}while(si(','));veut(':','les deux-points :');const t=type();n.forEach(([x,d])=>{if(t.t==='TABLEAU'&&!d&&!t.d)err(`Donne les bornes du tableau : ${x.txt}(1 : 10).`,x);if(d&&t.t!=='TABLEAU')err(`Après les deux-points, écris « tableau de » puis le type.`,x);l.push({n:x.v,nom:x.txt,type:d?{...t,d}:t,ligne:x.ligne})});pv()}return l};
 // corps d'une structure : bloc terminé par FINxxx s'il existe, sinon une seule instruction (règle du cours) ou DEBUT ... FIN
 const corps=(fins,tete)=>{if(tr){const l=[];pv();while(!fins.some(est)){const f=FINS[fins[fins.length-1]];if(k().t==='fin'||['fin','finsi','finpour','fintantque','finselon','jusqua','sinon','sinonsi'].some(est))err(`Il manque ${f} pour fermer ce « ${tete.txt} ».`,tete);l.push(instr());pv()}return{k:'bloc',l}}
  const dep=p,na=alertes.length;if(!est('debut')){try{const l=[];pv();while(!fins.some(est)){l.push(instr());pv()}if(fins.includes('sinon')&&est('sinon')&&l.length<2)throw 0;if(est('sinon')){let q=p,n=0,ok=false;for(;q<J.length;q++){const v=J[q].t==='cle'?J[q].v:'';if(v==='si')n++;if(v==='finsi'){if(!n){ok=true;break}n--}}if(!ok)throw 0}return{k:'bloc',l}}catch(e){p=dep;alertes.length=na}}
  pv();const s=instr();const q=p;pv();if(s.k!=='bloc'&&k().t!=='fin'&&!['fin','sinon','jusqua','finsi','finpour','fintantque','fincas'].some(est)&&k().ligne>tete.ligne&&k().col>tete.col&&k().ligne!==s.ligne)alertes.push({ligne:k().ligne,m:`La ligne ${k().ligne} n’est pas dans le ${tete.txt.toUpperCase()} : il ne garde qu’une instruction. Entoure le groupe avec DEBUT … FIN.`});p=q;return s};
 const bloc=()=>{const l=[];pv();while(!est('fin')){if(k().t==='fin')err('Il manque un FIN.');l.push(instr());pv()}p++;return{k:'bloc',l}};
 const instr=()=>{const j=k(),l=j.ligne;
  if(si('debut'))return bloc();
  if(est('si')||est('sinonsi')){const suite=est('sinonsi');p++;const c=expr();veut('alors');const a=corps(['sinon','sinonsi','finsi'],j);const q=p;pv();let b=null;if(si('sinon'))b=corps(['finsi'],j);else if(est('sinonsi'))b=instr();else p=q;if(suite)return{k:'si',c,a,b,ligne:l};const z=p;pv();if(!si('finsi'))p=z;return{k:'si',c,a,b,ligne:l}}
  if(si('pour')){const v=id();if(tr)veut('de','DE');else if(!si('<-'))veut('=','le signe :=');const a=expr();if(k().t==='id'&&k().v==='a')p++;else veut('a',tr?'à':'A');const b=expr();let pas=null;if(k().t==='id'&&k().v==='pas'){p++;veut('de','DE');pas=expr()}veut('faire');const s=corps(['finpour'],j);const z=p;pv();if(!si('finpour'))p=z;return{k:'pour',n:v.v,nom:v.txt,a,b,pas,s,ligne:l}}
  if(si('tantque')){const c=expr();veut('faire');const s=corps(['fintantque'],j);const z=p;pv();if(!si('fintantque'))p=z;return{k:'tq',c,s,ligne:l}}
  if(si('repeter')){const b=[];pv();while(!est('jusqua')){if(k().t==='fin'||est('fin'))err('Ce REPETER n’a pas de JUSQU’A.',j);b.push(instr());pv()}const f=k().ligne;p++;return{k:'rep',s:{k:'bloc',l:b},c:expr(),ligne:l,lf:f}}
  if(est('cas')||est('selon')){const sel=est('selon');p++;const e=expr();veut(sel?'faire':'parmi');const CMP=['<=','>=','<>','<','>','='],finc=()=>est('fin')||est('fincas')||est('finselon');const o=[];let d=null;pv();
   const label=()=>sel&&CMP.some(est)||k().t==='nb'||k().t==='txt'||est('-')||est('vrai')||est('faux')||k().t==='id'&&J[p+1].v===':'&&J[p+1].t==='op';
   while(!finc()){if(si('sinon')){const b=[];si(':');pv();while(!finc()){b.push(instr());pv()}d={k:'bloc',l:b};break}
    if(!label())err('Dans un CAS, chaque ligne commence par une valeur suivie de deux-points.');const v=[];do{if(sel&&CMP.some(est)){const c=[];do{const o=CMP.find(est);if(!o)err('Écris une comparaison de chaque côté de ET, par exemple >= 10 et < 20.');p++;c.push([o,add()])}while(si('et'));v.push({c});continue}const a=add();v.push(si('..')?[a,add()]:[a])}while(si(','));veut(':','les deux-points :');const b=[];pv();while(!label()&&!finc()&&!est('sinon')){b.push(instr());pv()}o.push([v,{k:'bloc',l:b}])}if(sel&&!est('finselon'))err('Il manque FinSelon pour fermer ce « Selon ».',j);p++;return{k:'cas',e,o,d,ligne:l}}
  if(tr&&j.t==='id'&&j.v==='saisir'&&J[p+1].v!=='<-'){p++;const v=[];do{const a=enCase(atome());if(a.k!=='var'&&a.k!=='ind')err('Saisir attend le nom d’une variable.',j);v.push(a)}while(si(','));return{k:'lire',v,ligne:l}}
  if(tr&&j.t==='id'&&j.v==='afficher'&&J[p+1].v!=='<-'){p++;const a=[],q=p;if(si('(')){try{do a.push(expr());while(si(','));veut(')');if(k().ligne===J[p-1].ligne&&k().t!=='cle'&&k().v!==';')throw 0}catch(e){a.length=0;p=q}}if(!a.length)do a.push(expr());while(si(','));return{k:'ecrire',a,ligne:l}}
  if(si('lire')){veut('(','la parenthèse (');const v=[];do{const a=atome();if(a.k!=='var'&&a.k!=='ind')err('LIRE attend le nom d’une variable.',j);v.push(a)}while(si(','));veut(')','la parenthèse )');return{k:'lire',v,ligne:l}}
  if(si('ecrire')){veut('(','la parenthèse (');const a=[];if(!est(')'))do a.push(expr());while(si(','));if(k().t==='id'&&J[p-1].t==='txt')err('Un texte s’arrête à la première apostrophe. Pour en écrire une, double-la : \'l\'\'achat\'.');veut(')','la parenthèse )');return{k:'ecrire',a,ligne:l}}
  if(si('retourner')||si('retourne'))return{k:'ret',e:expr(),ligne:l};
  if(j.t==='id'){let c=atome();if(c.k==='appel'&&est('<-'))c=enCase(c);if(c.k==='appel')return{k:'proc',c,ligne:l};if(si('<-'))return{k:'aff',c,e:expr(),ligne:l};if(est('='))err('Pour donner une valeur, utilise <- ou :=. Le signe = sert à comparer.');if(c.k==='var'&&(k().ligne>l||est(';')||est('fin')))return{k:'proc',c:{k:'appel',n:c.n,nom:c.nom,a:[],ligne:l},ligne:l};err(`Après « ${j.txt} », j’attends <- suivi d’une valeur.`)}
  err(j.t==='fin'?'Il manque un FIN.':`Je ne comprends pas « ${j.txt} » ici.`)};
 const prog={tr,consts:[],vars:[],subs:{},alertes,nom:''};
 if(si('algorithme')||si('programme')){prog.nom=id().txt;pv()}
 const decl=(o)=>{for(;;){pv();
  if(si('constantes')||si('constante')){while(k().t==='id'){const n=id(),d=si('(')?bornes():null;veut('=','le signe =');if(d){veut('{','l’accolade {');const e=[];do e.push(add());while(si(','));veut('}','l’accolade }');prog.consts.push({n:n.v,nom:n.txt,d,l:e,ligne:n.ligne})}else prog.consts.push({n:n.v,nom:n.txt,e:add(),ligne:n.ligne});si(',');pv()}}
  else if(si('variables')||si('variable')||si('var'))o.push(...vars());
  else if(o===prog.vars&&(est('fonction')||est('procedure')))sub();
  else if(o!==prog.vars&&k().t==='id')o.push(...vars());
  else break}};
 // statut d'un paramètre dans le cours TR : donnée, résultat, donnée-résultat
 const statut=()=>{const j=k();if(j.t!=='id')return'';const s=J[p+1];if(j.v==='donnee'&&s.v==='-'&&J[p+2]&&/^resultats?$/.test(J[p+2].v)){p+=3;return'dr'}if(s.t!=='id')return'';if(/^donnees?$/.test(j.v)){p++;return'd'}if(/^resultats?$/.test(j.v)){p++;return'r'}return''};
 const sub=()=>{const f=est('fonction');p++;const n=id(),P=[];if(si('(')){if(!est(')'))do{const st=statut(),ref=st?st!=='d':si('var'),m=[];if(f&&ref&&st)err('Les paramètres d’une fonction sont toujours des données. Pour plusieurs résultats, écris une procédure.');do{const x=id();m.push([x,si('(')?bornes():null])}while(si(','));veut(':','les deux-points :');const t=type();m.forEach(([x,d])=>{if(d&&t.t!=='TABLEAU')err('Après les deux-points, écris « tableau de » puis le type.',x);P.push({n:x.v,nom:x.txt,type:d?{...t,d}:t,ref,st})})}while(si(';')||si(',')||k().t==='id'&&/^(donnees?|resultats?)$/.test(k().v));veut(')','la parenthèse )')}
  let r=null;if(f){veut(':','les deux-points : et le type rendu');r=type()}const loc=[];decl(loc);const lb=k().ligne;veut('debut');const c=bloc();pv();prog.subs[n.v]={n:n.v,nom:n.txt,P,r,loc,c,ligne:lb}};
 if(!prog.nom&&(est('fonction')||est('procedure'))){while(est('fonction')||est('procedure')){sub();pv()}if(si('algorithme')||si('programme')){prog.nom=id().txt;pv()}}
 decl(prog.vars);const d=k();if(!si('debut'))err(d.t==='id'?`« ${d.txt} » arrive avant DEBUT. Déclare tes variables sous VARIABLES, puis écris DEBUT.`:'Il manque DEBUT.');
 prog.debut=d.ligne;prog.corps=bloc();si('.');pv();while(est('fonction')||est('procedure')){sub()}if(k().t!=='fin')err(`Le programme est déjà terminé par FIN : « ${k().txt} » est en trop.`);return prog}

const texte=v=>v===true?'VRAI':v===false?'FAUX':typeof v==='number'?String(+v.toFixed(10)):v&&v.tab?'tableau':String(v);
function*jouer(P,max=20000){let pas=0,prof=0;const glob=new Map();
 const err=(m,l)=>{throw new Erreur(m,l)};
 const num=(v,o,l)=>{if(typeof v!=='number')err(`« ${o.toUpperCase()} » travaille sur des nombres, pas sur ${typeof v==='string'?'du texte':'VRAI/FAUX'}.`,l);return v},ent=(v,o,l)=>{if(!Number.isInteger(num(v,o,l)))err(`${o.toUpperCase()} ne marche qu’avec des entiers.`,l);return v},bool=(v,o,l)=>{if(typeof v!=='boolean')err(`Ici il faut une condition (VRAI ou FAUX), pas ${texte(v)}.`,l);return v};
 const verifie=(t,v,nom,l)=>{const e=(q)=>err(`« ${nom} » est de type ${t.t}, il ne peut pas recevoir ${q}.`,l);
  if(t.t==='ENTIER'){if(typeof v!=='number')e(typeof v==='string'?`le texte '${v}'`:texte(v));if(!Number.isInteger(v))e(`${texte(v)}. Déclare-le en REEL, ou utilise DIV`)}
  else if(t.t==='REEL'){if(typeof v!=='number')e(typeof v==='string'?`le texte '${v}'`:texte(v))}
  else if(t.t==='BOOLEEN'){if(typeof v!=='boolean')e(texte(v))}
  else if(t.t==='CARACTERE'){if(typeof v!=='string'||v.length!==1)e(typeof v==='string'?'plusieurs caractères : utilise CHAINE':texte(v))}
  else if(t.t==='CHAINE'){if(typeof v!=='string')e('le nombre '+texte(v)+' : un texte s’écrit entre apostrophes')}return v};
 function*creer(t,env,l){if(t.t!=='TABLEAU')return undefined;const d=[];for(const[a,b]of t.d){const x=yield*ev(a,env),y=yield*ev(b,env);if(!Number.isInteger(x)||!Number.isInteger(y)||y<x)err('Les bornes d’un tableau sont deux entiers, la plus petite d’abord.',l);d.push([x,y])}const n=d.reduce((s,[a,b])=>s*(b-a+1),1);if(n>2000)err('Ce tableau est trop grand pour l’atelier (2 000 cases au plus).',l);return{tab:true,d,de:t.de,data:Array(n).fill(undefined)}}
 const pos=(T,x,nom,l)=>{if(!T||!T.tab)err(`« ${nom} » n’est pas un tableau.`,l);if(x.length!==T.d.length)err(`« ${nom} » attend ${T.d.length} indice${T.d.length>1?'s':''}.`,l);let q=0;x.forEach((i,k)=>{const[a,b]=T.d[k];if(!Number.isInteger(i))err('Un indice est un entier.',l);if(i<a||i>b)err(`L’indice ${i} sort du tableau « ${nom} » (de ${a} à ${b}).`,l);q=q*(b-a+1)+i-a});return q};
 const cell=(n,nom,env,l)=>{const c=env.get(n)||glob.get(n);if(!c)err(`« ${nom} » n’est pas déclaré. Ajoute-le sous VARIABLES.`,l);return c};
 function*ref(c,env){if(c.k==='var')return cell(c.n,c.nom,env,c.ligne);const b=c.de.k==='var'?cell(c.de.n,c.de.nom,env,c.ligne):err(P.tr?'Écris T(i, j) pour un tableau à deux dimensions.':'Écris T[i, j] pour un tableau à deux dimensions.',c.ligne),x=[];for(const e of c.x)x.push(yield*ev(e,env));
  if(typeof b.v==='string'){const i=x[0];if(i<1||i>b.v.length)err(`« ${b.nom} » a ${b.v.length} caractères : pas de position ${i}.`,c.ligne);return{nom:b.nom,type:{t:'CARACTERE'},get v(){return b.v[i-1]},set v(z){b.v=b.v.slice(0,i-1)+z+b.v.slice(i)}}}
  const q=pos(b.v,x,b.nom,c.ligne),T=b.v;return{const:b.const,nom:c.rond?`${b.nom}(${x.join(', ')})`:`${b.nom}[${x.join(', ')}]`,type:T.de,case:[b.nom,q],get v(){return T.data[q]},set v(z){T.data[q]=z}}}
 function*appel(e,env,veutVal){const f=P.subs[e.n],l=e.ligne;
  if(!f){const t=env.get(e.n)||glob.get(e.n);if(t&&(t.v&&t.v.tab||t.type.t==='CHAINE')){const c=yield*ref(enCase(e),env);if(c.v===undefined)err(`« ${c.nom} » n’a pas encore de valeur.`,l);return c.v}
   if(e.n==='aleatoire'&&e.a.length===2){const a=ent(yield*ev(e.a[0],env),e.nom,l),b=ent(yield*ev(e.a[1],env),e.nom,l);return a+Math.floor(Math.random()*(b-a+1))}
   const B={racine:x=>{if(x<0)err('Pas de racine carrée pour un nombre négatif.',l);return Math.sqrt(x)},abs:Math.abs,ent:Math.floor,sqr:x=>x*x,longueur:s=>String(s).length}[e.n];if(!B||e.a.length!==1)err(`Je ne trouve pas de sous-programme « ${e.nom} ».`,l);const x=yield*ev(e.a[0],env);if(e.n!=='longueur')num(x,e.nom,l);return B(x)}
  if(veutVal&&!f.r)err(`« ${f.nom} » est une PROCEDURE : elle ne rend pas de valeur.`,l);if(e.a.length!==f.P.length)err(`« ${f.nom} » attend ${f.P.length} paramètre${f.P.length>1?'s':''}, tu en donnes ${e.a.length}.`,l);
  if(++prof>200)err(`« ${f.nom} » s’appelle sans jamais s’arrêter.`,l);const loc=new Map();loc.nom=f.nom;
  const vides=[],tableau=(q,v,n)=>{if((q.type.t==='TABLEAU')!==!!(v&&v.tab))err(q.type.t==='TABLEAU'?`« ${q.nom} » attend un tableau.`:`« ${q.nom} » attend une seule valeur, pas le tableau « ${n} ».`,l)};
  for(let i=0;i<f.P.length;i++){const q=f.P[i],a=e.a[i];if(q.ref){if(a.k!=='var'&&a.k!=='ind')err(`Le paramètre ${q.st==='r'?'résultat':q.st==='dr'?'donnée-résultat':'VAR'} « ${q.nom} » attend une variable, pas une valeur.`,l);const r=yield*ref(a,env);if(r.const)err(`« ${r.nom} » est une constante : la procédure ne peut pas la modifier.`,l);tableau(q,r.v,r.nom);if(q.st==='r'&&q.type.t!=='TABLEAU')vides.push(r);loc.set(q.n,{nom:q.nom,type:q.type,get v(){return r.v},set v(z){r.v=z}})}
   else{let v=yield*ev(a,env);tableau(q,v,a.nom||'cette valeur');if(v&&v.tab)v={...v,data:[...v.data]};else verifie(q.type,v,q.nom,l);loc.set(q.n,{nom:q.nom,type:q.type,v})}}
  vides.forEach(r=>{r.v=undefined}); // un résultat n'a pas de valeur utile à l'appel
  for(const x of f.loc)loc.set(x.n,{nom:x.nom,type:x.type,v:yield*creer(x.type,loc,x.ligne)});
  if(f.r)loc.set(f.n,{nom:f.nom,type:f.r,v:undefined,cache:true});const r=yield*ex(f.c,loc);prof--;if(!f.r)return;const v=r?r.v:loc.get(f.n).v;if(v===undefined)err(`« ${f.nom} » se termine sans rendre de valeur : ajoute Retourner.`,f.ligne);return verifie(f.r,v,f.nom,f.ligne)}
 function*ev(e,env){const l=e.ligne;switch(e.k){case'val':return e.v;case'appel':return yield*appel(e,env,true);
  case'var':if(!env.has(e.n)&&!glob.has(e.n)&&P.subs[e.n])return yield*appel({...e,k:'appel',a:[]},env,true);
  case'ind':{const c=yield*ref(e,env);if(c.v===undefined)err(`« ${c.nom} » n’a pas encore de valeur.`,l);return c.v}
  case'una':{const a=yield*ev(e.a,env);return e.o==='-'?-num(a,'-',l):!bool(a,'non',l)}
  case'bin':{const a=yield*ev(e.a,env),o=e.o;if(P.tr&&(o==='et'&&a===false||o==='ou'&&a===true))return a;const b=yield*ev(e.b,env);switch(o){
   case'et':return bool(a,o,l)&&bool(b,o,l);case'ou':return bool(a,o,l)||bool(b,o,l);
   case'+':if(typeof a==='string'&&typeof b==='string')return a+b;return num(a,o,l)+num(b,o,l);case'-':return num(a,o,l)-num(b,o,l);case'*':return num(a,o,l)*num(b,o,l);case'^':return num(a,o,l)**num(b,o,l);
   case'/':num(a,o,l);if(num(b,o,l)===0)err('Division par zéro !',l);return a/b;case'div':case'mod':ent(a,o,l);if(ent(b,o,l)===0)err('Division par zéro !',l);return o==='div'?Math.trunc(a/b):a%b;
   default:if(typeof a!==typeof b)err('On ne compare que deux valeurs du même type.',l);return o==='='?a===b:o==='<>'?a!==b:o==='<'?a<b:o==='>'?a>b:o==='<='?a<=b:a>=b}}}}
 const etat=env=>{const s=[];const f=(m,o)=>m.forEach(c=>{if(!c.cache)s.push({nom:c.nom,type:c.type.t,v:c.v,const:c.const,ou:o})});f(glob,'');if(env!==glob)f(env,env.nom);return s};
 const pasDe=(l,env,m)=>{if(++pas>max)err('Le programme tourne sans s’arrêter : la condition de la boucle ne change jamais ?',l);return{type:'ligne',ligne:l,vars:etat(env),m}};
 function*ex(s,env){if(!s)return;const l=s.ligne;switch(s.k){
  case'bloc':for(const x of s.l){const r=yield*ex(x,env);if(r)return r}return;
  case'aff':{yield pasDe(l,env);const v=yield*ev(s.e,env),c=yield*ref(s.c,env);if(c.const)err(`« ${c.nom} » est une constante : sa valeur ne change pas.`,l);if(v&&v.tab){c.v={...v,data:[...v.data]};return}c.v=verifie(c.type,v,c.nom,l);return}
  case'lire':for(const a of s.v){const c=yield*ref(a,env);yield pasDe(l,env);if(c.const)err(`« ${c.nom} » est une constante.`,l);for(;;){const t=yield{type:'lire',nom:c.nom,t:c.type.t,ligne:l};const x=String(t).trim();let v=x;if(c.type.t==='ENTIER'||c.type.t==='REEL'){v=Number(x.replace(',','.'));if(x===''||isNaN(v))err(`« ${c.nom} » attend un nombre, pas « ${x} ».`,l)}else if(c.type.t==='BOOLEEN')v=norme(x)==='vrai';c.v=verifie(c.type,v,c.nom,l);break}}return;
  case'ecrire':{yield pasDe(l,env);let t='';for(const a of s.a){const v=yield*ev(a,env);if(v&&v.tab)err('On n’affiche pas un tableau d’un coup : fais une boucle.',l);t+=texte(v)}yield{type:'ecrire',texte:t,ligne:l};return}
  case'proc':{yield pasDe(l,env);if(!P.subs[s.c.n]&&!s.c.a.length)err(`« ${s.c.nom} » tout seul ne fait rien. Tu voulais écrire ${s.c.nom} <- … ?`,l);yield*appel(s.c,env,false);return}
  case'ret':{yield pasDe(l,env);if(env===glob)err('RETOURNER s’utilise dans une FONCTION.',l);return{v:yield*ev(s.e,env)}}
  case'si':{const c=yield*(function*(){yield pasDe(l,env);return bool(yield*ev(s.c,env),'si',l)})();yield{type:'note',m:`La condition est ${texte(c)}`+(c?'.':s.b?' : on va au SINON.':' : on saute.')};return yield*ex(c?s.a:s.b,env)}
  case'cas':{yield pasDe(l,env);const v=yield*ev(s.e,env);for(const[vs,b]of s.o)for(const x of vs){if(x.c){let ok=true;for(const[o,y]of x.c)ok=ok&&(yield*ev({k:'bin',o,a:{k:'val',v},b:y,ligne:l},env));if(ok)return yield*ex(b,env);continue}const a=yield*ev(x[0],env);if(x[1]?v>=a&&v<=(yield*ev(x[1],env)):v===a)return yield*ex(b,env)}return yield*ex(s.d,env)}
  case'pour':{yield pasDe(l,env);const c=cell(s.n,s.nom,env,l);if(c.type.t==='REEL')err('Le compteur d’un POUR ne peut pas être un REEL.',l);const a=yield*ev(s.a,env),b=yield*ev(s.b,env);ent(a,'pour',l);ent(b,'pour',l);const h=s.pas?ent(yield*ev(s.pas,env),'pas de',l):1;if(!h)err('Un pas de 0 ne ferait jamais avancer la boucle.',l);for(let i=a;h>0?i<=b:i>=b;i+=h){c.v=i;if(i!==a)yield pasDe(l,env,`${c.nom} passe à ${i}.`);const r=yield*ex(s.s,env);if(r)return r}return}
  case'tq':for(;;){yield pasDe(l,env);const c=bool(yield*ev(s.c,env),'tant que',l);yield{type:'note',m:`La condition est ${texte(c)} : ${c?'on entre dans la boucle.':'on sort de la boucle.'}`};if(!c)return;const r=yield*ex(s.s,env);if(r)return r}
  case'rep':for(;;){const r=yield*ex(s.s,env);if(r)return r;yield pasDe(s.lf,env);const c=bool(yield*ev(s.c,env),'jusqu’à',s.lf);yield{type:'note',m:`La condition est ${texte(c)} : ${c?'on s’arrête.':'on recommence.'}`};if(c)return}}}
 for(const c of P.consts){if(c.d){const v=[];for(const e of c.l)v.push(yield*ev(e,glob));const T=yield*creer({t:'TABLEAU',d:c.d,de:{t:'CONSTANTE'}},glob,c.ligne);if(T.data.length!==v.length)err(`« ${c.nom} » a ${T.data.length} cases, mais tu donnes ${v.length} valeurs.`,c.ligne);T.data=v;glob.set(c.n,{nom:c.nom,type:{t:'TABLEAU'},v:T,const:true});continue}const v=yield*ev(c.e,glob);glob.set(c.n,{nom:c.nom,type:{t:'CONSTANTE'},v,const:true})}
 for(const x of P.vars){if(glob.has(x.n))err(`« ${x.nom} » est déclaré deux fois.`,x.ligne);glob.set(x.n,{nom:x.nom,type:x.type,v:yield*creer(x.type,glob,x.ligne)})}
 yield*ex(P.corps,glob);yield{type:'fin',vars:etat(glob)}}
// exécution d'un coup, avec une liste d'entrées : sert aux corrections automatiques
function tester(src,entrees=[],max){const P=lire(src),g=jouer(P,max),s=[];let q=[...entrees],r=g.next(),vars=[];while(!r.done){const e=r.value;if(e.vars)vars=e.vars;if(e.type==='ecrire')s.push(e.texte);if(e.type==='lire'){if(!q.length)throw new Erreur(`Le programme lit plus de valeurs que prévu (« ${e.nom} »).`,e.ligne);r=g.next(q.shift())}else r=g.next()}return{sortie:s,vars,reste:q.length,alertes:P.alertes}}
const attendu=(sortie,att)=>{const t=' '+norme(sortie.join(' ')).replace(/[^a-z0-9.\-]+/g,' ').replace(/\.(?=\s|$)/g,' ')+' ';return att.split('&').every(a=>t.includes(' '+norme(a.trim())+' '))};
return{estTR:s=>{try{return estTR(jetons(s))}catch(e){return false}},lire,jouer,tester,attendu,texte,norme,Erreur}})();
if(typeof module!=='undefined')module.exports=Pseudo;
