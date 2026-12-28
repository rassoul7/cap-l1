// Barème et fusion des progrès. Le même fichier sert au site et au serveur (build.py le copie dans api/src/commun.js).
const BAREME={lecon:5,quiz:10,code:15,calcul:3,calculs:5};
const normal=p=>p.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const objet=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{},entier=(x,max)=>Number.isInteger(x)&&x>=0?Math.min(x,max):0;
// ne garde que ce qui existe vraiment sur le site
function propre(p,C){p=objet(p);const l={},x={},k={},L=objet(p.lecons),X=objet(p.calculs),K=objet(p.cartes);
 for(const[id,[n,q]]of Object.entries(C.l)){const e=objet(Object.hasOwn(L,id)?L[id]:0),f=[...new Set(Array.isArray(e.faits)?e.faits:[])].filter(i=>Number.isInteger(i)&&i>0&&i<=n).sort((a,b)=>a-b),s=Number.isInteger(e.score)?entier(e.score,q):null;if(f.length||s!=null)l[id]={faits:f,score:s}}
 for(const t of C.x){const n=Object.hasOwn(X,t)?entier(X[t],BAREME.calculs):0;if(n)x[t]=n}
 for(const[c,v]of Object.entries(K).slice(0,1500))if(/^[0-9a-z]{1,8}$/.test(c)&&Array.isArray(v))k[c]=[entier(v[0],5),entier(v[1],99999)];
 return{lecons:l,reussis:C.c.filter(c=>Array.isArray(p.reussis)&&p.reussis.includes(c)),calculs:x,cartes:k}}
// réunit deux progressions (deux téléphones) sans jamais rien perdre ; a et b sont déjà « propres »
function fusion(a,b,C){const l={},x={},k={...a.cartes};
 for(const id of Object.keys(C.l)){const p=a.lecons[id],q=b.lecons[id];if(p||q)l[id]={faits:[...(p?p.faits:[]),...(q?q.faits:[])],score:p&&q?(p.score==null?q.score:q.score==null?p.score:Math.max(p.score,q.score)):(p||q).score}}
 for(const t of C.x)x[t]=Math.max(a.calculs[t]||0,b.calculs[t]||0);
 for(const[c,v]of Object.entries(b.cartes))if(!k[c]||v[1]>k[c][1]||v[1]===k[c][1]&&v[0]>k[c][0])k[c]=v;
 return propre({lecons:l,reussis:[...a.reussis,...b.reussis],calculs:x,cartes:k},C)}
// points de chaque réussite : { élément : points }
function gains(p,C){const g={};
 for(const[id,e]of Object.entries(p.lecons)){const[n,q]=C.l[id];if(e.faits.length>=n)g['l:'+id]=BAREME.lecon;if(e.score)g['q:'+id]=Math.round(BAREME.quiz*e.score/q)}
 for(const c of p.reussis)g['c:'+c]=BAREME.code;for(const[t,n]of Object.entries(p.calculs))g['x:'+t]=BAREME.calcul*n;return g}
const somme=g=>Object.values(g).reduce((s,x)=>s+x,0);

// Seuls ces noms sont comptés dans les mesures (web/mesures.js) ; le serveur refuse les autres.
const BOUTONS=["Continuer","Précédent","Vérifier","Pas à pas","Sommaire","Commencer","Version PDF","Accueil","Exécuter","Tout exécuter","Un indice","Retour au plan","S'entraîner sur cette matière","S'entraîner","Recommencer","Recommencer tout le quiz","Refaire seulement mes erreurs","Un autre exercice","Je savais","À revoir","Réessayer","Me déconnecter","Copier le code","C'est noté","Continuer sans compte","Créer un compte","Se connecter","Mot de passe oublié","Créer mon compte","Me connecter","Changer mon mot de passe","Supprimer mon compte","Supprimer définitivement","Enregistrer mes progrès","Reprendre un fichier","Tout effacer","Oui, tout effacer","Cette semaine","Depuis le début","Quiz mélangé","Cartes du jour","Exercices de calcul","Quiz final","Cartes à retourner","Envoyer","Entrer","Tout réparer","Lancer les envois"];
const CATA={"l":{"algo-1":[6,8],"algo-2":[7,8],"algo-3":[7,8],"algo-4":[7,8],"algo-5":[8,9],"algo-6":[7,8],"algo-7":[7,8],"maths-1":[8,8],"maths-2":[7,8],"maths-3":[8,8],"maths-4":[7,8],"maths-5":[8,8],"maths-6":[7,8],"maths-7":[7,9],"se-1":[7,8],"se-2":[7,8],"se-3":[7,8],"reseaux-1":[11,10],"reseaux-2":[14,10],"tr-algo-1":[7,8],"tr-algo-2":[8,9],"tr-algo-3":[8,9],"tr-analyse-1":[7,8],"tr-analyse-2":[7,8],"tr-analyse-3":[7,8],"tr-signal-1":[7,8],"tr-signal-2":[7,8],"tr-signal-3":[7,8],"tr-signal-4":[8,8],"tr-signal-5":[7,8],"tr-physique-1":[6,8],"tr-physique-2":[6,8],"tr-physique-3":[7,8],"tr-physique-4":[6,8],"tr-elec-1":[7,9],"tr-elec-2":[6,8],"tr-elec-3":[8,8],"tr-bd-1":[7,8],"tr-bd-2":[6,8],"inf-elec-1":[7,8],"inf-droit-1":[7,8],"inf-droit-2":[7,8],"inf-droit-3":[7,9],"inf-eco-1":[7,8]},"c":["capl1:algo-3/c3","capl1:algo-3/c5","capl1:algo-3/c6","capl1:algo-5/c1","capl1:algo-5/c4","capl1:algo-5/c6","capl1:algo-5/c7","capl1:algo-6/c2","capl1:algo-6/c3","capl1:algo-6/c5","capl1:algo-7/c2","capl1:algo-7/c3","capl1:tr-algo-1/c2","capl1:tr-algo-1/c6","capl1:tr-algo-2/c2","capl1:tr-algo-2/c4","capl1:tr-algo-3/c2","capl1:tr-algo-3/c4","capl1:tr-algo-3/c7"],"x":["duree","mos","paquets","delai","cables","switchs","double","symetrique","tau","taurl","comptes","scalaire","norme","coulomb","potentiel","condo","energiec","filb","laplace","hexa","sommebin","c2","expo","boole","cartesien","lnexp","db","periode","periodn","energie","transfo","dirac","conv","harmo","repli","debit","tboucle","dicho","rangmat","bin","octets","priorite","divmod","divc","incr","boucle","indice","sommes","parties","compo","reciproque","reste","puissmod","pgcd","ppcm"]},API="https://cap-l1-api.cap-l1.workers.dev";
