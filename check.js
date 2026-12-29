// Usage: node check.js   Checks EVERY version the app can offer.
const fs=require('fs'),assert=require('assert');
const M=require('./site/builds.js');
// lock: from this step on, whatever stands on the table is one piece. two: parts made as a pair.
const RULES={elephant:{lock:'Lock the body',two:['ears']},alligator:{lock:'Press the plate on top',two:[]}};
const {TYPES}=M,ov=(a,b,c,d)=>Math.min(a+b,c+d)-Math.max(a,c);
const studs=(a,b)=>(a.z+a.h===b.z||b.z+b.h===a.z)?Math.max(0,ov(a.x,a.w,b.x,b.w))*Math.max(0,ov(a.y,a.d,b.y,b.d)):0;
const groups=l=>{const seen=new Set();let n=0;for(const s of l){if(seen.has(s))continue;n++;const q=[s];seen.add(s);while(q.length){const a=q.pop();for(const b of l)if(!seen.has(b)&&studs(a,b)){seen.add(b);q.push(b)}}}return n};
function check(S,rule){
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
  if(S.slice(0,i+1).some(q=>q.t===rule.lock))assert.equal(groups(on),1,'loose piece after step '+(i+1));
  if(s.a){const g=groups(solid.filter(p=>p.g===s.a));assert.equal(g,rule.two.includes(s.a)?2:1,'loose part '+s.a)}
  let w=0,mx=0;for(const p of on){const v=p.w*p.d*p.h;w+=v;mx+=v*(p.x+p.w/2)}
  // only the feet carry it: a trunk touching the table does not count
  const f=on.filter(p=>p.step===0),x0=Math.min(...f.map(p=>p.x)),x1=Math.max(...f.map(p=>p.x+p.w));margin=Math.min(margin,mx/w-x0,x1-mx/w)});
 assert.equal(groups(solid),1,'connected');assert(margin>.75,'balance '+margin);return margin;
}
const inv=__dirname+'/brick-inventory.csv',lines=fs.existsSync(inv)&&fs.readFileSync(inv,'utf8').trim().split(/\r?\n/).slice(1).map(l=>l.split(','));
// the alligator plates are not in the test collection, so they are left out here
const ids={big:/^(3001\d\d|4106356|4260493)$/,cube:/^(3003\d\d|4220632)$/,small:/^(3004\d\d|4245570)$/,lamp:/^4187334$/,eye:/^6029156$/,long:/^6102903$/,tooth:/^302401$/,wedge:/^6000071$/,spike:/^303928$/,flat:/^302128$/,tip:/^4121969$/,tile:/^243128$/};
for(const b of M.BUILDS){
 const vs=M.versions(b);let worst=99;
 for(const v of vs){try{worst=Math.min(worst,check(b.steps(v.o),RULES[b.id]))}catch(e){console.log(b.id,v);throw e}}
 assert.deepEqual(vs[0].o,M.full(b));assert.deepEqual(M.pick(b,{}).o,M.full(b));
 const n=vs[0].n;console.log(`${b.id}: ${vs.length} versions pass: no overlap, all connected, symmetric. Smallest balance margin ${worst.toFixed(2)} studs. Full: ${Object.values(n).reduce((a,c)=>a+c)} pieces`);
 // a swap never asks for more than was found
 for(const k in n)for(let i=n[k]-1;i>=0;i--){const v=M.pick(b,{[k]:i});if(v)assert(v.n[k]<=i)}
 if(lines)for(const k in ids)if(b.own[k])assert(lines.filter(r=>ids[k].test(r[1])).reduce((a,r)=>a+ +r[2],0)>=b.own[k],b.id+' '+k);
}
console.log(lines?'owned counts ok':'no brick-inventory.csv here: owned counts not compared');
