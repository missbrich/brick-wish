// Every build in the library. Shared by the site and by check.js.
// Units: x and y in studs, z and h in plates (a brick is 3 plates tall). Head is at low x.
const COL={grey:'#9aa3ab',light:'#b4bcc3',ear:'#66717c',foot:'#858f98',white:'#ffffff',dark:'#2b3038',
 lime:'#a5ca18',green:'#00963e',bright:'#3fb54a',forest:'#1c5a35',slate:'#5b6166'};
// Biggest first: the order of the checklist. ids: plain piece numbers in the parts database.
const TYPES={
 base:{n:'4×10 plate',f:'plaque 4×10',h:1,w:10,d:4,ids:['3030']}, base8:{n:'4×8 plate',f:'plaque 4×8',h:1,w:8,d:4,ids:['3035']},
 long:{n:'2×6 brick',f:'brique 2×6',h:3,w:6,d:2,ids:['2456','44237']},
 big:{n:'2×4 brick',f:'brique 2×4',h:3,w:4,d:2,ids:['3001']}, cube:{n:'2×2 brick',f:'brique 2×2',h:3,w:2,d:2,ids:['3003']},
 spike:{n:'2×2 slope',f:'pente 2×2',h:3,s:'slope',w:2,d:2,ids:['3039']}, flat:{n:'2×3 plate',f:'plaque 2×3',h:1,w:3,d:2,ids:['3021']},
 tile:{n:'1×4 smooth tile',f:'plaque lisse 1×4',h:1,s:'tile',w:4,d:1,ids:['2431']},
 small:{n:'1×2 brick',f:'brique 1×2',h:3,w:2,d:1,ids:['3004','3065']}, tip:{n:'1×2 slope',f:'pente 1×2',h:3,s:'slope',w:2,d:1,ids:['3040','3040a','3040b']},
 wedge:{n:'1×2 thin slope',f:'pente fine 1×2',h:2,s:'thin',w:2,d:1,ids:['85984']},
 lamp:{n:'1×1 brick, side stud',f:'brique 1×1, tenon sur le côté',h:3,w:1,d:1,ids:['4070','87087','47905','4733']},
 tooth:{n:'1×1 plate',f:'plaque 1×1',h:1,w:1,d:1,ids:['3024']},
 eye:{n:'round eye',f:'œil rond',h:2,s:'eye',w:1,d:1,ids:['98138'],only:/\bEye\b/}};

// Step: title and text in English (t, d) and French (f). Piece: [type, x, y, z, size in x, size in y, facing, colour]
function elephant(o){
 const S=[],step=(t,d,f,p,more)=>S.push({t,d,f,p,...more}),z=o.legs==='none'?-3:0;
 const sq=(k,x,y,h,c,turn)=>k==='cube'?[['cube',x,y,h,2,2,0,c]]:turn?[['small',x,y,h,1,2,0,c],['small',x+1,y,h,1,2,0,c]]:[['small',x,y,h,2,1,0,c],['small',x,y+1,h,2,1,0,c]];
 const row=(k,x,h,c)=>k==='big'?[['big',x,0,h,2,4,0,c]]:[['cube',x,0,h,2,2,0,c],['cube',x,2,h,2,2,0,c]];
 const both=k=>k==='big';
 step('Set out the feet',both(o.feet)?'Two long bricks. Leave 2 studs between front and back.':'Left and right feet touch. Leave 2 studs between front and back.',
  ['Place les pattes',both(o.feet)?'Deux briques longues. Laisse 2 tenons entre l’avant et l’arrière.':'Les pattes gauche et droite se touchent. Laisse 2 tenons entre l’avant et l’arrière.'],
  [...row(o.feet,4,0,'foot'),...row(o.feet,8,0,'foot')]);
 if(o.legs!=='none')step('Make the legs taller','Cover the feet with one more layer.',['Fais grandir les pattes','Couvre les pattes avec une couche de plus.'],[...row(o.legs,4,3),...row(o.legs,8,3)]);
 step('Join the legs','Two long bricks reach from the front legs over the gap. Then cover the back legs.',
  ['Relie les pattes','Deux briques longues partent des pattes avant et passent au-dessus du vide. Couvre ensuite les pattes arrière.'],
  [['big',4,0,6+z,4,2],['big',4,2,6+z,4,2],...row(o.rear,8,6+z)]);
 step('Lock the body','Now the other way round: one across the front, two along the back.',
  ['Solidifie le corps','Maintenant dans l’autre sens : une en travers à l’avant, deux dans la longueur à l’arrière.'],
  [['big',4,0,9+z,2,4],['big',6,0,9+z,4,2],['big',6,2,9+z,4,2]]);
 step('Round the back',o.rump?'Leave 2 empty rows at the front and 1 at the back.':'Leave 3 empty rows at the front and 1 at the back.',
  ['Arrondis le dos',o.rump?'Laisse 2 rangées vides à l’avant et 1 à l’arrière.':'Laisse 3 rangées vides à l’avant et 1 à l’arrière.'],
  [...row(o.hump,o.rump?6:7,12+z),...(o.rump?[['small',8,0,12+z,1,2],['small',8,2,12+z,1,2]]:[])]);
 if(o.tail==='full'){
  step('Make the tail','The square brick goes on top of the small one. It hangs over the front by 1 row.',
   ['Prépare la queue','La brique carrée se pose sur la petite. Elle dépasse d’une rangée à l’avant.'],[['small',10,1,9+z,1,2],['cube',9,1,12+z,2,2]],{g:'tail'});
  step('Put on the tail!','Press it on the middle of the last row.',['Mets la queue !','Appuie-la au milieu de la dernière rangée.'],[],{a:'tail'});
 }else if(o.tail==='stub')step('Add the tail','Press it on the middle of the last row. It hangs over the back by 1 row.',
  ['Ajoute la queue','Appuie-la au milieu de la dernière rangée. Elle dépasse d’une rangée à l’arrière.'],[['cube',9,1,12+z,2,2]]);
 step('Start the head','Side by side. They stick out 2 studs at the front.',['Commence la tête','Côte à côte. Elles dépassent de 2 tenons à l’avant.'],
  [['big',2,0,12+z,4,2,0,'light'],['big',2,2,12+z,4,2,0,'light']]);
 if(o.tusks)step('Add the tusks','Push them up from below, at the front corners. They stick out 1 stud.',
  ['Ajoute les défenses','Pousse-les par en dessous, aux coins avant. Elles dépassent de 1 tenon.'],[['small',1,0,9+z,2,1,0,'white'],['small',1,3,9+z,2,1,0,'white']]);
 const low=o.earLow==='none'?[]:[...sq(o.earLow,4,-2,9+z,'ear'),...sq(o.earLow,4,4,9+z,'ear')],up=[...sq(o.earUp,4,-2,12+z,'ear',1),...sq(o.earUp,4,4,12+z,'ear',1)];
 step('Start two ears',low.length?'Make the same small tower twice.':'One layer for each ear.',
  ['Commence les deux oreilles',low.length?'Fais deux fois la même petite tour.':'Une couche pour chaque oreille.'],[...low,...up],{g:'ears'});
 step('Finish the ears','A long brick on top of each one, pointing inward.',['Termine les oreilles','Une brique longue sur chacune, tournée vers l’intérieur.'],
  [['big',4,-2,15+z,2,4,0,'ear'],['big',4,2,15+z,2,4,0,'ear']],{g:'ears'});
 step('Put on the ears!','The long bricks meet in the middle, at the back of the head.',['Mets les oreilles !','Les briques longues se rejoignent au milieu, à l’arrière de la tête.'],[],{a:'ears'});
 const tip=o.tip==='big';
 step('Start the trunk',tip?'The tip sticks out 2 studs at the front.':'The tip sticks out 1 stud at the front.',
  ['Commence la trompe',tip?'Le bout dépasse de 2 tenons à l’avant.':'Le bout dépasse de 1 tenon à l’avant.'],
  [tip?['big',-2,1,3+z,4,2,0,'light']:['cube',-1,1,3+z,2,2,0,'light'],...sq(o.trunk,0,1,6+z,'light'),...sq(o.trunk,0,1,9+z,'light',1)],{g:'trunk'});
 step('Finish the trunk','The long brick on top points the other way.',['Termine la trompe','La brique longue du haut part dans l’autre sens.'],
  [...sq(o.trunk,0,1,12+z,'light'),['big',0,1,15+z,4,2,0,'light']],{g:'trunk'});
 step('Put on the trunk!','Press it on the middle, right in front of the ears.',['Mets la trompe !','Appuie-la au milieu, juste devant les oreilles.'],[],{a:'trunk'});
 if(o.eyes)step('Add the eyes','Side studs point outward. Push one eye onto each.',['Ajoute les yeux','Les tenons de côté pointent vers l’extérieur. Fixe un œil sur chacun.'],
  [['lamp',3,0,15+z,1,1,'-y','light'],['lamp',3,3,15+z,1,1,'+y','light'],['eye',3,0,15+z,1,1,'-y'],['eye',3,3,15+z,1,1,'+y']]);
 else step('Add the eyes','One small brick on each side of the trunk. Use dark ones if you can.',
  ['Ajoute les yeux','Une petite brique de chaque côté de la trompe. Prends-les foncées si tu peux.'],[['small',2,0,15+z,2,1,0,'dark'],['small',2,3,15+z,2,1,0,'dark']]);
 step('Close the head',o.brow===2?'Two bricks across. They hold the trunk, eyes and ears in place.':'One brick across. It holds the trunk and the eyes in place.',
  ['Ferme la tête',o.brow===2?'Deux briques en travers. Elles tiennent la trompe, les yeux et les oreilles.':'Une brique en travers. Elle tient la trompe et les yeux.'],
  [['big',2,0,18+z,2,4,0,'light'],...(o.brow===2?[['big',4,0,18+z,2,4,0,'light']]:[])]);
 return S;
}
function alligator(o){
 const S=[],step=(t,d,f,p,more)=>S.push({t,d,f,p,...more}),b=(k,x,y,z,w,d,c,face=0)=>[k,x,y,z,w,d,face,c];
 // the 4×8 plate gives a body one row shorter: everything behind the gap moves 2 studs forward
 const short=o.plate==='base8',m=short?2:0,row=l=>short?[]:l;
 step('Set out four feet',`Leave 2 studs between left and right, and ${4-m} between front and back.`,
  ['Place les quatre pattes',`Laisse 2 tenons entre la gauche et la droite, et ${4-m} entre l’avant et l’arrière.`],
  [b('cube',7,-1,0,2,2,'lime'),b('cube',7,3,0,2,2,'lime'),b('cube',13-m,-1,0,2,2,'lime'),b('cube',13-m,3,0,2,2,'lime')]);
 step('Press the plate on top','The feet stick out 1 stud on each side. The plate hangs over 1 stud at the front and back.',
  ['Pose la plaque dessus','Les pattes dépassent de 1 tenon de chaque côté. La plaque dépasse de 1 tenon à l’avant et à l’arrière.'],[b(o.plate,6,0,3,10-m,4,'slate')]);
 step('Add the bottom jaw','It sits in the middle and sticks out 4 studs at the front.',['Ajoute la mâchoire du bas','Elle se place au milieu et dépasse de 4 tenons à l’avant.'],
  [b('long',2,1,4,6,2,'bright'),b('small',6,0,4,2,1,'forest'),b('small',6,3,4,2,1,'forest')]);
 step('Fill in the belly','Leave the middle of the last 2 rows empty for the tail.',['Remplis le ventre','Laisse vide le milieu des 2 dernières rangées pour la queue.'],
  [b('big',8,0,4,2,4,'green'),b('big',10,0,4,2,4,'green'),...row([b('big',12,0,4,2,4,'green')]),b('small',14-m,0,4,2,1,'forest'),b('small',14-m,3,4,2,1,'forest')]);
 step('Bottom teeth','Put a pair at the tip, skip one row, then add another pair.',['Les dents du bas','Mets une paire au bout, saute une rangée, puis ajoute une autre paire.'],
  [b('tooth',2,1,7,1,1,'white'),b('tooth',2,2,7,1,1,'white'),b('tooth',4,1,7,1,1,'white'),b('tooth',4,2,7,1,1,'white')]);
 step('Build up the back','Start with a brick going across. Leave 1 empty row behind the teeth.',['Monte le dos','Commence par une brique en travers. Laisse 1 rangée vide derrière les dents.'],
  [b('big',6,0,7,2,4,'forest'),b('big',8,0,7,4,2,'forest'),b('big',8,2,7,4,2,'forest'),...row([b('big',12,0,7,2,4,'forest')])]);
 step('Make the top jaw','Put 2 teeth side by side. Press the brick down on them, so they sit under its second row.',
  ['Prépare la mâchoire du haut','Mets 2 dents côte à côte. Appuie la brique dessus pour qu’elles soient sous sa deuxième rangée.'],
  [b('tooth',3,1,9,1,1,'white'),b('tooth',3,2,9,1,1,'white'),b('long',2,1,10,6,2,'bright')],{g:'jaw',hover:'long'});
 step('Put on the top jaw!','Press it onto the first brick that goes across. The mouth stays open.',['Mets la mâchoire du haut !','Appuie-la sur la première brique en travers. La gueule reste ouverte.'],[],{a:'jaw'});
 step('Cheeks and nose','The cheeks slope outward. The nose slopes forward.',['Les joues et le nez','Les joues descendent vers l’extérieur. Le nez descend vers l’avant.'],
  [b('wedge',6,0,10,2,1,'green','-y'),b('wedge',6,3,10,2,1,'green','+y'),b('wedge',2,1,13,1,2,'green','-x')]);
 step('Add the eyes','Side studs point outward. Push one eye onto each.',['Ajoute les yeux','Les tenons de côté pointent vers l’extérieur. Fixe un œil sur chacun.'],
  [b('lamp',6,1,13,1,1,'green','-y'),b('lamp',6,2,13,1,1,'green','+y'),b('eye',6,1,13,1,1,'white','-y'),b('eye',6,2,13,1,1,'white','+y')]);
 step('Eyebrow and spikes','The slopes go down toward the tail.',['Le sourcil et les pointes','Les pointes du dos descendent vers la queue.'],
  [b('wedge',6,1,16,1,2,'green','-x'),b('spike',8,1,10,2,2,'green','+x'),b('spike',10,1,10,2,2,'green','+x'),...row([b('spike',12,1,10,2,2,'green','+x')])]);
 step('Start the tail','Lay the plates end to end. The long brick hangs over the front by 2 studs.',['Commence la queue','Mets les plaques bout à bout. La brique longue dépasse de 2 tenons à l’avant.'],
  [b('flat',16-m,1,3,3,2,'green'),b('flat',19-m,1,3,3,2,'green'),b('big',14-m,1,4,4,2,'green'),b('cube',18-m,1,4,2,2,'green')],{g:'tail'});
 step('Finish the tail','The smooth tiles lock the two bricks together.',['Termine la queue','Les plaques lisses tiennent les deux briques ensemble.'],
  [b('spike',14-m,1,7,2,2,'green','+x'),b('tile',16-m,1,7,4,1,'green'),b('tile',16-m,2,7,4,1,'green'),b('tip',20-m,1,4,2,1,'green','+x'),b('tip',20-m,2,4,2,1,'green','+x')],{g:'tail'});
 step('Put on the tail!','Press the long brick into the gap at the back.',['Mets la queue !','Appuie la brique longue dans l’espace vide à l’arrière.'],[],{a:'tail'});
 return S;
}

// opts: ways to change the build: [option, its values (first = full design), how much each value costs the look].
// own: most of each kind a swap may ask for when we don't know which sets the family has.
// words: what finds it in a search (no accents). near: ideas it is the closest answer to.
const BUILDS=[
 {id:'elephant',level:4,bg:'#cfe6f5',view:[-.62,.42],steps:elephant,maxCost:20,
  opts:[['legs',['cube','big','none'],[0,1,4]],['feet',['cube','big'],[0,1]],['rear',['big','cube'],[0,1]],['hump',['big','cube'],[0,1]],
 ['tip',['big','cube'],[0,2]],['brow',[2,1],[0,3]],['earLow',['cube','small','none'],[0,1,5]],['earUp',['cube','small'],[0,1]],
 ['trunk',['cube','small'],[0,1.5]],['rump',[1,0],[0,1]],['tail',['full','stub','none'],[0,3,6]],['tusks',[1,0],[0,8]],['eyes',[1,0],[0,7]]],
  own:{big:27,cube:20,small:24,lamp:4,eye:4},
  en:{name:'Elephant',one:'an elephant',keep:'Keep my elephant',try:'Try this big animal.'},fr:{name:'Éléphant',one:'un éléphant',keep:'Garder mon éléphant',try:'Essaie ce grand animal.'},
  words:['elephant','mammoth','mammouth'],
  near:['animal','giraffe','girafe','hippo','hippopotamus','hippopotame','rhino','rhinoceros','horse','cheval','cow','vache','lion','tiger','tigre','bear','ours','dog','chien','cat','chat','zebra','zebre','camel','chameau','pig','cochon','sheep','mouton','unicorn','licorne','monkey','singe','rabbit','lapin','bunny','mouse','souris','fox','renard','wolf','loup','panda','koala','deer','cerf'],
  changed:o=>[[o.legs==='none','shorter legs','des pattes plus courtes'],[o.earLow==='none','smaller ears','des oreilles plus petites'],[o.tip!=='big','a shorter trunk tip','un bout de trompe plus court'],
   [o.tail==='stub','a shorter tail','une queue plus courte'],[o.tail==='none','no tail','le dos sans queue'],[!o.tusks,'no tusks','la bouche sans défenses'],[!o.eyes,'plain bricks for eyes','de simples briques pour les yeux']]},
 {id:'alligator',level:4,bg:'#ffe6a3',view:[-.95,.6],steps:alligator,maxCost:20,
  opts:[['plate',['base','base8'],[0,1]]],own:{base:1,base8:1,long:2,big:9,cube:5,spike:4,flat:2,tile:2,small:4,tip:2,wedge:4,lamp:2,tooth:6,eye:2},
  en:{name:'Alligator',one:'an alligator',keep:'Keep my alligator',try:'Try this toothy animal.'},fr:{name:'Alligator',one:'un alligator',keep:'Garder mon alligator',try:'Essaie cet animal plein de dents.'},
  words:['alligator','crocodile','croco','gator','caiman'],
  near:['dinosaur','dinosaure','dino','trex','rex','lizard','lezard','snake','serpent','dragon','shark','requin','fish','poisson','turtle','tortue','frog','grenouille','whale','baleine','reptile','monster','monstre','iguana','iguane','dolphin','dauphin','crab','crabe'],
  changed:o=>[[o.plate==='base8','a shorter body','un corps plus court']]}];
const full=b=>Object.fromEntries(b.opts.map(o=>[o[0],o[1][0]]));
const count=S=>{const n={};for(const k in TYPES)n[k]=0;for(const s of S)for(const p of s.p)n[p[0]]++;return n};
// Every version, cheapest change first. Versions that change the look too much are left out.
function versions(b){
 if(b.all)return b.all;
 let l=[[{},0]];for(const [k,vals,cost] of b.opts)l=l.flatMap(([o,c])=>vals.map((v,i)=>[{...o,[k]:v},c+cost[i]]));
 const base=count(b.steps(full(b)));
 return b.all=l.filter(([,c])=>c<=b.maxCost).map(([o,c])=>{const n=count(b.steps(o));for(const k in n)c+=Math.max(0,n[k]-base[k])*.1;return{o,c,n}}).sort((x,y)=>x.c-y.c);
}
// max: {kind: most we can use}. Returns the version closest to the full one that fits, or undefined.
function pick(b,max){
 const fits=n=>Object.keys(n).every(k=>n[k]<=(max[k]??b.own[k]??0)),o=full(b),n=count(b.steps(o));
 return fits(n)?{o,c:0,n}:versions(b).find(v=>fits(v.n));
}
if(typeof module!=='undefined')module.exports={TYPES,BUILDS,full,count,versions,pick};
