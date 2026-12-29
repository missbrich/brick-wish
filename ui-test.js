// Usage: node ui-test.js [address]   Needs playwright. Goes through every screen on a phone-sized window, in English and French; pictures go to shots/.
const {chromium}=require('playwright'),assert=require('assert'),fs=require('fs'),http=require('http'),path=require('path');
const SHOTS=path.join(process.cwd(),'shots');fs.mkdirSync(SHOTS,{recursive:true});
const MIME={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',png:'image/png',webmanifest:'application/manifest+json'};
const IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1';
(async()=>{
 const srv=http.createServer((q,r)=>{const f=path.join(__dirname,'site',decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':MIME[f.split('.').pop()]||'text/plain'});r.end(d)})}).listen(0);
 const URL0=process.argv[2]||`http://localhost:${srv.address().port}/`;
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 async function open(o={}){
  const c=await b.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',locale:'en-CA',...o}),p=await c.newPage();p.setDefaultTimeout(8000);
  p.on('pageerror',e=>{console.log('ERR',e.message);process.exitCode=1});
  // only the site itself and its fonts; pictures from outside are left out
  await p.route('**/*',r=>r.request().url().startsWith(URL0)||/^(blob:|https:..fonts.g)/.test(r.request().url())?r.continue():r.abort());
  await p.addInitScript(()=>{window.said=[];if(navigator.clipboard)navigator.clipboard.writeText=async t=>{window.clip=t}; // the test phones run side by side and would share one clipboard
   const s=window.speechSynthesis;if(s)s.speak=u=>said.push([u.lang,u.text])});
  await p.goto(URL0);await p.waitForSelector('h1');return p;
 }
 const act=(p,a,x='')=>p.click(`[data-act=${a}]${x}`),head=p=>p.textContent('h1'),at=(p,h)=>p.waitForFunction(h=>location.hash===h,'#/'+h,{timeout:5000}),data=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('brick-wish')));
 async function look(p,n){await p.waitForTimeout(120);const o=await p.evaluate(()=>({w:document.documentElement.scrollWidth,v:innerWidth,cut:[...document.querySelectorAll('button,h1,h2,p,b,label')].filter(e=>e.offsetParent&&e.scrollWidth>e.clientWidth+2&&e.clientWidth).map(e=>e.textContent.slice(0,40))}));
  assert(o.w<=o.v,n+' is wider than the screen');if(o.cut.length)console.log(n,'text cut?',o.cut);await p.screenshot({path:path.join(SHOTS,n+'.png'),fullPage:true})}
 async function kid(p,name,age){await p.fill('#nick',name);await act(p,'age',`[data-a="${age}"]`);await act(p,'go','[data-to=levels]');await at(p,'levels')}

 // ---- one family from the first visit to a restored copy
 async function family(L,tag,size){
  const fr=tag.startsWith('fr'),t=(e,f)=>fr?f:e,p=await open({userAgent:IOS,locale:fr?'fr-CA':'en-CA',hasTouch:true,...(size?{viewport:size}:{})}),s=n=>look(p,tag+'-'+n);
  await at(p,'welcome');await s('18-welcome');
  // an old "Not now", from when the tip was the first screen, doesn't hide the pop-up
  await p.evaluate(()=>localStorage.setItem('brick-wish',JSON.stringify({lang:document.documentElement.lang,kids:[],skip:true})));await p.reload();await p.waitForSelector('h1');
  await act(p,'start');await at(p,'setup');assert(await p.isDisabled('.need'));await act(p,'pet','[data-i="4"]');await p.fill('#nick','<b>Zo&');await act(p,'age','[data-a="5"]');await s('09-setup');
  assert.equal(await p.inputValue('#nick'),'<b>Zo&');await act(p,'go','[data-to=levels]');await at(p,'levels');assert.equal(await p.getAttribute('[data-l="4"]','aria-pressed'),'true');await s('10-levels');
  await act(p,'create');await p.waitForSelector('#home[open]');await s('14-home');
  // the icon keeps this address; opened with empty storage it brings the profile, and it never overwrites
  const icon=p.url();assert.match(icon,/#\/ready\/BRICKWISH1:/);assert.equal(await p.locator('[rel=manifest]').count(),0);
  const i=await open({userAgent:IOS});await i.evaluate(()=>{localStorage.clear();sessionStorage.clear()});await i.goto('about:blank');await i.goto(icon);await at(i,'welcome');assert.equal((await data(i)).kids[0].nick,'<b>Zo&');await act(i,'start');await at(i,'who');
  await i.evaluate(()=>{const d=JSON.parse(localStorage['brick-wish']);d.kids[0].nick='Newer';localStorage['brick-wish']=JSON.stringify(d);sessionStorage.clear()});await i.goto('about:blank');await i.goto(icon);await at(i,'welcome');assert.equal((await data(i)).kids[0].nick,'Newer');await i.context().close();
  await act(p,'skip');await at(p,'ready');assert.equal(await p.locator('#home[open]').count(),0);await s('12-ready');await act(p,'go','[data-to=main]');await at(p,'main');assert.equal(await p.locator('.tile').count(),2);await s('01-main');
  await act(p,'say');assert.equal((await p.evaluate(()=>said))[0][0],t('en-CA','fr-CA'));
  // search: found, typo, not found
  await p.fill('#q',t('I want to build an elefant','Je veux construire un éléphant'));await p.keyboard.press('Enter');await at(p,'preview/elephant');await p.waitForTimeout(200);await s('02-preview');
  await act(p,'go');await p.fill('#q',t('a giraffe','une girafe'));await p.click('form .btn');await at(p,'none');assert.match(await head(p),t(/^No giraffe yet!$/,/^Pas encore de girafe\s!$/));await s('08-none');
  await act(p,'go','[data-to=main].line');await p.fill('#q',t('dinosaurs','avion'));await p.click('form .btn');await at(p,'none');if(!fr)assert.equal(await p.textContent('.tile b'),'Alligator');else assert.match(await head(p),/d’avion/);
  // elephant: tick, swap, build, note, keep
  await act(p,'go','[data-to=main].line');await act(p,'open','[data-id=elephant]');await at(p,'preview/elephant');await act(p,'build');await at(p,'find/elephant');
  assert.equal(await p.$$eval('.tick',a=>a.map(x=>x.dataset.k).join()),'big,cube,small,lamp,eye');await act(p,'tick','[data-k=big]');await act(p,'tick','[data-k=eye]');await s('03-find');
  await p.reload();await p.waitForSelector('.tick');assert.equal(await p.getAttribute('[data-act=tick][data-k=big]','aria-pressed'),'true','tick survives a refresh');
  await act(p,'miss','[data-k=cube]');for(let i=0;i<5;i++)await act(p,'less');assert.equal(await p.textContent('output'),'10');await s('03b-missing');
  await act(p,'swap');assert.equal(await p.textContent('[data-act=tick][data-k=cube] .n'),'8×');assert.equal(await p.textContent('[data-act=tick][data-k=big] .n'),'19×');assert.equal(await p.getAttribute('[data-act=tick][data-k=big]','aria-pressed'),'false','more needed: unticked');
  await act(p,'ready');await at(p,'build/elephant');let n=0,sum=0;await s('04-build');
  while(p.url().includes('/build/')){n++;sum+=(await p.$$eval('.tray .n',a=>a.map(x=>parseInt(x.textContent)))).reduce((a,c)=>a+c,0);if(n===14)await s('04b-build');await act(p,'next');await p.waitForTimeout(20)}
  assert.deepEqual([n,sum],[17,36],'the steps add up to the list');await at(p,'finish/elephant');await p.waitForTimeout(200);await s('05-finish');
  await p.fill('#see',t('a chicken','un poulet'));await p.click('form .btn');assert.equal((await data(p)).notes.length,1);await act(p,'keep');await at(p,'kids');assert.equal(await p.textContent('.count b'),'1');await s('07-kids');
  await p.goBack();await p.waitForTimeout(100);assert.equal((await data(p)).hist.length,1);await p.goto(URL0+'#/kids');
  // sets: wrong number, a real one, lost pieces, Duplo
  await act(p,'go','[data-to=sets]');await at(p,'sets');await s('06a-nosets');await p.fill('#set','12');await p.click('form .btn');assert(await p.textContent('#toast'));
  await p.fill('#set','9999999');await p.click('form .btn');await p.waitForFunction(()=>/9999999/.test(document.querySelector('#toast').textContent));
  await p.fill('#set','10696');await p.click('form .btn');await at(p,'confirm');await s('16-confirm');await act(p,'add-set');await at(p,'sets');
  await p.fill('#set','10696');await p.click('form .btn');await at(p,'confirm');assert.equal(await p.locator('[data-act=add-set]').count(),0,'no doubles');await act(p,'go','[data-to=sets].line');
  await act(p,'open-set');await p.waitForSelector('#pieces');await p.fill('#filter','2x4');await p.locator('.piece:visible [data-act=lose]').first().click();await s('06-sets');assert.equal(Object.values((await data(p)).sets[0].lost)[0],1);
  await p.fill('#set','10914');await p.click('form .btn');await at(p,'confirm');await act(p,'add-set');await at(p,'sets');assert((await data(p)).sets[0].duplo);
  // the preview now follows the sets
  await act(p,'go','[data-to=main]');await act(p,'open','[data-id=alligator]');await at(p,'preview/alligator');await p.waitForTimeout(200);await s('02b-alligator');assert.match(await p.textContent('.main'),t(/missing/,/manque/));
  await act(p,'build');assert(await p.locator('.tick').count()>=12);await s('03c-alligator');await act(p,'ready');for(let i=0;i<6;i++)await act(p,'next');await s('04c-jaw');
  // second child under 3: nothing with small pieces, whatever address is typed
  await p.goto(URL0+'#/who');await act(p,'newkid');await kid(p,t('Bear','Ourson'),'2');assert(await p.isDisabled('[data-l="4"]'));await s('11-young');await act(p,'create');await at(p,'ready');assert.equal(await p.locator('#home[open]').count(),0,'Not now is remembered');await act(p,'go','[data-to=main]');await at(p,'main');
  assert.equal(await p.locator('.tile').count(),0);await s('01b-duplo');await p.goto(URL0+'#/find/elephant');await at(p,'main');
  // profile
  await act(p,'go','[data-to=who]');await at(p,'who');await s('17-who');await p.click('.tile');await at(p,'main');await act(p,'settings');await at(p,'settings');await s('19-settings');await act(p,'home');await p.waitForSelector('#home[open]');await s('14b-home');await act(p,'skip');await at(p,'settings');await act(p,'edit');await at(p,'profile');await act(p,'level','[data-l="6"]');await s('13-profile');await act(p,'update');await at(p,'settings');assert.deepEqual((await data(p)).kids[0].on.sort(),[4,6]);
  // backup: copy, damage, restore twice-tapped on this phone, once on a new one
  await act(p,'go','[data-to=backup]');await at(p,'backup');await act(p,'copy');await p.waitForFunction(()=>document.querySelector('[role=status]').textContent);const copy=await p.evaluate(()=>clip);await s('15-backup');
  const before=await data(p);await p.fill('#paste','hello');await p.click('form .btn');await p.waitForFunction(()=>document.querySelector('#toast').textContent);assert.deepEqual(await data(p),before,'a bad copy changes nothing');
  await p.fill('#paste','x '+copy);await p.click('form .btn');await p.waitForTimeout(100);assert.deepEqual(await data(p),before,'asks before it replaces');await p.click('form .btn');await at(p,'who');{const x=await data(p);for(const k in before)assert.deepEqual(x[k],before[k],'same data after restoring: '+k+' '+JSON.stringify([x[k],before[k]]).slice(0,600))};
  const q=await open();await q.goto(URL0+'#/backup');await q.waitForSelector('#paste');await q.fill('#paste',copy);await q.click('form .btn');await at(q,'who');const d=await data(q);assert.deepEqual([d.kids,d.sets,d.hist,d.notes],[before.kids,before.sets,before.hist,before.notes]);
  await p.context().close();await q.context().close();console.log(tag,'ok');
 }
 // ---- alligator to the end, back button, language switch, dragging, and a phone with no 3D
 async function rest(){
  const p=await open();await at(p,'welcome');await act(p,'start');await kid(p,'Fox','7');await act(p,'create');await act(p,'go','[data-to=main]');await act(p,'open','[data-id=alligator]');await at(p,'preview/alligator');await p.waitForTimeout(200);
  const pix=()=>p.evaluate(()=>document.querySelector('#model canvas').toDataURL()),one=await pix(),box=await (await p.$('#model')).boundingBox();await p.mouse.move(150,box.y+80);await p.mouse.down();await p.mouse.move(260,box.y+90,{steps:4});await p.mouse.up();await p.waitForTimeout(100);assert.notEqual(await pix(),one,'dragging turns it');await act(p,'reset');await p.waitForTimeout(100);assert.equal(await pix(),one,'reset');
  await act(p,'build');await act(p,'miss','[data-k=base]');await act(p,'swap');assert.equal(await p.locator('[data-act=tick][data-k=base8]').count(),1);await act(p,'miss','[data-k=long]');await act(p,'swap');assert.match(await p.textContent('#toast'),/Sorry/);await act(p,'noask');await act(p,'all');assert.equal(await p.locator('[data-act=tick][data-k=base]').count(),1);
  await act(p,'ready');let n=0,sum=0;while(p.url().includes('/build/')){n++;sum+=(await p.$$eval('.tray .n',a=>a.map(x=>parseInt(x.textContent)))).reduce((a,c)=>a+c,0);await act(p,'next');await p.waitForTimeout(20)}assert.deepEqual([n,sum],[14,44]);await act(p,'prev');await at(p,'build/alligator');await act(p,'next');await act(p,'keep');await at(p,'kids');
  await act(p,'go','[data-to=sets]');await act(p,'settings');await act(p,'setlang','[data-l=fr]');assert.match(await head(p),/Réglages/);await act(p,'go','[data-to=sets]');assert.match(await head(p),/Mes boîtes/);
  // removing a child takes two taps and takes the builds along
  await act(p,'settings');await act(p,'edit');await act(p,'remove');assert.equal((await data(p)).kids.length,1);await act(p,'remove');await at(p,'welcome');assert.deepEqual([(await data(p)).kids,(await data(p)).hist],[[],[]]);await act(p,'start');await kid(p,'Fox','7');await act(p,'create');await at(p,'ready');
  // opening the app again starts at Welcome, then asks who is building
  const r=await p.context().newPage();await r.goto(URL0+'#/kids');await r.waitForSelector('h1');assert.match(r.url(),/welcome/);await act(r,'start');await at(r,'who');
  // damaged data doesn't break the app
  await r.evaluate(()=>localStorage.setItem('brick-wish','{"kids":[{"id":"a","nick":"A","age":2,"on":[9]},5],"kid":"a","sets":"x","play":{"a/elephant":null}}'));await r.reload();await r.waitForSelector('h1');await r.goto(URL0+'#/preview/elephant');await at(r,'main');assert.equal(await r.locator('.tile').count(),0);
  const c=await b.newContext({viewport:{width:390,height:844}}),z=await c.newPage();z.on('pageerror',e=>{console.log('ERR',e.message);process.exitCode=1});await z.addInitScript(()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return /webgl/.test(t)?null:g.call(this,t,...a)}});await z.route('**/*',r=>r.request().url().startsWith(URL0)?r.continue():r.abort());await z.goto(URL0);await act(z,'start');await kid(z,'Cat','4');await act(z,'create');await act(z,'go','[data-to=main]');await act(z,'open','[data-id=elephant]');await z.waitForSelector('#model img');await act(z,'build');await act(z,'ready');await z.waitForSelector('#model p');
  console.log('rest ok');
 }
 const res=await Promise.allSettled([family(0,'en'),family(0,'fr'),family(0,'en-small',{width:375,height:560}),family(0,'fr-small',{width:360,height:640}),rest()]);
 for(const r of res)if(r.status==='rejected'){console.log('FAIL',r.reason.stack.split('\n').slice(0,14).join('\n'));process.exitCode=1}
 await b.close();srv.close()})()
