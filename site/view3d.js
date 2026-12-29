// The turning 3D model. One canvas, moved from screen to screen. Needs three.min.js and builds.js.
function make3D(calm){
 const V=THREE.Vector3,P=.4,cv=document.createElement('canvas'),R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true});
 cv.tabIndex=0;cv.setAttribute('role','img');
 const scene=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,.1,200);
 scene.add(new THREE.HemisphereLight(0xffffff,0xb8a68a,.72));
 const sun=new THREE.DirectionalLight(0xffffff,.55);sun.position.set(-4,26,16);sun.target.position.set(5,0,2);scene.add(sun,sun.target);
 const HOT=new THREE.MeshBasicMaterial({color:0xff5a1f,side:THREE.BackSide});
 // Prism: profile in (u = downhill, v = up), extruded across the width.
 function prism(prof,wide){
  const a=[],n=prof.length,q=(i,s)=>[prof[i%n][0],prof[i%n][1],s?wide:0];
  for(let i=1;i<n-1;i++){a.push(...q(0,0),...q(i+1,0),...q(i,0),...q(0,1),...q(i,1),...q(i+1,1))}
  for(let i=0;i<n;i++)a.push(...q(i,0),...q(i+1,0),...q(i+1,1),...q(i,0),...q(i+1,1),...q(i,1));
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.computeVertexNormals();return g;
 }
 const cyl=new THREE.CylinderGeometry(.3,.3,.2,20);
 function brick(p){
  const G=new THREE.Group(),T=p.T,H=T.h*P,mat=new THREE.MeshLambertMaterial({color:COL[p.c]}),line=new THREE.LineBasicMaterial({color:p.c==='forest'||p.c==='slate'?0x9fc5ae:0x2b3440});
  const e=.02;let body;
  const add=(geo,m)=>{const o=new THREE.Mesh(geo,m||mat);G.add(o);return o};
  const stud=(x,y,h)=>{const o=add(cyl);o.position.set(x+.5,h+.1,y+.5);const r=new THREE.LineSegments(new THREE.EdgesGeometry(cyl,40),line);r.position.copy(o.position);G.add(r)};
  if(T.s==='eye'){
   const s=p.f==='-y'?-1:1,y=s<0?0:1,put=(r,t,c,off)=>{const o=add(new THREE.CylinderGeometry(r,r,t,28),new THREE.MeshLambertMaterial({color:c}));o.rotation.x=Math.PI/2;o.position.set(.5,.6,y+s*off);return o};
   put(.5,.2,0xffffff,.1);put(.29,.04,0x101820,.21);const w=put(.09,.04,0xffffff,.24);w.position.y+=.12;w.position.x-=.08;
   const h=put(.58,.24,0,.1);h.material=HOT;G.hull=h;return G;
  }
  if(T.s==='slope'||T.s==='thin'){
   const alongX=p.f[1]==='x',D=alongX?p.w:p.d,W=alongX?p.d:p.w,top=T.s==='slope'?1:.06;
   body=prism([[e,0],[D-e,0],[D-e,.16],[top,H],[e,H]],W-2*e);
   // map (u,v,width) to world axes for the downhill direction
   const m=new THREE.Matrix4(),s=p.f[0]==='+'?1:-1;
   if(alongX)m.set(s,0,0,s>0?0:p.w, 0,1,0,0, 0,0,1,e, 0,0,0,1);else m.set(0,0,1,e, 0,1,0,0, s,0,0,s>0?0:p.d, 0,0,0,1);
   body.applyMatrix4(m);body.computeVertexNormals();mat.side=THREE.DoubleSide;
   if(T.s==='slope')for(let i=0;i<W;i++){const u=s>0?0:D-1;alongX?stud(u,i,H):stud(i,u,H)}
  }else{
   body=new THREE.BoxGeometry(p.w-2*e,H-.01,p.d-2*e);body.translate(p.w/2,H/2,p.d/2);
   if(T.s!=='tile')for(let i=0;i<p.w;i++)for(let j=0;j<p.d;j++)stud(i,j,H);
   if(p.k==='lamp'){const s=p.f==='-y'?-1:1,o=add(cyl);o.rotation.x=Math.PI/2;o.position.set(.5,.6,(s<0?0:1)+s*.08)}
  }
  add(body);G.add(new THREE.LineSegments(new THREE.EdgesGeometry(body,20),line));
  const hg=new THREE.BoxGeometry(p.w+.18,H+.18,p.d+.18);hg.translate(p.w/2,H/2,p.d/2);
  if(T.s==='slope'||T.s==='thin'){const c=body.clone();c.computeBoundingBox();const b=c.boundingBox,k=b.getCenter(new V()),z=b.getSize(new V());c.translate(-k.x,-k.y,-k.z);c.scale(1+.2/z.x,1+.22/z.y,1+.2/z.z);c.translate(k.x,k.y,k.z);
   const back=HOT.clone();back.side=p.f==='+x'||p.f==='-y'?THREE.BackSide:THREE.FrontSide;G.hull=new THREE.Mesh(c,HOT);G.hull.userData.c=c;
   // the mapping can mirror the winding, so orient every triangle outward first
   const a=c.attributes.position,A=new V(),B=new V(),C=new V(),n=new V();for(let i=0;i<a.count;i+=3){A.fromBufferAttribute(a,i);B.fromBufferAttribute(a,i+1);C.fromBufferAttribute(a,i+2);n.copy(B).sub(A).cross(C.clone().sub(A));if(n.dot(A.clone().add(B).add(C).divideScalar(3).sub(k))<0){a.setXYZ(i+1,C.x,C.y,C.z);a.setXYZ(i+2,B.x,B.y,B.z)}}
  }else G.hull=new THREE.Mesh(hg,HOT);
  G.add(G.hull);return G;
 }
 let objs=[],parts=[],S=[],join={},step=0,home=[0,0],az=0,el=0,zoom=1,t0=0,raf=0,W=0,H=0;
 // step 0 or past the end: the whole model
 const shown=p=>{const s=S[step-1];if(!s)return true;if(s.g)return p.g===s.g&&p.step<=step;return p.step<=step&&(!p.g||join[p.g]<=step)};
 const fresh=p=>{const s=S[step-1];return !!s&&(p.step===step||(!!s.a&&p.g===s.a))};
 function frame(list,pad){
  const dir=new V(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)),b=new THREE.Box3();
  for(const p of list){b.expandByPoint(new V(p.x,p.z*P,p.y));b.expandByPoint(new V(p.x+p.w,(p.z+p.T.h)*P+.2,p.y+p.d))}
  const c=b.getCenter(new V());cam.position.copy(c).addScaledVector(dir,60);cam.up.set(0,1,0);cam.lookAt(c);cam.updateMatrixWorld();
  let mx=0,my=0;for(let i=0;i<8;i++){const v=new V(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z).applyMatrix4(cam.matrixWorldInverse);mx=Math.max(mx,Math.abs(v.x));my=Math.max(my,Math.abs(v.y))}
  const s=Math.max(mx/W,my/H)*pad/zoom;cam.left=-s*W;cam.right=s*W;cam.top=s*H;cam.bottom=-s*H;cam.updateProjectionMatrix();
 }
 function draw(now){
  raf=0;const s=S[step-1],k=calm.matches||!t0?1:Math.min(1,((now||performance.now())-t0)/750);
  if(!W||!H||!parts.length)return;
  for(const o of objs){const p=o.userData.p,on=shown(p),nw=fresh(p);o.visible=on;o.hull.visible=nw;o.position.copy(o.userData.home);
   if(on&&nw&&k<1){const m=s.a?0:p.j/p.n*.5,q=Math.max(0,Math.min(1,(k-m)/.5)),r=(1-q)**2*3;if(p.k==='eye')o.position.z+=(p.f==='-y'?-1:1)*r;else o.position.y+=r}
   if(on&&s&&s.hover===p.k)o.position.y+=1.5}
  frame(s&&s.g?parts.filter(p=>p.g===s.g):parts,s&&s.g?1.7:1.03);R.render(scene,cam);
  if(k<1)raf=requestAnimationFrame(draw);
 }
 const ask=()=>{raf=raf||requestAnimationFrame(draw)};
 const pts=new Map();let gap=0;
 cv.onpointerdown=e=>{pts.set(e.pointerId,e);cv.setPointerCapture(e.pointerId);gap=0};
 cv.onpointerup=cv.onpointercancel=e=>{pts.delete(e.pointerId);gap=0};
 cv.onpointermove=e=>{const o=pts.get(e.pointerId);if(!o)return;const dx=e.clientX-o.clientX,dy=e.clientY-o.clientY;pts.set(e.pointerId,e);
  if(pts.size>1){const [a,b]=[...pts.values()],g=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(gap)zoom=Math.max(.7,Math.min(4,zoom*g/gap));gap=g}
  else{az-=dx*.01;el=Math.max(-.3,Math.min(1.5,el+dy*.01))}api.turned(true);ask()};
 cv.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.7,Math.min(4,zoom*Math.exp(-e.deltaY*.001)));api.turned(true);ask()},{passive:false});
 const size=()=>{const b=cv.parentNode;if(!b)return;W=b.clientWidth;H=b.clientHeight;if(!W||!H)return;R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.setSize(W,H,false);draw()};
 const ro=new ResizeObserver(size);let key;
 const api={cv,turned(){},
  // key: which version of which build is loaded, so the bricks are only made again when it changes
  show(box,k,steps,view,n,label){
   if(cv.parentNode!==box){ro.disconnect();pts.clear();box.append(cv);ro.observe(box)}
   if(k!==key){key=k;S=steps;join={};S.forEach((s,i)=>{if(s.a)join[s.a]=i+1});home=view;api.reset();
    parts=S.flatMap((s,i)=>s.p.map((p,j,all)=>({j,n:all.length,k:p[0],T:TYPES[p[0]],x:p[1],y:p[2],z:p[3],w:p[4],d:p[5],f:p[6],c:p[7]||'grey',step:i+1,g:s.g})));
    objs.forEach(o=>{scene.remove(o);o.traverse(m=>{if(m.geometry&&m.geometry!==cyl)m.geometry.dispose()})});objs=parts.map(p=>{const o=brick(p);o.userData={p,home:new V(p.x,p.z*P,p.y)};scene.add(o);return o})}
   step=n;t0=performance.now();cv.setAttribute('aria-label',label);size();ask();
  },
  reset(){[az,el]=home;zoom=1;api.turned(false);ask()}};
 return api;
}
