// Petit Linux pour les leçons : dossiers, fichiers et processus en mémoire. Utilisable dans la page et sous Node.
// Linux.base(script) -> état ; Linux.jouer(état, texte) -> [{cmd, out, err, ou}] ; Linux.corriger(script, réponse, solution) -> {ok, m}
// Script : « dossier/ », « fichier », « fichier = ligne 1¦ligne 2 », « @ pid ppid utilisateur commande ».
const Linux=(()=>{'use strict';
const MAISON='/home/awa',MOI='awa';
class Erreur extends Error{}
const err=m=>{throw new Erreur(m)};
const tri=l=>l.sort((a,b)=>a<b?-1:a>b?1:0),pere=p=>p.replace(/\/[^/]*$/,'')||'/',nomde=p=>p==='/'?'/':p.split('/').pop();
const lignes=t=>{const l=t.split('\n');if(l[l.length-1]==='')l.pop();return l},texte=l=>l.length?l.join('\n')+'\n':'';
const poids=t=>new TextEncoder().encode(t).length;
function abs(E,p){if(p==='~'||p.startsWith('~/'))p=MAISON+p.slice(1);if(p[0]!=='/')p=E.ou+'/'+p;const o=[];for(const x of p.split('/')){if(x==='..')o.pop();else if(x&&x!=='.')o.push(x)}return'/'+o.join('/')}
const existe=(E,p)=>E.f.has(p),dossier=(E,p)=>E.f.get(p)===null;
const enfants=(E,p)=>tri([...E.f.keys()].filter(x=>x!=='/'&&pere(x)===p).map(nomde));
const sous=(E,p)=>[...E.f.keys()].filter(x=>x===p||x.startsWith(p==='/'?'/':p+'/'));
const pose=(E,p,v)=>{E.f.set(p,v);E.t.set(p,++E.n)};
function base(s){const E={f:new Map([['/',null],['/home',null],['/etc',null],['/tmp',null],['/usr',null],['/usr/bin',null],['/var',null],['/var/log',null],[MAISON,null]]),t:new Map(),n:0,ou:MAISON,avant:null,procs:[],pid:4200};
 for(const l of s.split('\n')){if(!l.trim())continue;if(l[0]==='@'){const[,a,b,u,c]=l.match(/^@ (\d+) (\d+) (\S+) (.*)$/);E.procs.push({pid:+a,ppid:+b,u,c});continue}
  const[c,v]=l.split(' = '),d=c.endsWith('/'),p=abs(E,c);let q='';for(const x of pere(p).split('/').filter(Boolean)){q+='/'+x;if(!existe(E,q))pose(E,q,null)}pose(E,p,d?null:v==null?'':texte(v.split('¦')))}
 E.pid=Math.max(E.pid,...E.procs.map(x=>x.pid));return E}
const copie=E=>({...E,f:new Map(E.f),t:new Map(E.t),procs:E.procs.map(x=>({...x}))});
// ---------- lire la ligne : un caractère protégé par des guillemets est déplacé dans une zone privée d'Unicode
const cache=c=>String.fromCharCode(0xE000+c.charCodeAt(0)),montre=s=>s.replace(/[\uE000-\uE0FF]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xE000)),proteger=s=>s.replace(/[\x20-\x7E]/g,cache);
const VARS={HOME:()=>MAISON,USER:()=>MOI,PWD:E=>E.ou};
function jetons(E,s){const L=[];let i=0,m=null;const fin=()=>{if(m!==null)L.push({mot:m});m=null},op=o=>{fin();L.push({op:o});i+=o.length};
 const vari=()=>{const r=s.slice(i).match(/^\$(\w+|\{\w+\}|.)?/),n=(r[1]||'').replace(/[{}]/g,'');if(!VARS[n])err('Les variables ne sont pas dans cet atelier, sauf $HOME, $USER et $PWD.');i+=r[0].length;return VARS[n](E)};
 while(i<s.length){const c=s[i];if(/\s/.test(c)){fin();i++;continue}if(c==='#'&&m===null)break;
  if(c==="'"){const j=s.indexOf("'",i+1);if(j<0)err('Il manque une apostrophe fermante.');m=(m??'')+proteger(s.slice(i+1,j));i=j+1;continue}
  if(c==='"'){let r='';i++;for(;;){if(i>=s.length)err('Il manque un guillemet fermant.');if(s[i]==='"'){i++;break}if(s[i]==='$')r+=vari();else if(s[i]==='\\'&&/["\\$]/.test(s[i+1]||'')){r+=s[i+1];i+=2}else r+=s[i++]}m=(m??'')+proteger(r);continue}
  if(c==='\\'){if(i+1<s.length)m=(m??'')+cache(s[i+1]);i+=2;continue}
  if(c==='$'){m=(m??'')+vari();continue}if(c==='`')err('Cet atelier ne connaît pas les accents graves.');
  if(c==='2'&&s[i+1]==='>'&&m===null)err('La sortie des erreurs (2>) n’est pas dans cet atelier.');
  const o=['>>','&&','||','|','>','<',';','&'].find(o=>s.startsWith(o,i));if(o){op(o);continue}
  m=(m??'')+c;i++}
 fin();return L}
function accolades(m){const r=m.match(/^(.*?)\{([^{}]*)\}(.*)$/s);if(!r)return[m];let l;const s=r[2].match(/^(-?\d+)\.\.(-?\d+)$/),a=r[2].match(/^([a-zA-Z])\.\.([a-zA-Z])$/);
 if(s||a){const x=s?+s[1]:a[1].charCodeAt(0),y=s?+s[2]:a[2].charCodeAt(0);if(Math.abs(y-x)>200)err('C’est trop de noms d’un coup pour cet atelier.');l=[];for(let k=x;x<=y?k<=y:k>=y;k+=x<=y?1:-1)l.push(s?String(k):String.fromCharCode(k))}
 else if(r[2].includes(','))l=r[2].split(',');else return accolades(r[3]).map(f=>`${r[1]}{${r[2]}}`+f);
 return l.flatMap(x=>accolades(r[3]).map(f=>r[1]+x+f))}
const joker=/[*?[]/,motif=p=>new RegExp('^'+[...p.matchAll(/\[[!^]?\]?[^\]]*\]|./gsu)].map(([x])=>x==='*'?'.*':x==='?'?'.':/^\[.+\]$/s.test(x)?montre(x).replace(/^\[!/,'[^').replace(/\\/g,'\\\\'):montre(x).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('')+'$','su');
function noms(E,m){if(m==='~'||m.startsWith('~/'))m=MAISON+m.slice(1);if(!joker.test(m))return[montre(m)];
 let l=[m[0]==='/'?'/':''];const P=m.split('/').filter((x,i)=>x||i>0);P.forEach((x,k)=>{const der=k===P.length-1,nx=[];for(const a of l){const d=abs(E,a||'.');if(!x){if(dossier(E,d))nx.push(a);continue}
  const c=joker.test(x)?dossier(E,d)?enfants(E,d).filter(n=>(n[0]!=='.'||x[0]==='.')&&motif(x).test(n)):[]:[montre(x)];for(const n of c){const p=a+n;if(!/^\.\.?$/.test(n)&&!existe(E,abs(E,p)))continue;if(!der&&!dossier(E,abs(E,p)))continue;nx.push(p+(der?'':'/'))}}l=nx});
 return l.length?l:[montre(m)]}
// ---------- options : court ("la"), avec valeur (o:'nk')
function opts(cmd,A,simples,valeurs=''){const o={},r=[];let fin=false;for(let i=0;i<A.length;i++){const a=A[i];if(fin||a==='-'||a[0]!=='-'){r.push(a);continue}if(a==='--'){fin=true;continue}
  if(a.startsWith('--'))err(`${cmd} : l’atelier ne connaît que les options courtes, comme -${simples[0]||'n'}.`);
  for(let j=1;j<a.length;j++){const c=a[j];if(valeurs.includes(c)){const v=a.slice(j+1)||A[++i];if(v==null)err(`${cmd} : l’option -${c} attend une valeur.`);o[c]=v;break}if(!simples.includes(c))err(`${cmd} : option -${c} inconnue ici.`);o[c]=true}}
 return[o,r]}
const absent=(c,x)=>`${c}: ${x} : aucun fichier ou dossier de ce nom`;
// contenu des fichiers demandés, ou ce qui arrive par le tube
function sources(E,cmd,A,entree,e){if(!A.length){if(entree===null)err(`${cmd} : donne un nom de fichier, ou place la commande après un tube |.`);return[[null,entree]]}
 return A.flatMap(a=>{if(a==='-')return[[a,entree||'']];const p=abs(E,a);if(!existe(E,p)){e.push(absent(cmd,a));return[]}if(dossier(E,p)){e.push(`${cmd}: ${a} : c'est un dossier`);return[]}return[[a,E.f.get(p)]]})}
function parent(E,cmd,a,p,e){if(p==='/'||!existe(E,pere(p))){e.push(absent(cmd,a));return false}if(!dossier(E,pere(p))){e.push(`${cmd}: ${a} : le chemin passe par un fichier`);return false}
 if(!p.startsWith(MAISON)&&!p.startsWith('/tmp/')){e.push(`${cmd}: ${a} : permission non accordée`);return false}return true}
const besoin=(cmd,A,n,m)=>{if(A.length<n)err(`${cmd} : ${m}`)};
const plages=(s,cmd)=>{const l=s.split(',').map(x=>x.match(/^(\d*)(-?)(\d*)$/));if(l.some(x=>!x||!x[1]&&!x[3]))err(`${cmd} : écris par exemple 2, 1,3 ou 2-4.`);return n=>l.some(x=>x[2]?n>=(+x[1]||1)&&n<=(x[3]?+x[3]:1e9):n===+x[1])};
const ens=s=>{let r='';for(let i=0;i<s.length;i++){if(s[i+1]==='-'&&s[i+2]){for(let k=s.charCodeAt(i);k<=s.charCodeAt(i+2);k++)r+=String.fromCharCode(k);i+=2}else if(s[i]==='\\'&&s[i+1]){r+={n:'\n',t:'\t'}[s[i+1]]||s[i+1];i++}else r+=s[i]}return[...r]};
const AIDE={pwd:'affiche le dossier où tu es',cd:'change de dossier : cd dossier, cd .. pour remonter, cd pour rentrer chez toi',ls:'liste un dossier : -l détails, -a fichiers cachés, -t par date, -S par taille, -r à l’envers',mkdir:'crée un dossier : -p crée aussi les parents',rmdir:'supprime un dossier vide',touch:'crée un fichier vide, ou met sa date à jour',cp:'copie : cp source destination, -r pour un dossier',mv:'déplace ou renomme : mv ancien nouveau',rm:'supprime un fichier : -r pour un dossier et tout son contenu',cat:'affiche un fichier : -n numérote les lignes',echo:'affiche un texte',head:'affiche le début : -n 3 pour trois lignes',tail:'affiche la fin : -n 3 pour trois lignes',wc:'compte : -l lignes, -w mots, -c octets',sort:'trie les lignes : -n nombres, -r à l’envers, -u sans doublon',uniq:'fusionne les lignes identiques qui se suivent : -c compte',grep:'garde les lignes qui contiennent un motif : -i, -v, -n, -c',cut:'garde des colonnes : -d séparateur, -f numéro',tr:'remplace des caractères',find:'cherche dans un dossier et ses sous-dossiers : -name, -type, -empty, -size',man:'explique une commande',tree:'dessine les dossiers',ps:'liste tes processus : -ef pour tous',kill:'arrête un processus : kill PID',sleep:'attend quelques secondes',more:'affiche un fichier page par page',less:'affiche un fichier page par page',date:'affiche la date',whoami:'affiche ton nom d’utilisateur'};
const AILLEURS=new Set('chmod chown sudo su vi vim nano sed awk diff ln apt dnf yum useradd passwd top htop bash sh for if while export file which history jobs fg bg df du tar zip unzip ping ssh curl wget gcc python python3 id groups umask test read alias xargs tee stat'.split(' '));
const C={
pwd:E=>E.ou+'\n',whoami:()=>MOI+'\n',date:()=>'mar. 29 déc. 2026 10:00:00 GMT\n',
cd(E,A){if(A.length>1)err('cd : un seul dossier à la fois.');const a=A[0]??'~';if(a==='-'){if(!E.avant)err('cd : tu n’as pas encore changé de dossier.');[E.ou,E.avant]=[E.avant,E.ou];return E.ou+'\n'}const p=abs(E,a);if(!existe(E,p))err(absent('cd',a));if(!dossier(E,p))err(`cd: ${a} : ce n’est pas un dossier`);E.avant=E.ou;E.ou=p;return''},
ls(E,A,_,e,tube){const[o,r]=opts('ls',A,'lahtrS1dA');const val=p=>dossier(E,p)?4096:poids(E.f.get(p));
 const range_=(l,p)=>{l=l.map(n=>[n,p(n)]);if(o.S)l.sort((a,b)=>val(b[1])-val(a[1]));else if(o.t)l.sort((a,b)=>(E.t.get(b[1])||0)-(E.t.get(a[1])||0));if(o.r)l.reverse();return l};
 const ecrit=l=>{if(o.l){const w=Math.max(0,...l.map(x=>String(val(x[1])).length));return l.map(([n,p])=>`${dossier(E,p)?'d':'-'}rw${dossier(E,p)?'x':'-'}r-${dossier(E,p)?'x':'-'}r-${dossier(E,p)?'x':'-'} ${dossier(E,p)?2+enfants(E,p).filter(x=>dossier(E,(p==='/'?'':p)+'/'+x)).length:1} ${p.startsWith(MAISON)?'awa awa':'root root'} ${String(val(p)).padStart(w)} 29 déc. 10:00 ${n}\n`).join('')}return l.length?l.map(x=>x[0]).join(tube||o['1']?'\n':'  ')+'\n':''};
 const F=[],Do=[];for(const a of r.length?r:['.']){const p=abs(E,a);if(!existe(E,p))e.push(absent('ls',a));else(dossier(E,p)&&!o.d?Do:F).push([a,p])}
 const M=new Map(F);let s=ecrit(range_(tri(F.map(x=>x[0])),n=>M.get(n)));
 const D=new Map(Do);range_(tri(Do.map(x=>x[0])),n=>D.get(n)).forEach(([a,p])=>{let l=enfants(E,p);if(o.a)l=['.','..',...l];else if(!o.A)l=l.filter(n=>n[0]!=='.');if(s)s+='\n';if(Do.length+F.length>1)s+=a+':\n';if(o.l)s+=`total ${l.reduce((t,n)=>{const q=n==='.'?p:n==='..'?pere(p):(p==='/'?'':p)+'/'+n;return t+(val(q)?4:0)},0)}\n`;s+=ecrit(range_(l,n=>n==='.'?p:n==='..'?pere(p):(p==='/'?'':p)+'/'+n))});return s},
mkdir(E,A,_,e){const[o,r]=opts('mkdir',A,'p');besoin('mkdir',r,1,'donne le nom du dossier à créer.');for(const a of r){const p=abs(E,a);if(existe(E,p)){if(!(o.p&&dossier(E,p)))e.push(`mkdir: ${a} existe déjà`);continue}
 if(o.p){const L=[];for(let q=p;!existe(E,q);q=pere(q))L.unshift(q);if(!dossier(E,pere(L[0]))||!parent(E,'mkdir',a,L[0],e))continue;L.forEach(q=>pose(E,q,null))}else if(parent(E,'mkdir',a,p,e))pose(E,p,null)}return''},
rmdir(E,A,_,e){besoin('rmdir',A,1,'donne le nom du dossier vide à supprimer.');for(const a of A){const p=abs(E,a);if(!existe(E,p))e.push(absent('rmdir',a));else if(!dossier(E,p))e.push(`rmdir: ${a} : ce n'est pas un dossier`);else if(sous(E,p).length>1)e.push(`rmdir: ${a} : le dossier n'est pas vide`);else if(E.ou===p)e.push(`rmdir: tu es dans ce dossier, remonte d'abord`);else if(parent(E,'rmdir',a,p,e))E.f.delete(p)}return''},
touch(E,A,_,e){besoin('touch',A,1,'donne le nom du fichier à créer.');for(const a of A){const p=abs(E,a);if(existe(E,p))E.t.set(p,++E.n);else if(a.endsWith('/'))e.push(absent('touch',a));else if(parent(E,'touch',a,p,e))pose(E,p,'')}return''},
rm(E,A,_,e){const[o,r]=opts('rm',A,'rRfi');if(!r.length&&o.f)return'';besoin('rm',r,1,'donne ce qu’il faut supprimer.');for(const a of r){const p=abs(E,a);if(!existe(E,p)){if(!o.f)e.push(absent('rm',a));continue}
 if(p==='/')err('rm : sur un vrai Linux, tu aurais pu tout perdre. Ici, je refuse.');if(dossier(E,p)&&!(o.r||o.R)){e.push(`rm: ${a} : c'est un dossier (il faut -r)`);continue}if(E.ou===p||E.ou.startsWith(p+'/')){e.push(`rm: tu es dans ${a}, remonte d'abord`);continue}if(parent(E,'rm',a,p,e))sous(E,p).forEach(x=>E.f.delete(x))}return''},
cp:(E,A,_,e)=>deplace(E,'cp',A,e),mv:(E,A,_,e)=>deplace(E,'mv',A,e),
echo(E,A){let n=false;if(A[0]==='-n'){n=true;A=A.slice(1)}return A.join(' ')+(n?'':'\n')},
cat(E,A,x,e){const[o,r]=opts('cat',A,'n');let s=sources(E,'cat',r,x,e).map(y=>y[1]).join('');if(o.n)s=texte(lignes(s).map((l,i)=>String(i+1).padStart(6)+'\t'+l));return s},
head:(E,A,x,e)=>bout(E,'head',A,x,e),tail:(E,A,x,e)=>bout(E,'tail',A,x,e),
wc(E,A,x,e){const[o,r]=opts('wc',A,'lwcm'),S=sources(E,'wc',r,x,e),k=['l','w','m','c'].filter(z=>o[z]);const K=k.length?k:['l','w','c'];const f={l:t=>(t.match(/\n/g)||[]).length,w:t=>(t.match(/\S+/g)||[]).length,m:t=>[...t].length,c:poids};
 const T=S.map(([n,t])=>[K.map(z=>f[z](t)),n]);if(T.length>1)T.push([K.map((_,i)=>T.reduce((s,y)=>s+y[0][i],0)),'total']);const w=K.length>1||T.length>1?Math.max(...T.flatMap(y=>y[0].map(z=>String(z).length)),x!==null&&!r.length?7:1):1;return T.map(([v,n])=>v.map(z=>String(z).padStart(w)).join(' ')+(n?' '+n:'')+'\n').join('')},
sort(E,A,x,e){const[o,r]=opts('sort',A,'rnuf','kt');let l=sources(E,'sort',r,x,e).flatMap(y=>lignes(y[1]));const k=o.k?parseInt(o.k):0,c=s=>{if(!k)return s;const P=o.t?s.split(o.t):s.trim().split(/\s+/);return P.slice(k-1).join(o.t||' ')},num=s=>parseFloat((c(s).match(/^\s*-?\d*\.?\d+/)||['0'])[0]),g=s=>o.f?c(s).toUpperCase():c(s),cmp=(a,b)=>a<b?-1:a>b?1:0;
 const d=(a,b)=>o.n?num(a)-num(b):cmp(g(a),g(b));l.sort((a,b)=>(o.r?-1:1)*(d(a,b)||(o.u?0:cmp(a,b))));if(o.u)l=l.filter((s,i)=>!i||d(s,l[i-1])!==0);return texte(l)},
uniq(E,A,x,e){const[o,r]=opts('uniq',A,'cdu'),G=[];for(const l of lignes(sources(E,'uniq',r.slice(0,1),x,e).map(y=>y[1]).join('')))G.length&&G[G.length-1][0]===l?G[G.length-1][1]++:G.push([l,1]);return texte(G.filter(g=>o.d?g[1]>1:o.u?g[1]===1:true).map(([l,n])=>o.c?String(n).padStart(7)+' '+l:l))},
grep(E,A,x,e){const[o,r]=opts('grep',A,'invcEwl');besoin('grep',r,1,'donne le mot à chercher, puis le fichier.');let[m,...F]=r;if(!F.length&&x===null)err('grep : donne aussi le fichier où chercher.');let re;const src=o.E?m:m.replace(/\\([()|{}+?])|([()|{}+?])/g,(_,a,b)=>a||'\\'+b);try{re=new RegExp(o.w?`(?<!\\w)(?:${src})(?!\\w)`:src,o.i?'iu':'u')}catch(z){try{re=new RegExp(src,o.i?'i':'')}catch(y){err('grep : ce motif est mal écrit.')}}
 const S=sources(E,'grep',F,x,e);return S.map(([n,t])=>{const p=S.length>1||F.length>1?n+':':'',l=lignes(t).map((s,i)=>[s,i+1]).filter(([s])=>re.test(s)!==!!o.v);return o.l?l.length?n+'\n':'':o.c?`${p}${l.length}\n`:l.map(([s,i])=>`${p}${o.n?i+':':''}${s}\n`).join('')}).join('')},
cut(E,A,x,e){const[o,r]=opts('cut',A,'s','dfc');if(!o.f&&!o.c)err('cut : précise des colonnes, par exemple -d: -f1, ou des caractères avec -c1.');const k=plages(o.f||o.c,'cut'),d=o.d||'\t';if([...d].length>1)err('cut : le séparateur est un seul caractère.');return texte(sources(E,'cut',r,x,e).flatMap(y=>lignes(y[1])).map(l=>o.c?[...l].filter((_,i)=>k(i+1)).join(''):l.includes(d)?l.split(d).filter((_,i)=>k(i+1)).join(d):l))},
tr(E,A,x){const[o,r]=opts('tr',A,'ds');if(x===null)err('tr lit ce qui arrive par un tube : cat fichier | tr a-z A-Z');besoin('tr',r,o.d||o.s?1:2,'donne ce qu’il faut remplacer, puis par quoi.');const a=ens(r[0]),b=r[1]?ens(r[1]):[];if(o.d)return[...x].filter(c=>!a.includes(c)).join('');let s=[...x];if(b.length)s=s.map(c=>{const i=a.lastIndexOf(c);return i<0?c:b[Math.min(i,b.length-1)]});if(o.s){const z=b.length?b:a;s=s.filter((c,i)=>!(i&&c===s[i-1]&&z.includes(c)))}return s.join('')},
find(E,A,_,e){const D=[];while(A.length&&!/^[-!(]/.test(A[0]))D.push(A.shift());const T=[];let non=false;while(A.length){const a=A.shift(),v=()=>{if(!A.length)err(`find : ${a} attend une valeur.`);return A.shift()};let t;
  if(a==='-print'||a==='-a')continue;if(a==='!'){non=!non;continue}
  if(a==='-name'||a==='-iname'){const m=v(),r=motif(a==='-iname'?m.toLowerCase():m);t=p=>r.test(a==='-iname'?nomde(p).toLowerCase():nomde(p))}
  else if(a==='-type'){const k=v();if(!'fd'.includes(k))err('find : -type f pour les fichiers, -type d pour les dossiers.');t=p=>dossier(E,p)===(k==='d')}
  else if(a==='-empty')t=p=>dossier(E,p)?!enfants(E,p).length:E.f.get(p)==='';
  else if(a==='-size'){const m=v().match(/^([+-]?)(\d+)([ckb]?)$/);if(!m)err('find : écris par exemple -size +100c, ou -size 0.');const u={c:1,k:1024,b:512,'':512}[m[3]];t=p=>{const s=Math.ceil((dossier(E,p)?4096:poids(E.f.get(p)))/u);return m[1]==='+'?s>+m[2]:m[1]==='-'?s<+m[2]:s===+m[2]}}
  else err(`find : ${a} n’est pas dans cet atelier.`);const n=non;non=false;T.push(p=>t(p)!==n)}
 return(D.length?D:['.']).map(d=>{const r=abs(E,d);if(!existe(E,r)){e.push(absent('find',d));return''}const l=[],va=p=>{if(T.every(t=>t(p)))l.push(p===r?d:d.replace(/\/$/,'')+p.slice(r==='/'?0:r.length));if(dossier(E,p))enfants(E,p).forEach(n=>va((p==='/'?'':p)+'/'+n))};va(r);return texte(l)}).join('')},
tree(E,A){const r=abs(E,A[0]||'.');if(!dossier(E,r))err(absent('tree',A[0]));return texte(arbre(E,r,A[0]||'.'))},
man(E,A){besoin('man',A,1,'donne le nom d’une commande, par exemple man ls.');if(!AIDE[A[0]])err(`Pas de page de manuel ici pour ${A[0]}.`);return`${A[0]} : ${AIDE[A[0]]}\n`},
ps(E,A){const t=A.join('').replace(/-/g,'');if(t&&!/^[aefux]+$/.test(t))err('ps : essaie ps, ou ps -ef pour tout voir.');const T=/e|a/.test(t),b=E.procs.find(p=>p.c==='bash'),L=tri2(T?E.procs:E.procs.filter(p=>b&&(p===b||p.ppid===b.pid)));return T||/f/.test(t)?'UID      PID   PPID  CMD\n'+L.map(p=>`${p.u.padEnd(6)}${String(p.pid).padStart(6)} ${String(p.ppid).padStart(6)}  ${p.c}\n`).join(''):'   PID  CMD\n'+L.map(p=>`${String(p.pid).padStart(6)}  ${p.c}\n`).join('')},
kill(E,A,_,e){A=A.filter(a=>!/^-(\d+|[A-Z]+)$/.test(a));besoin('kill',A,1,'donne le PID du processus à arrêter. ps te le montre.');for(const a of A){const p=E.procs.find(x=>String(x.pid)===a);if(!/^\d+$/.test(a))e.push(`kill: ${a} : il faut un numéro, le PID`);else if(!p)e.push(`kill: (${a}) aucun processus de ce type`);else if(p.u!==MOI)e.push(`kill: (${a}) opération non permise`);else if(p.c==='bash')e.push('kill: c’est ton propre shell, garde-le');else{E.procs=E.procs.filter(x=>x!==p);E.procs.forEach(x=>{if(x.ppid===p.pid)x.ppid=1})}}return''},
sleep(E,A){if(!/^\d+[smh]?$/.test(A[0]||''))err('sleep : donne une durée en secondes, par exemple sleep 60.');return''}};
C.more=C.less=C.cat;const tri2=l=>[...l].sort((a,b)=>a.pid-b.pid);
function arbre(E,r,t){const L=[t],va=(p,d)=>{const l=enfants(E,p).filter(n=>n[0]!=='.');l.forEach((n,i)=>{const q=(p==='/'?'':p)+'/'+n,f=i===l.length-1;L.push(d+(f?'└── ':'├── ')+n+(dossier(E,q)?'/':''));if(dossier(E,q))va(q,d+(f?'    ':'│   '))})};va(r,'');return L}
function deplace(E,cmd,A,e){const[o,r]=opts(cmd,A,cmd==='cp'?'rRpai':'fi');besoin(cmd,r,2,'il faut une source et une destination.');const b=r.pop(),B=abs(E,b);if(r.length>1&&!dossier(E,B))err(`${cmd} : avec plusieurs sources, la destination doit être un dossier qui existe.`);
 for(const a of r){const p=abs(E,a);if(!existe(E,p)){e.push(absent(cmd,a));continue}if(cmd==='cp'&&dossier(E,p)&&!(o.r||o.R||o.a)){e.push(`cp: ${a} : c'est un dossier (il faut -r)`);continue}
  const q=dossier(E,B)?(B==='/'?'':B)+'/'+nomde(p):B;if(q===p){e.push(`${cmd}: ${a} et la destination sont le même fichier`);continue}if(dossier(E,p)&&(q+'/').startsWith(p+'/')){e.push(`${cmd}: impossible de mettre ${a} dans lui-même`);continue}
  if(b.endsWith('/')&&!existe(E,B)&&!dossier(E,p)){e.push(absent(cmd,b));continue}
  if(existe(E,q)&&dossier(E,q)!==dossier(E,p)){e.push(`${cmd}: ${nomde(q)} existe déjà, et n'est pas du même type`);continue}if(cmd==='mv'&&dossier(E,q)&&enfants(E,q).length){e.push(`mv: ${nomde(q)} existe déjà et n'est pas vide`);continue}
  if(!parent(E,cmd,b,q,e)||cmd==='mv'&&!parent(E,cmd,a,p,e))continue;if(cmd==='mv'&&(E.ou===p||E.ou.startsWith(p+'/')))E.ou=q+E.ou.slice(p.length);
  sous(E,p).map(x=>[x,E.f.get(x),E.t.get(x)]).forEach(([x,v,t])=>{if(cmd==='mv')E.f.delete(x);const y=q+x.slice(p.length);if(cmd==='cp')pose(E,y,v);else{E.f.set(y,v);E.t.set(y,t)}})}return''}
function bout(E,cmd,A,x,e){A=A.map((a,i)=>/^-\d+$/.test(a)&&A[i-1]!=='-n'?'-n'+a.slice(1):a);const[o,r]=opts(cmd,A,'q','n'),n=o.n??'10';if(!/^[+-]?\d+$/.test(n))err(`${cmd} : -n attend un nombre de lignes.`);const S=sources(E,cmd,r,x,e),k=Math.abs(+n);
 return S.map(([a,t],i)=>{const l=lignes(t);return(S.length>1&&!o.q?(i?'\n':'')+`==> ${a} <==\n`:'')+texte(cmd==='head'?n[0]==='-'?l.slice(0,Math.max(0,l.length-k)):l.slice(0,k):n[0]==='+'?l.slice(Math.max(0,k-1)):k?l.slice(-k):[])}).join('')}
// ---------- exécuter une ligne : listes ; && || , tubes, redirections
function ligne(E,s){const e=[];let out='';try{const J=jetons(E,s);let i=0,ok=true,saute=false;
 while(i<J.length){const T=[];for(;;){const c={m:[],r:[]};while(i<J.length&&(J[i].mot!=null||['>','>>','<'].includes(J[i].op))){if(J[i].mot!=null)c.m.push(J[i++].mot);else{const o=J[i++].op;if(!J[i]||J[i].mot==null)err(`Il manque un nom de fichier après ${o}`);c.r.push([o,J[i++].mot])}}
   if(!c.m.length&&!c.r.length)err(J[i]?`Il manque une commande avant ${J[i].op}`:'Il manque une commande à la fin de la ligne.');T.push(c);if(J[i]&&J[i].op==='|'){i++;continue}break}
  const fond=J[i]&&J[i].op==='&';if(!saute){const n=e.length;let x=null;E.rate=false;T.forEach((c,k)=>{const W=c.m.flatMap(accolades).flatMap(m=>noms(E,m)),der=k===T.length-1;let vers=null;for(const[o,f]of c.r){const N=accolades(f).flatMap(m=>noms(E,m)),p=abs(E,N[0]);if(N.length>1)err(`bash: ${montre(f)} : redirection ambiguë, un seul fichier à la fois`);if(o!=='<'&&N[0].endsWith('/')&&!existe(E,p))err(`bash: ${N[0]} : c'est un dossier`);if(o==='<'){if(!existe(E,p))err(absent('bash',N[0]));if(dossier(E,p))err(`bash: ${N[0]} : c'est un dossier`);x=E.f.get(p)}else{if(dossier(E,p))err(`bash: ${N[0]} : c'est un dossier`);const z=[];if(!parent(E,'bash',N[0],p,z))err(z[0]);if(o==='>'||!existe(E,p))pose(E,p,'');vers=p}}
    const[cmd,...A]=W;let r='';if(cmd!==undefined){if(fond){if(!C[cmd]&&!cmd.startsWith('./'))inconnue(cmd);const b=E.procs.find(p=>p.c==='bash');E.procs.push({pid:++E.pid,ppid:b?b.pid:1,u:MOI,c:W.join(' ')});e.push(`[1] ${E.pid}`);r=''}
     else if(!Object.hasOwn(C,cmd))inconnue(cmd);else{E.rate=false;r=C[cmd](E,A,x,e,!der||vers!==null);if(cmd==='grep'&&!r.trim())E.rate=true}}
    if(vers!==null){pose(E,vers,E.f.get(vers)+r);r=''}x=r});out+=x;ok=(e.length===n&&!E.rate)||fond}
  const o=J[i]&&J[i].op;if(!o)break;i++;if(o==='&&'||o==='||'){if(!J[i])err(`Il manque une commande après ${o}`);saute=o==='&&'?!ok:ok}else saute=false}
 }catch(z){if(!(z instanceof Erreur))throw z;e.push(z.message)}return{cmd:s,out,err:e.join('\n')}}
const inconnue=c=>err(AILLEURS.has(c)?`${c} existe sur un vrai Linux, mais pas dans cet atelier.`:`${c} : commande introuvable${c!==c.toLowerCase()&&AIDE[c.toLowerCase()]?`. Linux fait la différence entre majuscules et minuscules : essaie ${c.toLowerCase()}`:''}`);
function jouer(E,t){return t.split('\n').filter(l=>l.trim()).map(l=>{const ou=E.ou,avant=copie(E),r=ligne(E,l);r.ou=ou;r.avant=avant;return r})}
// ---------- corriger : l'état final si la solution change quelque chose, sinon l'affichage, sinon l'endroit où l'on arrive
const court=p=>p.startsWith(MAISON+'/')?p.slice(MAISON.length+1):p===MAISON?'~':p,etat=E=>JSON.stringify(tri([...E.f.keys()]).map(k=>[k,E.f.get(k)])),pro=E=>JSON.stringify(tri(E.procs.map(p=>p.c)));
function norme(r,ref){const c=ref.cmd.trim(),simple=!c.includes('|');let t=r.out.trim();if(simple&&/^find\b/.test(c))return tri(t.split('\n').map(x=>abs({ou:r.ou},x))).join(' ');if(simple&&/^ls\b/.test(c)&&!/ -\w*l/.test(c))return t.split(/\s+/).map(x=>nomde(x.replace(/\/$/,''))).join(' ');return t.replace(/[ \t]+/g,' ').replace(/ ?\n ?/g,'\n')}
function corriger(script,rep,sol){const S=base(script),A=base(script),R=base(script),a=jouer(A,rep),r=jouer(R,sol);const derniere=a[a.length-1];if(!a.length)return{ok:false,m:'Écris une commande.'};
 if(etat(R)!==etat(S)||pro(R)!==pro(S)){if(etat(A)===etat(R)&&pro(A)===pro(R))return{ok:true,m:''};
  for(const p of tri([...R.f.keys()]))if(!existe(A,p))return{ok:false,m:`Il manque « ${court(p)} ».`};
  for(const p of tri([...A.f.keys()]))if(!existe(R,p))return{ok:false,m:existe(S,p)?`« ${court(p)} » est encore là.`:`« ${court(p)} » est en trop.`};
  for(const p of tri([...R.f.keys()]))if(A.f.get(p)!==R.f.get(p))return{ok:false,m:dossier(A,p)!==dossier(R,p)?`« ${court(p)} » n’est pas du bon type : fichier ou dossier ?`:`« ${court(p)} » n’a pas le bon contenu.`};
  return{ok:false,m:'Les processus ne sont pas encore ceux attendus.'}}
 const w=r[r.length-1];if(w.out.trim()){const V=script.split('\n').map(l=>{const[c,v]=l.split(' = ');if(v==null)return l;const x=v.split('¦');return c+' = '+[...x.slice(1),x[0],x[0]].join('¦')}).join('\n'),a2=jouer(base(V),rep),w2=jouer(base(V),sol).pop();
  const k=a.findIndex((x,i)=>x.out.trim()&&norme(x,w)===norme(w,w)&&norme(a2[i],w2)===norme(w2,w2));if(k>=0)return{ok:true,m:''};
  return{ok:false,m:a.some(x=>x.out.trim()&&norme(x,w)===norme(w,w))?'C’est le bon affichage, mais il doit venir du fichier.':derniere.err&&!derniere.out?'Cette commande n’a pas marché.':'Ce n’est pas encore l’affichage demandé.'}}
 return A.ou===R.ou?{ok:true,m:''}:{ok:false,m:`Tu es dans ${A.ou}, ce n’est pas encore le bon endroit.`}}
return{base,copie,ligne,jouer,corriger,arbre,abs,court,aide:AIDE,maison:MAISON,Erreur}})();
if(typeof module!=='undefined')module.exports=Linux;
