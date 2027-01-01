// Mesures anonymes : combien de fois chaque page est ouverte et chaque bouton touché. Ni pseudo, ni adresse, ni identifiant.
(()=>{if(!API||localStorage.capl1admin||navigator.webdriver&&!localStorage.capl1test)return;
const F='capl1mes',lire=()=>range(F,{}),noter=(t,n)=>{const f=lire();(f[t]??={})[n]=(f[t][n]||0)+1;garde(F,f)},connus=new Set(BOUTONS);let envoi=false;
const nom=e=>{const t=e.textContent.trim().replace(/’/g,"'"),d=s=>e.closest(s);
 if(d('[data-mes]'))return d('[data-mes]').dataset.mes;if(d('.nav'))return'Menu : '+t;if(d('.marque'))return'Logo Cap L1';if(d('.theme'))return'Mode clair ou sombre';if(d('.moi'))return'Mes points (en haut)';
 if(d('.secret'))return'Voir le mot de passe';if(e.matches('.carte'))return'Retourner une carte';if(d('.touches'))return'Clavier de l\'atelier';if(e.id==='suite')return'Commencer ou reprendre ma leçon';
 if(d('.sections'))return'Section '+(/TR$/.test(t)?'TR':'INF');if(d('.filtre'))return'Choix de matière';if(d('.choix'))return'Réponse à une question';
 if(connus.has(t))return t;
 if(e.tagName==='A')return d('[data-mat]')?'Matière choisie à l\'accueil':d('[data-pas]')&&!d('[data-id]')?'TD ou Hint choisi dans la matière':d('[data-id]')?'Leçon choisie dans le plan':d('.lex')?'Leçon ouverte depuis le lexique':/\.pdf/.test(e.href)?'Version PDF':'Autre lien';
 return d('.w')?'Manipulation dans un exercice':D.cle&&!d('.etape')?'Partie choisie au sommaire':'Autre bouton'};
async function envoyer(){if(envoi||!navigator.onLine)return;const f=lire();if(!Object.keys(f).length)return;envoi=true;localStorage.removeItem(F);
 // sans réponse du serveur, on remet les nombres de côté pour la prochaine fois
 try{const r=await fetch(API+'/mesures',{method:'POST',body:JSON.stringify(f),keepalive:true});if(r.status===429||r.status>=500)throw 0}
 catch(e){const g=lire();for(const t in f)for(const n in f[t])(g[t]??={})[n]=Math.min(50,(g[t][n]||0)+f[t][n]);garde(F,g)}finally{envoi=false}}
const vue=()=>{const base=new URL(RAC,location.href).pathname;let p=location.pathname.slice(base.length).replace(/index\.html$/,'');if(p==='classement/'&&location.hash==='#inscription')p='inscription';noter('p',p||(document.documentElement.classList.contains('arrive')?'presentation/':'accueil'));
 const j=Math.floor(Date.now()/864e5),a=+localStorage.capl1jour||0;if(a!==j){if(!a)noter('v','nouveau');localStorage.capl1jour=j;noter('v','visiteur');noter('v',matchMedia('(pointer:coarse)').matches?'telephone':'ordinateur');noter('v',SEC==='tr'?'tr':'inf')}};
vue();addEventListener('pageshow',e=>{if(e.persisted)vue()});
document.addEventListener('click',e=>{const x=e.target.closest?.('button,a,summary,label.bouton');if(x)noter('b',nom(x))},true);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')envoyer()});addEventListener('pagehide',envoyer);
setInterval(envoyer,30000);setTimeout(envoyer,1500)})();
