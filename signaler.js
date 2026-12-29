// « Signaler une erreur » : le message, la page et l'écran ouvert. Rien sur l'élève.
addEventListener('DOMContentLoaded',()=>{if(!API)return;const clas=!!$('#classe'); // sur le classement, on signale plutôt une photo ou un pseudo
 const z=h('div',{class:'signaler'}),ouvre=h('button',{type:'button',onclick:()=>montrer()},clas?'Signaler un problème':'Signaler une erreur'),d=dit();z.append(ouvre,d);$('main').append(z);
 const ta=h('textarea',{rows:4,maxlength:500,required:true,placeholder:clas?'Exemple : la photo de tel pseudo n’est pas correcte.':'Exemple : la réponse de la question 2 me semble fausse.'}),e=dit(),b=h('button',{class:'fort'},'Envoyer');
 const f=h('form',{class:'signale'},h('label',{class:'champ'},'Qu’est-ce qui ne va pas ?',ta),h('p',{class:'legende'},'Le site envoie ton message et la page où tu es, pas ton pseudo. N’écris rien de personnel.'),h('div',{class:'actions'},b,h('button',{type:'button',onclick:()=>fermer()},'Annuler')),e);
 const montrer=()=>{z.replaceChildren(f);dire(e,'');ta.focus()},fermer=m=>{z.replaceChildren(ouvre,d);dire(d,m||'','ok');ouvre.focus({preventScroll:true})};
 f.onsubmit=async x=>{x.preventDefault();b.disabled=true;dire(e,'Un instant…');const base=new URL(RAC,location.href).pathname;
  try{const r=await fetch(API+'/signaler',{method:'POST',body:JSON.stringify({texte:ta.value,page:location.pathname.slice(base.length).replace(/index\.html$/,''),ou:location.hash.slice(1)}),signal:AbortSignal.timeout(15000)}).catch(()=>{throw new Error('Pas de connexion. Ton message reste ici : réessaie plus tard.')});
   if(!r.ok)throw new Error((await r.json().catch(()=>({}))).erreur||'Le serveur ne répond pas. Réessaie plus tard.');ta.value='';fermer('Merci, c’est envoyé. On va vérifier.')}
  catch(y){dire(e,y.message,'ko')}finally{b.disabled=false}}});
