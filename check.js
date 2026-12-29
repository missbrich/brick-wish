// Usage: node check.js   Reads the model out of site/index.html and checks EVERY version the app can offer.
const fs=require('fs'),assert=require('assert');
const src=fs.readFileSync(__dirname+'/site/index.html','utf8').match(/\/\*MODEL\*\/([\s\S]*?)\/\*END\*\//)[1];
const M=new Function(src+';return{TYPES,OWN,FULL,build,count,versions,pick}')();
const {TYPES}=M,ov=(a,b,c,d)=>Math.min(a+b,c+d)-Math.max(a,c);
const studs=(a,b)=>(a.z+a.h===b.z||b.z+b.h===a.z)?Math.max(0,ov(a.x,a.w,b.x,b.w))*Math.max(0,ov(a.y,a.d,b.y,b.d)):0;
const groups=l=>{const seen=new Set();let n=0;for(const s of l){if(seen.has(s))continue;n++;const q=[s];seen.add(s);while(q.length){const a=q.pop();for(const b of l)if(!seen.has(b)&&studs(a,b)){seen.add(b);q.push(b)}}}return n};
function check(S){
 const all=S.flatMap((s,i)=>s.p.map(p=>({k:p[0],x:p[1],y:p[2],z:p[3],w:p[4],d:p[5],f:p[6],h:TYPES[p[0]].h,step:i,g:s.g}))),solid=all.filter(p=>p.k!=='eye');
 for(const p of all)assert.deepEqual([p.w,p.d].sort(),[TYPES[p.k].w,TYPES[p.k].d].sort());
 assert.equal(Math.min(...solid.map(p=>p.z)),0,'floor');
 for(let i=0;i<solid.length;i++)for(let j=i+1;j<solid.length;j++){const a=solid[i],b=solid[j];assert(!(ov(a.x,a.w,b.x,b.w)>0&&ov(a.y,a.d,b.y,b.d)>0&&ov(a.z,a.h,b.z,b.h)>0),'overlap')}
 for(const e of all.filter(p=>p.k==='eye')){assert(all.some(p=>p.k==='lamp'&&p.x===e.x&&p.y===e.y&&p.z===e.z&&p.f===e.f));
  const cy=e.f==='-y'?e.y-1:e.y+1;assert(!solid.some(b=>ov(b.x,b.w,e.x,1)>0&&ov(b.y,b.d,cy,1)>0&&ov(b.z,b.h,e.z,3)>0),'eye blocked')}
 const key=p=>[p.k,p.x,p.y,p.z,p.w,p.d].join(),m=new Set(all.map(key));assert(all.every(p=>m.has(key({...p,y:4-p.y-p.d}))),'symmetry');
 const join={};S.forEach((s,i)=>{if(s.a)join[s.a]=i});let margin=9;
 S.forEach((s,i)=>{assert(s.t&&s.d&&s.f[0]&&s.f[1]);assert(s.p.length||s.a);if(s.g)assert(join[s.g]>i);
  const on=solid.filter(p=>p.step<=i&&(!p.g||join[p.g]<=i));if(s.g&&!on.length)return;
  // from the locked body on, whatever stands on the table is one piece
  if(on.some(p=>p.k==='big'&&S[p.step].t==='Lock the body'))assert.equal(groups(on),1,'loose piece after step '+(i+1));
  // two separate legs per side may stand alone; ear pair and one trunk
  if(s.a){const g=groups(solid.filter(p=>p.g===s.a));assert.equal(g,s.a==='ears'?2:1,'loose part '+s.a)}
  let w=0,mx=0;for(const p of on){const v=p.w*p.d*p.h;w+=v;mx+=v*(p.x+p.w/2)}
  const f=on.filter(p=>p.z===0),x0=Math.min(...f.map(p=>p.x)),x1=Math.max(...f.map(p=>p.x+p.w));
  // support is only the feet (x 4 to 10): a trunk touching the table does not count
  margin=Math.min(margin,mx/w-4,10-mx/w)});
 assert.equal(groups(solid),1,'connected');assert(margin>.75,'balance '+margin);return margin;
}
const vs=M.versions();let worst=9;for(const v of vs){try{worst=Math.min(worst,check(M.build(v.o)))}catch(e){console.log(v);throw e}assert.deepEqual(v.n,M.count(M.build(v.o)))}
assert.deepEqual(vs[0].o,M.FULL);assert.deepEqual(M.pick({}).o,M.FULL);
console.log(vs.length+' versions pass: no overlap, all connected, symmetric. Smallest balance margin '+worst.toFixed(2)+' studs');
const full=vs[0].n;console.log('full',JSON.stringify(full));
for(const k in full){let out=[];for(let n=full[k]-1;n>=0;n--){const v=M.pick({[k]:n});if(v)assert(v.n[k]<=n);out.push(n+':'+(v?JSON.stringify(Object.fromEntries(Object.entries(v.o).filter(([a,b])=>M.FULL[a]!==b)))+JSON.stringify(Object.values(v.n)):'NONE'))}console.log(k+'\n  '+out.join('\n  '))}
// inventory: the OWN numbers are really in the file
const f=__dirname+'/brick-inventory.csv',ids={big:/^(3001\d\d|4106356|4260493)$/,cube:/^(3003\d\d|4220632)$/,small:/^(3004\d\d|4245570)$/,lamp:/^4187334$/,eye:/^6029156$/};
if(!fs.existsSync(f))console.log("no brick-inventory.csv here: owned counts not compared");else{const inv=fs.readFileSync(f,'utf8').trim().split(/\r?\n/).slice(1).map(l=>l.split(','));for(const k in ids)assert(inv.filter(r=>ids[k].test(r[1])).reduce((a,r)=>a+ +r[2],0)>=M.OWN[k],k);console.log('owned counts ok')}
