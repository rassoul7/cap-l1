// Page de présentation : ce que voit quelqu'un qui arrive pour la première fois.
(()=>{const r=$('.film');if(!r)return;
 const q=new URLSearchParams(location.search).get('s'),s=q==='inf'||q==='tr'?'?s='+q:'';
 if(compte()){$('.deja').remove();$$('.portes').forEach(z=>z.replaceChildren(h('a',{class:'bouton fort',href:RAC},'Aller à mon accueil')))}
 else{$$('[data-vers]').forEach(a=>a.href=RAC+'classement/'+s+'#'+a.dataset.vers);$$('[data-sans]').forEach(a=>{a.href=RAC+s;a.addEventListener('click',()=>{try{localStorage.capl1sans=1}catch(e){}})})}
 // la vidéo ne se charge qu'au toucher : rien n'est pris sur le forfait avant
 const v=$('video',r),b=h('button',{type:'button',class:'lire','data-mes':'Présentation : vidéo'},h('span',{'aria-hidden':'true'}),h('b',{},'Voir la vidéo'),h('small',{},'1 min 34, sans son, 3,5 Mo'));
 v.controls=false;r.append(b);
 b.onclick=()=>{b.hidden=true;v.controls=true;v.focus();v.play().catch(()=>{})};
 v.addEventListener('ended',()=>{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});v.controls=false;v.load();b.hidden=false});
 $('source',v).addEventListener('error',()=>{b.hidden=false;v.controls=false;b.lastChild.textContent='Vidéo indisponible. Vérifie ta connexion, puis réessaie.'});
 // une vraie question, avec l'erreur expliquée
 const z=$('#essai'),d=h('p',{class:'dit','aria-live':'polite'}),R=[['3 mégabits','C’est l’inverse : tu as divisé par 8. Un octet contient 8 bits, donc il faut multiplier.'],['24 mégabits','Attention : un octet n’est pas un bit. Dans un octet, il y a 8 bits.'],['192 mégabits','Exact ! 24 × 8 = 192. Un octet contient 8 bits.']];
 const c=h('div',{class:'choix'},R.map(([t,e],i)=>h('button',{type:'button',onclick:x=>{const bon=i===2;x.currentTarget.classList.add(bon?'bon':'faux');dire(d,e+(bon?'':' Essaie encore.'),bon?'ok':'ko');if(bon)$$('button',c).forEach(y=>y.disabled=true);else x.currentTarget.disabled=true}},t)));
 z.append(h('p',{},h('strong',{},'Un podcast pèse 24 mégaoctets. Combien de mégabits cela fait-il ?')),c,d)})();
