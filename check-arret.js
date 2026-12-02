// Teste la séance « Lire un arrêt » avec un faux relais (node check.js d'abord, pour régénérer apercu.html).
const {chromium}=require('playwright');const path=require('path');const S=path.join(__dirname,'jeu-');const U='file://'+path.join(__dirname,'apercu.html')+'#';
(async()=>{const b=await chromium.launch();const errs=[];const store={};let seq=0,down=false;
const relay=async ctx=>{await ctx.route('https://ntfy.sh/**',async r=>{if(down)return r.abort();const u=new URL(r.request().url()),t=u.pathname.split('/').filter(Boolean)[0];store[t]=store[t]||[];
  if(r.request().method()==='POST'){const m={id:'m'+(++seq),time:Math.floor(Date.now()/1000),event:'message',topic:t,message:r.request().postData()};store[t].push(m);return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(m)})}
  const since=u.searchParams.get('since');let list=store[t];const i=list.findIndex(m=>m.id===since);if(i>=0)list=list.slice(i+1);
  return r.fulfill({status:200,contentType:'application/x-ndjson',body:list.map(m=>JSON.stringify(m)).join('\n')+'\n'})})};
const vote=async(ctx,a,q)=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(U+'arret');await p.waitForTimeout(300);
  const rows=await p.$$('.sv .sv-q');await (await rows[0].$$('button'))[a].click();await (await rows[1].$$('button'))[q].click();await p.click('#v-jeu > .btn');await p.waitForTimeout(400);return p};
for(const [w,n] of [[1000,'d'],[390,'m']]){
 const prof=await b.newContext({viewport:{width:w,height:900}});await relay(prof);const salle=await prof.newPage();salle.on('pageerror',e=>errs.push(e.message));await salle.goto(U+'arret-salle');await salle.waitForTimeout(500);
 const e1=await b.newContext({viewport:{width:w,height:900}});await relay(e1);const p1=await vote(e1,1,0);
 const e2=await b.newContext({viewport:{width:w,height:900}});await relay(e2);await vote(e2,1,1);
 const e3=await b.newContext({viewport:{width:w,height:900}});await relay(e3);await vote(e3,0,1);
 console.log(n,'étudiant :',(await p1.textContent('.envoi')).slice(0,30));
 // exercice « Qui parle ? » : répondre à tout
 let c;while((c=await p1.$('.act .item .cat:not(:disabled)')))await c.click();
 console.log(n,'qui parle :',await p1.textContent('.act .score'),'| débordement',await p1.evaluate(()=>document.documentElement.scrollWidth-innerWidth));
 await salle.waitForTimeout(9000);console.log(n,'salle :',await salle.textContent('.score'),'|',(await salle.$$eval('.mz-v',a=>a.map(x=>x.textContent))).join(' '),'| débordement',await salle.evaluate(()=>document.documentElement.scrollWidth-innerWidth));
 await p1.screenshot({path:S+'arret-etu-'+n+'.png',fullPage:true});await salle.screenshot({path:S+'arret-salle-'+n+'.png',fullPage:true});
 down=true;const p4=await vote(e3,2,0);console.log(n,'relais coupé :',(await p4.textContent('.envoi')).slice(-28));down=false;
 await prof.close();await e1.close();await e2.close();await e3.close()}
console.log('erreurs',errs);await b.close()})();
