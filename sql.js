// Petit moteur SQL pour les leçons : tables en mémoire, écriture de MySQL. Utilisable dans la page et sous Node.
// Sql.base(script) -> base ; Sql.jouer(base, texte) -> [{cols, lignes, texte}] ; Sql.corriger(script, réponse, solution) -> {ok, m, r}
const Sql=(()=>{'use strict';
class Erreur extends Error{}
const err=m=>{throw new Erreur(m)};
const norme=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const CLES=new Set('select distinct all from where and or not in like between is null exists group by having order asc desc limit offset union intersect except as join inner left outer cross on insert into values update set delete create table view drop alter add column constraint primary key foreign references unique check default auto_increment cascade restrict if'.split(' '));
const AGR=['count','sum','avg','min','max'];
function jetons(s){const L=[];let i=0;while(i<s.length){const r=s.slice(i);let m;
  if(m=r.match(/^(\s+|--[^\n]*|#[^\n]*|\/\*[\s\S]*?\*\/)/)){i+=m[0].length;continue}
  const mets=(t,v)=>{L.push({t,v,x:m[0]});i+=m[0].length};
  if((m=r.match(/^'((?:[^']|'')*)'/)))mets('txt',m[1].replace(/''/g,"'"));
  else if((m=r.match(/^"((?:[^"]|"")*)"/)))mets('txt',m[1].replace(/""/g,'"'));
  else if((m=r.match(/^[‘’]([^‘’]*)[‘’]/)))mets('txt',m[1]);
  else if(/^['"‘’]/.test(r))err('Un texte n’est pas fermé : il manque une apostrophe.');
  else if((m=r.match(/^\d+(\.\d+)?/)))mets('nb',+m[0]);
  else if((m=r.match(/^`([^`]+)`/)))mets('id',norme(m[1]));
  else if((m=r.match(/^[A-Za-zÀ-ÿ_][\wÀ-ÿ]*/))){const n=norme(m[0]);mets(CLES.has(n)?'cle':'id',n)}
  else if((m=r.match(/^(<=|>=|<>|!=|≤|≥|≠|[-+*\/=<>(),.;])/)))mets('op',{'!=':'<>','≠':'<>','≤':'<=','≥':'>='}[m[0]]||m[0]);
  else err(`Je ne connais pas le signe « ${r[0]} ».`)}
 L.push({t:'fin',v:'',x:'la fin'});return L}
const TYPES={int:'nb',integer:'nb',smallint:'nb',tinyint:'nb',bigint:'nb',decimal:'dec',numeric:'dec',float:'dec',double:'dec',real:'dec',char:'txt',varchar:'txt',text:'txt',date:'date',datetime:'date',time:'txt',boolean:'nb'};
function lire(src){const J=jetons(src);let p=0;const k=()=>J[p],est=(...v)=>(k().t==='cle'||k().t==='op')&&v.includes(k().v),si=v=>est(v)&&!!++p;
 const veut=v=>{if(!si(v))err(`J’attends ${v.toUpperCase()} ${k().t==='fin'?'à la fin':`avant « ${k().x} »`}.`)};
 const nom=q=>{const j=k();if(j.t!=='id')err(j.t==='cle'?`« ${j.x} » est un mot de SQL : j’attends ${q}.`:`J’attends ${q}${j.t==='fin'?' à la fin':`, pas « ${j.x} »`}.`);p++;return j.v};
 const gauche=(suiv,ops)=>()=>{let a=suiv();while(est(...ops)){const o=J[p++].v;a={k:'bin',o,a,b:suiv()}}return a};
 const atome=()=>{const j=k();
  if(j.t==='nb'||j.t==='txt'){p++;return{k:'val',v:j.v}}
  if(si('null'))return{k:'val',v:null};
  if(si('-'))return{k:'neg',a:atome()};if(si('+'))return atome();
  if(si('exists')){veut('(');const q=requete();veut(')');return{k:'exists',q}}
  if(si('(')){if(est('select')){const q=requete();veut(')');return{k:'sous',q}}const e=expr();if(est(','))err('Une parenthèse ne contient qu’une valeur ici.');veut(')');return e}
  if(j.t==='id'){p++;if(si('(')){const f=j.v;if(AGR.includes(f)){if(si('*')){if(f!=='count')err('L’étoile va seulement avec COUNT.');veut(')');return{k:'agr',f,etoile:true,x:'COUNT(*)'}}const d=si('distinct'),a=expr();veut(')');return{k:'agr',f,d,a}}
    const a=[];if(!est(')'))do a.push(expr());while(si(','));veut(')');return{k:'fn',f,a,x:j.x}}
   if(si('.')){if(si('*'))return{k:'tout',t:j.v};const c=k();if(c.t!=='id'&&c.t!=='cle')err('Après le point, j’attends un nom de colonne.');p++;return{k:'col',t:j.v,n:c.v,x:j.x+'.'+c.x}}
   return{k:'col',n:j.v,x:j.x}}
  if(est('left')&&J[p+1].v==='(')err('Cette fonction n’existe pas dans cet atelier.');
  err(j.t==='fin'?'La requête n’est pas terminée.':`J’attends une valeur ici, pas « ${j.x} ».`)};
 const mul=gauche(atome,['*','/']),add=gauche(mul,['+','-']);
 const comp=()=>{const a=add();if(si('is')){const n=si('not');veut('null');return{k:'nul',a,n}}
  const n=est('not')&&['in','like','between'].includes(J[p+1].v)&&!!++p;
  if(si('in')){veut('(');let r;if(est('select'))r={k:'in',a,n,q:requete()};else{const l=[];do l.push(expr());while(si(','));r={k:'in',a,n,l}}veut(')');return r}
  if(si('like'))return{k:'like',a,n,b:add()};
  if(si('between')){const b=add();veut('and');return{k:'entre',a,n,b,c:add()}}
  if(est('=','<>','<','>','<=','>=')){const o=J[p++].v;if(est('null'))err('On ne compare pas avec NULL : écris IS NULL ou IS NOT NULL.');return{k:'bin',o,a,b:add()}}return a};
 const non=()=>si('not')?{k:'non',a:non()}:comp();
 const expr=gauche(gauche(non,['and']),['or']);
 const select=()=>{if(si('(')){const q=requete();veut(')');return q}
  veut('select');const s={k:'select',d:si('distinct'),cols:[],from:[]};si('all');
  do{if(si('*'))s.cols.push({e:{k:'tout'}});else{const d=p,e=expr(),c={e,x:J.slice(d,p).map((j,i,l)=>j.x+(i<l.length-1&&!['.','('].includes(j.v)&&!['.',')','(',','].includes(l[i+1].v)?' ':'')).join('')};if(si('as')){const j=k();if(j.t!=='id'&&j.t!=='txt')err('Après AS, j’attends un nom.');p++;c.as=norme(j.v);c.x=j.t==='txt'?j.v:j.x}else if(k().t==='id'){c.as=k().v;c.x=J[p++].x}s.cols.push(c)}}while(si(','));
  if(si('from')){const ref=()=>{const t={};if(si('(')){t.q=requete();veut(')')}else{t.n=nom('un nom de table');t.x=J[p-1].x}if(si('as')||k().t==='id')t.as=nom('un alias');if(t.q&&!t.as)err('Une sous-requête dans FROM a besoin d’un nom : écris AS t après la parenthèse.');return t};
   s.from.push(ref());for(;;){if(si(','))s.from.push(ref());else{let g='inner';const d=p;if(si('left')){si('outer');g='left'}else if(si('cross'))g='cross';else si('inner');if(!si('join')){p=d;break}const t=ref();t.j=g;if(g!=='cross'){if(si('on'))t.on=expr();else if(g==='left')err('LEFT JOIN a besoin de ON.')}s.from.push(t)}}}
  if(si('where'))s.w=expr();
  if(si('group')){veut('by');s.g=[];do s.g.push(expr());while(si(','))}
  if(si('having'))s.h=expr();
  if(est('where'))err('WHERE s’écrit avant GROUP BY.');if(est('group'))err('GROUP BY s’écrit avant HAVING et ORDER BY.');return s};
 const requete=()=>{let a=select();while(est('union','intersect','except')){const o=J[p++].v,tout=si('all');a={k:'ens',o,tout,a,b:select()}}
  if(si('order')){veut('by');const t=[];do{const e=expr();t.push({e,d:si('desc')||(si('asc'),false)})}while(si(','));a={...a,tri:t}}
  if(est('where','group','having'))err(`${k().x.toUpperCase()} s’écrit avant ORDER BY.`);
  if(si('limit')){const n=k();if(n.t!=='nb')err('Après LIMIT, j’attends un nombre.');p++;a={...a,lim:n.v};if(si('offset')){a.dec=k().v;p++}}return a};
 const liste=()=>{veut('(');const l=[];do l.push(nom('un nom de colonne'));while(si(','));veut(')');return l};
 const actions=c=>{for(;;){if(est('on')&&J[p+1].v==='delete'||est('on')&&J[p+1].v==='update'){p++;const q=J[p++].v;let a;if(si('cascade'))a='cascade';else if(si('restrict'))a='restrict';else if(si('set')){veut('null');a='null'}else if(k().v==='no'){p+=2;a='restrict'}else err('Après ON DELETE : CASCADE, SET NULL ou RESTRICT.');c[q]=a}else return c}};
 const refs=c=>{veut('references');c.t=nom('la table visée');c.r=liste();return actions(c)};
 const contrainte=()=>{let n=null;if(si('constraint'))n=nom('le nom de la contrainte');
  if(si('primary')){veut('key');return{k:'pk',n,c:liste()}}if(si('unique')){si('key');return{k:'uq',n,c:liste()}}
  if(si('foreign')){veut('key');return refs({k:'fk',n,c:liste()})}if(si('check')){veut('(');const e=expr();veut(')');return{k:'ck',n,e}}err('Après CONSTRAINT nom, j’attends PRIMARY KEY, FOREIGN KEY, UNIQUE ou CHECK.')};
 const colonne=()=>{const c={n:nom('un nom de colonne'),x:J[p-1].x,cts:[]},t=k();if(t.t!=='id'||!TYPES[t.v])err(`« ${c.x} » a besoin d’un type : INT, VARCHAR(30), DATE, DECIMAL(8,2)…`);p++;c.t=TYPES[t.v];c.tx=t.v;
  if(si('(')){c.l=[k().v];p++;if(si(',')){c.l.push(k().v);p++}veut(')')}else if(t.v==='varchar')err(`VARCHAR a besoin d’une longueur : ${c.x} VARCHAR(30).`);
  for(;;){if(si('not')){veut('null');c.nn=true}else if(si('null'));else if(si('primary')){veut('key');c.cts.push({k:'pk',c:[c.n]})}else if(si('unique'))c.cts.push({k:'uq',c:[c.n]});else if(si('auto_increment'))c.auto=true;else if(si('default'))c.def=atome().v;else if(si('check')){veut('(');c.cts.push({k:'ck',e:expr()});veut(')')}else if(est('references'))c.cts.push(refs({k:'fk',c:[c.n]}));else return c}};
 const instr=()=>{if(est('select','('))return requete();
  if(si('insert')){veut('into');const s={k:'insert',t:nom('un nom de table')};if(est('('))s.c=liste();if(est('select')){s.q=requete();return s}veut('values');s.v=[];do{veut('(');const l=[];do l.push(expr());while(si(','));veut(')');s.v.push(l)}while(si(','));return s}
  if(si('update')){const s={k:'update',t:nom('un nom de table'),s:[]};veut('set');do{const c=nom('un nom de colonne');veut('=');s.s.push([c,expr()])}while(si(','));if(si('where'))s.w=expr();return s}
  if(si('delete')){if(si('*'))err('DELETE enlève des lignes entières : écris DELETE FROM, sans étoile.');veut('from');const s={k:'delete',t:nom('un nom de table')};if(si('where'))s.w=expr();return s}
  if(si('create')){if(si('view')){const s={k:'vue',n:nom('le nom de la vue'),x:J[p-1].x};if(est('('))s.c=liste();veut('as');s.q=requete();return s}
   veut('table');const s={k:'table',n:nom('le nom de la table'),x:J[p-1].x,cols:[],cts:[]};veut('(');do{if(est('constraint','primary','foreign','unique','check'))s.cts.push(contrainte());else{const c=colonne();s.cols.push(c);s.cts.push(...c.cts)}}while(si(','));veut(')');if(k().v==='engine'){p++;si('=');p++}return s}
  if(si('drop')){const v=si('view');if(!v)veut('table');return{k:'drop',v,n:nom('un nom')}}
  if(si('alter')){veut('table');const s={k:'alter',t:nom('un nom de table')};if(si('add')){if(est('constraint','primary','foreign','unique','check'))s.ct=contrainte();else{si('column');const par=si('(');s.add=colonne();if(par)veut(')')}}else if(si('drop')){si('column');s.drop=nom('un nom de colonne')}else if(k().v==='modify'){p++;si('column');s.mod=colonne()}else err('Après ALTER TABLE nom : ADD, DROP ou MODIFY.');return s}
  err(k().t==='fin'?'Écris une requête.':`Une requête ne commence pas par « ${k().x} ».`)};
 const L=[];while(si(';'));while(k().t!=='fin'){L.push(instr());if(!est(';')&&k().t!=='fin')err(`Je ne comprends pas « ${k().x} » ici. Il manque peut-être une virgule, ou un point-virgule entre deux requêtes.`);while(si(';'));}
 if(!L.length)err('Écris une requête.');return L}

// ---------- calcul
const cle=v=>v===null?'\u0000':typeof v==='string'?'t'+norme(v):'n'+(+v.toFixed(6)),cleL=l=>l.map(cle).join('\u0001');
const nb=v=>typeof v==='number'?v:parseFloat(v)||0,vrai=v=>v===null?null:nb(v)!==0;
const compare=(a,b)=>{if(typeof a==='string'&&typeof b==='string'){a=norme(a);b=norme(b)}else{a=nb(a);b=nb(b);if(Math.abs(a-b)<1e-9)return 0}return a<b?-1:a>b?1:0};
const contient=(e,f)=>!!e&&typeof e==='object'&&(f(e)||['a','b','c'].some(x=>e[x]&&!Array.isArray(e[x])&&contient(e[x],f))||(Array.isArray(e.a)?e.a:[]).concat(e.l||[]).some(x=>contient(x,f)));
const agrege=e=>contient(e,x=>x.k==='agr');
function table(B,n,x){const t=B.t[n];if(!t)err(`La table « ${x||n} » n’existe pas. Tables disponibles : ${Object.values(B.t).map(t=>t.x).join(', ')||'aucune'}.`);return t}
function trouve(e,env){for(let v=env;v;v=v.haut){const L=[];v.src.forEach((s,i)=>{if(!e.t||s.as===e.t){const j=s.cols.findIndex(c=>c.n===e.n);if(j>=0)L.push([v,i,j])}});
  if(L.length>1)err(`« ${e.x} » existe dans deux tables. Précise laquelle : ${v.src[L[0][1]].x}.${e.x}.`);if(L.length)return L[0];if(!e.t&&v.alias&&e.n in v.alias)return[v,'as',e.n]}
 let tab=false;for(let v=env;v;v=v.haut)if(v.src.some(s=>s.as===e.t))tab=true;
 err(e.t&&!tab?`« ${e.x} » : la table ${e.x.split('.')[0]} n’est pas dans FROM.`:`La colonne « ${e.x} » n’existe pas ici.${e.t?'':' Un texte s’écrit entre apostrophes.'}`)}
function ev(e,env,B){switch(e.k){
 case'val':return e.v;case'neg':{const a=ev(e.a,env,B);return a===null?null:-nb(a)}
 case'col':{const[v,i,j]=trouve(e,env);return i==='as'?v.alias[j]:v.l[i]?v.l[i][j]:null}
 case'agr':{let v=env;if(!v.g)err('Une fonction de groupe (COUNT, SUM, AVG…) ne va pas ici. Pour filtrer un groupe, utilise HAVING.');if(e.etoile)return v.g.length;let x=v.g.map(l=>ev(e.a,{...v,l,g:null},B)).filter(z=>z!==null);if(e.d)x=[...new Map(x.map(z=>[cle(z),z])).values()];
  if(e.f==='count')return x.length;if(!x.length)return null;if(e.f==='sum')return x.reduce((s,z)=>s+nb(z),0);if(e.f==='avg')return x.reduce((s,z)=>s+nb(z),0)/x.length;return x.reduce((m,z)=>(e.f==='max'?compare(z,m)>0:compare(z,m)<0)?z:m)}
 case'fn':{const a=e.a.map(x=>ev(x,env,B)),F={round:(x,n=0)=>+(Math.round((Math.abs(nb(x))+1e-12)*10**n)/10**n*Math.sign(nb(x))).toFixed(n),abs:x=>Math.abs(nb(x)),upper:x=>String(x).toUpperCase(),lower:x=>String(x).toLowerCase(),length:x=>new TextEncoder().encode(String(x)).length,char_length:x=>[...String(x)].length,concat:(...x)=>x.join(''),year:x=>+String(x).slice(0,4),month:x=>+String(x).slice(5,7)};
  if(e.f==='ifnull'||e.f==='coalesce')return a.find(x=>x!==null)??null;if(!F[e.f])err(`La fonction « ${e.x} » n’existe pas dans cet atelier.`);return a.includes(null)?null:F[e.f](...a)}
 case'non':{const a=vrai(ev(e.a,env,B));return a===null?null:+!a}
 case'nul':return +((ev(e.a,env,B)===null)!==!!e.n);
 case'exists':return +(requete(B,e.q,env).lignes.length>0);
 case'sous':{const r=requete(B,e.q,env);if(r.cols.length!==1)err('Cette sous-requête doit donner une seule colonne.');if(r.lignes.length>1)err('Cette sous-requête donne plusieurs lignes : utilise IN à la place de =.');return r.lignes.length?r.lignes[0][0]:null}
 case'in':{const a=ev(e.a,env,B);let l;if(e.q){const r=requete(B,e.q,env);if(r.cols.length!==1)err('La sous-requête d’un IN doit donner une seule colonne.');l=r.lignes.map(x=>x[0])}else l=e.l.map(x=>ev(x,env,B));if(!l.length)return e.n?1:0;if(a===null)return null;const o=l.some(x=>x!==null&&compare(a,x)===0);if(!o&&l.includes(null))return null;return +(o!==!!e.n)}
 case'like':{const a=ev(e.a,env,B),b=ev(e.b,env,B);if(a===null||b===null)return null;const r=new RegExp('^'+norme(String(b)).replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/%/g,'[^]*').replace(/_/g,'[^]')+'$','u');return +(r.test(norme(String(a)))!==!!e.n)}
 case'entre':{const a=ev(e.a,env,B),b=ev(e.b,env,B),c=ev(e.c,env,B);if(a===null||b===null||c===null)return null;return +((compare(a,b)>=0&&compare(a,c)<=0)!==!!e.n)}
 case'bin':{if(e.o==='and'||e.o==='or'){const a=vrai(ev(e.a,env,B)),b=vrai(ev(e.b,env,B)),z=e.o==='or';return a===z||b===z?+z:a===null||b===null?null:+!z}
  const a=ev(e.a,env,B),b=ev(e.b,env,B);if(a===null||b===null)return null;switch(e.o){case'+':return nb(a)+nb(b);case'-':return nb(a)-nb(b);case'*':return nb(a)*nb(b);case'/':return nb(b)===0?null:nb(a)/nb(b)}
  const c=compare(a,b);return +{'=':c===0,'<>':c!==0,'<':c<0,'>':c>0,'<=':c<=0,'>=':c>=0}[e.o]}
 case'tout':err('L’étoile s’écrit seule, juste après SELECT.')}}
function requete(B,s,haut){let r;
 if(s.k==='ens'){const a=requete(B,s.a,haut),b=requete(B,s.b,haut);if(a.cols.length!==b.cols.length)err(`${s.o.toUpperCase()} demande le même nombre de colonnes des deux côtés.`);
  const kb=new Set(b.lignes.map(cleL)),uniq=l=>[...new Map(l.map(x=>[cleL(x),x]).reverse()).values()].reverse();let l=s.o==='union'?[...a.lignes,...b.lignes]:a.lignes.filter(x=>kb.has(cleL(x))===(s.o==='intersect'));if(!(s.tout&&s.o==='union'))l=uniq(l);
  r={cols:a.cols,noms:a.noms,lignes:l};if(s.tri)r.lignes=trier(r.lignes.map(l=>({l,env:{src:[{as:'',x:'',cols:r.noms.map(n=>({n}))}],l:[l],haut}})),s.tri,B,r.noms).map(x=>x.l);return limite(r,s)}
 const src=[];let L=[[]];
 for(const f of s.from){let o;if(f.q){const q=requete(B,f.q,haut);o={as:f.as,x:f.as,cols:q.noms.map((n,i)=>({n,x:q.cols[i]})),l:q.lignes}}
  else if(B.v[f.n]){const v=B.v[f.n],q=requete(B,v.q,null),c=v.c||q.noms;o={as:f.as||f.n,x:f.as||f.x,cols:c.map((n,i)=>({n,x:v.c?n:q.cols[i]})),l:q.lignes}}
  else{const t=table(B,f.n,f.x);o={as:f.as||f.n,x:f.as||f.x,cols:t.cols,l:t.l}}
  if(src.some(x=>x.as===o.as))err(`« ${o.x} » apparaît deux fois dans FROM : donne deux alias différents.`);
  src.push(o);const N=[];for(const a of L){let n=0;for(const b of o.l){const l=[...a,b];if(f.on&&!vrai(ev(f.on,{src:[...src],l,haut},B)))continue;N.push(l);n++}if(f.j==='left'&&!n)N.push([...a,null])}L=N;if(L.length>2e5)err('Ce produit cartésien est trop grand. Il manque sans doute une condition de jointure.')}
 const base=l=>({src,l,haut});
 // les noms sont vérifiés même quand il n'y a aucune ligne
 const verifie=(e,al)=>{contient(e,x=>{if(x.k==='col')trouve(x,{src,l:src.map(()=>null),haut,alias:al});return false})};
 if(s.w){if(agrege(s.w))err('Une fonction de groupe ne va pas dans WHERE. Pour filtrer un groupe, utilise HAVING.');verifie(s.w);L=L.filter(l=>vrai(ev(s.w,base(l),B)))}
 const cols=[];for(const c of s.cols){if(c.e.k==='tout'){if(!src.length)err('SELECT * a besoin de FROM.');let n=0;src.forEach(o=>{if(!c.e.t||o.as===c.e.t){n++;o.cols.forEach(q=>cols.push({e:{k:'col',t:o.as,n:q.n,x:q.x||q.n},n:q.n,x:q.x||q.n}))}});if(!n)err(`« ${c.e.t} » n’est pas dans FROM.`)}else cols.push({e:c.e,n:c.as||(c.e.k==='col'?c.e.n:norme(c.x)),x:c.as?c.x:c.e.k==='col'?c.e.x.split('.').pop():c.x,as:c.as})}
 cols.forEach(c=>verifie(c.e));const alias0=Object.fromEntries(cols.filter(c=>c.as).map(c=>[c.as,null]));
 const grp=!!s.g||cols.some(c=>agrege(c.e))||s.h&&agrege(s.h);if(s.h&&!grp)err('HAVING filtre des groupes : il vient après GROUP BY.');
 let R;
 if(grp){const G=(s.g||[]).map(e=>{if(e.k==='col'&&!e.t){const c=cols.find(c=>c.as===e.n);if(c&&!src.some(o=>o.cols.some(q=>q.n===e.n)))return c.e}return e});G.forEach(g=>{if(agrege(g))err('GROUP BY reçoit des colonnes, pas une fonction de groupe.');verifie(g)});
  const id=e=>{if(e.k!=='col')return JSON.stringify(e);const[v,i,j]=trouve(e,base(src.map(()=>null)));return v.src===src?`${i}.${j}`:'h'},cles=new Set(G.map(id));
  const libre=e=>{if(!e||typeof e!=='object')return;if(e.k==='agr'||e.k==='val'||cles.has(id(e)))return;if(e.k==='col'){if(id(e)!=='h')err(s.g?`« ${e.x} » est dans SELECT sans fonction de groupe : ajoute cette colonne dans GROUP BY.`:`« ${e.x} » et une fonction de groupe ne vont pas ensemble sans GROUP BY.`);return}[e.a,e.b,e.c].flat().forEach(x=>x&&x.k&&libre(x));(e.l||[]).forEach(libre)};
  cols.forEach(c=>libre(c.e));const M=new Map();if(!s.g)M.set('',[]);for(const l of L){const q=cleL(G.map(g=>ev(g,base(l),B)));M.has(q)?M.get(q).push(l):M.set(q,[l])}
  R=[...M.values()].map(g=>({src,l:g[0]||src.map(()=>null),g,haut}))}
 else R=L.map(base);
 let S=R.map(env=>{const l=cols.map(c=>ev(c.e,env,B));env.alias=Object.fromEntries(cols.map((c,i)=>[c.as,l[i]]).filter(x=>x[0]));return{l,env}});
 if(s.h)S=S.filter(x=>vrai(ev(s.h,x.env,B)));
 if(s.d)S=[...new Map(S.map(x=>[cleL(x.l),x]).reverse()).values()].reverse();
 if(s.tri){s.tri.forEach(t=>{if(t.e.k!=='val')verifie(t.e,alias0)});S=trier(S,s.tri,B,cols.map(c=>c.n),cols.map(c=>c.as))}
 return limite({cols:cols.map(c=>c.x),noms:cols.map(c=>c.n),lignes:S.map(x=>x.l)},s)}
const limite=(r,s)=>s.lim===undefined?r:{...r,lignes:r.lignes.slice(s.dec||0,(s.dec||0)+s.lim)};
function trier(S,tri,B,noms,as=noms){const v=S.map(x=>[x,tri.map(t=>{if(t.e.k==='val'&&typeof t.e.v==='number'){if(t.e.v<1||t.e.v>noms.length)err(`Il n’y a pas de colonne ${t.e.v} à trier.`);return x.l[t.e.v-1]}if(t.e.k==='col'&&!t.e.t){const i=as.indexOf(t.e.n);if(i>=0)return x.l[i]}return ev(t.e,x.env,B)})]);
 return v.map((x,i)=>[...x,i]).sort((a,b)=>{for(let i=0;i<tri.length;i++){const x=a[1][i],y=b[1][i],c=x===null?(y===null?0:-1):y===null?1:compare(x,y);if(c)return tri[i].d?-c:c}return a[2]-b[2]}).map(x=>x[0])}
// ---------- écriture
const copie=B=>({t:Object.fromEntries(Object.entries(B.t).map(([n,t])=>[n,{...t,cols:t.cols.map(c=>({...c})),cts:[...t.cts],l:t.l.map(l=>[...l])}])),v:{...B.v}});
const idx=(t,n)=>{const i=t.cols.findIndex(c=>c.n===n);if(i<0)err(`La table ${t.x} n’a pas de colonne « ${n} ».`);return i};
function convertit(c,v){if(v===null)return null;if(c.t==='nb'||c.t==='dec'){if(typeof v==='string'&&!/^\s*-?\d+(\.\d+)?\s*$/.test(v))err(`« ${c.x} » attend un nombre, pas '${v}'.`);v=nb(v);const d=c.t==='nb'?0:c.l&&/^(dec|num)/.test(c.tx)?c.l[1]||0:null;if(d===null)return v;v=+(Math.sign(v)*Math.round((Math.abs(v)+1e-12)*10**d)/10**d).toFixed(d);if(c.t==='dec'&&Math.abs(v)>=10**(c.l[0]-d))err(`${v} est trop grand pour ${c.x} ${c.tx.toUpperCase()}(${c.l.join(',')}).`);return v}
 v=String(v);if(c.t==='date'&&!/^\d{4}-\d\d-\d\d/.test(v))err(`Une date s’écrit '2026-03-15', pas '${v}'.`);if(c.l&&[...v].length>c.l[0])err(`'${v}' est trop long pour ${c.x} : ${c.l[0]} caractères au plus.`);return v}
function controle(B,t,lignes=t.l){for(const l of lignes)t.cols.forEach((c,i)=>{if(l[i]===null&&(c.nn||t.cts.some(k=>k.k==='pk'&&k.c.includes(c.n))))err(`« ${c.x} » ne peut pas être vide (NULL).`)});
 for(const k of t.cts){if(k.k==='pk'||k.k==='uq'){const v=new Set,I=k.c.map(n=>idx(t,n));for(const l of t.l){const q=I.map(i=>l[i]);if(q.includes(null))continue;const z=cleL(q);if(v.has(z))err(`${k.k==='pk'?'Clé primaire':'Valeur unique'} déjà utilisée dans ${t.x} : ${q.join(', ')}.`);v.add(z)}}
  else if(k.k==='ck'){for(const l of lignes)if(vrai(ev(k.e,{src:[{as:t.n,x:t.x,cols:t.cols}],l:[l]},B))===false)err(`Contrainte CHECK refusée dans ${t.x} : ${l.map(x=>x===null?'NULL':x).join(', ')}.`)}
  else if(k.k==='fk'){const m=table(B,k.t),I=k.c.map(n=>idx(t,n)),R=k.r.map(n=>idx(m,n)),v=new Set(m.l.map(l=>cleL(R.map(i=>l[i]))));for(const l of lignes){const q=I.map(i=>l[i]);if(!q.includes(null)&&!v.has(cleL(q)))err(`Clé étrangère refusée : ${m.x} ne contient pas ${q.join(', ')}.`)}}}}
function effacer(B,t,partent){const S=new Set(partent);if(!S.size)return;for(const f of Object.values(B.t))for(const k of f.cts)if(k.k==='fk'&&k.t===t.n){const I=k.c.map(n=>idx(f,n)),R=k.r.map(n=>idx(t,n)),v=new Set(partent.map(l=>cleL(R.map(i=>l[i])))),q=f.l.filter(l=>!(f===t&&S.has(l))&&v.has(cleL(I.map(i=>l[i]))));if(!q.length)continue;const a=k.delete||'restrict';if(a==='restrict')err(`Suppression refusée : ${q.length} ligne${q.length>1?'s':''} de ${f.x} pointe${q.length>1?'nt':''} encore vers ${t.x}.`);if(a==='cascade')effacer(B,f,q);else{q.forEach(l=>I.forEach(i=>l[i]=null));controle(B,f,q)}}
 t.l=t.l.filter(l=>!S.has(l))}
function propager(B,t,anc){for(const f of Object.values(B.t))for(const k of f.cts)if(k.k==='fk'&&k.t===t.n){const I=k.c.map(n=>idx(f,n)),R=k.r.map(n=>idx(t,n));anc.forEach(([v,n])=>{const x=cleL(R.map(i=>v[i]));if(x===cleL(R.map(i=>n[i])))return;const q=f.l.filter(l=>cleL(I.map(i=>l[i]))===x);if(!q.length)return;const a=k.update||'restrict';if(a==='restrict')err(`Modification refusée : ${q.length} ligne${q.length>1?'s':''} de ${f.x} utilise${q.length>1?'nt':''} cette valeur.`);q.forEach(l=>I.forEach((i,j)=>l[i]=a==='null'?null:n[R[j]]))})}}
const nblig=(n,m)=>`${n} ligne${n>1?'s':''} ${m}${n>1?'s':''}.`;
function pose(B,t,k){(k.c||[]).forEach(n=>idx(t,n));if(k.k==='pk'&&t.cts.some(x=>x.k==='pk'))err(`${t.x} a déjà une clé primaire. Pour une clé de deux colonnes : PRIMARY KEY (a, b).`);if(k.k==='fk'){const m=k.t===t.n?t:table(B,k.t);k.r.forEach(n=>idx(m,n));if(k.c.length!==k.r.length)err('La clé étrangère et sa cible ont le même nombre de colonnes.');if(!m.cts.some(x=>(x.k==='pk'||x.k==='uq')&&x.c.join()===k.r.join()))err(`Une clé étrangère vise une clé primaire ou unique : ${m.x}(${k.r.join(', ')}) n’en est pas une.`);k.c.forEach((n,i)=>{const a=t.cols[idx(t,n)],b=m.cols[idx(m,k.r[i])];if(a.t!==b.t)err(`${a.x} et ${m.x}.${b.x} doivent avoir le même type.`);if((k.delete==='null'||k.update==='null')&&a.nn)err(`SET NULL est impossible : ${a.x} est NOT NULL.`)})}t.cts.push(k)}
function une(B,s){switch(s.k){case'select':case'ens':return requete(B,s,null);
 case'insert':{const t=table(B,s.t),C=s.c?s.c.map(n=>idx(t,n)):t.cols.map((_,i)=>i),V=s.q?requete(B,s.q,null).lignes:s.v.map(l=>l.map(e=>e.k==='col'?err(`Un texte s’écrit entre apostrophes : '${e.x}'.`):ev(e,{src:[],l:[]},B)));const N=[];
  for(const v of V){if(v.length!==C.length)err(`Il faut ${C.length} valeurs, tu en donnes ${v.length}.`);const l=t.cols.map((c,i)=>{const j=C.indexOf(i);let x=j>=0?convertit(c,v[j]):c.def===undefined?null:convertit(c,c.def);if(x===null&&c.auto)x=t.l.reduce((m,l)=>Math.max(m,l[i]||0),0)+1;return x});t.l.push(l);N.push(l)}controle(B,t,N);return{texte:nblig(N.length,'ajoutée'),montre:t.n}}
 case'update':{const t=table(B,s.t),src=[{as:t.n,x:t.x,cols:t.cols}],anc=[];const S=s.s.map(([c,e])=>[idx(t,c),e]);for(const l of t.l){const env={src,l:[l]};if(s.w&&!vrai(ev(s.w,env,B)))continue;const v=[...l];for(const[i,e]of S)l[i]=convertit(t.cols[i],ev(e,env,B));anc.push([v,l])}propager(B,t,anc);controle(B,t,anc.map(x=>x[1]));return{texte:nblig(anc.length,'modifiée'),montre:t.n}}
 case'delete':{const t=table(B,s.t),q=t.l.filter(l=>!s.w||vrai(ev(s.w,{src:[{as:t.n,x:t.x,cols:t.cols}],l:[l]},B)));effacer(B,t,q);return{texte:nblig(q.length,'supprimée'),montre:t.n}}
 case'table':{if(B.t[s.n]||B.v[s.n])err(`${s.x} existe déjà.`);const t={n:s.n,x:s.x,cols:s.cols.map(({cts,...c})=>c),cts:[],l:[]},d=new Set;t.cols.forEach(c=>{if(d.has(c.n))err(`« ${c.x} » est écrit deux fois.`);d.add(c.n)});s.cts.forEach(k=>pose(B,t,k));if(t.cols.some(c=>c.auto&&!t.cts.some(k=>(k.k==='pk'||k.k==='uq')&&k.c[0]===c.n)))err('Une colonne AUTO_INCREMENT doit être une clé.');B.t[s.n]=t;return{texte:`Table ${s.x} créée.`,montre:s.n}}
 case'vue':{if(B.t[s.n]||B.v[s.n])err(`${s.x} existe déjà.`);const r=requete(B,s.q,null);if(s.c&&s.c.length!==r.cols.length)err(`La vue donne ${r.cols.length} colonnes, tu en nommes ${s.c.length}.`);B.v[s.n]={q:s.q,c:s.c,x:s.x};return{texte:`Vue ${s.x} créée.`}}
 case'drop':{if(s.v){if(!B.v[s.n])err('Cette vue n’existe pas.');delete B.v[s.n];return{texte:'Vue supprimée.'}}const t=table(B,s.n),f=Object.values(B.t).find(o=>o!==t&&o.cts.some(k=>k.k==='fk'&&k.t===t.n));if(f)err(`Impossible de supprimer ${t.x} : ${f.x} a une clé étrangère vers elle.`);delete B.t[s.n];return{texte:`Table ${t.x} supprimée.`}}
 case'alter':{const t=table(B,s.t);if(s.ct){pose(B,t,s.ct);controle(B,t)}else if(s.add){const{cts,...c}=s.add;if(t.cols.some(x=>x.n===c.n))err(`« ${c.x} » existe déjà.`);t.cols.push(c);t.l.forEach(l=>l.push(c.def!==undefined?convertit(c,c.def):c.nn?(c.t==='txt'||c.t==='date'?'':0):null));cts.forEach(k=>pose(B,t,k));controle(B,t)}
  else if(s.mod){const i=idx(t,s.mod.n),{cts,...c}=s.mod;t.cols[i]=c;t.l.forEach(l=>l[i]=convertit(c,l[i]));cts.forEach(k=>pose(B,t,k));controle(B,t)}
  else{const i=idx(t,s.drop);if(t.cts.some(k=>k.k==='fk'&&k.c.includes(s.drop))||Object.values(B.t).some(o=>o.cts.some(k=>k.k==='fk'&&k.t===t.n&&k.r.includes(s.drop))))err('Cette colonne sert à une clé étrangère : enlève d’abord la contrainte.');t.cols.splice(i,1);t.l.forEach(l=>l.splice(i,1));t.cts=t.cts.filter(k=>!(k.c||[]).includes(s.drop))}return{texte:`Table ${t.x} modifiée.`,montre:t.n}}}}
function jouer(B,src){return lire(src).map(s=>{const av=copie(B);try{return une(B,s)}catch(e){B.t=av.t;B.v=av.v;throw e}})}
const base=script=>{const B={t:{},v:{}};jouer(B,script);return B};
// ---------- correction : même résultat que la solution, aussi sur des données un peu différentes
const forme=B=>Object.values(B.t).map(t=>[t.n,t.cols.map(c=>[c.n,c.t,c.nn||t.cts.some(k=>k.k==='pk'&&k.c.includes(c.n))]).sort((a,b)=>a[0]<b[0]?-1:1),t.cts.filter(k=>k.k!=='ck').map(k=>[k.k,k.k==='fk'?k.c.join():[...k.c].sort().join(),k.t||'',(k.r||[]).join(),k.k==='fk'?k.delete||'restrict':'']).map(String).sort()]).sort((a,b)=>a[0]<b[0]?-1:1);
function pareil(script,rep,sol,change){const A=base(script),C=base(script);if(change)for(const X of[A,C])for(const t of Object.values(X.t))if(!Object.values(X.t).some(o=>o.cts.some(k=>k.k==='fk'&&k.t===t.n)))t.l.splice(0,1);
 let a;try{a=jouer(A,rep)}catch(e){if(!(e instanceof Erreur))throw e;return{ok:false,m:e.message}}const c=jouer(C,sol),x=a[a.length-1],y=c[c.length-1],der=lire(sol).pop();
 if(y.cols){if(!x.cols)return{ok:false,m:'Termine par une requête SELECT.'};if(x.cols.length!==y.cols.length)return{ok:false,r:x,m:`Il faut ${y.cols.length} colonne${y.cols.length>1?'s':''}, ta requête en donne ${x.cols.length}.`};
  if(x.lignes.length!==y.lignes.length)return{ok:false,r:x,m:`Il faut ${y.lignes.length} ligne${y.lignes.length>1?'s':''}, ta requête en donne ${x.lignes.length}.`};
  const K=l=>l.map(cleL),i=K(x.lignes),j=K(y.lignes);if([...i].sort().join('\n')!==[...j].sort().join('\n'))return{ok:false,r:x,m:'Le nombre de lignes est bon, mais pas toutes les valeurs. Vérifie les colonnes, leur ordre et la condition.'};if(der.tri&&i.join('\n')!==j.join('\n'))return{ok:false,r:x,m:'Les lignes sont bonnes, mais pas dans le bon ordre.'}}
 const f=forme(A),g=forme(C);for(const t of g){const u=f.find(z=>z[0]===t[0]);if(!u)return{ok:false,r:x,m:`Il manque la table ${t[0]}.`};const d=t[1].find(q=>!u[1].some(z=>z[0]===q[0]));if(d)return{ok:false,r:x,m:`Il manque la colonne ${d[0]} dans ${t[0]}.`};if(u[1].length!==t[1].length)return{ok:false,r:x,m:`${t[0]} a ${u[1].length} colonnes, il en faut ${t[1].length}.`};
  const ty=t[1].find((q,i)=>q[1]!==u[1][i][1]);if(ty)return{ok:false,r:x,m:`Le type de ${ty[0]} ne convient pas.`};const o=t[1].find((q,i)=>!!q[2]!==!!u[1][i][2]);if(o)return{ok:false,r:x,m:o[2]?`${o[0]} doit être obligatoire.`:`${o[0]} n’a pas besoin d’être obligatoire.`};
  const N={pk:'la clé primaire',fk:'la clé étrangère',uq:'la contrainte UNIQUE'},m=t[2].find(q=>!u[2].includes(q))||u[2].find(q=>!t[2].includes(q));if(m)return{ok:false,r:x,m:`Vérifie ${N[m.slice(0,2)]} de ${t[0]}.`}}
 if(f.length>g.length)return{ok:false,r:x,m:'Il y a une table de trop.'};
 for(const t of Object.values(C.t)){const u=A.t[t.n],o=t.cols.map(c=>idx(u,c.n)),K=l=>l.map(cleL).sort().join('\n');if(K(u.l.map(l=>o.map(i=>l[i])))!==K(t.l))return{ok:false,r:x,m:`Le contenu de la table ${t.x} n’est pas celui attendu.`}}
 if(Object.keys(A.v).sort().join()!==Object.keys(C.v).sort().join())return{ok:false,r:x,m:'Vérifie le nom de la vue.'};
 return{ok:true,r:x,B:A}}
function corriger(script,rep,sol){const a=pareil(script,rep,sol);if(!a.ok)return a;const lect=lire(sol).every(s=>s.k==='select'||s.k==='ens');if(lect){const b=pareil(script,rep,sol,true);if(!b.ok)return{ok:false,r:a.r,m:'Le résultat est bon avec ces lignes, mais pas si les données changent. Écris la condition, pas la réponse.'}}return a}
return{base,jouer,corriger,lire,copie,Erreur,cleL}})();
if(typeof module!=='undefined')module.exports=Sql;
