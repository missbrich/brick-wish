// Brick Wish: every screen, and everything saved on the phone. No server.
{
const KEY='brick-wish',$=s=>document.querySelector(s),INK='#22143f';
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const PETS=[['bunny','Bunny','Lapin'],['bear','Bear','Ours'],['cat','Cat','Chat'],['dog','Dog','Chien'],['fox','Fox','Renard'],['frog','Frog','Grenouille']];
const AGES=[1.5,2,3,4,5,6,7,8,9,10,11,12],LEVELS=[1.5,4,6,9];
const LIB=Object.fromEntries(BUILDS.map(b=>[b.id,b]));

/* ---- saved data ---- */
// kids: {id, nick, pet, age, on: levels}. sets: {num, name, n, duplo, img, parts: [[piece, colour, count, name, plain piece]], lost: {'piece|colour': n}}.
// hist: finished builds. notes: what a child saw instead. play: where each child is in each build.
const blank=()=>({v:1,lang:/^fr/i.test(navigator.language||'')?'fr':'en',kids:[],kid:null,sets:[],hist:[],notes:[],play:{},tipSeen:false});
const int=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max,str=(t,max)=>typeof t==='string'?t.slice(0,max):'';
const tally=o=>Object.fromEntries(Object.entries(o&&typeof o==='object'?o:{}).filter(([k,n])=>k in TYPES&&int(n,999)));
// Used for the phone's own data and for a pasted copy, so nothing odd gets in.
function tidy(d){
 const s=blank(),list=x=>Array.isArray(x)?x.filter(y=>y&&typeof y==='object'):[];if(!d||typeof d!=='object')return s;
 if(d.lang==='en'||d.lang==='fr')s.lang=d.lang;s.tipSeen=!!d.tipSeen;
 s.kids=list(d.kids).filter(k=>/^\w{1,20}$/.test(k.id)&&str(k.nick,16).trim()&&AGES.includes(k.age)).map(k=>{
  const on=LEVELS.filter(l=>Array.isArray(k.on)&&k.on.includes(l));return{id:k.id,nick:str(k.nick,16).trim(),pet:int(k.pet,5)?k.pet:0,age:k.age,on:k.age<3?[1.5]:on.length?on:suggest(k.age)}});
 const kid=id=>s.kids.some(k=>k.id===id);s.kid=kid(d.kid)?d.kid:null;
 s.sets=list(d.sets).filter(x=>/^\d{3,7}-\d{1,3}$/.test(x.num)).map(x=>({num:x.num,name:str(x.name,200),n:int(x.n,99999)?x.n:0,duplo:!!x.duplo,img:str(x.img,200),parts:Array.isArray(x.parts)?x.parts.filter(Array.isArray):[],
  lost:Object.fromEntries(Object.entries(x.lost||{}).filter(([k,n])=>k.length<60&&int(n,9999)&&n))}));
 s.hist=list(d.hist).filter(h=>kid(h.kid)&&h.build in LIB).map(h=>({kid:h.kid,build:h.build,at:+h.at||0,find:+h.find||0,time:+h.time||0}));
 s.notes=list(d.notes).filter(n=>kid(n.kid)&&n.build in LIB).map(n=>({kid:n.kid,build:n.build,at:+n.at||0,text:str(n.text,300)}));
 for(const [k,p] of Object.entries(d.play||{})){const [a,b]=k.split('/');if(kid(a)&&b in LIB&&p)s.play[k]={limits:tally(p.limits),have:tally(p.have),step:int(p.step,99)?p.step:0,find:+p.find||0,start:+p.start||0,full:!!p.full}}
 return s;
}
const suggest=a=>a?[a>=9?9:a>=6?6:a>=4?4:1.5]:[];
let S;try{S=tidy(JSON.parse(localStorage.getItem(KEY)))}catch(e){S=blank()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));return true}catch(e){toast(L('This phone could not save that. Its storage may be full.','Ce téléphone n’a pas pu enregistrer. Sa mémoire est peut-être pleine.'));return false}}
const L=(e,f)=>S.lang==='fr'?f:e;
let timer;function toast(t){$('#toast').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',5000)}

/* ---- pictures and small parts ---- */
const ic=(d,w=40,sw=3)=>`<svg aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" style="flex:none"><path d="${d}"/></svg>`;
const LEFT='M15 5l-7 7 7 7',RIGHT='M9 5l7 7-7 7',PLUS='M12 5v14M5 12h14',SAY='M4 10v4h4l5 4V6l-5 4zM16.500 9q2 3 0 6M19 6.500q4 5.500 0 11';
const GEAR='M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0M10.300 3h3.400l.6 2.600 1.900 1.100 2.500-.8 1.700 2.900-1.900 1.800v2.800l1.900 1.800-1.700 2.900-2.500-.8-1.900 1.100-.6 2.600h-3.400l-.6-2.600-1.900-1.100-2.500.8-1.700-2.900 1.900-1.800v-2.800L3.600 8.800l1.700-2.900 2.500.8 1.900-1.100z';
const TABS={main:'M4 10h16v10H4zM7 10V6h4v4M13 10V6h4v4',sets:'M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9',kids:'M8 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0M4 21c0-5 4-7 8-7s8 2 8 7'};
function logo(w){
 let star='';for(let k=0;k<10;k++){const r=k%2?14:30;star+=`${(100+r*Math.sin(k*Math.PI/5)).toFixed(1)},${(38-r*Math.cos(k*Math.PI/5)).toFixed(1)} `}
 return `<svg aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 200 200" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" style="flex:none"><g fill="#ff5a1f"><rect x="38" y="70" width="40" height="30" rx="8"/><rect x="122" y="70" width="40" height="30" rx="8"/><rect x="20" y="88" width="160" height="98" rx="20"/></g><polygon points="${star}" fill="#ffd23f" transform="rotate(10 100 38)"/><g stroke="none"><circle cx="68" cy="128" r="11" fill="${INK}"/><circle cx="132" cy="128" r="11" fill="${INK}"/><circle cx="72" cy="124" r="4" fill="#fff"/><circle cx="136" cy="124" r="4" fill="#fff"/><circle cx="46" cy="148" r="9" fill="#ffb08f"/><circle cx="154" cy="148" r="9" fill="#ffb08f"/></g><path d="M82 144q18 20 36 0"/></svg>`;
}
const EARS={bunny:['<ellipse cx="36" cy="30" rx="11" ry="27"/><ellipse cx="64" cy="30" rx="11" ry="27"/>','#fff'],bear:['<circle cx="24" cy="38" r="14"/><circle cx="76" cy="38" r="14"/>','#c98a5b'],cat:['<path d="M23 50L22 16L46 36M77 50L78 16L54 36"/>','#b9b4c7'],
 dog:['<ellipse cx="19" cy="58" rx="10" ry="22"/><ellipse cx="81" cy="58" rx="10" ry="22"/>','#ecc894'],fox:['<path d="M22 52L18 14L46 36M78 52L82 14L54 36"/>','#f39a5f'],frog:['<circle cx="33" cy="36" r="13"/><circle cx="67" cy="36" r="13"/>','#8fce7a']};
const face=(pet,w)=>{const [ears,f]=EARS[PETS[pet][0]];return `<svg aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 100 100" fill="${f}" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" style="flex:none">${ears}<circle cx="50" cy="64" r="31"/><g fill="${INK}" stroke="none"><circle cx="39" cy="60" r="4.500"/><circle cx="61" cy="60" r="4.500"/><ellipse cx="50" cy="69" rx="5" ry="3.500"/></g><path d="M42 76q8 7 16 0" fill="none"/></svg>`};
const BG=['#ffd3bf','#cfe6f5','#e4dcf4','#ffe6a3','#d5ecd0','#f7e3d0'];
const btn=(act,t,cls='',x='')=>`<button class="btn ${cls}" data-act="${act}" ${x}>${t}</button>`;
const big=(act,t)=>btn(act,t+ic(RIGHT,34),'big');
const back=(to,calm)=>`<button class="${calm?'sq':'round'}" data-act="go" data-to="${to}" aria-label="${L('Back','Retour')}">${ic(LEFT,calm?22:28)}</button>`;
const sayBtn=()=>'speechSynthesis' in window?`<button class="round" data-act="say" aria-label="${L('Read aloud','Lire à voix haute')}">${ic(SAY,30,2.6)}</button>`:'<span></span>';
const gear=calm=>`<button class="${calm?'sq':'round'}" data-act="settings" aria-label="${L('Settings','Réglages')}">${ic(GEAR,calm?26:32,2)}</button>`;
// The wheel is only on the screens around a build, never in the middle of one.
const bar=(left,wheel)=>`<div class="bar">${left}<span style="flex:none;display:flex;gap:10px">${sayBtn()}${wheel?gear():''}</span></div>`;
const lang=()=>btn('lang',L('Français','English'),'lang',`lang="${L('fr','en')}"`);
const top=(left,mid,right='')=>`<div class="bar">${left}<span class="mid">${mid}</span>${right}</div>`;
const h1=t=>`<h1 tabindex="-1">${t}</h1>`,p=(t,c='')=>`<p class="${c}">${t}</p>`;
const stage=(x,c='')=>`<div class="stage ${c}">${x}</div>`,main=(x,c='')=>`<div class="main ${c}">${x}</div>`;
const tabs=on=>`<nav class="tabs">${[['main',L('Build','Construire')],['sets',L('My sets','Mes boîtes')],['kids',L('Builds','Créations')]].map(([k,t])=>`<button data-act="go" data-to="${k}" ${k===on?'aria-current="page"':''}>${ic(TABS[k],24,2)}${t}</button>`).join('')}</nav>`;
const tile=(b,act='open',extra='',cls='')=>`<button class="tile ${cls}" style="background:${b.bg}" data-act="${act}" data-id="${b.id}"><img src="img/${b.id}.png" alt=""><b>${b[S.lang].name}</b>${extra}</button>`;
const pic=k=>`<img src="img/${k}.png" alt="">`,pname=k=>L(TYPES[k].n,TYPES[k].f);

/* ---- who, which builds, which pieces ---- */
const me=()=>S.kids.find(k=>k.id===S.kid);
// Under 3, and for a child on Duplo only, no build with small pieces is ever offered.
const allowed=(b,k=me())=>b.level===1.5?k.on.includes(1.5):k.age>=3&&Math.max(...k.on)>=b.level;
const mine=()=>BUILDS.filter(b=>allowed(b));
// How many of each kind the family's sets hold, minus the lost ones. Undefined while no set with small bricks is added.
function owned(){
 const sets=S.sets.filter(s=>!s.duplo);if(!sets.length)return;
 const n={};for(const k in TYPES){n[k]=0;for(const s of sets)for(const [a,c,q,name,plain] of s.parts)if(TYPES[k].ids.includes(plain)&&(!TYPES[k].only||TYPES[k].only.test(name)))n[k]+=Math.max(0,q-(s.lost[a+'|'+c]||0))}
 return n;
}
const play=id=>S.play[S.kid+'/'+id]||(S.play[S.kid+'/'+id]={limits:{},have:{},step:0,find:0,start:0,full:false});
let memo={};
// The version of a build this child sees now. short: pieces their sets don't have enough of.
function plan(b,limits=play(b.id).limits){
 const pl=play(b.id),own=owned(),k=JSON.stringify([b.id,limits,own,pl.full]);if(memo.k===k)return memo.v;
 let v=own&&!pl.full&&pick(b,Object.fromEntries(Object.keys(TYPES).map(t=>[t,Math.min(limits[t]??999,own[t])])));
 let short=[];if(!v){v=pick(b,limits);if(v&&own)short=Object.keys(v.n).filter(t=>v.n[t]>Math.max(own[t],pl.have[t]||0)).map(t=>[t,v.n[t]-own[t]])}
 if(!v)return;
 return (memo={k,v:{o:v.o,n:v.n,short,key:b.id+JSON.stringify(v.o),steps:b.steps(v.o),total:Object.values(v.n).reduce((a,c)=>a+c)}}).v;
}
const change=(b,o)=>b.changed(o).filter(x=>x[0]).map(x=>L(x[1],x[2]));

/* ---- search ---- */
const plain=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/[^a-z0-9]+/g,' ').trim();
function far(a,b){let r=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let d=r[0];r[0]=i;for(let j=1;j<=b.length;j++){const t=r[j];r[j]=Math.min(r[j]+1,r[j-1]+1,d+(a[i-1]!==b[j-1]));d=t}}return r[b.length]}
const like=(w,x)=>{const one=t=>t.length>3?t.replace(/[sx]$/,''):t;w=one(w);x=one(x);return w===x||far(w,x)<=(x.length>7?2:x.length>4?1:0)};
const wish=q=>q.trim().replace(/^(please |i want (to )?|i would like (to )?|can (you|we|i) |build |make |je veux |j[’']aimerais |peux-tu |on peut |construi(re|s) |faire |fais )+/i,'').replace(/^(a|an|the|some|my|un|une|le|la|les|des|du|mon|ma) |^l[’']/i,'').replace(/[.!?\s]+$/,'').slice(0,30);
function search(q){const ws=plain(q).split(' ');return mine().find(b=>b.words.some(x=>ws.some(w=>like(w,x))))}
function closest(q){const ws=plain(q).split(' ');const near=mine().find(b=>b.near.some(x=>ws.some(w=>like(w,x))));return{b:near||mine()[0],near:!!near}}

/* ---- set lists (made from Rebrickable's free downloads by tools/make-sets.py) ---- */
const files={};
async function file(f){if(!files[f]){const r=await fetch('sets/'+f+'.json');if(r.status===404)return null;if(!r.ok)throw Error(r.status);files[f]=await r.json()}return files[f]}
async function lookup(num){ // '10696' gives every set with that number, '10696-1' just the one
 const [a]=num.split('-'),d=await file(a.slice(-2));if(!d)return[];
 return Object.keys(d.s).filter(k=>k===num||k.split('-')[0]===num).sort((x,y)=>x.split('-')[1]-y.split('-')[1]).map(k=>{const s=d.s[k];
  return{num:k,name:s[0],year:s[1],n:s[2],duplo:!!s[3],img:s[4],lost:{},parts:s[5].map(([q,c,n])=>{const x=d.n[q];return Array.isArray(x)?[q,c,n,x[0],x[1]]:[q,c,n,x,q]})}});
}
const label=s=>s.num.replace(/-1$/,'');
const CF={Black:'noir',White:'blanc',Red:'rouge',Blue:'bleu',Yellow:'jaune',Green:'vert',Orange:'orange',Tan:'beige','Dark Tan':'beige foncé',Brown:'brun','Reddish Brown':'brun roux','Light Bluish Gray':'gris clair','Dark Bluish Gray':'gris foncé','Light Gray':'gris clair','Dark Gray':'gris foncé',Lime:'vert lime','Bright Green':'vert vif','Dark Green':'vert foncé','Dark Blue':'bleu foncé','Dark Red':'rouge foncé','Medium Azure':'bleu azur','Dark Azure':'azur foncé','Bright Light Orange':'orange clair','Bright Light Yellow':'jaune clair','Bright Light Blue':'bleu clair','Bright Pink':'rose','Dark Pink':'rose foncé',Magenta:'magenta','Medium Lavender':'lavande','Dark Purple':'violet','Sand Green':'vert sable','Medium Nougat':'nougat',Nougat:'nougat','Dark Orange':'orange foncé','Trans-Clear':'transparent','Trans-Red':'rouge transparent','Trans-Yellow':'jaune transparent','Trans-Light Blue':'bleu clair transparent','Trans-Orange':'orange transparent'};
function piece([,c,,name]){
 const col=files.colors&&files.colors[c]?files.colors[c][0]:'';let t=name.replace(/(\d) x (?=\d)/g,'$1×');
 if(S.lang==='fr')t=t.replace(/^Duplo Brick\b/,'Brique Duplo').replace(/^Brick Sloped\b/,'Brique en pente').replace(/^Brick Round\b/,'Brique ronde').replace(/^Brick Special\b/,'Brique spéciale').replace(/^Brick\b/,'Brique').replace(/^Plate Round\b/,'Plaque ronde').replace(/^Plate Special\b/,'Plaque spéciale').replace(/^Plate\b/,'Plaque').replace(/^Tile Round\b/,'Plaque lisse ronde').replace(/^Tile\b/,'Plaque lisse');
 return t+(col?', '+(S.lang==='fr'?CF[col]||col:col.toLowerCase()):'');
}

/* ---- screens: each returns its HTML. say: what the read-aloud button reads. ---- */
let from='main',draft=null,found=null,none='',open='',asking=null,many=0,note='',sure='',did='',paste='',num='',search0='',busy=false,shown=null,say='',installer=null;
const T=()=>({names:L(['Duplo','Simple builds','Smaller pieces','More detail (beta)'],['Duplo','Modèles simples','Pièces plus petites','Plus de détails (bêta)']),
 subs:L(['Big bricks only','Easy shapes, short steps','More pieces and steps','Basic bricks, still being tested'],['Grosses briques seulement','Formes faciles, étapes courtes','Plus de pièces et d’étapes','Briques de base, encore en test'])});
const lv=l=>l===1.5?L('1.5+','1,5+'):l+'+';
const nick=()=>`<div><label for="nick" style="font-weight:700">${L('Nickname','Surnom')}</label><input id="nick" class="f" style="margin-top:6px" maxlength="16" autocomplete="off" placeholder="${L('Bunny','Lapin')}" value="${esc(draft.nick)}"></div>`;
const pets=()=>`<div class="pets" role="group" aria-label="Animal">${PETS.map((x,i)=>`<button data-act="pet" data-i="${i}" aria-pressed="${draft.pet===i}" aria-label="${L(x[1],x[2])}">${face(i,42)}</button>`).join('')}</div>`;
const ages=()=>`<b id="agel">${L('Age','Âge')}</b><div class="ages" role="group" aria-labelledby="agel">${AGES.map(a=>`<button data-act="age" data-a="${a}" aria-pressed="${draft.age===a}">${a===1.5?'1½':a===12?'12+':a}</button>`).join('')}</div>`;
const levels=()=>LEVELS.map((l,i)=>{const on=draft.on.includes(l),lock=draft.age<3&&l>1.5,t=T();
 return `<button class="lv" data-act="level" data-l="${l}" aria-pressed="${on}" ${lock?'disabled':''}><b>${lv(l)}</b><span><b>${t.names[i]}</b>${lock?L('From age 3: small pieces','Dès 3 ans : petites pièces'):suggest(draft.age)[0]===l?L('Our pick for this age','Notre choix pour cet âge'):t.subs[i]}</span><i aria-hidden="true">${on?'✓':''}</i></button>`}).join('');
const warn=()=>draft.age<3?L('Under 3, builds use Duplo only. Keep small bricks out of reach.','Avant 3 ans, seulement des Duplo. Garde les petites briques hors de portée.'):draft.on.some(l=>l>1.5)?L('These levels use small pieces. Keep them away from children under 3.','Ces niveaux ont de petites pièces. À garder loin des enfants de moins de 3 ans.'):'';
const sum=k=>L('Difficulty: ','Difficulté : ')+[...k.on].sort((a,b)=>a-b).map(lv).join(', ');
const ready=()=>draft.nick.trim()&&draft.age>0;
const ol=(...t)=>`<ol class="st">${t.map((x,i)=>`<li><b aria-hidden="true">${i+1}</b><span>${x}</span></li>`).join('')}</ol>`;
const model=()=>'<div class="model" id="model"></div>';
const ios=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1),phone=()=>ios()||/Android/.test(navigator.userAgent);
const installed=()=>navigator.standalone===true||matchMedia('(display-mode:standalone)').matches;

const SCREENS={
 welcome(){return{fit:1,html:stage(top('','',lang())+`<div class="grow c" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px">${logo(200)}<h1 tabindex="-1" style="font-size:42px">${L('Welcome to<br>Brick Wish','Bienvenue dans<br>Brick Wish')}</h1>${p(L('What will you build today?','Que vas-tu construire aujourd’hui ?'))}</div>`+btn('start',L('Let’s play','On joue !'),'big'),'grow')}},
 who(){if(!S.kids.length)return go('setup');say=L('Who is building? ','Qui construit ? ')+S.kids.map(k=>k.nick).join(', ');
  return{html:stage(bar(logo(56),1)+h1(L('Who is building?','Qui construit ?'))+`<div class="grid">${S.kids.map(k=>`<button class="tile" style="background:${BG[k.pet]}" data-act="kid" data-id="${k.id}" data-to="main">${face(k.pet,122)}<b>${esc(k.nick)}</b></button>`).join('')}<button class="btn new" data-act="newkid">${ic(PLUS,36)}${L('Someone new','Un nouveau profil')}</button></div><div class="c push">${S.kids.length<3?logo(170):''}</div>`,'grow')}},
 setup(){draft=draft&&!draft.id?draft:{nick:'',pet:0,age:0,on:[]};
  return{calm:1,html:stage(top(S.kids.length?back('who',1):'','Brick Wish',lang())+`<img src="img/elephant.png" alt="" style="height:122px;object-fit:contain">`+h1(L('Who is building?','Qui construit ?'))+p(L('Parents, let’s set up your child’s profile.','Parents, créons le profil de votre enfant.')))
  +main(nick()+p(L('A nickname is enough. No photo and no birthday.','Un surnom suffit. Ni photo, ni date de naissance.'),'s')+`<b>${L('Pick an animal','Choisis un animal')}</b>`+pets()+ages()+btn('go',L('Next','Suivant'),'push need',`data-to="levels" ${ready()?'':'disabled'}`)+(S.kids.length?'':(ios()&&installed()?`<div class="card"><h2>${L('Already made a profile in your browser?','Déjà un profil dans ton navigateur ?')}</h2>${p(L('It’s still there. Open Brick Wish in that browser, tap the wheel, then “Add to home screen” and “Copy my data”. Come back here and tap “I have a copy”.','Il y est toujours. Ouvre Brick Wish dans ce navigateur, touche la roue, puis « Ajouter à l’écran d’accueil » et « Copier mes données ». Reviens ici et touche « J’ai une copie ».'),'s')}</div>`:'')+btn('go',L('I have a copy','J’ai une copie'),'soft','data-to="backup" style="font-size:15px"')))}},
 levels(){if(!draft||draft.id||!ready())return go('setup');const n=esc(draft.nick.trim());
  return{calm:1,html:stage(top(back('setup',1),L('Step 2 of 2','Étape 2 sur 2'))+h1(L(`How hard should ${n}’s builds be?`,`Quelle difficulté pour ${n} ?`))+p(draft.age<3?L('Duplo is the only level at this age. The others open at 3.','Duplo est le seul niveau à cet âge. Les autres s’ouvrent à 3 ans.'):L('We picked one for this age. Tap others to add them.','On en a choisi un pour cet âge. Touche les autres pour les ajouter.')))
  +main(levels()+p(warn(),'s')+`<div class="push">${p(L('You can change this later in the child’s profile.','Tu pourras changer ça plus tard dans le profil.'),'s c')}</div>`+btn('create',L('Create the profile','Créer le profil'),'need',draft.on.length?'':'disabled'))}},
 ready(){const k=me();if(!k)return go('welcome');return{calm:1,html:stage(top('',L('All set','C’est prêt'))+`<img src="img/alligator.png" alt="" style="height:200px;object-fit:contain">`+h1(L(`${esc(k.nick)} is ready to build!`,`${esc(k.nick)} peut construire !`))+p(sum(k)))
  +main(btn('go',L('Choose a build','Choisir un modèle'),'','data-to="main"')+btn('go',L('Add the sets you own','Ajouter tes boîtes'),'line','data-to="sets"')+btn('newkid',L('Add another child','Ajouter un autre enfant'),'soft'))}},
 profile(){if(!draft||!draft.id)return go('settings');
  return{calm:1,html:stage(top(back('settings',1),L('Child profile','Profil de l’enfant')))+main(nick()+pets()+ages()+`<b>${L('Difficulty','Difficulté')}</b>`+levels()+p(warn(),'s')+btn('update',L('Save','Enregistrer'),'push need',ready()&&draft.on.length?'':'disabled')
   +btn('remove',sure==='kid'?L('Tap again: the builds are removed too','Touche encore : ses créations partent aussi'):L('Remove this child','Retirer cet enfant'),'soft','style="font-size:15px"'))}},
 settings(){const t=x=>`<h2 style="margin-top:6px">${x}</h2>`;
  return{calm:1,html:stage(top(back(from,1),L('For grown-ups','Pour les adultes'))+h1(L('Settings','Réglages')))
  +main(t(L('Children','Enfants'))+S.kids.map(k=>`<button class="set kid" data-act="edit" data-id="${k.id}">${face(k.pet,46)}<span style="flex:1"><b>${esc(k.nick)}</b><span class="s" style="display:block">${sum(k)}</span></span>${ic(RIGHT,24,2.6)}</button>`).join('')+btn('newkid',ic(PLUS,22)+L('Add a child','Ajouter un enfant'),'line')
   +t(L('Language','Langue'))+`<div class="row">${[['en','English'],['fr','Français']].map(([k,n])=>`<button class="btn ${S.lang===k?'soft on':'line'}" lang="${k}" data-act="setlang" data-l="${k}" aria-pressed="${S.lang===k}">${S.lang===k?'✓ ':''}${n}</button>`).join('')}</div>`
   +t(L('This phone','Ce téléphone'))+btn('go',L('Back up or restore','Sauvegarder ou restaurer'),'line','data-to="backup"')+(canAdd()?btn('home',L('Add to home screen','Ajouter à l’écran d’accueil'),'line'):''))}},
 main(){const k=me();if(!k)return go('who');const l=mine(),t=l.length?L('Pick one to build!','Choisis un modèle !'):L('No Duplo builds yet!','Pas encore de modèle Duplo !');
  say=t+' '+l.map(b=>b[S.lang].name).join(', ');
  return{html:stage(bar(`<button class="round" style="background:${BG[k.pet]}" data-act="go" data-to="who" aria-label="${esc(k.nick)}. ${L('Change child','Changer d’enfant')}">${face(k.pet,46)}</button>`,1)+h1(t)+(l.length?`<div class="grid">${l.map(b=>tile(b)).join('')}</div>`:p(L(`Grown-ups: ${esc(k.nick)}’s profile only allows Duplo, and we are still making the first Duplo build. The others use small pieces.`,`Adultes : le profil de ${esc(k.nick)} n’autorise que les Duplo, et le premier modèle Duplo n’est pas encore prêt. Les autres ont de petites pièces.`))))
   +(l.length?main(`<form data-form="search" style="display:contents"><label class="h" for="q" style="font-size:22px">${L('Something else?','Autre chose ?')}</label><input id="q" class="f" style="border-radius:20px" maxlength="80" autocomplete="off" enterkeyhint="search" placeholder="${L('A rocket','Une fusée')}" value="${esc(search0)}">${p(L('A grown-up can type it for you.','Un adulte peut l’écrire pour toi.'))}<button class="btn pill">${L('Find it','Chercher')}</button></form>`):main(''))+tabs('main')}},
 none(){const q=wish(none),c=closest(none);if(!me()||!none||!c.b)return go('main');const t=L(`No ${q} yet!`,/^[aeiouyhàâéèêëîïôûœ]/i.test(q)?`Pas encore d’${q} !`:`Pas encore de ${q} !`),d=c.near?c.b[S.lang].try:L('Try this one!','Essaie celui-ci !');say=t+' '+d;
  return{fit:1,html:stage(bar(back('main'))+h1(esc(t))+`<p style="font-size:20px">${d}</p>`+tile(c.b,'open','','tall')+`<div class="push" style="display:flex;flex-direction:column;gap:12px">${btn('open',L('See it!','Voir !')+ic(RIGHT,34),'big',`data-id="${c.b.id}"`)}${btn('go',L('See all builds','Voir tous les modèles'),'line','data-to="main" style="border-radius:28px"')}</div>`,'grow')}},
 preview(b){const v=plan(b),n=b[S.lang].name,pl=play(b.id);say=`${n}. ${v.total} ${L('bricks','briques')}, ${v.steps.length} ${L('steps','étapes')}.`;
  const lack=v.short.map(([k,x])=>`${x}× ${pname(k)}`).join(', '),alt=change(b,v.o);
  return{fit:1,html:stage(bar(back('main'))+model()+p(L('Turn it with your finger','Tourne-le avec le doigt'),'c'),'grow')
   +main(`<h1 tabindex="-1" class="c">${n}</h1><div class="facts"><div><b>${v.total}</b>${L('bricks','briques')}</div><div><b>${v.steps.length}</b>${L('steps','étapes')}</div></div>`+big('build',pl.step?L('Keep going!','On continue !'):L('Let’s build it!','On le construit !'))
   +p(lack?L(`Grown-ups: your sets may be missing ${lack}.`,`Adultes : il manque peut-être ${lack} dans tes boîtes.`):owned()?alt.length?L(`Changed to fit your sets: ${alt.join(', ')}.`,`Adapté à tes boîtes : ${alt.join(', ')}.`):L('Your sets have all the bricks.','Tes boîtes ont toutes les briques.'):'','s c')
   +p(L('Grown-ups: small pieces. Keep away from children under 3.','Adultes : petites pièces, à garder loin des enfants de moins de 3 ans.'),'s c'),'none'),
   after(){show(b,v,0,n)}}},
 find(b){const v=plan(b),pl=play(b.id),ks=Object.keys(TYPES).filter(k=>v.n[k]),ok=k=>pl.have[k]>=v.n[k];if(!pl.find){pl.find=Date.now();save()}
  const all=ks.every(ok),d=note||(all?L('You have them all!','Tu as tout !'):L('Any colour works. Tap when you have them all.','Toutes les couleurs vont. Touche quand tu les as toutes.'));
  say=L('Find the bricks! ','Trouve les briques ! ')+d+' '+ks.filter(k=>!ok(k)).map(k=>v.n[k]+' '+pname(k)).join(', ');
  return{html:stage(bar(back('preview/'+b.id))+h1(L('Find the bricks!','Trouve les briques !'))+`<p aria-live="polite">${d}</p>`)
   +main(ks.map(k=>asking===k?`<div class="card" id="ask"><div class="many" style="font-size:18px">${pic(k).replace('<img','<img style="width:64px;height:50px;object-fit:contain"')}<b>${L('How many did you find?','Combien en as-tu trouvé ?')}</b></div><div class="many"><button class="pm" data-act="less" aria-label="${L('One less','Une de moins')}">−</button><output aria-live="polite">${many}</output><button class="pm" data-act="more" aria-label="${L('One more','Une de plus')}">+</button></div><div class="row">${btn('noask',L('Cancel','Annuler'),'line')}${btn('swap',L('Change the build','Changer le modèle'))}</div></div>`
    :`<div class="row"><button class="tick" data-act="tick" data-k="${k}" aria-pressed="${!!ok(k)}"><i aria-hidden="true">${ok(k)?'✓':''}</i>${pic(k)}<span><b class="n">${v.n[k]}×</b>${pname(k)}</span></button><button class="miss" data-act="miss" data-k="${k}" aria-label="${L('Can’t find it','Pas trouvé')}: ${pname(k)}"><b class="n" aria-hidden="true">?</b>${L('Can’t find it','Pas trouvé')}</button></div>`).join('')
    +(Object.keys(pl.limits).length?btn('all',L('Go back to the full build','Revenir au modèle complet'),'line'):'')+`<div class="sticky">${big('ready',L('I’m ready!','C’est prêt !'))}</div>`)}},
 build(b){const v=plan(b),pl=play(b.id),N=v.steps.length;if(!pl.step)return go('find/'+b.id);if(pl.step>N)return go('finish/'+b.id);
  const s=v.steps[pl.step-1],[t,d]=L([s.t,s.d],s.f),n={};for(const x of s.p)n[x[0]]=(n[x[0]]||0)+1;const list=Object.entries(n);
  say=`${t}. ${list.map(([k,c])=>c+' '+pname(k)).join(', ')}. ${d}`;
  return{fit:1,html:stage(bar(back('find/'+b.id))+`<div class="dots" role="img" aria-label="${L(`Step ${pl.step} of ${N}`,`Étape ${pl.step} sur ${N}`)}">${v.steps.map((_,i)=>`<i class="${i<pl.step?'on':''}"></i>`).join('')}</div>`
   +(list.length?`<ul class="tray">${list.map(([k,c])=>`<li>${pic(k)}<span><b class="n">${c}×</b>${pname(k)}</span></li>`).join('')}</ul>`:'')+model()+`<div class="c"><h1 tabindex="-1" style="font-size:30px">${t}</h1>${p(d)}</div>
   <div style="display:flex;gap:14px"><button class="round" style="width:84px;height:84px" data-act="prev" aria-label="${L('Step back','Étape précédente')}">${ic(LEFT)}</button><button class="btn big" style="flex:1" data-act="next">${pl.step===N?L('Finish','Terminer'):L('Next','Suivant')}${ic(RIGHT,34)}</button></div>`,'grow'),after(){show(b,v,pl.step,`${t}. ${d}`)}}},
 finish(b){const v=plan(b),pl=play(b.id),w=b[S.lang];if(pl.step<=v.steps.length)return go('preview/'+b.id);say=L('You did it!','Bravo !');
  const conf=[[6,96,24,'#ff5a1f',-20],[17,150,12,'#fff',15],[8,220,24,'#17803d',30],[85,92,12,'#ff5a1f',20],[78,140,24,'#ffd23f',-28],[89,206,24,'#fff',12],[31,84,24,'#ffd23f',10],[61,78,12,'#17803d',-15]].map(([x,y,s,c,r])=>`<span class="conf" aria-hidden="true" style="left:${x}%;top:${y}px;width:${s}px;background:${c};transform:rotate(${r}deg)"></span>`).join('');
  return{html:stage(conf+bar(back('build/'+b.id).replace('data-act="go"','data-act="prev"'))+`<div class="model" id="model" style="flex:none;height:250px"></div><h1 tabindex="-1" class="c" style="font-size:44px">${L('You did it!','Bravo !')}</h1>`+big('keep',w.keep))
   +main(`<form class="card push" data-form="note"><label class="h" for="see">${L('Grown-ups: did they see something else?','Adultes : a-t-il ou elle vu autre chose ?')}</label><input id="see" class="f" maxlength="300" placeholder="${L('It looks like a chicken','On dirait un poulet')}">${p(L('The note is saved on this phone.','Ton avis est gardé sur ce téléphone.'),'s')}<button class="btn line">${L('Save the note','Garder cet avis')}</button></form>`),after(){show(b,v,0,w.name)}}},
 kids(){const k=me();if(!k)return go('who');const h=S.hist.filter(x=>x.kid===k.id),ids=[...new Set(h.map(x=>x.build).reverse())],n=h.length,nk=esc(k.nick);
  const t=n===1?L(`thing ${nk} has built!`,`création de ${nk} !`):L(`things ${nk} has built!`,`créations de ${nk} !`);say=n+' '+t.replace(nk,k.nick);
  return{html:stage(bar(`<div class="kids">${S.kids.map(x=>`<button class="round" style="background:${BG[x.pet]}" data-act="kid" data-id="${x.id}" data-to="kids" aria-pressed="${x===k}" aria-label="${esc(x.nick)}">${face(x.pet,52)}</button>`).join('')}</div>`,1)+`<div class="count"><b>${n}</b>${h1(t)}</div>`)
   +main((n?`<div class="grid">${ids.map(i=>tile(LIB[i],'again',`<small>${L('Build again','Refaire')}</small>`)).join('')}</div>`:btn('go',L('Choose a build','Choisir un modèle'),'pill','data-to="main"')))+tabs('kids')}},
 sets(){return{calm:1,html:stage(top('',L('Pieces you own','Tes pièces'),gear(1))+h1(L('My sets','Mes boîtes'))+`<form data-form="set" style="display:contents"><label for="set" style="font-weight:700">${L('Add a set. The number is on the box.','Ajoute une boîte. Le numéro est dessus.')}</label><div class="row"><input id="set" class="f" inputmode="numeric" maxlength="11" autocomplete="off" placeholder="10696" value="${esc(num)}"><button class="btn" ${busy?'disabled':''}>${busy?'…':L('Find','Chercher')}</button></div></form>`+p(L('You see its name and picture first, then say if it’s yours.','Tu vois d’abord son nom et sa photo, puis tu confirmes.'),'s'))
  +main((S.sets.length?S.sets.map(s=>{const lost=Object.values(s.lost).reduce((a,c)=>a+c,0),on=open===s.num;
   return `<div class="set"><div><b>${label(s)}</b><div class="s">${esc(s.name)}</div><div class="s">${s.duplo?L('Duplo, for age 1.5+','Duplo, dès 1,5 an')+' · ':''}${L(`${s.n} pieces`,`${s.n} pièces`)}${lost?L(`, ${lost} lost`,`, ${lost} perdue${lost>1?'s':''}`):''}</div></div>${btn('open-set',on?L('Close','Fermer'):L('Lost pieces','Pièces perdues'),'line',`data-n="${s.num}" aria-expanded="${on}"`)}</div>`
    +(on?`<input class="f" id="filter" aria-label="${L('Search these pieces','Chercher une pièce')}" placeholder="${L('Search: 2×4','Chercher : 2×4')}" autocomplete="off"><div id="pieces" style="display:flex;flex-direction:column;gap:8px">${s.parts.map((q,i)=>{const k=q[0]+'|'+q[1];return `<div class="piece" data-t="${esc(plain(piece(q)))}"><img loading="lazy" src="https://cdn.rebrickable.com/media/parts/ldraw/${encodeURIComponent(q[1])}/${encodeURIComponent(q[0])}.png" alt=""><span><b>${esc(piece(q))}</b><br>${L(`${q[2]} in the box. You have:`,`${q[2]} dans la boîte. Tu as :`)}</span><div class="many"><button class="pm" data-act="lose" data-n="${s.num}" data-i="${i}" aria-label="${L('One less','Une de moins')}">−</button><output aria-live="polite">${q[2]-(s.lost[k]||0)}</output><button class="pm" data-act="unlose" data-n="${s.num}" data-i="${i}" aria-label="${L('One more','Une de plus')}">+</button></div></div>`}).join('')}</div>
     <a class="btn line" style="font-size:15px" target="_blank" rel="noopener noreferrer" href="https://www.lego.com/${L('en-us','fr-fr')}/service/building-instructions/${s.num.split('-')[0]}">${L('Original instructions on LEGO.com','Notice d’origine sur LEGO.com')}</a>${btn('drop',sure===s.num?L('Tap again to remove this set','Touche encore pour retirer cette boîte'):L('Remove this set','Retirer cette boîte'),'soft',`data-n="${s.num}" style="font-size:15px"`)}`:'')}).join(''):p(L('No sets yet. You can still build: just check that you have the pieces.','Aucune boîte pour l’instant. Tu peux quand même construire : vérifie juste que tu as les pièces.')))
   +`<p class="s c push">${L('Set lists and pictures: <a href="https://rebrickable.com" target="_blank" rel="noopener">Rebrickable</a>. LEGO® is a trademark of the LEGO Group, which does not sponsor or endorse this app.','Listes et photos des boîtes : <a href="https://rebrickable.com" target="_blank" rel="noopener">Rebrickable</a>. LEGO® est une marque du groupe LEGO, qui ne parraine ni n’approuve cette application.')}</p>`)+tabs('sets')}},
 confirm(){const s=found&&found.list[found.i];if(!s)return go('sets');const have=S.sets.some(x=>x.num===s.num),more=found.i+1<found.list.length;
  return{calm:1,html:stage(top(back('sets',1),L(`Set ${label(s)}`,`Boîte ${label(s)}`),lang())+h1(L('Is this your set?','C’est bien ta boîte ?')))
   +main(`<div class="photo"><img src="https://cdn.rebrickable.com/media/sets/${esc(s.img)}" alt="${L('Picture of the set','Photo de la boîte')}" data-gone="${L('No picture for this set','Pas de photo pour cette boîte')}"></div><h2>${esc(s.name)} (${s.year})</h2>`
   +p((s.duplo?L('Duplo, for age 1.5+. ','Duplo, dès 1,5 an. '):'')+L(`${s.n} pieces. We add them all to your list. You can mark lost ones after.`,`${s.n} pièces. On les ajoute toutes à ta liste. Tu pourras noter les pièces perdues après.`))
   +`<div class="push" style="display:flex;flex-direction:column;gap:10px">${have?p(L('This set is already in your list.','Cette boîte est déjà dans ta liste.'),'c'):btn('add-set',L('Yes, add it','Oui, l’ajouter'))}${more?btn('other-set',L('No, show another one with this number','Non, voir une autre boîte avec ce numéro'),'line'):btn('go',L('No, change the number','Non, changer le numéro'),'line','data-to="sets"')}</div>`)}},
 backup(){return{calm:1,html:stage(top(back(S.kids.length?'settings':'setup',1),L('Backup','Sauvegarde'),lang())+h1(L('Everything is saved on this phone','Tout est gardé sur ce téléphone'))+p(L('Your sets, lost pieces, child profiles and builds. Nobody else can see them.','Tes boîtes, les pièces perdues, les profils et les créations. Personne d’autre ne les voit.')))
  +main(`<h2>${L('Keep a copy','Garder une copie')}</h2>`+p(L('Copy it, then paste it into a note or a message to yourself.','Copie-la, puis colle-la dans une note ou un message pour toi.'))+btn('copy',L('Copy my data','Copier mes données'))+`<p role="status" style="font-weight:700;min-height:22px">${did}</p>`
  +`<form class="card" data-form="restore"><label class="h" for="paste">${L('New phone?','Nouveau téléphone ?')}</label>${p(L('Paste your copy here. It replaces what is on this phone.','Colle ta copie ici. Elle remplace ce qui est sur ce téléphone.'),'s')}<textarea id="paste" class="f" placeholder="${L('Paste your copy','Colle ta copie')}">${esc(paste)}</textarea><button class="btn line" ${busy?'disabled':''}>${sure==='restore'?L('Tap again to replace everything','Touche encore pour tout remplacer'):L('Restore','Restaurer')}</button></form>`)}}
};

/* ---- the home screen pop-up: before the first profile, then only from Settings ----
   An iPhone gives the home screen app its own empty storage, so what is already saved here has to be copied over. */
const canAdd=()=>phone()&&!installed();
function homePop(asked){
 const d=$('#home'),other=/CriOS|FxiOS|EdgiOS|GSA/.test(navigator.userAgent);d.dataset.asked=asked?1:'';
 d.innerHTML=`<span class="appicon">${logo(76)}</span><h2 id="homet">${L('Put Brick Wish on your home screen','Mets Brick Wish sur ton écran d’accueil')}</h2>`+p(asked&&ios()?L('The new app starts empty. Copy your data first to bring it along.','La nouvelle application est vide au départ. Copie d’abord tes données pour les emporter.'):L('It opens like an app, and your pieces and builds are safer there.','Il s’ouvre comme une application, et tes pièces et créations y sont mieux gardées.'))
  +(asked&&ios()?btn('copy',L('Copy my data','Copier mes données'))+`<p role="status" id="copied" class="c" style="font-weight:700"></p>`:'')
  +(ios()?`<b>${other?L('On iPhone','Sur iPhone'):L('On iPhone, in Safari','Sur iPhone, dans Safari')}</b>`+ol(other?L('Tap Share, near the address. If you can’t find it, open this page in Safari.','Touche Partager, près de l’adresse. Si tu ne le trouves pas, ouvre cette page dans Safari.'):L('Tap Share. You may find it under the ••• button.','Touche Partager. Il est parfois sous le bouton •••.'),L('Tap <b>Add to Home Screen</b>.','Touche <b>Sur l’écran d’accueil</b>.'),L('Open Brick Wish from its new icon.','Ouvre Brick Wish avec sa nouvelle icône.'),...(asked?[L('Tap <b>Let’s play</b>, then <b>I have a copy</b>, and paste it.','Touche <b>On joue !</b>, puis <b>J’ai une copie</b>, et colle-la.')]:[]))
   :installer?btn('add',L('Add to home screen','Ajouter à l’écran d’accueil'))
   :`<b>${L('On Android, in Chrome','Sur Android, dans Chrome')}</b>`+ol(L('Tap the ⋮ button at the top.','Touche le bouton ⋮ en haut.'),L('Tap <b>Add to Home screen</b>.','Touche <b>Ajouter à l’écran d’accueil</b>.'),L('Open Brick Wish from its new icon.','Ouvre Brick Wish avec sa nouvelle icône.')))
  +(asked?btn('skip',L('Close','Fermer'),'line'):btn('skip',L('Not now','Pas maintenant'),'line')+p(L('If you tap Not now, this message won’t come back. You can still find it in Settings, the wheel at the top.','Si tu touches Pas maintenant, ce message ne reviendra pas. Tu le retrouveras dans Réglages, la roue en haut.'),'s c'));
 if(!d.open)d.showModal();
}
const homeShut=()=>{const d=$('#home');if(d.open)d.close()};

/* ---- 3D ---- */
let view=null,broken=false;
function show(b,v,step,text){
 const box=$('#model');if(!box)return;
 if(!view&&!broken)try{view=make3D(matchMedia('(prefers-reduced-motion:reduce)'))}catch(e){console.error(e);broken=true}
 if(!view){box.innerHTML=step?`<p class="c">${L('The 3D model can’t load here. The words still work.','Le modèle 3D ne peut pas s’afficher ici. Le texte reste disponible.')}</p>`:`<img src="img/${b.id}.png" alt="${esc(text)}">`;return}
 box.insertAdjacentHTML('beforeend',btn('reset',L('Reset view','Vue de départ'),'','hidden id="reset"'));view.turned=on=>{const r=$('#reset');if(r)r.hidden=!on};
 view.show(box,v.key,v.steps,b.view,step,`${L('3D model','Modèle 3D')}. ${text}`);
}

/* ---- moving between screens ---- */
const hush=()=>{if('speechSynthesis' in window)speechSynthesis.cancel()};
let drawing=false;
// While a screen is being drawn this is a detour, so it takes that screen's place and the phone's back button still works.
function go(to){if(drawing)history.replaceState(null,'','#/'+to);else location.hash='#/'+to;drawing=false;render();return null}
function render(focus){
 drawing=true;
 const [name,id]=location.hash.replace(/^#\/?/,'').split('/');let f=SCREENS[name]?name:'welcome',b=LIB[id],r;
 if(['preview','find','build','finish'].includes(f)&&(!me()||!b||!allowed(b)))return go('main');
 if(shown!==location.hash){asking=null;note='';sure='';did='';hush();$('#toast').textContent=''}
 say='';r=SCREENS[f](b);if(!r)return;drawing=false;
 const el=$('#app'),y=scrollY;document.documentElement.lang=S.lang;
 el.className=(r.fit?'fit ':'')+(r.calm?'calm':'');el.innerHTML=S.lang==='fr'?r.html.replace(/ ([!?:])(?=[\s<"]|$)/g,'\u00a0$1'):r.html; // French keeps ! ? : on the same line
 if(r.after)r.after();
 const t=$('h1');document.title=(t?t.textContent+' · ':'')+'Brick Wish';
 if(shown!==location.hash){const first=shown===null;shown=location.hash;scrollTo(0,0);if(t&&!first)t.focus({preventScroll:true})}
 else{scrollTo(0,y);const g=focus&&$(focus);if(g)g.focus({preventScroll:true})}
}
addEventListener('hashchange',()=>{if(location.hash!==shown){homeShut();render()}});

/* ---- what the buttons do ---- */
const cur=()=>LIB[location.hash.split('/')[2]];
const setOf=d=>S.sets.find(s=>s.num===d.n);
function lose(d,by){const s=setOf(d),q=s.parts[d.i],k=q[0]+'|'+q[1],n=Math.max(0,Math.min(q[2],(s.lost[k]||0)+by));if(n)s.lost[k]=n;else delete s.lost[k];save();return q[2]-n}
const again=b=>{S.play[S.kid+'/'+b.id]=undefined;delete S.play[S.kid+'/'+b.id]};
const ACT={
 go:d=>go(d.to),reset:()=>view.reset(),lang(){S.lang=L('fr','en');save();note='';hush();render('.lang')},
 say(){if(speechSynthesis.speaking)return hush();const u=new SpeechSynthesisUtterance(say.replace(/(\d+)×(\d+)/g,L('$1 by $2','$1 sur $2')).replace(/×/g,''));u.lang=L('en-CA','fr-CA');const v=speechSynthesis.getVoices(),x=v.find(a=>a.lang.replace('_','-')===u.lang)||v.find(a=>a.lang.startsWith(S.lang));if(x)u.voice=x;u.rate=.9;speechSynthesis.speak(u)},
 skip(){const first=!$('#home').dataset.asked;homeShut();if(first){S.tipSeen=true;save();go('setup')}},async add(){const i=installer;installer=null;await i.prompt();ACT.skip()},home(){homePop(true)},
 start(){if(S.kids.length)go('who');else if(canAdd()&&!S.tipSeen)homePop();else go('setup')},kid(d){S.kid=d.id;save();if(location.hash==='#/'+d.to)render();else go(d.to)},newkid(){draft=null;go('setup')},edit(d){const k=S.kids.find(x=>x.id===d.id);draft={...k,on:[...k.on]};go('profile')},settings(){from=location.hash.slice(2);go('settings')},setlang(d){S.lang=d.l;save();render(`[data-l=${d.l}]`)},
 pet(d){draft.pet=+d.i;render(`[data-act=pet][data-i="${d.i}"]`)},
 // setup picks the level for the age; the profile page keeps the parent's choices and drops only what is unsafe
 age(d){const a=+d.a;draft.on=draft.id&&a>=3?draft.on:suggest(a);draft.age=a;render(`[data-act=age][data-a="${d.a}"]`)},
 level(d){const l=+d.l;draft.on=draft.on.includes(l)?draft.on.filter(x=>x!==l):[...draft.on,l];render(`[data-act=level][data-l="${d.l}"]`)},
 create(){const k={...draft,nick:draft.nick.trim(),id:Date.now().toString(36)};S.kids.push(k);S.kid=k.id;if(!save()){S.kids.pop();return}draft=null;if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});go('ready')},
 update(){const k=S.kids.find(x=>x.id===draft.id);Object.assign(k,draft,{nick:draft.nick.trim()});save();draft=null;go('settings');toast(L(`${k.nick}’s profile is updated`,`Le profil de ${k.nick} est à jour`))},
 remove(){if(sure!=='kid'){sure='kid';return render('[data-act=remove]')}const id=draft.id;S.kids=S.kids.filter(k=>k.id!==id);S=tidy(S);save();draft=null;go(S.kids.length?'settings':'welcome')},
 open:d=>go('preview/'+d.id),again(d){again(LIB[d.id]);save();if(allowed(LIB[d.id]))go('find/'+d.id);else toast(L('This build is not in this child’s levels any more.','Ce modèle n’est plus dans les niveaux de cet enfant.'))},
 build(){const b=cur();go((play(b.id).step?'build/':'find/')+b.id)},
 tick(d){const pl=play(cur().id),n=plan(cur()).n[d.k];note='';if(pl.have[d.k]>=n)delete pl.have[d.k];else pl.have[d.k]=n;save();render(`[data-act=tick][data-k=${d.k}]`)},
 miss(d){asking=d.k;many=Math.max(0,plan(cur()).n[d.k]-1);note='';render('[data-act=less]');$('#ask').scrollIntoView({block:'center'})},
 less(){many=Math.max(0,many-1);render('[data-act=less]')},more(){many=Math.min(plan(cur()).n[asking]-1,many+1);render('[data-act=more]')},
 noask(){const k=asking;asking=null;render(`[data-act=miss][data-k=${k}]`)},
 swap(){const b=cur(),pl=play(b.id),k=asking,l={...pl.limits,[k]:many};
  if(plan(b,l)){pl.limits=l;asking=null;
   // what was found covers the new count, so tick it; other ticks stay only if the new count is covered
   pl.have[k]=many;pl.step=0;save();const x=change(b,plan(b).o);note=x.length?L(`Changed. This one has ${x.join(', ')}.`,`C’est changé. Celui-ci a ${x.join(', ')}.`):L('Changed. It looks almost the same.','C’est changé. Il est presque pareil.');render();scrollTo(0,0)}
  else{const max=plan(b).n[k];let n=many+1;while(n<max&&!plan(b,{...pl.limits,[k]:n}))n++;note=L(`Sorry, no version works with that few. This one needs ${n} × ${pname(k)}.`,`Désolé, aucune version ne marche avec si peu. Il en faut ${n} : ${pname(k)}.`);render('[data-act=more]');toast(note)}},
 all(){const pl=play(cur().id);pl.limits={};pl.step=0;note='';save();render('h1')},
 ready(){const b=cur(),pl=play(b.id);if(!pl.step){pl.step=1;pl.start=Date.now();save()}go('build/'+b.id)},
 next(){step(1)},prev(){step(-1)},
 keep(){const b=cur(),pl=play(b.id),now=Date.now();S.hist.push({kid:S.kid,build:b.id,at:now,find:Math.max(0,pl.start-pl.find),time:Math.max(0,(pl.end||now)-pl.start)});const old=S.play[S.kid+'/'+b.id];again(b);if(save())go('kids');else{S.hist.pop();S.play[S.kid+'/'+b.id]=old}},
 'open-set':async d=>{open=open===d.n?'':d.n;sure='';if(open)await file('colors').catch(()=>{});render(`[data-act=open-set][data-n="${d.n}"]`)},
 lose(d,el){el.parentNode.querySelector('output').textContent=lose(d,1)},unlose(d,el){el.parentNode.querySelector('output').textContent=lose(d,-1)},
 drop(d){if(sure!==d.n){sure=d.n;return render(`[data-act=drop][data-n="${d.n}"]`)}S.sets=S.sets.filter(s=>s.num!==d.n);open=sure='';save();render('h1')},
 'add-set'(){const {year,...s}=found.list[found.i];S.sets.unshift(s);if(!save()){S.sets.shift();return}num='';found=null;go('sets');toast(L(`Added: ${s.name}`,`Ajoutée : ${s.name}`))},
 'other-set'(){found.i++;render('h1')},
 async copy(){const t=copyText();let ok=true;try{await navigator.clipboard.writeText(t)}catch(e){const a=document.createElement('textarea');a.value=t;($('#home').open?$('#home'):document.body).append(a);a.select();ok=document.execCommand('copy');a.remove()}
  const no=L('This phone did not allow the copy.','Ce téléphone n’a pas permis la copie.');if($('#home').open){$('#copied').textContent=ok?L('Copied.','C’est copié.'):no;return}
  did=ok?L('Copied. Now paste it somewhere safe.','C’est copié. Colle-la dans un endroit sûr.'):no;render('[data-act=copy]')}
};
function step(by){const b=cur(),pl=play(b.id),N=plan(b).steps.length,s=pl.step+by;hush();
 if(s<1){pl.step=0;save();return go('find/'+b.id)}
 pl.step=Math.min(N+1,s);if(pl.step>N&&!pl.end)pl.end=Date.now();save();
 if(pl.step>N)go('finish/'+b.id);else if(location.hash==='#/build/'+b.id)render(by>0?'[data-act=next]':'[data-act=prev]');else go('build/'+b.id)}
// The copy keeps set numbers and lost pieces; the piece lists themselves are fetched again.
const TAG='BRICKWISH1:';
const copyText=()=>TAG+btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify({...S,sets:S.sets.map(s=>({num:s.num,lost:s.lost}))}))));
async function restore(t){
 const bad=L('That doesn’t look like a Brick Wish copy. Nothing was changed.','Ça ne ressemble pas à une copie de Brick Wish. Rien n’a changé.');let d;
 try{const m=t.replace(/\s+/g,'').match(/BRICKWISH1:([A-Za-z0-9+/=]+)/);d=tidy(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1]),c=>c.charCodeAt(0)))))}catch(e){return bad}
 if(!d.kids.length&&!d.sets.length)return bad;
 if(sure!=='restore'&&(S.kids.length||S.sets.length)){sure='restore';return ''}
 try{for(const s of d.sets){const [x]=(await lookup(s.num)).filter(y=>y.num===s.num);if(!x)continue;const lost=s.lost;Object.assign(s,x);delete s.year;s.lost=Object.fromEntries(x.parts.map(q=>[q[0]+'|'+q[1],q[2]]).filter(([k])=>lost[k]).map(([k,q])=>[k,Math.min(q,lost[k])]))}}
 catch(e){return L('The set lists could not load. Check the internet and try again. Nothing was changed.','Les listes n’ont pas pu charger. Vérifie Internet et réessaie. Rien n’a changé.')}
 const gone=d.sets.filter(s=>!s.parts.length).map(label);d.sets=d.sets.filter(s=>s.parts.length);d.tipSeen=S.tipSeen;
 const old=S;S=d;if(!save()){S=old;return ''}
 paste='';sure='';return gone.length?L(`Restored, except set ${gone.join(', ')}.`,`Restauré, sauf la boîte ${gone.join(', ')}.`):L('Everything is back.','Tout est revenu.');
}
const FORM={
 search(f){const q=f.q.value;search0='';if(!wish(q))return f.q.focus();const b=search(q);if(b)go('preview/'+b.id);else{none=q;go('none')}},
 note(f){const t=f.see.value.trim();if(!t)return f.see.focus();S.notes.push({kid:S.kid,build:cur().id,at:Date.now(),text:t});if(save()){f.see.value='';toast(L('Note saved.','Avis gardé.'))}else S.notes.pop()},
 async set(f){num=f.set.value.trim();const n=num.replace(/\s/g,'');if(!/^\d{3,7}(-\d{1,3})?$/.test(n)){toast(L('A set number has 3 to 7 digits.','Un numéro de boîte a de 3 à 7 chiffres.'));return f.set.focus()}
  busy=true;render();try{const list=await lookup(n);if(list.length){found={list,i:0};go('confirm')}else toast(L(`We can’t find set ${n}. Check the number on the box. Very new sets may be missing.`,`On ne trouve pas la boîte ${n}. Vérifie le numéro. Les boîtes très récentes peuvent manquer.`))}
  catch(e){toast(L('The set lists could not load. Check the internet and try again.','Les listes n’ont pas pu charger. Vérifie Internet et réessaie.'))}finally{busy=false;if(location.hash==='#/sets')render('#set')}},
 async restore(f){paste=f.paste.value;if(sure!=='restore')toast('');busy=true;const old=S,m=await restore(paste);busy=false;if(S!==old)go('who');else if(location.hash==='#/backup')render('form .btn');if(m)toast(m)}
};
document.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(el&&!el.disabled)ACT[el.dataset.act](el.dataset,el)});
document.addEventListener('submit',e=>{const f=e.target.dataset.form;if(f){e.preventDefault();FORM[f](e.target)}});
document.addEventListener('input',e=>{const t=e.target;
 if(t.id==='nick'){draft.nick=t.value;const b=$('.need');b.disabled=!(ready()&&(draft.on.length||!draft.id))}
 if(t.id==='set')num=t.value;if(t.id==='q')search0=t.value;if(t.id==='paste')paste=t.value;
 if(t.id==='filter'){const q=plain(t.value.replace(/(\d)\s*x\s*(\d)/gi,'$1×$2'));document.querySelectorAll('#pieces>div').forEach(x=>x.hidden=!x.dataset.t.includes(q))}});
// pictures that don't exist on Rebrickable
document.addEventListener('error',e=>{const t=e.target;if(t.tagName==='IMG'){if(t.dataset.gone)t.parentNode.textContent=t.dataset.gone;else t.style.visibility='hidden'}},true);
document.addEventListener('keydown',e=>{if(!/^#\/build\//.test(location.hash)||e.target.closest('input'))return;if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)});
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installer=e;const d=$('#home');if(d.open)homePop(d.dataset.asked)});

// Opening the app starts at the welcome screen; a refresh in the middle of a build stays there.
let same=false;try{same=!!sessionStorage.getItem(KEY);sessionStorage.setItem(KEY,1)}catch(e){}
if(!same||!location.hash)history.replaceState(null,'','#/welcome');
render();
}
