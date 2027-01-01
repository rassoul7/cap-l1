// La page d'arrivée, pour quelqu'un de nouveau : de petits extraits du site qui se jouent tout seuls.
(()=>{const L=$('.landing');if(!L)return;const entre=()=>{try{sessionStorage.capl1entre=1}catch(e){}};
 if(!document.documentElement.classList.contains('arrive')){$('.marque').addEventListener('click',()=>{try{sessionStorage.removeItem('capl1entre')}catch(e){}});return} // depuis l'accueil, le logo ramène à la page d'arrivée
 const q=new URLSearchParams(location.search).get('s'),s=q==='inf'||q==='tr'?'?s='+q:'',vers=x=>RAC+'classement/'+s+'#'+x;
 $$('[data-vers]',L).forEach(a=>a.href=vers(a.dataset.vers));
 $$('[data-sans]',L).forEach(a=>{a.href=RAC+s;a.addEventListener('click',()=>{try{localStorage.capl1sans=1}catch(e){}entre()})});
 if(compte())$$('.actions',L).forEach(z=>z.replaceChildren(h('a',{class:'bouton fort',href:RAC,'data-mes':'Présentation : mon accueil',onclick:entre},'Aller à mon accueil')));
 else $('.coin').append(h('a',{class:'bouton entree',href:vers('connexion'),'data-mes':'Présentation : me connecter'},'Me connecter'));
 // ---------- le lecteur : une scène est une liste [attente, geste] ; elle se joue trois fois puis reste sur sa dernière image
 const calme=matchMedia('(prefers-reduced-motion:reduce)').matches,attends=ms=>new Promise(r=>setTimeout(r,ms)),B=(t,...k)=>h('b',{},t,...k);
 const lecteur=(zone,faire)=>{let id=0,joue=false;const fin=()=>faire(zone).forEach(([,f])=>f());fin();
  const cycle=async(moi,n)=>{for(const[ms,f]of faire(zone)){await attends(ms);if(moi!==id)return;f()}await attends(3600);if(moi===id&&n<3)cycle(moi,n+1)};
  return{va(){if(calme||joue)return;joue=true;cycle(++id,1)},stop(){joue=false;id++}}};
 const doigt=z=>{const d=h('i',{class:'doigt'});z.append(d);return{vers(e){const a=z.getBoundingClientRect(),b=e.getBoundingClientRect();d.style.transform=`translate(${b.left-a.left+b.width/2}px,${b.top-a.top+b.height/2}px)`;d.classList.add('la')},tape(){d.classList.remove('tape');void d.offsetWidth;d.classList.add('tape')},part(){d.classList.remove('la')}}};
 // ---------- les scènes
 const algo=z=>{const T=['somme <- 0','POUR n <- 1 A 4 FAIRE','  somme <- somme + n','Ecrire(somme)'],li=T.map(t=>h('span',{},t)),n=B('?'),so=B('?'),ec=h('span',{class:'sortie'},' '),
   c=[h('div',{class:'petit'},h('span',{class:'vert'},'Exact !'),B('+ 5 points')),h('div',{class:'petit allumee'},flammeDe(),B('4 jours de suite')),h('div',{class:'petit'},h('span',{},'Hint'),B('16 sur 20'))];
  z.replaceChildren(h('div',{class:'bloc-s'},h('p',{class:'t-s'},'Ton algorithme, pas à pas'),h('pre',{},li),h('div',{class:'vars-s'},h('span',{},'n ',n),h('span',{},'somme ',so)),h('p',{class:'ecran-s'},'Écran : ',ec)),h('div',{class:'petits'},c));
  const sur=i=>li.forEach((x,k)=>x.classList.toggle('ici',k===i)),met=(e,x)=>{[n,so].forEach(y=>y.classList.remove('bouge'));e.textContent=x;e.classList.add('bouge')},E=[[700,()=>{sur(0);met(so,0)}]];let t=0;
  for(let k=1;k<5;k++){t+=k;const x=t;E.push([650,()=>{sur(1);met(n,k)}],[650,()=>{sur(2);met(so,x);if(k===2)c[0].classList.add('on');if(k===4)c[1].classList.add('on')}])}
  E.push([650,()=>{sur(3);met(so,10);ec.textContent='10'}],[500,()=>c[2].classList.add('on')]);return E};
 const reseau=z=>{const P=[[56,46,'Awa'],[264,46,'Modou'],[56,194,'Fatou'],[264,194,'Ibou']],S=v('svg',{viewBox:'0 0 320 240'}),cab=P.map(([x,y])=>{const g=v('g',{class:'cable'},v('path',{d:`M160 120L${x} ${y}`}),v('path',{class:'flux',d:`M${x} ${y}L160 120`}));S.append(g);return g}),
   po=P.map(([x,y,t])=>{const g=v('g',{class:'poste'},v('rect',{x:x-38,y:y-20,width:76,height:40,rx:8}),v('text',{x,y:y+5,'text-anchor':'middle'},t));S.append(g);return g});
  S.append(v('g',{class:'centre'},v('rect',{x:112,y:100,width:96,height:40,rx:8}),v('text',{x:160,y:125,'text-anchor':'middle'},'Commutateur')));const mi=v('circle',{cx:212,cy:83,r:2,fill:'none'});S.append(mi);
  const m=h('p',{class:'mot'},'Tout marche. Coupe un câble.');z.replaceChildren(h('div',{class:'bloc-s'},h('p',{class:'t-s'},'Mets le réseau en panne'),S,m));const d=doigt(z);
  return[[900,()=>d.vers(mi)],[900,()=>d.tape()],[250,()=>{cab[1].classList.add('coupe');po[1].classList.add('coupe');m.textContent='Modou est coupé du réseau. Les autres continuent.'}],[900,()=>d.part()]]};
 const erreur=z=>{const c=h('span',{class:'champ'}),b=h('span',{class:'bouton fort'},'Vérifier'),m=h('p',{class:'mot'}),g=h('div',{class:'petit gain'},B('+ 5 points'));
  z.replaceChildren(h('div',{class:'bloc-s'},h('p',{class:'t-s'},'Le podcast de Fatou'),h('p',{},'Le fichier pèse 24 mégaoctets. Combien de mégabits\u00a0?'),h('p',{class:'ligne-s'},c,' Mbit'),b,m),g);const d=doigt(z),dit=(t,k)=>{m.textContent=t;m.className='mot '+k};
  return[[700,()=>d.vers(c)],[700,()=>{d.tape();c.textContent='3'}],[600,()=>d.vers(b)],[700,()=>d.tape()],[250,()=>dit('Pour passer des octets aux bits, on multiplie par 8.','ko')],[2400,()=>d.vers(c)],[700,()=>{d.tape();c.textContent='1'}],[200,()=>c.textContent='19'],[200,()=>c.textContent='192'],[500,()=>d.vers(b)],[700,()=>d.tape()],[250,()=>{dit('Exact ! 24 × 8 = 192.','ok');g.classList.add('on')}],[700,()=>d.part()]]};
 const hint=z=>{const H=B('45:00'),j=h('i'),l=['Questions de cours','Adresses IP','Débits et durées','Étude de cas'].map(t=>h('li',{},h('span',{},t),B('')) ),n=B('…'),N=h('div',{class:'note-s'},n,h('span',{},' sur 20'));
  z.replaceChildren(h('div',{class:'bloc-s'},h('p',{class:'t-s horloge'},h('span',{},'Hint de réseaux'),H),h('div',{class:'jauge'},j),h('ul',{},l),N));const P=[['5 sur 5','38:20'],['4 sur 5','27:45'],['4 sur 5','15:10'],['3 sur 5','04:30']];
  return[...P.map(([p,t],i)=>[i?900:800,()=>{H.textContent=t;j.style.width=(i+1)*25+'%';l[i].classList.add('fait')}]),[900,()=>{N.classList.add('on');l.forEach((x,i)=>x.lastChild.textContent=P[i][0])}],...[4,8,12,16].map(x=>[140,()=>n.textContent=x])]};
 const jours=z=>{const c=[...Array(5)].map(()=>h('i')),f=B('3'),F=h('div',{class:'feu-s'},flammeDe('grande'),h('p',{},f,' jours de suite')),b=[h('i'),h('i')],bar=(t,x)=>h('p',{class:'duel-s'},h('span',{},t),h('span',{class:'rail'},x));
  z.replaceChildren(h('div',{class:'bloc-s'},h('p',{class:'t-s'},'Défi du jour'),h('div',{class:'cases-s'},c),F),h('div',{class:'bloc-s'},h('p',{class:'t-s'},'INF contre TR, cette semaine'),bar('INF',b[0]),bar('TR',b[1])));
  return[...[1,1,1,0,1].map((x,i)=>[i?420:700,()=>c[i].className=x?'bon':'faux']),[600,()=>{f.textContent='4';F.classList.add('on','allumee')}],[700,()=>{b[0].style.width='78%';b[1].style.width='72%'}]]};
 // ---------- une scène ne joue que si on la voit
 const Z=$('.vitrine',L),hero=lecteur(Z,algo),ex=$$('.extrait',L),J=ex.map((e,i)=>lecteur($('.scene',e),[reseau,erreur,hint,jours][i])),large=matchMedia('(min-width:900px)'),vus=new Set;let la=0;
 const regle=()=>{ex.forEach((e,i)=>{const oui=large.matches?i===la&&vus.size>0:vus.has(i);e.classList.toggle('ici',i===la);oui?J[i].va():J[i].stop()})};regle();
 if(!('IntersectionObserver'in window))return;
 new IntersectionObserver(([e])=>e.isIntersecting?hero.va():hero.stop(),{threshold:.3}).observe(Z);
 const oT=new IntersectionObserver(l=>{l.forEach(e=>{if(e.isIntersecting)la=ex.indexOf(e.target.parentNode)});regle()},{rootMargin:'-50% 0px -50% 0px'}),oS=new IntersectionObserver(l=>{l.forEach(e=>{const i=ex.indexOf(e.target.parentNode);e.isIntersecting?vus.add(i):vus.delete(i)});regle()},{threshold:.5});
 ex.forEach(e=>{oT.observe($('.dire',e));oS.observe($('.scene',e))});large.addEventListener('change',regle)})();
