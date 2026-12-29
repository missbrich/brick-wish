// Usage: node ui-test.js   Needs playwright. Taps through the page on a phone-sized screen; pictures go to shots/.
const {chromium}=require('playwright');const assert=require('assert');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const open=async(init,vp={width:375,height:667})=>{const c=await b.newContext({viewport:vp,reducedMotion:'reduce',locale:'en-US'});const p=await c.newPage();p.on('pageerror',e=>{console.log('ERR',e.message);process.exitCode=1});
await p.route('**/*',r=>{const u=r.request().url();if(u.startsWith('http'))return r.abort();r.continue()});
if(init)await p.addInitScript(l=>{if(!localStorage.getItem('elephant-limits'))localStorage.setItem('elephant-limits',JSON.stringify(l))},init);
await p.goto('file://'+__dirname+'/site/index.html');await p.waitForTimeout(600);return p};
const p=await open(null,{width:390,height:800}),txt=s=>p.textContent(s);
const order=await p.$$eval('.tick',a=>a.map(x=>x.dataset.k).join());assert.equal(order,'big,cube,small,lamp,eye');
await p.click('[data-k=big]');await p.click('[data-k=eye]');assert.equal(await p.getAttribute('[data-k=big]','aria-pressed'),'true');assert.equal(await p.isVisible('#fail'),false,'3D model did not load');await p.screenshot({path:'shots/u1.png'});
await p.reload();await p.waitForTimeout(500);assert.equal(await p.getAttribute('[data-k=big]','aria-pressed'),'true','tick survives reload');
await p.click('[data-miss=cube]');for(let i=0;i<5;i++)await p.click('[data-less]');assert.equal(await txt('output'),'10');await p.screenshot({path:'shots/u2.png'});
const t0=Date.now();await p.click('[data-use]');console.log('swap ms',Date.now()-t0);await p.waitForTimeout(200);await p.screenshot({path:'shots/u3.png'});
assert.equal(await txt('[data-k=cube] b'),'8×');assert.equal(await p.getAttribute('[data-k=cube]','aria-pressed'),'true');assert.equal(await txt('[data-k=big] b'),'19×');assert.equal(await p.getAttribute('[data-k=big]','aria-pressed'),'false','more needed: unticked');
// steps add up to the list
const walk=async()=>{let sum=0,n=0;await p.click('#next');while((await txt('#count')).startsWith('Step')||(await txt('#count')).startsWith('Étape')){n++;sum+=(await p.$$eval('#tray b',a=>a.map(x=>+x.textContent.replace('×','')))).reduce((a,b)=>a+b,0);await p.click('#next')}return [n,sum]};
const w=await walk();console.log('walk',w);assert.equal(w[1],19+8+5+2+2);await p.click('#next');
await p.click('[data-miss=big]');for(let i=0;i<12;i++)await p.click('[data-less]');await p.click('[data-use]');console.log(await txt('#d'));await p.screenshot({path:'shots/u4.png'});
await p.click('[data-cancel]');await p.click('[data-full]');assert.equal(await txt('[data-k=cube] b'),'16×');
await p.click('#lang');for(const k of ['big','cube','small','lamp','eye'])if(await p.getAttribute(`[data-k=${k}]`,'aria-pressed')==='false')await p.click(`[data-k=${k}]`);console.log(await txt('#d'));await p.screenshot({path:'shots/u5.png'});
assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),390);
const small=await open();await small.click('[data-miss=eye]');await small.screenshot({path:'shots/u6.png'});
const V=[{big:11},{cube:1},{cube:0},{small:0},{lamp:0},{small:1,eye:0},{big:15,cube:8},{big:12,cube:9,small:3}];
await Promise.all(V.map(async(l,i)=>{const q=await open(l,{width:390,height:800});console.log(JSON.stringify(l),await q.textContent('#count'));await q.screenshot({path:`shots/v${i}.png`})}));
await b.close()})()
