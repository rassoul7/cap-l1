// Atelier web : HTML, CSS et JavaScript. Le code de l'élève tourne dans un cadre isolé (sandbox sans same-origin, CSP sans réseau) :
// il ne voit ni le site, ni le compte. Les boucles trop longues sont arrêtées, et les erreurs sont dites en français.
const Web=(()=>{
const SEULES='area,br,col,hr,img,input,link,meta,source,wbr'.split(','),BALISES=new Set((SEULES+',html,head,title,body,style,script,h1,h2,h3,h4,h5,h6,p,strong,em,b,i,u,small,mark,span,div,a,ul,ol,li,dl,dt,dd,table,thead,tbody,tfoot,tr,th,td,caption,colgroup,header,nav,main,section,article,aside,footer,figure,figcaption,form,label,select,option,optgroup,textarea,button,fieldset,legend,blockquote,pre,code,sub,sup,time,video,audio,iframe,abbr,address,details,summary,datalist,output,progress,del,ins,q,cite,kbd').split(','));
// ---------- relire le HTML : la première erreur, en une phrase, ou ''
function html(s){s=s.replace(/<!--[\s\S]*?(-->|$)/g,'').replace(/<!doctype[^>]*>/i,'');const pile=[],R=/<(\/?)([a-zA-Z][\w-]*)/g;let m;
 while(m=R.exec(s)){const n=m[2].toLowerCase(),ouvre=`<${m[1]}${n}>`;let i=R.lastIndex,g='',deb=0;
  for(;i<s.length;i++){const c=s[i];if(g){if(c===g)g='';else if(c==='<'||c==='\n')return`Un guillemet n’est pas fermé dans la balise ${ouvre}.`}else if(c==='"'||c==="'"){g=c;deb=i}else if(c==='>')break;else if(c==='<')return`Il manque le > de la balise ${ouvre}.`}
  if(i>=s.length)return g?`Un guillemet n’est pas fermé dans la balise ${ouvre}.`:`Il manque le > de la balise ${ouvre}.`;
  R.lastIndex=i+1;if(!BALISES.has(n))return`La balise <${n}> n’existe pas. Vérifie son orthographe.`;
  if(m[1]){if(SEULES.includes(n))return`<${n}> se ferme toute seule : enlève </${n}>.`;const h=pile[pile.length-1];if(h===n)pile.pop();else if(pile.includes(n))return`Ferme d’abord <${h}> avant d’écrire </${n}>.`;else return`</${n}> ferme une balise qui n’est pas ouverte.`}
  else if(!SEULES.includes(n)){pile.push(n);if(n==='script'||n==='style'){const f=s.toLowerCase().indexOf('</'+n,R.lastIndex);if(f>=0)R.lastIndex=f}}}
 return pile.length?`La balise <${pile[pile.length-1]}> n’est pas fermée : il manque </${pile[pile.length-1]}>.`:''}
// ---------- relire le CSS
const court=t=>{t=t.trim().replace(/\s+/g,' ');return t.length>32?t.slice(0,30)+'…':t};
function css(s){s=s.replace(/\/\*[\s\S]*?(\*\/|$)/g,x=>x.replace(/[^\n]/g,' '));let i=0;
 while(i<s.length){const a=s.indexOf('{',i),av=s.slice(i,a<0?s.length:a);
  if(av.includes('}'))return'Il y a une accolade } de trop.';
  if(a<0)return av.trim()?`« ${court(av)} » : il manque les accolades { }.`:'';
  if(!av.trim())return'Il manque le sélecteur devant l’accolade {.';
  let n=1,j=a+1;for(;j<s.length&&n;j++)n+=s[j]==='{'?1:s[j]==='}'?-1:0;const d=s.slice(a+1,n?s.length:j-1),sel=av.trim();i=j;
  if(sel[0]==='@'){if(n)return`Il manque une accolade } à la fin de « ${court(sel)} ».`;if(/^@media/.test(sel)){const e=css(d);if(e)return e}continue}
  if(n||d.includes('{'))return`Il manque une accolade } à la fin de « ${court(sel)} ».`;
  try{document.createDocumentFragment().querySelector(sel)}catch(e){return`Le sélecteur « ${court(sel)} » n’est pas correct.`}
  for(const x of d.split(';')){if(!x.trim())continue;const m=x.trim().match(/^(--[\w-]+|[a-zA-Z-]+)\s*:\s*([\s\S]*)$/);if(!m)return`« ${court(x)} » : il faut écrire propriété, deux-points, valeur.`;
   const v=m[2].replace(/\s*!important$/,'').trim();if(/\n[\s\S]*:/.test(m[2]))return`Il manque un point-virgule après « ${court(x.trim().split('\n')[0])} ».`;if(!v)return`La propriété « ${m[1]} » n’a pas de valeur.`;
   if(m[1].startsWith('--'))continue;if(!CSS.supports(m[1],'inherit'))return`La propriété « ${m[1]} » n’existe pas.`;if(!CSS.supports(m[1],v))return/\d\s+(px|rem|em|%)/.test(v)?`« ${court(v)} » : pas d’espace entre le nombre et l’unité.`:`La valeur « ${court(v)} » ne va pas avec « ${m[1]} ».`}}
 return''}
// ---------- JavaScript : masque les textes, commentaires et expressions régulières (même longueur), pour ne toucher qu'au code
function masque(s,garde){let o='',i=0;const vide=x=>x.replace(/[^\n]/g,' ');
 const gab=k=>{for(k++;k<s.length&&s[k]!=='`';k++){if(s[k]==='\\')k++;else if(s[k]==='$'&&s[k+1]==='{'){let n=1;for(k+=2;k<s.length&&n;k++){if(s[k]==='`')k=gab(k)-1;else n+=s[k]==='{'?1:s[k]==='}'?-1:0}k--}}return k+1};
 while(i<s.length){const c=s[i],d=s[i+1];let j=i,com=false;
  if(c==='/'&&d==='/'){j=s.indexOf('\n',i);if(j<0)j=s.length;com=true}
  else if(c==='/'&&d==='*'){j=s.indexOf('*/',i+2);j=j<0?s.length:j+2;com=true}
  else if(c==='"'||c==="'"){for(j=i+1;j<s.length&&s[j]!==c&&s[j]!=='\n';j++)if(s[j]==='\\')j++;j++}
  else if(c==='`')j=gab(i);
  else if(c==='/'&&/(^|[(,=:[!&|?{};\n]|\breturn)\s*$/.test(o)){let k=false;for(j=i+1;j<s.length&&s[j]!=='\n'&&(k||s[j]!=='/');j++){if(s[j]==='\\')j++;else if(s[j]==='[')k=true;else if(s[j]===']')k=false}j++}
  if(j>i){const x=s.slice(i,j);o+=garde&&!com?x:vide(x);i=Math.min(j,s.length)}else{o+=c;i++}}
 return o}
const fin=(m,i)=>{let n=0;for(;i<m.length;i++){if('([{'.includes(m[i]))n++;else if(')]}'.includes(m[i])&&!--n)return i}return-1};
// chaque tour de boucle passe par __g : au-delà d'une seconde et demie, on arrête
function borne(s){const m=masque(s),P=[];for(const x of m.matchAll(/(?<![.\w$])(while|for)\s*\(/g)){const a=x.index+x[0].length,b=fin(m,a-1);if(b<0)continue;
  if(x[1]==='while'){if(m.slice(a,b).trim())P.push([a,'__g()&&('],[b,')']);continue}
  const pv=[];let n=0,of=-1;for(let i=a;i<b;i++){if('([{'.includes(m[i]))n++;else if(')]}'.includes(m[i]))n--;else if(!n){if(m[i]===';')pv.push(i);if(of<0&&/^\sof\s/.test(m.slice(i,i+4)))of=i+4}}
  if(pv.length===2)m.slice(pv[0]+1,pv[1]).trim()?P.push([pv[0]+1,'__g()&&('],[pv[1],')']):P.push([pv[1],'__g()']);else if(of>0)P.push([of,'__o('],[b,')'])}
 return P.map((p,k)=>[...p,k]).sort((p,q)=>q[0]-p[0]||q[2]-p[2]).reduce((t,[i,x])=>t.slice(0,i)+x+t.slice(i),s)}
// ---------- les erreurs du navigateur, en français
function erreur(t){t=t.replace(/^Uncaught (\w+: )?/,'').replace(/^(\w*Error: )+/,'');let m;const nom=x=>`« ${x} »`;
 if(/^BOUCLE/.test(t))return'Ta boucle ne s’arrête jamais. Vérifie sa condition, et ce qui change à chaque tour.';
 if(m=t.match(/^(\S+) is not defined|variable: (\S+)$/))return`${nom(m[1]||m[2])} n’existe pas. Vérifie l’orthographe, les majuscules, ou les guillemets oubliés.`;
 if(/constant variable|invalid assignment to const|readonly property/.test(t))return'Une constante (const) ne change pas. Prends let si la valeur doit changer.';
 if(m=t.match(/Cannot (?:read|set) properties of (null|undefined) \((?:reading|setting) '(.+?)'\)/))return m[1]==='null'?`Tu demandes ${nom(m[2])} à un élément introuvable. Vérifie ton sélecteur.`:`Tu demandes ${nom(m[2])} à une valeur qui n’existe pas (undefined).`;
 if(m=t.match(/^(\S+) is not a function/))return`${nom(m[1])} n’est pas une fonction. Vérifie l’orthographe et les majuscules.`;
 if(m=t.match(/Identifier '(.+?)' has already been declared|redeclaration of \w+ (\S+)/))return`${nom(m[1]||m[2])} est déjà déclarée. Pour changer sa valeur, n’écris ni let ni const.`;
 if(m=t.match(/Cannot access '(.+?)' before init/))return`Tu utilises ${nom(m[1])} avant sa ligne de déclaration.`;
 if(/Missing initializer in const/.test(t))return'Une constante reçoit sa valeur tout de suite : const x = 5;';
 if(/Unexpected end of input/.test(t))return'Le code s’arrête trop tôt : il manque sûrement une accolade } ou une parenthèse ).';
 if(/missing \) after argument/.test(t))return'Il manque une parenthèse ), ou une virgule entre deux valeurs.';
 if(/Unterminated template/.test(t))return'Un accent grave ` n’est pas fermé.';
 if(/Invalid or unexpected token/.test(t))return'Un guillemet n’est pas fermé, ou un caractère est mal placé.';
 if(m=t.match(/Unexpected token '(.+?)'/))return`${nom(m[1])} n’est pas à sa place. Regarde juste avant.`;
 if(m=t.match(/Unexpected (?:identifier|string|number)(?: '(.+?)')?/))return`${m[1]?nom(m[1]):'Un mot'} n’est pas à sa place. Il manque peut-être un signe juste avant.`;
 if(/call stack|too much recursion/.test(t))return'Ta fonction s’appelle elle-même sans fin.';
 return'Le navigateur dit : '+t}
// ---------- ce qui tourne dans le cadre, avant le code de l'élève. Écrit sur une seule ligne pour garder les bons numéros de ligne.
const cadre=function(cle,src,off,tests){const P=parent,A=[...''],S=[],poste=P.postMessage.bind(P),env=(t,o)=>poste({capweb:cle,t,...o},'*');
 const f=(x,z)=>{if(typeof x==='string')return z?JSON.stringify(x):x;if(typeof x==='function')return'[fonction]';if(x instanceof Element)return'<'+x.tagName.toLowerCase()+'>';if(x===null||typeof x!=='object')return Object.is(x,-0)?'0':String(x);if(z>3)return'…';const n=(z||0)+1;if(x instanceof Error)return String(x);if(Array.isArray(x)||x instanceof NodeList)return'['+[...x].slice(0,60).map(y=>f(y,n)).join(', ')+']';return'{'+Object.entries(x).slice(0,40).map(([k,y])=>k+': '+f(y,n)).join(', ')+'}'};
 const dis=(g,a)=>{if(S.length>=200)return;const x=a.map(y=>f(y,0)).join(' ');S.push(x);env('dit',{x:S.length===200?'… (trop de lignes, on s’arrête là)':x,g})};
 console.log=console.info=(...a)=>dis('',a);console.warn=console.error=(...a)=>dis('ko',a);console.table=t=>[].concat(t).forEach(l=>dis('',[l]));console.clear=()=>{};
 window.alert=x=>dis('alerte',['alert : '+f(x,0)]);window.confirm=x=>{dis('alerte',['confirm : '+f(x,0)]);return true};window.prompt=x=>{dis('alerte',['prompt : '+f(x,0)]);return null};
 let n=0,t0=0;const g=()=>{if(!t0){t0=performance.now();setTimeout(()=>{t0=n=0},0)}if(++n%500===0&&performance.now()-t0>1500)throw new Error('BOUCLE');return true};
 Object.defineProperty(window,'__g',{value:g});Object.defineProperty(window,'__o',{value:function*(l){for(const x of l){g();yield x}}});
 let err=null;addEventListener('error',e=>{if(!e.message)return;const o={m:e.message,l:e.lineno-off};if(!err)err=o;env('erreur',o);e.preventDefault()},true);
 addEventListener('unhandledrejection',e=>{const o={m:String(e.reason),l:0};if(!err)err=o;env('erreur',o);e.preventDefault()});
 const haut=()=>env('haut',{h:document.documentElement.scrollHeight,c:document.body?document.body.getBoundingClientRect().bottom+(parseFloat(getComputedStyle(document.body).marginBottom)||0):0,titre:document.title});
 addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(a&&!e.defaultPrevented){e.preventDefault();const u=a.getAttribute('href');if(u[0]==='#'){const c=document.getElementById(u.slice(1));if(c)c.scrollIntoView()}else env('lien',{u})}setTimeout(haut,30)});
 addEventListener('submit',e=>{if(!e.defaultPrevented){e.preventDefault();env('envoi',{})}setTimeout(haut,30)});addEventListener('input',()=>setTimeout(haut,30));
 const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],css=(e,p)=>{e=typeof e==='string'?$(e):e;return e?getComputedStyle(e).getPropertyValue(p):''};
 const net=s=>s.replace(/\s+/g,' ').replace(/\s*([>,+~])\s*/g,'$1').trim(),regle=(s,p)=>{let v='';const va=l=>{for(const r of l){if(r.selectorText&&r.selectorText.split(',').some(x=>net(x)===net(s)))v=r.style.getPropertyValue(p)||v;if(r.media&&matchMedia(r.media.mediaText).matches)va(r.cssRules)}};for(const f of document.styleSheets)va(f.cssRules);return v.trim()};
 const boite=e=>(typeof e==='string'?$(e):e).getBoundingClientRect(),txt=e=>{e=typeof e==='string'?$(e):e;return e?e.textContent.replace(/\s+/g,' ').trim():''};
 addEventListener('load',()=>setTimeout(()=>{haut();if(tests){let k=-1,m='';const L=tests($,$$,css,S,src,regle,boite,txt);for(let i=0;i<L.length;i++){let ok=false;try{ok=!!L[i]()}catch(e){m=String(e&&e.message)}if(!ok){k=i;break}}env('note',{k,err,m,S})}},20))};
// ---------- la page complète
const doc=(c,src,cle,tests)=>{const N=cle,js=c.web==='js',ech=s=>s.replace(/<\/(script)/gi,'<\\/$1').replace(/<!--/g,'<\\!--'),
  T=tests?`($,$$,css,S,code,regle,boite,txt)=>[${tests.map(([v])=>`()=>(${v})`).join(',')}]`:'null',
  A=o=>`<!DOCTYPE html><meta http-equiv="Content-Security-Policy" content="default-src 'none';style-src 'unsafe-inline';img-src data:;script-src 'nonce-${N}';form-action 'none';base-uri 'none'"><script nonce="${N}">(${String(cadre).replace(/\n\s*/g,' ')})(${JSON.stringify(cle)},${JSON.stringify(nu(src,c.web)).replace(/</g,'\\u003c')},${o},${ech(T)})<\/script>`;
 if(c.web==='html')return A(0)+src;
 if(!js)return A(0)+(c.html||'')+`<style>${src.replace(/<\/style/gi,'')}</style>`;
 const p=(c.html||'')+`<script nonce="${N}">`;return A(p.split('\n').length-1)+p+ech(borne(src))+'\n<\/script>'};
const nu=(s,l)=>l==='html'?s.replace(/<!--[\s\S]*?-->/g,''):l==='css'?s.replace(/\/\*[\s\S]*?\*\//g,' '):masque(s,true);
const relire=(c,s)=>c.web==='html'?html(s):c.web==='css'?css(s):'';
const hasard=()=>[...crypto.getRandomValues(new Uint8Array(12))].map(x=>x.toString(16).padStart(2,'0')).join('');
function ouvre(c,src,tests,recoit,attr={}){const cle=hasard(),f=h('iframe',{sandbox:'allow-scripts allow-forms',title:'Aperçu de la page',...attr}),ec=e=>{if(!f.isConnected&&f.pose){removeEventListener('message',ec);return}if(e.source===f.contentWindow&&e.data&&e.data.capweb===cle)recoit(e.data,f)};addEventListener('message',ec);f.srcdoc=doc(c,src,cle,tests);f.fin=()=>{removeEventListener('message',ec);f.remove()};return f}
// ---------- corriger : une page cachée par largeur d'écran, puis la première vérification ratée
// c.varie = [nom, valeurs] : la même correction, avec plusieurs valeurs de départ. n = nombre de vérifications réussies
async function corriger(c,src){const e=relire(c,src);if(e)return{ok:false,m:e,n:0};let n=0;const passe=async(src,av)=>{const L=[...new Set(c.v.map(v=>v[2]||800))];n=0;
 for(const l of L){const T=c.v.filter(v=>(v[2]||800)===l),r=await new Promise(ok=>{const z=h('div',{class:'horscadre','aria-hidden':'true'}),t=setTimeout(()=>{f.fin();z.remove();ok(null)},6000),f=ouvre(c,src,T,d=>{if(d.t!=='note')return;clearTimeout(t);f.fin();z.remove();ok(d)},{tabindex:'-1',style:`width:${l}px;height:600px`});z.append(f);document.body.append(z);f.pose=true});
  if(!r)return{ok:false,n:0,m:'La page n’a pas répondu. Vérifie qu’aucune balise ne reste ouverte.'};
  if(r.err)return{ok:false,n:0,m:av+(r.err.l>0?`Ligne ${r.err.l} : `:'')+erreur(r.err.m)};if(r.k>=0)return{ok:false,n:n+r.k,m:av+T[r.k][1]};n+=T.length}
 return{ok:true,n}};
 const r=await passe(src,'');if(!r.ok||!c.varie)return r;const[nom,vals]=c.varie,R=new RegExp(`\\b(const|let)\\s+${nom}\\s*=\\s*[^;\\n]+`);if(!R.test(src))return{ok:false,n:0,m:`Garde la ligne qui donne sa valeur à ${nom}.`};
 for(const x of vals){const q=await passe(src.replace(R,`$1 ${nom} = ${x}`),`Avec ${nom} = ${x} : `);if(!q.ok)return q}
 return r}
return{html,css,masque,borne,erreur,relire,ouvre,corriger}})();
// ---------- l'atelier : le code en haut, la page ou la console en dessous
function atelierWeb(w,c,cle,reussi){const K='capl1:code:'+cle,js=c.web==='js',vue=!js||!!c.html;let indice=0,rates=0,cours=null,attente=0,large=0,tour=0;
 const NOM={html:'Ton HTML',css:'Ton CSS',js:'Ton JavaScript'}[c.web],ta=h('textarea',{class:'code',spellcheck:'false',autocapitalize:'none',autocomplete:'off',autocorrect:'off','aria-label':NOM}),d=dit(),bar=h('div',{class:'rang'}),plus=h('div',{class:'rang'}),ind=h('ul',{class:'indices'}),touches=h('div',{class:'touches'});
 const onglet=h('span',{}),zone=h('div',{class:'page'}),nav=h('div',{class:'navig'},h('p',{'aria-hidden':'true'},onglet),zone),term=h('div',{class:'term',role:'log','aria-live':'polite','aria-label':'Console'});
 const taille=()=>{ta.rows=Math.max(3,ta.value.split('\n').length+1)};ta.value=range(K,null)??c.src;taille();
 const insere=t=>{const p=t.indexOf('▮');ta.setRangeText(t.replace('▮',''),ta.selectionStart,ta.selectionEnd,'end');if(p>=0)ta.selectionStart=ta.selectionEnd=ta.selectionEnd-(t.length-1-p);ta.focus();ta.dispatchEvent(new Event('input',{bubbles:true}))};
 ({html:['<▮>','</▮>','"▮"','=','/'],css:['{ ▮ }',':',';','.','#','-'],js:['(▮)','{ ▮ }','[▮]','"▮"','`▮`','${▮}','===','=>',';']})[c.web].forEach(t=>touches.append(h('button',{type:'button',onpointerdown:e=>e.preventDefault(),onclick:()=>insere(t)},t.replace('▮',''))));
 const recoit=(x,f)=>{if(f!==cours&&f!==cours?.suivant)return;
  if(x.t==='haut'){onglet.textContent=x.titre||'Aperçu';if(f.neuf){f.neuf=false;$$('iframe',zone).forEach(y=>{if(y!==f)y.fin()});f.classList.remove('attend')}const H=Math.min(460,Math.max(60,Math.ceil(f.vu?x.c:Math.max(x.h,x.c))));f.vu=true;f.H=H;pose(f)}
  else if(x.t==='dit'){term.hidden=false;term.append(h('div',{class:x.g==='ko'?'refus':x.g==='alerte'?'alerte':null},x.x));term.scrollTop=term.scrollHeight}
  else if(x.t==='erreur'){dire(d,(x.l>0?`Ligne ${x.l} : `:'')+Web.erreur(x.m),'ko')}
  else if(x.t==='lien')dire(d,`Ce lien mène à « ${x.u} ». Ici, la page reste en place.`);
  else if(x.t==='envoi')dire(d,'Le formulaire est envoyé : sur un vrai site, la page se rechargerait.')};
 const pose=f=>{const k=large?Math.min(1,zone.clientWidth/large):1;f.style.cssText=large?`width:${large}px;height:${f.H/k}px;transform:scale(${k});transform-origin:0 0`:`height:${f.H}px`;zone.style.height=large?f.H+'px':''};
 function montre(){const f=Web.ouvre(c,ta.value,null,recoit);f.neuf=true;f.H=60;f.className='attend';if(large)f.style.width=large+'px';if(!vue)f.hidden=true;if(!vue)$$('iframe',zone).forEach(y=>y.fin());cours=f;zone.append(f);f.pose=true}
 const lance=()=>{dire(d,'');term.replaceChildren();term.hidden=true;montre()};
 const boutons=()=>bar.replaceChildren(...[c.v&&bouton('Vérifier',verifier,'fort'),js&&bouton('Exécuter',lance,c.v?'':'fort'),ta.value!==c.src&&bouton('Remettre au début',()=>{ta.value=c.src;garde(K,null);taille();lance();if(!vue)term.replaceChildren();boutons()})].filter(Boolean));
 async function verifier(){clearTimeout(attente);lance();const s=ta.value,n=++tour,v=await Web.corriger(c,s);if(n!==tour||s!==ta.value)return;
  if(!v.ok){rates++;dire(d,v.m,'ko');return aide()}
  dire(d,'Bravo, c’est exactement ça.','ok');if(reussi)return reussi();const f=range('capl1:reussis',[]);if(!f.includes(cle)){f.push(cle);garde('capl1:reussis',f);dispatchEvent(new Event('capl1'))}aide(true)}
 function aide(fini){const l=[];if(!fini&&c.indices&&indice<c.indices.length)l.push(bouton(indice?'Un autre indice':'Un indice',()=>{ind.append(h('li',{html:c.indices[indice++]}));aide()}));if(c.sol&&(fini||rates>1||c.indices&&indice>=c.indices.length))l.push(bouton(fini?'Comparer avec une solution':'Voir une solution',()=>{ind.append(h('li',{class:'sol'},h('pre',{},c.sol)));plus.replaceChildren()}));plus.replaceChildren(...l)}
 ta.addEventListener('input',()=>{taille();garde(K,ta.value);boutons();if(!js){clearTimeout(attente);attente=setTimeout(lance,350)}});
 ta.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){const a=ta.value.slice(0,ta.selectionStart),r=a.split('\n').pop().match(/^\s*/)[0]+(/[{[(]$/.test(a)?'  ':'');if(r){e.preventDefault();ta.setRangeText('\n'+r,ta.selectionStart,ta.selectionEnd,'end');ta.dispatchEvent(new Event('input',{bubbles:true}))}}});
 const ecrans=c.ecrans?h('div',{class:'ecrans'},rang(['Téléphone','Ordinateur'],i=>{large=i?900:360;montre()},0)):null;if(c.ecrans)large=360;
 boutons();if(c.sol)aide();term.hidden=true;
 w.append(...[c.titre&&titre(c.titre),c.consigne&&h('p',{html:c.consigne}),c.html&&h('details',{class:'dossiers'},h('summary',{},'Le HTML de la page'),h('pre',{},c.html)),ta,touches,bar,d,ecrans,vue?nav:h('div',{hidden:true},zone),term,ind,plus].filter(Boolean));
 // l'aperçu ne démarre que lorsque l'écran de la leçon s'affiche
 if(vue){const o=new IntersectionObserver(l=>{if(l.some(x=>x.isIntersecting)){o.disconnect();if(!cours)montre()}},{rootMargin:'400px'});o.observe(nav)}}
