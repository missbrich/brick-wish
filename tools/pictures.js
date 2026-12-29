// Usage: node tools/pictures.js   Draws site/img/: every model, every kind of piece, and the app icons. Run it after adding a build. Needs playwright.
const {chromium}=require('playwright'),fs=require('fs'),site=__dirname+'/../site/';
(async()=>{fs.mkdirSync(site+'img',{recursive:true});
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage({deviceScaleFactor:2});
 await p.setContent('<div id="box" style="width:280px;height:220px"></div>');
 for(const f of ['three.min.js','builds.js','view3d.js'])await p.addScriptTag({path:site+f});
 const out=await p.evaluate(()=>{const v=make3D({matches:true}),box=document.getElementById('box'),r={};
  for(const b of BUILDS){v.show(box,b.id,b.steps(full(b)),b.view,0,'');r[b.id]=v.cv.toDataURL()}
  box.style.width='87px';box.style.height='69px';
  for(const k in TYPES){const T=TYPES[k],f=T.s==='slope'?'+x':T.s==='thin'||k==='lamp'||T.s==='eye'?'+y':0;v.show(box,k,[{p:[[k,0,0,0,T.w,T.d,f,'light']]}],[T.s==='slope'?.62:-.62,.42],0,'');r[k]=v.cv.toDataURL()}
  return r});
 for(const k in out)fs.writeFileSync(site+'img/'+k+'.png',Buffer.from(out[k].split(',')[1],'base64'));
 const src=fs.readFileSync(site+'app.js','utf8'),svg=new Function("const INK='#22143f';"+src.match(/function logo\(w\)\{[\s\S]*?\n\}/)[0]+';return logo(76)')();
 for(const n of [180,192,512]){const q=await b.newPage({viewport:{width:100,height:100},deviceScaleFactor:n/100});await q.setContent(`<body style="margin:0;background:#f7f1e8;height:100px;display:grid;place-items:center">${svg}`);await q.screenshot({path:site+`img/icon-${n}.png`})}
 await b.close()})()
