// まなびタウン しさく（シナリオなし）
const A=DATA.A, MAPD=DATA.D, PAL=DATA.PAL, FCAT=DATA.F, SND=DATA.SND;
const $=id=>document.getElementById(id), stage=$('stage'), T=32;
function fit(){const k=Math.min(innerWidth/960,innerHeight/540);stage.style.transform=`scale(${k})`;stage.style.left=(innerWidth-960*k)/2+'px';stage.style.top=(innerHeight-540*k)/2+'px';stage._k=k}
addEventListener('resize',fit);fit();
const css=document.createElement('style');
css.textContent=`.pb{border-image-source:url(${A.btn});border-image-slice:6 fill}.btn:hover,.c:hover,.gb:hover,.card .btn:hover,.ti:hover{border-image-source:url(${A.btn2})}`;
document.head.appendChild(css);
const IM={};const loadAll=()=>Promise.all(Object.keys(A).map(k=>new Promise(r=>{const i=new Image();i.onload=()=>{IM[k]=i;r()};i.onerror=()=>{console.error('img',k);r()};i.src=A[k]})));
// ---------------- 音
const AU={};for(const k in SND){AU[k]=new Audio(SND[k])}
let AC;const OPT={se:true,bgm:true};
function snd(k){if(!OPT.se)return;try{const a=AU[k].cloneNode();a.volume=.45;a.play()}catch(e){}}
function tone(f1,f2,d,type,v){if(!OPT.se)return;try{AC=AC||new AudioContext();const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d)}catch(e){}}
const thud=()=>tone(160,60,.12,'square',.08), pip=()=>tone(500,900,.08,'triangle',.07), drip=()=>tone(1200,600,.06,'sine',.06), step=()=>tone(220,180,.03,'square',.02);
// BGM（内蔵音源・のんびりしたループ）
let bgmOn=false,bgmT=0;const BG_MEL=[67,0,72,74,76,0,74,72,69,0,72,0,67,0,0,0,65,0,69,72,74,0,72,69,67,0,64,0,67,0,0,0],BG_BASS=[48,55,53,55,45,52,53,55];
const BT_MEL=[72,0,72,74,76,0,79,0,77,76,74,0,72,0,67,0,69,0,72,74,76,0,74,72,74,0,76,0,79,0,0,0],BT_BASS=[48,48,55,55,53,53,55,55,45,45,52,52,53,53,55,55];
function bgmTick(){if(!bgmOn||!OPT.bgm||!AC)return;const t0=AC.currentTime;if(bgmT<t0)bgmT=t0+.05;
 const bt=!!working,st=bt?.14:.25,MEL=bt?BT_MEL:BG_MEL;
 while(bgmT<t0+.6){const i=Math.round(bgmT/st)%32,n=MEL[i];const play=(m,type,v,d)=>{const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=440*Math.pow(2,(m-69)/12);g.gain.setValueAtTime(v,bgmT);g.gain.exponentialRampToValueAtTime(.001,bgmT+d);o.connect(g).connect(AC.destination);o.start(bgmT);o.stop(bgmT+d)};
  if(bt){if(n)play(n,'square',.022,.13);if(i%2===0)play(BT_BASS[(i/2)|0],'triangle',.07,.13);if(i%4===2)play(100,'square',.006,.03)}
  else{if(n)play(n,'triangle',.035,.4);if(i%4===0)play(BG_BASS[(i/4)|0],'sine',.05,.9)}bgmT+=st}}
setInterval(bgmTick,200);
function startAudio(){try{AC=AC||new AudioContext();AC.resume();bgmOn=true}catch(e){}}
// ---------------- データ（素材・料理）
const MAT={
 komugi:{n:'こむぎ',w:'north',subj:'rika',p:20,un:{lv:1},st:[['たがやす','hoe'],['たねまき','idle'],['みずやり','water'],['しゅうかく','hold_idle']],row:0},
 ichigo:{n:'いちご',w:'north',subj:'rika',p:30,un:{lv:3},st:[['たがやす','hoe'],['たねまき','idle'],['みずやり','water'],['しゅうかく','hold_idle']],row:1},
 tamanegi:{n:'たまねぎ',w:'north',subj:'rika',p:30,un:{ch:7},st:[['たがやす','hoe'],['たねまき','idle'],['みずやり','water'],['しゅうかく','hold_idle']],row:0},
 mokuzai:{n:'もくざい',w:'east',subj:'kokugo',p:25,un:{lv:1},st:[['きる','chop'],['きる','chop'],['はこぶ','hold_idle']]},
 kinoko:{n:'きのこ',w:'east',subj:'kokugo',p:25,un:{lv:3},st:[['さがす','idle'],['とる','hold_idle']]},
 kinomi:{n:'きのみ',w:'east',subj:'kokugo',p:30,un:{ch:3},st:[['ゆらす','chop'],['ひろう','hold_idle']]},
 milk:{n:'ミルク',w:'west',subj:'shakai',p:20,un:{lv:1},st:[['なでる','idle'],['しぼる','hold_idle']]},
 tamago:{n:'たまご',w:'west',subj:'shakai',p:25,un:{lv:3},st:[['えさやり','water'],['あつめる','hold_idle']]},
 hachimitsu:{n:'はちみつ',w:'west',subj:'shakai',p:40,un:{ch:9},st:[['けむり','water'],['とる','hold_idle']]},
 sakana:{n:'さかな',w:'south',subj:'sansu',p:25,un:{lv:1},st:[['なげる','water'],['つりあげる','hold_idle']]},
 oosakana:{n:'おおきな さかな',w:'south',subj:'sansu',p:60,un:{lv:3},st:[['こぎだす','idle'],['なげる','water'],['つりあげる','hold_idle']]},
 kai:{n:'かい',w:'south',subj:'sansu',p:30,un:{ch:5},st:[['ほる','hoe'],['ひろう','hold_idle']]},
};
const ICO={komugi:'komugi',ichigo:'ichigo',tamanegi:'tamanegi',mokuzai:'mokuzai',kinoko:'kinoko',kinomi:'kinomi',milk:'milk',tamago:'tamago',hachimitsu:'hachimitsu',sakana:'sakana',oosakana:'oosakana',kai:'kai'};
const DISH={
 pan:{n:'パン',r:{komugi:2,milk:1}},yakizakana:{n:'やきざかな',r:{sakana:1,komugi:1}},kinokosoup:{n:'きのこスープ',r:{kinoko:2,milk:1}},
 ichigocake:{n:'いちごケーキ',r:{komugi:2,tamago:1,milk:1,ichigo:2}},kaisoup:{n:'かいのスープ',r:{kai:2,tamanegi:1,milk:1}},
 sakanapie:{n:'さかなのパイ',r:{oosakana:1,komugi:2,tamago:1}},nutscookie:{n:'ナッツクッキー',r:{komugi:1,kinomi:2,tamago:1}},
 hachitoast:{n:'はちみつトースト',r:{komugi:1,hachimitsu:1,milk:1}},
};
for(const k in DISH){let s=0;for(const m in DISH[k].r)s+=MAT[m].p*DISH[k].r[m];DISH[k].p=Math.round(s*1.6/10)*10}
const SUBJN={rika:'りか',kokugo:'こくご',shakai:'しゃかい',sansu:'さんすう'};
const SUBJN12={rika:'せいかつ',shakai:'せいかつ',kokugo:'こくご',sansu:'さんすう'};
const itemName=k=>MAT[k]?MAT[k].n:DISH[k]?DISH[k].n:k;
const itemPrice=k=>{const b=MAT[k]?MAT[k].p:DISH[k].p;return S.flyer===k?Math.round(b*1.5):b};
// ---------------- 画面（5つ）とクリックできる場所
const EXTRA={center:[[15,6],[16,6],[11,13],[11,14],[11,15],[11,16]],north:[[15,9],[16,9]],south:[[11,0],[11,1],[11,2],[11,3],[11,4],[9,13],[9,14],[9,15]],west:[],east:[]};
const EXIT={center:{L:['west',[0,6],[29,6]],R:['east',[29,6],[0,6]],U:['north',[5,0],[5,16]],D:['south',[11,16],[11,0]]},
 north:{D:['center',[5,16],[5,0]]},west:{R:['center',[29,6],[0,6]]},east:{L:['center',[0,6],[29,6]]},south:{U:['center',[11,0],[11,16]]}};
const WNAME={center:'むら',north:'いえ',west:'ぼくじょう',east:'もり',south:'みずうみ'};
// r=[x,y,w,h] st=立つタイル f=向き
const SPOTS={
 center:[
  {id:'zakka',lb:'ざっかや（なかに はいる）',r:[12,24,108,116],st:[2,5],f:'U',act:'zakka'},
  {id:'mayor',lb:'そんちょうの いえ（なかに はいる）',r:[256,4,168,146],st:[10,5],f:'U',act:'mayor'},
  {id:'board',lb:'けいじばん（ちゅうもんを みる）',r:[214,136,56,46],st:[7,6],f:'U',act:'board'},
  {id:'furn',lb:'かぐや（なかに はいる）',r:[592,24,108,116],st:[20,5],f:'U',act:'furn'},
  {id:'cloth',lb:'ふくや（なかに はいる）',r:[748,24,108,116],st:[25,5],f:'U',act:'cloth'},
  {id:'sora',lb:'ソラ（はなす）',npc:'sora',at:[150,178],st:[4,6],f:'U',act:'talk'},
  {id:'toru',lb:'トオル（はなす）',npc:'toru',at:[680,178],st:[21,6],f:'U',act:'talk'},
  {id:'koko',lb:'ココ（はなす）',npc:'koko',at:[784,178],st:[24,6],f:'U',act:'talk'},
 ],
 north:[
  {id:'home',lb:'じぶんの いえ（なかに はいる）',r:[84,92,96,104],st:[4,8],f:'U',act:'home'},
  {id:'mail',lb:'ゆうびんうけ（チラシを みる）',r:[164,184,24,44],st:[5,9],f:'U',act:'mail'},
  {id:'w_komugi',lb:'こむぎの はたけ',r:[256,96,160,32],st:[10,8],f:'U',act:'work',mat:'komugi',band:3},
  {id:'w_ichigo',lb:'いちごの はたけ',r:[256,128,160,32],st:[10,8],f:'U',act:'work',mat:'ichigo',band:4},
  {id:'w_tamanegi',lb:'たまねぎの はたけ',r:[256,160,160,32],st:[10,8],f:'U',act:'work',mat:'tamanegi',band:5},
  {id:'hakase',lb:'はかせ（はなす）',npc:'hakase',at:[772,272],st:[24,9],f:'U',act:'talk'},
  {id:'sign',lb:'たてふだ（よむ）',r:[700,222,40,40],st:[21,8],f:'R',act:'sign'},
 ],
 west:[
  {id:'hana',lb:'ハナおばあさん（はなす）',npc:'hana',at:[236,176],st:[9,6],f:'L',act:'talk'},
  {id:'w_milk',lb:'うし（ミルク）',r:[404,282,268,100],st:[17,8],f:'D',act:'work',mat:'milk'},
  {id:'w_tamago',lb:'にわとり（たまご）',r:[700,284,112,100],st:[17,8],f:'D',act:'work',mat:'tamago'},
  {id:'w_hachimitsu',lb:'はちのす（はちみつ）',r:[282,236,64,64],st:[9,6],f:'D',act:'work',mat:'hachimitsu'},
 ],
 east:[
  {id:'gen',lb:'ゲンさん（はなす）',npc:'gen',at:[486,176],st:[15,6],f:'U',act:'talk'},
  {id:'w_mokuzai',lb:'きを きる ひろば（もくざい）',r:[448,256,192,96],st:[15,7],f:'D',act:'work',mat:'mokuzai'},
  {id:'w_kinoko',lb:'きのこ',r:[108,322,150,60],st:[5,6],f:'D',act:'work',mat:'kinoko'},
  {id:'w_kinomi',lb:'きのみの き',r:[554,84,54,76],st:[17,6],f:'U',act:'work',mat:'kinomi'},
 ],
 south:[
  {id:'nami',lb:'ナミ（はなす）',npc:'nami',at:[424,334],st:[13,11],f:'U',act:'talk'},
  {id:'w_sakana',lb:'つりば（さかな）',r:[272,452,64,88],st:[9,15],f:'D',act:'work',mat:'sakana'},
  {id:'w_oosakana',lb:'ボート（おおきな さかな）',r:[344,436,36,72],st:[9,14],f:'R',act:'work',mat:'oosakana'},
  {id:'w_kai',lb:'すなはま（かい）',r:[548,330,64,84],st:[15,11],f:'R',act:'work',mat:'kai'},
 ],
};
for(const w in SPOTS)for(const s of SPOTS[w])if(s.npc)s.r=[s.at[0]-18,s.at[1]-46,36,50];
const TALK={sora:['いらっしゃい！ とれた ものは ここで かいとるよ。','まいあさ ポストに チラシを いれてるから みてね。'],
 toru:['いい きを みると つくりたく なるんだ。','かぐは へやに おくと たのしいよ。'],koko:['その ふく、なかなか いいじゃん。','ふくやは まだ じゅんびちゅうなの。'],
 hakase:['この はたけには なにか ある……。','つちの ようすを しらべて いるんだ。'],hana:['うしたちは きょうも げんきだよ。','はちのすには ちかづきすぎないようにね。'],
 gen:['きを きるなら いい きを えらべ。','……なにか ようか。'],nami:['きょうは よく つれそう！','さかなの きもちに なるんだよ。'],mayor:['ゆっくりで いいからね。']};
// ---------------- セーブ
const KEY='manabi-town-proto-1';
const NEW=()=>({v:1,grade:3,who:'b',hair:'aka',stamina:40,coin:0,paid:0,ch:0,inv:{},cnt:{rika:0,kokugo:0,shakai:0,sansu:0},prog:{},
 world:'north',pos:[4,9],day:'',flyer:'',shopF:[],orders:[],furn:{},placed:{living:[],kitchen:[],bed:[]},talkI:{},started:false,set:null});
let S=NEW();
function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.v===1)S=Object.assign(NEW(),s)}catch(e){}}
let saveT=0;function save(){clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}},200)}
// 1日（朝8時で切りかわる）
function dayKey(){const d=new Date(Date.now()-8*3600e3);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function rng(seed){let x=0;for(const c of seed)x=(x*31+c.charCodeAt(0))>>>0;return()=>{x^=x<<13;x>>>=0;x^=x>>17;x^=x<<5;x>>>=0;return x/4294967296}}
function newDay(force){const k=dayKey();if(S.day===k&&!force)return false;S.day=k;S.stamina=40;const r=rng(k);
 const ms=Object.keys(MAT).filter(unlocked);S.flyer=ms[Math.floor(r()*ms.length)]||'komugi';
 const ids=FCAT.map(f=>f.id);S.shopF=[];while(S.shopF.length<8&&ids.length)S.shopF.push(ids.splice(Math.floor(r()*ids.length),1)[0]);
 S.orders=makeOrders(r);if(!S.set){S.world='north';S.pos=[4,9]}save();return true}
// ---------------- 進み具合
const lvOf=sj=>Math.min(10,1+Math.floor(S.cnt[sj]/15));
function unlocked(m){const u=MAT[m].un;if(u.ch)return S.ch>=u.ch;return lvOf(MAT[m].subj)>=u.lv}
const dishOpen=k=>Object.keys(DISH[k].r).every(unlocked);
const hasKitchen=()=>S.ch>=3, hasBed=()=>S.ch>=5, bigLiving=()=>S.ch>=7, furnOpen=()=>S.ch>=2, clothOpen=()=>S.ch>=5;
function makeOrders(r){const ms=Object.keys(MAT).filter(unlocked);const out=[];
 for(let i=0;i<3;i++){const bySub={};ms.forEach(m=>(bySub[MAT[m].subj]=bySub[MAT[m].subj]||[]).push(m));const subs=Object.keys(bySub);
  const need={};const pick=subs.sort(()=>r()-.5).slice(0,Math.min(2,subs.length));pick.forEach(sj=>{const l=bySub[sj];const m=l[Math.floor(r()*l.length)];need[m]=(need[m]||0)+1+Math.floor(r()*3)});
  let v=0;for(const m in need)v+=MAT[m].p*need[m];out.push({need,rew:Math.round(v*1.8/10)*10,done:false})}
 return out}
// ---------------- 絵
const view=$('view');
const EXTH=300;let WATER=null;
function mkCanvas(){const c=document.createElement('canvas');c.width=960;c.height=540+EXTH;c.style.height=(540+EXTH)+'px';c.className='world';const x=c.getContext('2d');x.imageSmoothingEnabled=false;return c}
let cv=mkCanvas(),ctx=cv.getContext('2d');view.appendChild(cv);
const HC={};function recolor(img,key){const id=img.src.length+key;if(HC[id])return HC[id];const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const x=c.getContext('2d');x.drawImage(img,0,0);
 const d=x.getImageData(0,0,c.width,c.height),a=d.data,B=PAL.base,Tt=PAL.colors[key].rgb;
 for(let i=0;i<a.length;i+=4){if(!a[i+3])continue;for(let j=0;j<3;j++)if(a[i]===B[j][0]&&a[i+1]===B[j][1]&&a[i+2]===B[j][2]){a[i]=Tt[j][0];a[i+1]=Tt[j][1];a[i+2]=Tt[j][2];break}}
 x.putImageData(d,0,0);return HC[id]=c}
const DIRROW={U:0,D:2,L:4,R:6};
const P={x:0,y:0,dir:'D',anim:'idle',t0:0,path:[],moving:false,actT:0};
function sheet(k){return recolor(IM[S.who+'_'+k],S.hair)}
// シートの形（1つの向きの段数・からっぽでないコマ数）を絵から読む
const FC={};function frameInfo(k,sh){if(FC[k])return FC[k];const cols=Math.round(sh.width/48),rpd=Math.max(1,Math.round(sh.height/48/4));
 const c=document.createElement('canvas');c.width=sh.width;c.height=sh.height;const x=c.getContext('2d');x.drawImage(sh,0,0);let n=cols*rpd;
 while(n>1){const f=n-1,d=x.getImageData((f%cols)*48,Math.floor(f/cols)*48,48,48).data;let any=false;for(let i=3;i<d.length;i+=4)if(d[i]){any=true;break}if(any)break;n--}
 return FC[k]={cols,rpd,n}}
const DIRI={U:0,D:1,L:2,R:3};
function drawPlayer(x2,t){drawAura(x2,t);let k=P.moving?'walk':P.anim,fr;const sh=sheet(k),{cols,rpd,n}=frameInfo(k,sh);
 if(P.moving)fr=Math.floor(t/70)%n;else if(k==='idle'||k==='hold_idle')fr=Math.floor(t/160)%n;else fr=Math.min(n-1,Math.floor((t-P.t0)/55));
 const row=DIRI[P.dir]*rpd+Math.floor(fr/cols),col=fr%cols;x2.drawImage(sh,col*48,row*48,48,48,Math.round(P.x-48),Math.round(P.y-80),96,96);drawFish(x2,t)}
// 畑の作物（北）
function drawField(x2){if(!working||!S.set||working.band==null)return;const b=working.band,m=working.mat,k=S.set.ok;if(!k)return;
 for(let i=8;i<=11;i++){x2.drawImage(IM.dirt,0,0,16,16,i*T,b*T,T,T);if(k>=2)x2.drawImage(IM.plants,Math.min(4,k)*16,MAT[m].row*16,16,16,i*T,b*T-6,T,T)}}
function drawNPCs(x2,t){for(const s of SPOTS[S.world]){if(!s.npc)continue;const im=IM['npc_'+s.npc];const by=Math.floor(t/400+s.at[0])%2;x2.drawImage(im,0,0,48,48,s.at[0]-48,s.at[1]-80-by,96,96)}}
// ---------------- クリックできる物を光らせる（白いふちが約2.5秒でじんわり明滅。マウスをのせた物は明るいまま）
let hoverId=null;const GLOW=DATA.G||{},GLC={};
// 光の色：村人＝白、しゅうかく＝黄、お店＝緑、そんちょう＝オレンジ、ほか（いえ・けいじばん・ゆうびんうけ・たてふだ）＝みずいろ
function glowCol(s){return s.npc?'#ffffff':s.act==='work'?'#ffe14a':['zakka','furn','cloth'].includes(s.act)?'#7ef08a':s.act==='mayor'?'#ffa040':'#7fd8ff'}
function ring(src,w,h,col){ // 形(アルファ)から、内側のふち(1ドット)＋外側のうすい光(2ドット)を作る
 const c=document.createElement('canvas');c.width=w+12;c.height=h+12;const x=c.getContext('2d');
 const halo=(r,a)=>{const k=document.createElement('canvas');k.width=c.width;k.height=c.height;const y=k.getContext('2d');
  for(let dx=-r;dx<=r;dx+=2)for(let dy=-r;dy<=r;dy+=2)if(dx*dx+dy*dy<=r*r+2)y.drawImage(src,6+dx,6+dy);
  y.globalCompositeOperation='source-in';y.fillStyle=col||'#fff';y.fillRect(0,0,k.width,k.height);x.globalAlpha=a;x.drawImage(k,0,0)};
 halo(4,.5);halo(2,1);x.globalAlpha=1;x.globalCompositeOperation='destination-out';x.drawImage(src,6,6);return c}
function objRing(id,col){const key=id+col;if(GLC[key])return GLC[key];const g=GLOW[id],im=IM['g_'+id];if(!g||!im)return null;return GLC[key]=ring(im,im.width,im.height,col)}
function npcRing(n){const k='npc_'+n;if(GLC[k])return GLC[k];const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(IM[k],0,0,48,48,0,0,96,96);return GLC[k]=ring(c,96,96)}
function glowOn(s){if(working||room)return false;if(s.act==='work'){if(S.stamina<=0||!unlocked(s.mat))return false}return true}
function glowA(s,t){return s.id===hoverId?1:.2+.8*(.5-.5*Math.cos(t/2500*Math.PI*2))}
function drawGlow(t){for(const s of SPOTS[S.world]){if(s.npc||!glowOn(s))continue;ctx.globalAlpha=glowA(s,t);
  const col=glowCol(s);if(GLOW[s.id]){const c=objRing(s.id,col);if(c)ctx.drawImage(c,GLOW[s.id].x-6,GLOW[s.id].y-6)}
  else{const r=s.r;ctx.lineWidth=4;ctx.strokeStyle=col;const ga=ctx.globalAlpha;ctx.globalAlpha=ga*.5;ctx.beginPath();ctx.roundRect(r[0]-1,r[1]-1,r[2]+2,r[3]+2,10);ctx.stroke();ctx.globalAlpha=ga;
   ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(r[0]+2,r[1]+2,r[2]-4,r[3]-4,8);ctx.stroke()}}
 ctx.globalAlpha=1}
let parts=[];
function drawWorld(t){ctx.drawImage(IM['map_'+S.world],0,0);
 if(S.world==='south'){if(!WATER){const c=document.createElement('canvas');c.width=c.height=32;c.getContext('2d').drawImage(IM.map_south,0,480,32,32,0,0,32,32);WATER=c}ctx.fillStyle=ctx.createPattern(WATER,'repeat');ctx.fillRect(0,540,960,EXTH)}
 if(S.world==='north')drawField(ctx);drawTree(ctx,t);drawGlow(t);
 // 奥にいる物から順に
 const items=[];for(const s of SPOTS[S.world])if(s.npc)items.push({y:s.at[1],f:()=>{const im=IM['npc_'+s.npc];const by=Math.floor(t/420+s.at[0]/50)%2;if(glowOn(s)){ctx.globalAlpha=glowA(s,t);ctx.drawImage(npcRing(s.npc),s.at[0]-48-6,s.at[1]-80-by-6);ctx.globalAlpha=1}ctx.drawImage(im,0,0,48,48,s.at[0]-48,s.at[1]-80-by,96,96)}});
 if(!room)items.push({y:P.y,f:()=>drawPlayer(ctx,t)});items.sort((a,b)=>a.y-b.y).forEach(i=>i.f());
 for(const p of parts){const e=t-p.t0;if(e<0||e>p.life)continue;const u=e/p.life;ctx.fillStyle=p.c;const X=Math.round(p.x+p.vx*u*40),Y=Math.round(p.y+p.vy*u*40+p.gy*u*u*40);
  if(p.heart){ctx.globalAlpha=1-Math.max(0,u-.6)/.4;[[1,0,2],[4,0,2],[0,2,7],[1,4,5],[2,6,3],[3,8,1]].forEach(([a,b,w])=>ctx.fillRect(X+a*2-7,Y+b,w*2,2));ctx.globalAlpha=1}else ctx.fillRect(X,Y,p.s,p.s)}
 parts=parts.filter(p=>t-p.t0<p.life)}
function burst(x,y,c,n,pow,size){const t=performance.now();for(let i=0;i<n;i++){const a=-Math.PI*Math.random();parts.push({t0:t+Math.random()*40,life:380+Math.random()*200,x:x+(Math.random()*2-1)*24,y,vx:Math.cos(a)*pow,vy:Math.sin(a)*pow,gy:1.4,c,s:Math.random()<.4?size:2})}}
function sparkle(x,y,n){const t=performance.now();for(let i=0;i<n;i++)parts.push({t0:t+i*40,life:450,x:x+(Math.random()*2-1)*30,y:y+Math.random()*20,vx:0,vy:-.4,gy:0,c:i%2?'#fff8c8':'#ffffff',s:3})}
// ---------------- 時間帯（スタミナ10ごと）
function tintUpd(){const used=40-S.stamina;const c=used<10?'#ffffff':used<20?'#fff6e6':used<30?'#ffc9a0':'#7d86c4';$('tint').style.backgroundColor=c}
// ---------------- HUD
function guideText(){if(S.stamina>=SETN)return `しゅうかくを しよう！（あと ${Math.floor(S.stamina/SETN)}かい）`;
 if(S.orders.some(o=>!o.done&&Object.keys(o.need).every(m=>(S.inv[m]||0)>=o.need[m])))return 'けいじばんの ちゅうもんを とどけよう！';
 if(hasKitchen()&&Object.keys(DISH).some(k=>dishOpen(k)&&Object.entries(DISH[k].r).every(([m,n])=>(S.inv[m]||0)>=n)))return 'だいどころで りょうりを つくろう！';
 if(Object.values(S.inv).some(n=>n>0))return 'うりたい ものを ざっかやで うろう！';
 if(S.coin>0)return 'かいものを したり、おかねを かえしたり しよう！';
 return 'あさ 8じまで へやを かざって まとう！'}
function guideUpd(){const g=$('guide');if(!g)return;g.classList.toggle('hide',!!working||!!room||!S.started||ovOpen());const t=guideText();if(g._t!==t){g._t=t;g.querySelector('span').textContent=t;g.classList.remove('bump');void g.offsetWidth;g.classList.add('bump')}}
setInterval(guideUpd,500);
let coinShown=null;function hud(){guideUpd();$('barIn').style.width=(S.stamina/40*100)+'%';$('genN').textContent=S.stamina;tintUpd();arrows();
 const el=$('coinN');if(coinShown===null||coinShown===S.coin){coinShown=S.coin;el.textContent=S.coin;return}const a=coinShown,b=S.coin,t0=performance.now();coinShown=b;bump($('hud'));
 (function f(t){const u=Math.min(1,(t-t0)/500);el.textContent=Math.round(a+(b-a)*(1-Math.pow(1-u,3)));if(u<1)requestAnimationFrame(f)})(t0)}
// ---------------- 道さがし
function walkable(w){const set=new Set(MAPD[w].road.map(p=>p[0]+','+p[1]));(EXTRA[w]||[]).forEach(p=>set.add(p[0]+','+p[1]));return set}
const WALK={};for(const w in MAPD)WALK[w]=walkable(w);
function tileOf(){return[Math.floor(P.x/T),Math.floor((P.y-1)/T)]}
function bfs(w,a,b){const W=WALK[w],k=p=>p[0]+','+p[1];if(!W.has(k(b)))return null;const prev={};prev[k(a)]=null;const q=[a];
 while(q.length){const c=q.shift();if(c[0]===b[0]&&c[1]===b[1]){const out=[];let x=k(c);while(x){out.unshift(x.split(',').map(Number));x=prev[x]}return out}
  for(const d of [[1,0],[-1,0],[0,1],[0,-1]]){const n=[c[0]+d[0],c[1]+d[1]];if(W.has(k(n))&&!(k(n) in prev)){prev[k(n)]=k(c);q.push(n)}}}return null}
function nearestWalk(w){const W=WALK[w];let [tx,ty]=tileOf();if(W.has(tx+','+ty))return[tx,ty];let best=null,bd=1e9;for(const s of W){const [x,y]=s.split(',').map(Number);const d=Math.abs(x-tx)+Math.abs(y-ty);if(d<bd){bd=d;best=[x,y]}}return best}
let onArrive=null;const SPEED=460;
function goTo(tile,then){const path=bfs(S.world,nearestWalk(S.world),tile);if(!path){then&&then();return}
 P.path=path.slice(1).map(p=>[p[0]*T+16,p[1]*T+28]);P.moving=P.path.length>0;onArrive=then;if(!P.moving){then&&then()}}
let lastT=0;
function moveTick(t){const dt=Math.min(.05,(t-lastT)/1000);lastT=t;if(!P.moving)return;let d=SPEED*dt;
 while(d>0&&P.path.length){const [tx,ty]=P.path[0];const dx=tx-P.x,dy=ty-P.y,L=Math.hypot(dx,dy);if(Math.abs(dx)>Math.abs(dy))P.dir=dx>0?'R':'L';else if(L>0)P.dir=dy>0?'D':'U';
  if(L<=d){P.x=tx;P.y=ty;d-=L;P.path.shift();if(Math.random()<.3)step()}else{P.x+=dx/L*d;P.y+=dy/L*d;d=0}}
 if(!P.path.length){P.moving=false;const [x,y]=tileOf();S.pos=[x,y];save();const f=onArrive;onArrive=null;f&&f()}}
// ---------------- 画面の切りかえ（スライド）
let sliding=false;
function arrows(){const ex=EXIT[S.world]||{};const busyNow=working||room||sliding;
 for(const d of ['L','R','U','D']){const el=$('ar'+d);el.classList.toggle('hide',!ex[d]||busyNow);if(!ex[d])continue;el.dataset.tip=WNAME[ex[d][0]]+' へ';
  const cx=ex[d][1][0]*T+16,cy=ex[d][1][1]*T+16;el.style.right=el.style.bottom='auto';
  if(d==='L'||d==='R'){el.style.left=(d==='L'?6:898)+'px';el.style.top=(cy-28)+'px'}else{el.style.left=(cx-28)+'px';el.style.top=(d==='U'?66:478)+'px'}}}
function goExit(d){const ex=EXIT[S.world][d];if(!ex||sliding)return;snd('click');goTo(ex[1],()=>slide(d,ex))}
function slide(d,ex){sliding=true;arrows();const [w2,,ent]=ex;const old=cv;const nc=mkCanvas();view.appendChild(nc);
 const dx={L:960,R:-960,U:0,D:0}[d],dy={U:540,D:-540,L:0,R:0}[d];nc.style.transform=`translate(${-dx}px,${-dy}px)`;
 const prevW=S.world;S.world=w2;P.x=ent[0]*T+16;P.y=ent[1]*T+28;cv=nc;ctx=nc.getContext('2d');ctx.imageSmoothingEnabled=false;
 drawWorld(performance.now());const old2=old.getContext('2d');
 const t0=performance.now(),D=520;(function an(t){const u=Math.min(1,(t-t0)/D),e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
  old.style.transform=`translate(${dx*e}px,${dy*e}px)`;nc.style.transform=`translate(${-dx*(1-e)}px,${-dy*(1-e)}px)`;
  if(u<1)requestAnimationFrame(an);else{old.remove();nc.style.transform='';sliding=false;S.pos=ent;save();arrows()}})(t0)}
// ---------------- クリックとヒント
function evPos(e){const r=stage.getBoundingClientRect(),k=stage._k;return[(e.clientX-r.left)/k,(e.clientY-r.top)/k]}
function hitSpot(x,y){const L=SPOTS[S.world];for(let i=L.length-1;i>=0;i--){const s=L[i],r=s.r;if(x>=r[0]&&x<r[0]+r[2]&&y>=r[1]&&y<r[1]+r[3])return s}return null}
function spotLabel(s){if(s.act==='work'){const m=MAT[s.mat];if(!unlocked(m===undefined?s.mat:s.mat))return s.lb+'（まだ つかえない）';return s.lb+'：'+subjName(m.subj)+'の もんだいで しゅうかく'}
 if(s.act==='furn'&&!furnOpen())return 'かぐや（いまは おやすみ）';if(s.act==='cloth'&&!clothOpen())return 'ふくや（いまは おやすみ）';return s.lb}
const subjName=sj=>(S.grade<=2?SUBJN12:SUBJN)[sj];
const tip=$('tip');
function showTip(text,x,y){if(!text){tip.style.display='none';return}tip.textContent=text;tip.style.display='block';const w=tip.offsetWidth;tip.style.left=Math.max(4,Math.min(956-w,x+14))+'px';tip.style.top=Math.max(4,Math.min(500,y+18))+'px'}
const isTouch=matchMedia('(hover: none)').matches;
view.addEventListener('mousemove',e=>{if(isTouch||working||room||ovOpen()){hoverId=null;return showTip('')}const [x,y]=evPos(e);const s=hitSpot(x,y);hoverId=s?s.id:null;view.style.cursor=s?'pointer':'default';showTip(s?spotLabel(s):'',x,y)});
view.addEventListener('mouseleave',()=>{hoverId=null;showTip('')});
for(const d of ['L','R','U','D']){const el=$('ar'+d);el.onclick=()=>{showTip('');goExit(d)};el.onmousemove=e=>{if(isTouch)return;const [x,y]=evPos(e);showTip(el.dataset.tip,x,y)};el.onmouseleave=()=>showTip('')}
view.addEventListener('click',e=>{startAudio();if(working||sliding||room||ovOpen())return;const [x,y]=evPos(e);const s=hitSpot(x,y);if(!s)return;showTip('');snd('click');
 goTo(s.st,()=>{P.dir=s.f;doAct(s)})});
function doAct(s){({zakka:openZakka,mayor:openMayor,board:openBoard,furn:openFurn,cloth:openCloth,home:enterHome,mail:openMail,sign:()=>say('たてふだ','「はいっては いけない」'),
 talk:()=>{const L=TALK[s.npc];const i=(S.talkI[s.npc]||0)%L.length;S.talkI[s.npc]=i+1;save();say(s.lb.replace(/（.*/,''),L[i])},work:()=>askWork(s)})[s.act]()}
// ---------------- 会話まど
let talkCb=null;function say(name,text,cb){const t=$('talk');t.querySelector('b').textContent=name;t.querySelector('span').textContent=text;t.classList.remove('hide');talkCb=cb||null}
$('talk').onclick=()=>{snd('click');$('talk').classList.add('hide');const f=talkCb;talkCb=null;f&&f()};
// ---------------- まど（パネル）
const ov=$('ov'),box=$('box');const ovOpen=()=>!ov.classList.contains('hide');
function openBox(title,build,onClose){box.innerHTML='';const h=document.createElement('h1');h.textContent=title;box.appendChild(h);const x=mk('とじる','btn pb x');x.onclick=()=>{snd('click');closeBox();onClose&&onClose()};box.appendChild(x);const body=document.createElement('div');box.appendChild(body);build(body);ov.classList.remove('hide');showTip('')}
function closeBox(){ov.classList.add('hide');hud()}
function mk(t,cls){const d=document.createElement('div');d.className=cls;d.textContent=t;return d}
function ico(k,size){const c=document.createElement('canvas');c.width=16;c.height=16;c.className='px';const x=c.getContext('2d');x.imageSmoothingEnabled=false;const im=IM['i_'+(ICO[k]||k)]||IM['f_'+k];if(im)x.drawImage(im,0,0,16,16);if(size)c.style.width=c.style.height=size+'px';return c}
function pager(body,items,per,render,cols){let pg=0;const lst=document.createElement('div');lst.className='lst';lst.style.gridTemplateColumns=cols||'1fr';body.appendChild(lst);
 const pgr=document.createElement('div');pgr.className='pager';const pv=mk('まえ','btn pb'),nx=mk('つぎ','btn pb'),lb=mk('','');pgr.append(pv,lb,nx);box.appendChild(pgr);
 const draw=()=>{const n=Math.max(1,Math.ceil(items().length/per));pg=Math.min(pg,n-1);lst.innerHTML='';items().slice(pg*per,pg*per+per).forEach(it=>lst.appendChild(render(it,draw)));lb.textContent=(pg+1)+' / '+n;pv.classList.toggle('off',pg===0);nx.classList.toggle('off',pg>=n-1);pgr.classList.toggle('hide',n<=1)};
 pv.onclick=()=>{snd('click');pg--;draw()};nx.onclick=()=>{snd('click');pg++;draw()};draw();return draw}
function card(k,name,right,btns){const c=mk('','card pb');c.appendChild(ico(k));c.appendChild(mk(name,'nm'));if(right!=null)c.appendChild(mk(right,'pr'));(btns||[]).forEach(b=>c.appendChild(b));return c}
function sbtn(t,f,off){const b=mk(t,'btn pb sb'+(off?' off':''));b.onclick=()=>{snd('click');f()};return b}
// ざっかや（かいとり）
function openZakka(){openBox('ソラの ざっかや（かいとり）',body=>{
 const top=mk('','row');top.style.justifyContent='center';top.textContent=S.flyer?`きょうの こうか かいとり：${itemName(S.flyer)}（1.5ばい）`:'';body.appendChild(top);
 const items=()=>Object.keys(S.inv).filter(k=>S.inv[k]>0);
 if(!items().length){body.appendChild(mk('うれる ものが まだ ないよ。さぎょうばで あつめてきてね。','msg'));return}
 pager(body,items,3,(k,redraw)=>card(k,`${itemName(k)}　${S.inv[k]}こ`,itemPrice(k)+'コイン',[sbtn('ひとつ',()=>{sell(k,1);redraw()}),sbtn('ぜんぶ',()=>{sell(k,S.inv[k]);redraw()})]))})}
function sell(k,n){n=Math.min(n,S.inv[k]||0);if(!n)return;S.inv[k]-=n;S.coin+=itemPrice(k)*n;tone(880,1320,.08,'triangle',.08);save();hud()}
// そんちょう（へんさい）
const DEBT=10000;
function openMayor(){openBox('そんちょうの いえ',body=>{const d=()=>{body.innerHTML='';const left=DEBT-S.paid;
 body.appendChild(mk(left>0?`はたけの しようりょう：のこり ${left} コイン（いま ${S.ch} わ まで すすんだ）`:'ぜんぶ かえしおわった！','msg'));
 const r=mk('','row');r.style.justifyContent='center';[100,1000].forEach(v=>r.appendChild(sbtn(v+' かえす',()=>{pay(v);d()},S.coin<v||left<=0)));r.appendChild(sbtn('ぜんぶ',()=>{pay(Math.min(S.coin,left));d()},S.coin<=0||left<=0));body.appendChild(r);
 body.appendChild(mk('1000コイン かえすごとに おはなしが すすむ（いまは おはなしの かわりに メッセージだけ）','msg'))};d()})}
function pay(v){v=Math.min(v,S.coin,DEBT-S.paid);if(v<=0)return;S.coin-=v;S.paid+=v;const ch=Math.min(10,Math.floor(S.paid/1000));const up=ch>S.ch;if(up)S.ch=ch;snd('ok');save();hud();
 if(up)setTimeout(()=>{closeBox();say('（おはなし）',`${S.ch} わの おはなしは じゅんびちゅう。いえを でると はじまる よてい。`,()=>{})},300)}
// けいじばん（ちゅうもん）
function openBoard(){openBox('けいじばん（ちゅうもん）',body=>{const items=()=>S.orders;
 pager(body,items,3,(o,redraw)=>{const c=mk('','card pb');c.style.height='96px';const need=mk('','nm');need.style.display='flex';need.style.gap='8px';need.style.alignItems='center';need.style.flexWrap='wrap';
  for(const m in o.need){const s=mk('','');s.style.display='flex';s.style.alignItems='center';s.style.gap='2px';s.appendChild(ico(m,24));s.appendChild(mk(`${itemName(m)} ${S.inv[m]||0}/${o.need[m]}`,''));need.appendChild(s)}
  c.appendChild(need);c.appendChild(mk(o.rew+'コイン','pr'));const ok=!o.done&&Object.keys(o.need).every(m=>(S.inv[m]||0)>=o.need[m]);
  c.appendChild(sbtn(o.done?'とどけた':'とどける',()=>{for(const m in o.need)S.inv[m]-=o.need[m];o.done=true;S.coin+=o.rew;snd('ok');save();hud();redraw()},!ok));return c})})}
// ゆうびんうけ
function openMail(){say('チラシ',`きょうの こうか かいとり：${itemName(S.flyer)} が いつもの 1.5ばい！（ソラの ざっかや）`)}
// かぐや
function openFurn(){if(!furnOpen())return say('かぐや','「トオルが てを けがして おやすみちゅう」と はりがみが ある。');
 openBox('トオルの かぐや（きょうの しなもの）',body=>{const items=()=>S.shopF;
  pager(body,items,4,(id,redraw)=>{const f=FCAT.find(x=>x.id===id);return card(id,f.n+((S.furn[id]||0)?`（もってる ${S.furn[id]}）`:''),f.p+'コイン',[sbtn('かう',()=>{if(S.coin<f.p)return;S.coin-=f.p;S.furn[id]=(S.furn[id]||0)+1;snd('ok');save();hud();redraw()},S.coin<f.p)])})})}
function openCloth(){if(!clothOpen())return say('ふくや','「しばらく おやすみします」と はりがみが ある。');say('サキ','ふくは いま じゅんびちゅうなの。もう すこし まっててね。')}
// ---------------- さぎょう（5問でエネルギー → ミニゲームで しゅうかく）
let working=null,busy=false;const deck={};
const SETN=5, GRADE=['ざんねん','いいね！','ぴったり！'], MULT=[1,1.5,2];
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const START={komugi:'こむぎを そだてよう！',ichigo:'いちごを そだてよう！',tamanegi:'たまねぎを そだてよう！',mokuzai:'きを きろう！',kinoko:'きのこを とろう！',kinomi:'きのみを おとそう！',
 milk:'ミルクを しぼろう！',tamago:'たまごを あつめよう！',hachimitsu:'はちみつを とろう！',sakana:'さかなを つろう！',oosakana:'おおきな さかなを つろう！',kai:'かいを ほりだそう！'};
// 立つ場所（st から歩く点・足もとのピクセル）・向き・対象の中心・下じたく・ミニゲーム
const WK={
 w_komugi:{p:[[336,220],[400,220],[400,124]],f:'L',src:[320,108],prep:['hoe','seed','water'],mg:'pull'},
 w_ichigo:{p:[[336,220],[400,220],[400,156]],f:'L',src:[320,140],prep:['hoe','seed','water'],mg:'pull'},
 w_tamanegi:{p:[[336,220],[400,220],[400,188]],f:'L',src:[320,172],prep:['hoe','seed','water'],mg:'pull'},
 w_kinoko:{p:[[100,220],[100,372]],f:'R',src:[136,358],prep:['look'],mg:'pull'},
 w_mokuzai:{p:[[548,252],[548,292]],f:'L',src:[496,252],prep:['chop'],mg:'rhythm'},
 w_kinomi:{p:[[632,220],[632,150]],f:'L',src:[580,112],prep:['shake'],mg:'rhythm'},
 w_milk:{p:[[588,290],[588,334]],f:'R',src:[632,318],prep:['pet'],mg:'rhythm'},
 w_hachimitsu:{p:[[362,220],[362,292]],f:'L',src:[314,266],prep:['smoke'],mg:'rhythm'},
 w_tamago:{p:[[560,300],[712,300],[712,330]],f:'R',src:[745,316],prep:['feed'],mg:'stop'},
 w_sakana:{p:[[304,512]],f:'L',src:[196,520],prep:['cast'],mg:'stop',fish:1},
 w_oosakana:{p:[[362,476],[362,490]],f:'R',src:[470,498],prep:['cast'],mg:'stop',fish:1},
 w_kai:{p:[[496,396],[596,396]],f:'L',src:[562,400],prep:['dig'],mg:'stop'},
};
const PREP={hoe:['hoe','つちを たがやした！'],seed:['idle','たねを まいた！'],water:['water','みずを あげた！'],look:['idle','きのこを さがした！'],
 chop:['chop','きを たたいた！'],shake:['hold','きを ゆらした！'],pet:['idle','うしを なでた！'],smoke:['idle','けむりを かけた！'],
 feed:['idle','えさを まいた！'],cast:['idle','うきを なげた！'],dig:['hoe','すなを ほった！']};
const MGTITLE={stop:{sakana:'うきが しずんだ！ ちょうどいい ところで とめよう',oosakana:'うきが しずんだ！ ちょうどいい ところで とめよう',tamago:'にわとりが よそみした しゅんかんに とろう',kai:'ちょうどいい ふかさで とめよう'},
 rhythm:'マークが せんに かさなったら クリック！（6かい）',pull:'まっすぐに なった しゅんかんに クリック！'};
// ---- カメラ（マップのまま 寄る・引く）
let CAM={x:0,y:0,z:1};
function camApply(tx,ty,z,ms){const H=S.world==='south'?540+EXTH:540;tx=Math.min(0,Math.max(960-960*z,tx));ty=Math.min(0,Math.max(540-H*z,ty));
 cv.style.transition=ms?`transform ${ms}ms cubic-bezier(.2,.8,.3,1)`:'none';cv.style.transform=`translate(${tx}px,${ty}px) scale(${z})`;CAM={x:tx,y:ty,z};cv._z=CAM}
function camLook(wx,wy,z,sy,ms){camApply(480-wx*z,sy-wy*z,z,ms)}
function camBox(){const w=WK[working.id];return{top:Math.min(P.y-100,w.src[1]-34),bot:Math.max(P.y+10,w.src[1]+26),l:Math.min(P.x-44,w.src[0]-34),r:Math.max(P.x+44,w.src[0]+34)}}
function camWork(ms=500){const b=camBox();const z=Math.max(1.3,Math.min(2.4,200/(b.bot-b.top),760/(b.r-b.l)));camApply(480-(b.l+b.r)/2*z,174-(b.top+b.bot)/2*z,z,ms)}
function camPunch(){camLook(P.x,P.y-48,CAM.z*1.22,170,160);setTimeout(()=>{if(working)camWork(420)},380)}
function camMini(){const b=camBox();const z=Math.max(1.5,Math.min(2.8,230/(b.bot-b.top),820/(b.r-b.l)));camApply(480-(b.l+b.r)/2*z,190-(b.top+b.bot)/2*z,z,520)}
function camReset(ms=500){cv.style.transition=`transform ${ms}ms ease`;cv.style.transform='';CAM={x:0,y:0,z:1};cv._z=null}
function w2s(x,y){const z=cv._z||{x:0,y:0,z:1};return[z.x+x*z.z,z.y+y*z.z]}
function flash(){const f=$('flash');f.classList.remove('go');void f.offsetWidth;f.classList.add('go')}
// ---- 音
const arp=(fs,gap,type,v,d)=>fs.forEach((f,i)=>setTimeout(()=>tone(f,f,d||.12,type||'square',v||.06),i*(gap||70)));
const seOk=()=>arp([784,1175],60,'square',.06,.09), seCharge=k=>{const f=330*Math.pow(2,k*4/12);tone(f,f*2,.25,'triangle',.09);setTimeout(()=>tone(f*2,f*2,.12,'square',.04),120)};
const seWhoosh=()=>tone(180,1400,.3,'sawtooth',.035), seType=()=>tone(660,660,.02,'square',.018);
const seGrade=g=>g===2?arp([523,659,784,1047,1319],70,'square',.07,.16):g===1?arp([523,784,1047],80,'triangle',.08,.14):tone(330,165,.3,'triangle',.07);
// ---- 画面の部品
async function typeIn(el,text){el.textContent='';el.style.fontSize='24px';el.style.lineHeight='28px';for(let i=0;i<text.length;i++){el.textContent+=text[i];if(i%2===0)seType();await wait(26)}}
function bigText(t,cls){const b=$('big');b.textContent=t;b.className=cls||'';void b.offsetWidth;b.classList.add('go')}
async function banner(title,sub){const b=$('banner');b.querySelector('.bt').textContent=title;b.querySelector('.bs').textContent=sub;b.classList.remove('hide','go');void b.offsetWidth;b.classList.add('go');seWhoosh();await wait(1500);b.classList.add('hide')}
function enUI(){const e=$('prog');e.classList.remove('hide','away');const k=S.set?S.set.ok:0,n=S.set?S.set.n:0;
 if(!e.querySelector('.cells')){e.innerHTML='<span class="lb">エネルギー</span><span class="cells"></span><span class="qn"></span>';for(let i=0;i<SETN;i++)e.querySelector('.cells').appendChild(mk('','cell'))}
 [...e.querySelectorAll('.cell')].forEach((c,i)=>c.classList.toggle('on',i<k));e.querySelector('.qn').textContent=`もんだい ${Math.min(n+1,SETN)}/${SETN}`}
function cellPop(i){const c=$('prog').querySelectorAll('.cell')[i];if(!c)return;c.classList.remove('pop');void c.offsetWidth;c.classList.add('on','pop')}
function panelIn(){const p=$('panel');p.classList.remove('away','pop');void p.offsetWidth;p.classList.add('pop')}
function panelOut(){$('panel').classList.add('away')}
function walkPath(pts){return new Promise(r=>{P.path=pts.map(p=>p.slice());P.moving=P.path.length>0;onArrive=r;if(!P.moving)r()})}
// ---- はじまり・おわり
function askWork(s){const m=s.mat;if(!unlocked(m)){const u=MAT[m].un;return say(MAT[m].n,u.ch?`${u.ch} わ まで すすむと つかえるように なるよ。`:`${subjName(MAT[m].subj)}の さぎょうば レベル${u.lv} で つかえるように なるよ。`)}
 if(S.stamina<SETN)return say('げんき',`げんきが たりない（${SETN} いる）。あさ 8じに げんきが もどるよ。（よるでも かいもの・はなし・かぐ・りょうりは できる）`);
 openBox(MAT[m].n,body=>{body.appendChild(mk(`${subjName(MAT[m].subj)}の もんだいを ${SETN}もん とく？（げんき ${SETN}）`,'msg'));const r=mk('','row');r.style.justifyContent='center';r.style.gap='24px';
  r.appendChild(sbtn('はい',()=>{closeBox();startWork(s,false)}));r.appendChild(sbtn('いいえ',()=>closeBox()));body.appendChild(r)})}
function newSet(s){S.set={id:s.id,w:S.world,n:0,ok:0,ph:'q'};FS.ph='none';TREE.down=0;save()}
async function startWork(s,resume){working=s;busy=true;const w=WK[s.id];arrows();showTip('');
 if(!resume){newSet(s);await walkPath(w.p)}
 P.dir=w.f;P.anim='idle';FS.ph=w.fish&&S.set.ok>0?'wait':'none';FS.t0=performance.now();
 camWork(600);await wait(350);
 await banner(START[s.mat],`（${subjName(MAT[s.mat].subj)}）`);enUI();
 if(S.set.ph==='mg')return doMini();nextQ()}
async function endWork(){const w=WK[working.id];panelOut();$('prog').classList.add('hide');$('mg').classList.add('hide');camReset(500);
 const back=w.p.slice(0,-1).reverse().concat([[working.st[0]*T+16,working.st[1]*T+28]]);S.set=null;FS.ph='none';TREE.down=0;save();
 await walkPath(back);working=null;busy=false;P.anim='idle';P.dir='D';arrows();hud()}
$('backBtn').onclick=()=>{snd('click');if(room)leaveHome()};
// ---- もんだい
function shuf(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
function qFor(sj){let g=S.grade;const db=QDB[sj];if(!db[g]){const ks=Object.keys(db).map(Number).sort((a,b)=>a-b);g=ks.filter(k=>k<=g).pop()||ks[0]}
 const key=sj+g;if(!deck[key]||!deck[key].length)deck[key]=shuf(db[g]);return deck[key].pop()}
function fitText(el,big,small){el.style.fontSize=big+'px';el.style.lineHeight=(big+4)+'px';if(el.scrollHeight>el.clientHeight+1||el.scrollWidth>el.clientWidth+1){el.style.fontSize=small+'px';el.style.lineHeight=(small+3)+'px'}}
function nextQ(){const qs=$('q'),ch=$('ch');ch.className='';enUI();
 const [q,c,e]=qFor(MAT[working.mat].subj);const ans=c[0];qs.textContent=q;fitText(qs,24,16);ch.innerHTML='';
 shuf(c).forEach(t=>{const b=mk(t,'c pb');b.onclick=()=>answer(b,t===ans,ans,e);ch.appendChild(b);fitText(b,24,16)});panelIn();busy=false}
function drawMark(ok){const c=$('mk'),x=c.getContext('2d');x.clearRect(0,0,24,24);const Pp=(a,b,col)=>{x.fillStyle=col;x.fillRect(a,b,1,1)};
 if(ok){for(let yy=0;yy<24;yy++)for(let xx=0;xx<24;xx++){const d=Math.hypot(xx-11.5,yy-11.5);if(d<=11.5&&d>=6.5)Pp(xx,yy,(d>10.6||d<7.4)?'#8f2a1e':'#e0533d')}}
 else{for(let i=0;i<24;i++)for(let w=-2;w<=2;w++){const col=Math.abs(w)===2?'#1f3f7a':'#3f7fd0';[[i,i+w],[i,23-i+w]].forEach(([a,b])=>{if(b>=0&&b<24&&i>1&&i<22)Pp(a,b,col)})}}
 c.classList.remove('show');void c.offsetWidth;c.classList.add('show')}
function shake(px,ms){const t0=performance.now();(function f(t){if(t-t0>ms){view.style.transform='';return}view.style.transform=`translate(${(Math.random()*2-1)*px}px,${(Math.random()*2-1)*px}px)`;requestAnimationFrame(f)})(t0)}
async function answer(b,ok,ans,exp){if(busy)return;busy=true;$('ch').classList.add('lock');S.stamina--;S.set.n++;hud();
 const others=[...$('ch').children];
 if(ok){S.set.ok++;S.cnt[MAT[working.mat].subj]++;save();seOk();drawMark(true);b.classList.add('ok');others.forEach(x=>{if(x!==b)x.classList.add('dim')});
  await wait(380);$('ch').innerHTML='';camPunch();await prepStep();energyUp();await wait(650)}
 else{save();snd('ng');drawMark(false);b.classList.add('ng');others.forEach(x=>{if(x.textContent===ans)x.classList.add('ok');else if(x!==b)x.classList.add('dim')});
  await wait(900);$('ch').innerHTML='';$('ch').className='';await typeIn($('q'),exp);fitText($('q'),24,16);
  await new Promise(r=>{const n=mk('つぎへ','c pb wide');n.onclick=()=>{snd('click');r()};$('ch').appendChild(n)})}
 enUI();if(S.set.n>=SETN){S.set.ph='mg';save();return doMini()}nextQ()}
// ---- 下じたく（正解ごと）
async function prepStep(){const w=WK[working.id],kind=w.prep[(S.set.ok-1)%w.prep.length];let [an,msg]=PREP[kind];
 if(kind==='cast'&&S.set.ok>1)msg='さかなが よってきた！';
 P.anim=an;P.t0=performance.now();const qs=$('q');typeIn(qs,msg);
 const [sx,sy]=w.src,hx=P.x+(P.dir==='L'?-16:P.dir==='R'?16:0),hy=P.y-40;
 if(kind==='look'){for(const d of ['L','R','L',w.f]){P.dir=d;await wait(160)}}
 else if(kind==='cast'){if(S.set.ok===1){FS.ph='cast';FS.t0=performance.now()}else{FS.tug=performance.now();sparkle(sx,sy,4)}await wait(220)}
 else{await wait(200);
  if(kind==='hoe'||kind==='dig'||kind==='chop'){thud();shake(5,140);burst(sx,sy+6,kind==='chop'?'#b98a5a':kind==='dig'?'#e6cf96':'#a8774a',16,1.3,4);if(kind==='chop')TREE.shk=performance.now()}
  else if(kind==='water'){drip();for(let k=0;k<14;k++)parts.push({t0:performance.now()+k*18,life:280,x:sx+(Math.random()*2-1)*44,y:sy-12,vx:0,vy:.5,gy:.6,c:k%2?'#8fd3e8':'#c8eef8',s:3})}
  else if(kind==='seed'||kind==='feed'){pip();arcTo(hx,hy,sx,sy,kind==='seed'?'#7a5230':'#f0d070',10)}
  else if(kind==='pet'){pip();hearts(sx,sy-20,3)}
  else if(kind==='smoke'){tone(500,200,.3,'sawtooth',.03);for(let k=0;k<10;k++)parts.push({t0:performance.now()+k*40,life:700,x:sx+(Math.random()*2-1)*20,y:sy,vx:(Math.random()*2-1)*.2,vy:-.8,gy:0,c:k%2?'#e8e4dc':'#c9c4ba',s:8})}
  else if(kind==='shake'){thud();shake(4,180);for(let k=0;k<12;k++)parts.push({t0:performance.now()+k*30,life:600,x:sx+(Math.random()*2-1)*40,y:sy-30,vx:(Math.random()*2-1)*.3,vy:.6,gy:.4,c:k%3?'#6fae5a':'#e0a040',s:4})}}
 await wait(520);P.anim='idle'}
function arcTo(hx,hy,tx,ty,c,n){const t=performance.now();for(let i=0;i<n;i++){const gx=tx+(Math.random()*2-1)*24,gy=1.6;parts.push({t0:t+i*25,life:420,x:hx,y:hy,vx:(gx-hx)/40,vy:(ty-hy)/40-gy,gy,c,s:4})}}
function hearts(x,y,n){const t=performance.now();for(let i=0;i<n;i++)parts.push({t0:t+i*160,life:800,x:x+(i-1)*18,y,vx:0,vy:-.7,gy:0,c:'#e8566a',s:6,heart:1})}
function energyUp(){const k=S.set.ok;seCharge(k);cellPop(k-1);const w=WK[working.id],t=performance.now();
 for(let i=0;i<12;i++)parts.push({t0:t+i*22,life:420,x:w.src[0]+(Math.random()*2-1)*20,y:w.src[1],vx:(P.x-w.src[0])/40,vy:(P.y-40-w.src[1])/40,gy:0,c:i%2?'#ffe27a':'#fff8c8',s:4})}
// ---- 主人公のオーラ（エネルギーがたまるほど大きく）
function drawAura(x2,t){if(!working||!S.set||!S.set.ok)return;const k=S.set.ok,r=16+k*8+Math.sin(t/160)*2;
 x2.save();x2.globalAlpha=.18+k*.06;x2.fillStyle='#ffe27a';x2.beginPath();x2.ellipse(P.x,P.y-2,r,r*.38,0,0,7);x2.fill();x2.globalAlpha=.12+k*.04;x2.beginPath();x2.ellipse(P.x,P.y-2,r*.6,r*.22,0,0,7);x2.fill();x2.restore();
 if(Math.random()<k*.05)parts.push({t0:t,life:700,x:P.x+(Math.random()*2-1)*r*.8,y:P.y-4,vx:0,vy:-.9,gy:0,c:'#fff3a0',s:3})}
// ---- 木を切る広場の木（切りかぶの上に立つ。たおれたら次の回まで消える）
const TREE={x:472,y:226,shk:0,down:0};
function drawTree(x2,t){if(S.world!=='east'||!IM.o_tree)return;const im=IM.o_tree;let dx=0;if(t-TREE.shk<220)dx=Math.round(Math.sin((t-TREE.shk)/18)*3);
 if(TREE.down){const e=t-TREE.down;if(e>700)return;const u=Math.min(1,e/600),a=-u*u*Math.PI/2;x2.save();x2.globalAlpha=1-Math.max(0,(e-500)/200);x2.translate(TREE.x+im.width/2,TREE.y+im.height);x2.rotate(a);x2.drawImage(im,-im.width/2,-im.height);x2.restore();return}
 x2.drawImage(im,TREE.x+dx,TREE.y)}
// ---- 釣り（見本 fishing-demo の竿・糸・うき。ドット1つ＝2px）
const FS={ph:'none',t0:0,tug:0};
function drawFish(x2,t){const w=working&&WK[working.id];if(!w||!w.fish||P.moving)return;const R=P.dir==='R',ox=P.x-48,oy=P.y-80;
 const S2=(ax,ay)=>[R?ox+2*(47-ax):ox+2*ax,oy+2*ay];const px=(ax,ay,c)=>{const [sx,sy]=S2(ax,ay);x2.fillStyle=c;x2.fillRect(Math.round(sx),Math.round(sy),2,2)};
 const lerp=(a,b,u)=>a+(b-a)*u,ease=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
 const line=(a,b,c)=>{const n=Math.max(1,Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]))));for(let i=0;i<=n;i++)px(lerp(a[0],b[0],i/n),lerp(a[1],b[1],i/n),c)};
 const HAND=[17,28],LEN=19,LAND=[-30,44];const tip=d=>[HAND[0]+Math.cos(d*Math.PI/180)*LEN,HAND[1]+Math.sin(d*Math.PI/180)*LEN];
 const rod=d=>{const tp=tip(d);line(HAND,tp,'#8a5a33');px(tp[0],tp[1],'#3a2416');return tp};
 const fline=(a,b,sag)=>{for(let i=0;i<=40;i++){const u=i/40;px(lerp(a[0],b[0],u),lerp(a[1],b[1],u)+Math.sin(u*Math.PI)*sag,'rgba(245,245,240,.85)')}};
 const bob=(p,under)=>{if(under)return px(p[0],p[1],'#d04a3a');for(let i=-1;i<=1;i++){px(p[0]+i,p[1]-2,'#d04a3a');px(p[0]+i,p[1]-1,'#d04a3a');px(p[0]+i,p[1],'#ffffff')}};
 const ring=(p,r,c)=>{for(let a=0;a<24;a++){const q=a/24*Math.PI*2;px(p[0]+Math.cos(q)*r,p[1]+Math.sin(q)*r*.45,c)}};
 let e=t-FS.t0;
 if(FS.ph==='none'){rod(-125);return}
 if(FS.ph==='cast'){if(e<380){rod(lerp(-125,-55,ease(e/380)));return}e-=380;if(e<220){rod(lerp(-55,-168,ease(e/220)));return}e-=220;
  if(e<420){const u=e/420,tp=rod(lerp(-168,-140,ease(u)));const p=[lerp(tp[0],LAND[0],u),lerp(tp[1],LAND[1],u)-Math.sin(u*Math.PI)*22];fline(tp,p,0);bob(p);return}FS.ph='wait';FS.t0=t;e=0}
 if(FS.ph==='wait'){const tp=rod(-140+Math.sin(e/400)*2),by=LAND[1]+((e/450|0)%2),te=t-FS.tug;
  if(te<700)ring(LAND,2+te/90,'#ffffff');else if((e/900|0)%2)ring([LAND[0],LAND[1]+1],4,'#a9dde2');fline(tp,[LAND[0],by-1],5);bob([LAND[0],by+(te<300?1:0)]);return}
 if(FS.ph==='bite'){const j=(e/90|0)%2,tp=rod(-140+(j?-6:4));ring(LAND,3+(e/150%3),'#e8f8fa');fline(tp,[LAND[0],LAND[1]+1],1);bob([LAND[0],LAND[1]+2],(e/180|0)%2);
  const [bx,by]=S2(29,0);x2.fillStyle='#3a2416';x2.fillRect(bx-2,by-2,8,16);x2.fillStyle='#fff';x2.fillRect(bx,by,4,8);x2.fillRect(bx,by+10,4,2);return}
 if(FS.ph==='reel'){const u=Math.min(1,e/500),tp=rod(lerp(-140,-78,ease(u)));const p=[lerp(LAND[0],-4,u),LAND[1]+1-u*2];fline(tp,p,0);ring(p,3,'#e8f8fa');px(p[0],p[1],'#d04a3a');return}
 rod(-90)}
// ---- ミニゲーム
function mgOpen(title){const m=$('mg');m.innerHTML='';m.classList.remove('hide');const b=mk('','mgbox pb');const h=mk(title,'mgt');const area=mk('','mga');const tb=mk('','mgtime');const ti=mk('','mgti');tb.appendChild(ti);b.append(h,area,tb);m.appendChild(b);
 void ti.offsetWidth;ti.style.transition='width 6s linear';ti.style.width='0%';return {m,area}}
function mgClose(){$('mg').classList.add('hide');$('mg').onpointerdown=null}
function judgePop(area,t,g,x){const d=mk(t,'jp g'+g);d.style.left=x+'px';area.appendChild(d);setTimeout(()=>d.remove(),600)}
// ぴったりどめ：動くカーソルを止める
function mgStop(w){return new Promise(res=>{const title=MGTITLE.stop[working.mat]||'ちょうどいい ところで とめよう';const {m,area}=mgOpen(title);
 const bar=mk('','sbar'),good=mk('','sgood'),per=mk('','sper'),cur=mk('','scur');bar.append(good,per,cur);area.appendChild(bar);
 const W=600,c=W/2+(Math.random()*200-100);good.style.left=(c-91)+'px';good.style.width='182px';per.style.left=(c-30)+'px';per.style.width='60px';
 if(w.fish){FS.ph='bite';FS.t0=performance.now();tone(900,1400,.12,'square',.06)}
 const t0=performance.now(),PER=2000;let done=false,raf;
 const pos=t=>{const u=((t-t0)/PER)%2;return (u<1?u:2-u)*W};
 (function f(t){if(done)return;cur.style.left=(pos(t)-3)+'px';raf=requestAnimationFrame(f)})(t0);
 const fin=g=>{if(done)return;done=true;clearTimeout(to);cancelAnimationFrame(raf);judgePop(area,GRADE[g].replace('！',''),g,parseFloat(cur.style.left)+40);
  g===2?tone(1047,1568,.1,'square',.07):g===1?tone(784,1047,.1,'square',.06):thud();setTimeout(()=>{mgClose();res(g)},550)};
 m.onpointerdown=()=>{const d=Math.abs(pos(performance.now())-c);fin(d<=30?2:d<=91?1:0)};const to=setTimeout(()=>fin(0),6000)})}
// リズム：8拍
function mgRhythm(w){return new Promise(res=>{const {m,area}=mgOpen(MGTITLE.rhythm);const lane=mk('','lane'),hit=mk('','hitl');lane.appendChild(hit);area.appendChild(lane);
 const LW=640,HX=80,TRAV=1700,N=6,BEAT=800,FIRST=1000;const t0=performance.now();const notes=[];
 for(let i=0;i<N;i++){const d=mk('','note');d.appendChild(ico(working.mat,32));lane.appendChild(d);notes.push({t:FIRST+i*BEAT,d,g:-1})}
 const ticks=[];for(let i=0;i<N;i++)ticks.push(setTimeout(()=>tone(1500,1500,.02,'square',.015),FIRST+i*BEAT));
 let raf,done=false;const act=PREP[WK[working.id].prep[0]][0];
 const mark=(n,g)=>{n.g=g;n.d.classList.add('g'+g);judgePop(lane,g===2?'ぴったり':g===1?'いいね':'ミス',g,HX-20);
  if(g>0){P.anim=act==='idle'?'hold':act;P.t0=performance.now();g===2?tone(1047,1047,.07,'square',.06):tone(784,784,.07,'square',.05);shake(g===2?4:2,90);
   const [sx,sy]=w.src;burst(sx,sy,'#fff3a0',g===2?10:5,1,3);if(working.mat==='mokuzai')TREE.shk=performance.now();if(working.mat==='milk')hearts(sx,sy-20,1)}else thud()};
 (function f(t){if(done)return;const e=t-t0;for(const n of notes){const x=HX+(n.t-e)/TRAV*(LW-HX);n.d.style.left=(x-20)+'px';n.d.style.opacity=x>LW?0:1;if(n.g<0&&e-n.t>200)mark(n,0)}
  if(notes.every(n=>n.g>=0)){done=true;const avg=notes.reduce((a,n)=>a+n.g,0)/N;setTimeout(()=>{mgClose();P.anim='idle';res(avg>=1.5?2:avg>=.8?1:0)},450);return}raf=requestAnimationFrame(f)})(t0);
 m.onpointerdown=()=>{const e=performance.now()-t0;let best=null;for(const n of notes)if(n.g<0&&(!best||Math.abs(n.t-e)<Math.abs(best.t-e)))best=n;if(!best)return;const d=Math.abs(best.t-e);if(d<=110)mark(best,2);else if(d<=200)mark(best,1);else if(d<=320)mark(best,0)}})}
// ゆれる角度で抜く：3本
function mgPull(w){return new Promise(async res=>{const {m,area}=mgOpen(MGTITLE.pull);const fan=mk('','fan'),stem=mk('','stem'),pips=mk('','pips');area.append(fan,pips);fan.appendChild(stem);
 const crop=ico(working.mat,64);crop.classList.add('crop');stem.appendChild(crop);const gs=[];for(let i=0;i<3;i++)pips.appendChild(mk('','pip'));
 for(let k=0;k<3;k++){const per=[1700,1550,1400][k],t0=performance.now(),A=40;stem.classList.remove('up');stem.style.transform='rotate(0deg)';let raf,done=false;
  const ang=t=>A*Math.sin((t-t0)/per*Math.PI*2+Math.PI/2);
  const g=await new Promise(r=>{(function f(t){if(done)return;stem.style.transform=`rotate(${ang(t)}deg)`;raf=requestAnimationFrame(f)})(t0);
   const fin=g=>{if(done)return;done=true;clearTimeout(to);cancelAnimationFrame(raf);r(g)};
   m.onpointerdown=()=>{const a=Math.abs(ang(performance.now()));fin(a<=12?2:a<=26?1:0)};const to=setTimeout(()=>fin(0),1800)});
  gs.push(g);pips.children[k].classList.add('g'+g);judgePop(area,g===2?'ぴったり':g===1?'いいね':'ミス',g,300);
  if(g>0){stem.classList.add('up');P.anim='hold';P.t0=performance.now();g===2?tone(1047,1568,.1,'square',.07):tone(784,1047,.1,'square',.06);const [sx,sy]=w.src;burst(sx,sy,'#a8774a',8,1.2,4)}else thud();
  await wait(330)}
 m.onpointerdown=null;mgClose();P.anim='idle';const avg=gs.reduce((a,b)=>a+b,0)/3;res(avg>=1.5?2:avg>=.8?1:0)})}
const MINI={stop:mgStop,rhythm:mgRhythm,pull:mgPull};
// ---- ミニゲーム → しゅうかく → もういちど？
async function doMini(){busy=true;const w=WK[working.id];panelOut();enUI();
 bigText('しゅうかくの じかんだ！','in');tone(523,1047,.2,'square',.05);await wait(900);camMini();await wait(450);
 const g=await MINI[w.mg](w);
 if(w.fish){FS.ph='reel';FS.t0=performance.now();await wait(500)}
 if(working.mat==='mokuzai'){TREE.down=performance.now();thud();shake(8,260);await wait(450)}
 if(g===2){flash();shake(12,320);bigText(GRADE[g],'g2');await wait(140)}else bigText(GRADE[g],'g'+g);seGrade(g);await wait(800);
 camLook(P.x,P.y-70,1.9,330,450);await wait(300);const lv=lvOf(MAT[working.mat].subj);const n=Math.max(1,Math.round((S.set.ok+lv)*MULT[g]));
 await harvestFlow(working.mat,n,w.src);FS.ph='none';S.set=null;save();askAgain()}
async function harvestFlow(m,n,src){snd('harvest');P.anim='hold';P.t0=performance.now();setTimeout(()=>{if(P.anim==='hold')P.anim='hold_idle'},360);
 const [hx,hy]=w2s(P.x,P.y-112),[sx,sy]=w2s(src[0],src[1]);const vis=Math.min(n,12),els=[];
 for(let i=0;i<vis;i++){const c=ico(m,40);Object.assign(c.style,{position:'absolute',left:(sx-20)+'px',top:(sy-20)+'px',zIndex:31});stage.appendChild(c);els.push(c);
  const jx=(Math.random()*2-1)*70,jy=-70-Math.random()*50,ex=hx-20+(i%4-1.5)*10-(sx-20),ey=hy-20-Math.floor(i/4)*8-(sy-20);
  c.animate([{transform:'translate(0,0) scale(.4)'},{transform:`translate(${jx}px,${jy}px) scale(1.2)`,offset:.45},{transform:`translate(${ex}px,${ey}px) scale(1)`}],{duration:620+i*35,easing:'cubic-bezier(.3,.7,.5,1)',fill:'forwards'});
  setTimeout(()=>tone(660+i*40,880+i*40,.04,'triangle',.05),300+i*35)}
 await wait(720+vis*35);const cnt=mk('×'+n,'cntx');cnt.style.left=(hx+30)+'px';cnt.style.top=(hy-30)+'px';stage.appendChild(cnt);tone(1047,1047,.1,'square',.06);await wait(650);
 const dst=$('menuBtn'),tx=dst.offsetLeft+40,ty=dst.offsetTop+8;
 for(let i=0;i<vis;i++){const c=els[i],r=c.getBoundingClientRect(),k=stage._k,sr=stage.getBoundingClientRect();const cx=(r.left-sr.left)/k,cy=(r.top-sr.top)/k;
  c.getAnimations().forEach(a=>a.cancel());c.style.left=cx+'px';c.style.top=cy+'px';
  const a=c.animate([{transform:'translate(0,0) scale(1)'},{transform:`translate(${(tx-cx)*.4}px,${(ty-cy)*.4-40}px) scale(1.1)`,offset:.4},{transform:`translate(${tx-cx}px,${ty-cy}px) scale(.5)`}],{duration:520,easing:'ease-in',fill:'forwards'});
  const add=i===vis-1?n-vis+1:1;a.onfinish=()=>{c.remove();S.inv[m]=(S.inv[m]||0)+add;tone(880*Math.pow(2,Math.min(i,12)/12),1320*Math.pow(2,Math.min(i,12)/12),.05,'triangle',.06);bump($('menuBtn'));save()};await wait(70)}
 await wait(600);cnt.remove();plus(`${itemName(m)} +${n}`);P.anim='idle';await wait(500)}
function bump(el){el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump')}
function askAgain(){const qs=$('q'),ch=$('ch');ch.className='';ch.innerHTML='';enUI();$('prog').classList.add('hide');camWork(450);
 if(S.stamina<SETN){qs.textContent='きょうは ここまで！ あさ 8じに げんきが もどるよ';fitText(qs,24,16);const b=mk('もどる','c pb wide');b.onclick=()=>{snd('click');endWork()};ch.appendChild(b);panelIn();return}
 qs.textContent=`もういちど やる？（げんき ${SETN}）`;fitText(qs,24,16);
 const y=mk('はい','c pb'),n=mk('いいえ','c pb');y.onclick=async()=>{snd('click');newSet(working);panelOut();await banner(START[working.mat],`（${subjName(MAT[working.mat].subj)}）`);enUI();nextQ()};n.onclick=()=>{snd('click');endWork()};ch.append(y,n);panelIn()}
function plus(t){const d=mk(t,'plus');d.style.right='12px';d.style.top='60px';stage.appendChild(d);setTimeout(()=>d.remove(),1200)}
// ---------------- 家の中
let room=null,edit=false,holding=null,trayPg=0;const RC=$('roomCv'),rx=RC.getContext('2d');rx.imageSmoothingEnabled=false;
const RS=48;
function rooms(){const L=[];if(hasKitchen())L.push('kitchen');L.push('living');if(hasBed())L.push('bed');return L}
function rDim(r){return{w:r==='living'&&bigLiving()?14:10,h:6}}
function rOrg(r){const d=rDim(r);return{x:Math.round((960-d.w*RS)/2),y:150}}
const RNAME={kitchen:'だいどころ',living:'リビング',bed:'しんしつ'};
function enterHome(){room='living';edit=false;holding=null;$('room').classList.remove('hide');$('backBtn').classList.remove('hide');$('backBtn').textContent='そとへ';arrows();roomUI()}
function leaveHome(){room=null;edit=false;holding=null;$('room').classList.add('hide');$('backBtn').classList.add('hide');$('backBtn').textContent='もどる';$('tray').classList.add('hide');arrows();hud()}
function roomUI(){const L=rooms(),i=L.indexOf(room);$('roomName').textContent=RNAME[room];$('rmL').classList.toggle('off',i<=0);$('rmR').classList.toggle('off',i>=L.length-1);
 $('editBtn').textContent=edit?'おわる':'かぐを おく';$('tray').classList.toggle('hide',!edit);if(edit)drawTray()}
$('rmL').onclick=()=>{const L=rooms(),i=L.indexOf(room);if(i>0){snd('click');room=L[i-1];holding=null;roomUI()}};
$('rmR').onclick=()=>{const L=rooms(),i=L.indexOf(room);if(i<L.length-1){snd('click');room=L[i+1];holding=null;roomUI()}};
$('editBtn').onclick=()=>{snd('click');edit=!edit;holding=null;roomUI()};
const owned=id=>(S.furn[id]||0)-Object.values(S.placed).flat().filter(p=>p.id===id).length;
function drawTray(){const t=$('tray');t.innerHTML='';const ids=Object.keys(S.furn).filter(id=>owned(id)>0);const per=6,n=Math.max(1,Math.ceil(ids.length/per));trayPg=Math.min(trayPg,n-1);
 const pv=mk('<','btn pb'+(trayPg?'':' off'));pv.onclick=()=>{trayPg--;drawTray()};const sp=mk('','sp');const nx=mk('>','btn pb'+(trayPg<n-1?'':' off'));nx.onclick=()=>{trayPg++;drawTray()};
 if(!ids.length)sp.appendChild(mk('おける かぐが ないよ（かぐやで かえる）',''));
 ids.slice(trayPg*per,trayPg*per+per).forEach(id=>{const d=mk('','ti pb'+(holding&&holding.id===id?' sel':''));d.appendChild(fIco(id));d.appendChild(mk('×'+owned(id),''));d.title=FCAT.find(f=>f.id===id).n;d.onclick=()=>{snd('click');holding={id};drawTray()};sp.appendChild(d)});
 t.append(pv,sp,nx)}
function fIco(id){const im=IM['f_'+id];const c=document.createElement('canvas');const s=Math.max(im.width,im.height);c.width=c.height=s;const x=c.getContext('2d');x.drawImage(im,(s-im.width)/2,(s-im.height)/2);return c}
let mouseR=null;
RC.addEventListener('mousemove',e=>{mouseR=evPos(e);const o=rOrg(room||'living');const [x,y]=mouseR;const onSt=room==='kitchen'&&!holding&&x>=o.x&&x<o.x+RS*2+8&&y>=o.y-RS*1.6&&y<o.y+RS;RC.style.cursor=onSt||edit?'pointer':'default';if(!isTouch)showTip(onSt?'かまど（りょうりを する）':'',x,y)});RC.addEventListener('mouseleave',()=>mouseR=null);
function cellAt(x,y){const o=rOrg(room),d=rDim(room);const cx=Math.floor((x-o.x)/RS),cy=Math.floor((y-o.y)/RS);return[cx,cy,cx>=0&&cy>=0&&cx<d.w&&cy<d.h]}
function canPut(f,cx,cy,ignore){const d=rDim(room);if(cx<0||cy<0||cx+f.w>d.w||cy+f.h>d.h)return false;if(room==='kitchen'&&cy<1&&cx<2)return false;
 for(const p of S.placed[room]){if(p===ignore)continue;const g=FCAT.find(x=>x.id===p.id);if(!!g.fl!==!!f.fl)continue;if(cx<p.x+g.w&&p.x<cx+f.w&&cy<p.y+g.h&&p.y<cy+f.h)return false}return true}
RC.addEventListener('click',e=>{const [x,y]=evPos(e);const [cx,cy,inside]=cellAt(x,y);
 {const o=rOrg(room);if(room==='kitchen'&&!holding&&x>=o.x&&x<o.x+RS*2+8&&y>=o.y-RS*1.6&&y<o.y+RS){snd('click');return openCook()}}
 if(!edit)return;
 if(holding){const f=FCAT.find(z=>z.id===holding.id);const px=cx-Math.floor((f.w-1)/2),py=cy-(f.h-1);if(inside&&canPut(f,px,py)){S.placed[room].push({id:f.id,x:px,y:py});thud();save();if(owned(f.id)<=0)holding=null;drawTray()}else tone(200,150,.1,'square',.05);return}
 // 置いた家具をひろう
 const L=S.placed[room];for(let i=L.length-1;i>=0;i--){const p=L[i],g=FCAT.find(z=>z.id===p.id);if(cx>=p.x&&cx<p.x+g.w&&cy>=p.y&&cy<p.y+g.h){L.splice(i,1);holding={id:p.id};pip();save();drawTray();return}}});
function drawRoom(t){rx.fillStyle='#3b2d2a';rx.fillRect(0,0,960,540);const o=rOrg(room),d=rDim(room);
 // かべ（2マス）とゆか
 for(let i=0;i<d.w;i++)rx.drawImage(IM.wall,o.x+i*RS,o.y-RS*2,RS,RS*2);
 for(let i=1;i<d.w-1;i+=4){if(room==='kitchen'&&i<3)continue;rx.drawImage(IM.window,o.x+i*RS+RS/2,o.y-RS*1.7,RS*2,RS*1.5)}
 rx.fillStyle='#5a3e2b';rx.fillRect(o.x-6,o.y-RS*2-6,d.w*RS+12,6);
 for(let j=0;j<d.h;j++)for(let i=0;i<d.w;i++)rx.drawImage(IM.floor,o.x+i*RS,o.y+j*RS,RS,RS);
 rx.fillStyle='#5a3e2b';rx.fillRect(o.x-6,o.y-RS*2,6,RS*2+d.h*RS+6);rx.fillRect(o.x+d.w*RS,o.y-RS*2,6,RS*2+d.h*RS+6);rx.fillRect(o.x-6,o.y+d.h*RS,d.w*RS+12,6);
 if(room==='living'){rx.drawImage(IM.door_mat,o.x+(d.w/2-1)*RS,o.y+d.h*RS-RS*0.6,RS*2,RS*0.8)}
 if(room==='kitchen'){const im=IM.stove;rx.drawImage(im,o.x+4,o.y-im.height*3+RS*0.9,im.width*3,im.height*3);rx.drawImage(im,o.x+RS+4,o.y-im.height*3+RS*0.9,im.width*3,im.height*3)}
 if(edit){rx.strokeStyle='rgba(90,62,43,.25)';rx.lineWidth=1;for(let j=0;j<=d.h;j++){rx.beginPath();rx.moveTo(o.x,o.y+j*RS);rx.lineTo(o.x+d.w*RS,o.y+j*RS);rx.stroke()}for(let i=0;i<=d.w;i++){rx.beginPath();rx.moveTo(o.x+i*RS,o.y);rx.lineTo(o.x+i*RS,o.y+d.h*RS);rx.stroke()}}
 const L=S.placed[room].slice().sort((a,b)=>{const ga=FCAT.find(z=>z.id===a.id),gb=FCAT.find(z=>z.id===b.id);return(gb.fl-ga.fl)||((a.y+ga.h)-(b.y+gb.h))});
 for(const p of L){const g=FCAT.find(z=>z.id===p.id),im=IM['f_'+p.id];const w=im.width*3,h=im.height*3;rx.drawImage(im,o.x+p.x*RS+(g.w*RS-w)/2,o.y+(p.y+g.h)*RS-h,w,h)}
 if(edit&&holding&&mouseR){const f=FCAT.find(z=>z.id===holding.id);const [cx,cy]=cellAt(...mouseR);const px=cx-Math.floor((f.w-1)/2),py=cy-(f.h-1);const ok=canPut(f,px,py);
  rx.fillStyle=ok?'rgba(120,200,120,.35)':'rgba(220,90,80,.35)';rx.fillRect(o.x+px*RS,o.y+py*RS,f.w*RS,f.h*RS);const im=IM['f_'+f.id];rx.globalAlpha=.75;rx.drawImage(im,o.x+px*RS+(f.w*RS-im.width*3)/2,o.y+(py+f.h)*RS-im.height*3,im.width*3,im.height*3);rx.globalAlpha=1}
 if(room==='kitchen'&&!edit){rx.fillStyle='#fff6e0';rx.font='16px Dot';rx.fillText('かまどを クリックで りょうり',o.x,o.y+d.h*RS+30)}}
// 料理
function openCook(){openBox('りょうり',body=>{const items=()=>Object.keys(DISH).filter(dishOpen);
 if(!items().length){body.appendChild(mk('つくれる りょうりが まだ ないよ。','msg'));return}
 pager(body,items,4,(k,redraw)=>{const D=DISH[k];const c=mk('','card pb');c.appendChild(ico(k));const nm=mk('','nm');nm.style.display='flex';nm.style.alignItems='center';nm.style.gap='6px';
  nm.appendChild(mk(D.n,''));for(const m in D.r){const s=mk('','');s.style.display='flex';s.style.alignItems='center';s.appendChild(ico(m,20));s.appendChild(mk(`${S.inv[m]||0}/${D.r[m]}`,''));nm.appendChild(s)}
  c.appendChild(nm);const can=Object.keys(D.r).every(m=>(S.inv[m]||0)>=D.r[m]);
  c.appendChild(mk(`もってる ${S.inv[k]||0}`,'pr'));c.appendChild(sbtn('つくる',()=>{for(const m in D.r)S.inv[m]-=D.r[m];S.inv[k]=(S.inv[k]||0)+1;snd('harvest');save();redraw()},!can));return c})})}
// ---------------- メニュー
let menuTab='inv';
$('menuBtn').onclick=()=>{startAudio();snd('click');openMenu()};
function openMenu(){openBox('メニュー',body=>{const tabs=mk('','tabs');[['inv','もちもの'],['todo','やること'],['log','きろく'],['opt','せってい'],['dbg','デバッグ']].forEach(([k,n])=>{const b=mk(n,'btn pb'+(menuTab===k?' sel':''));b.onclick=()=>{snd('click');menuTab=k;openMenu()};tabs.appendChild(b)});body.appendChild(tabs);
 const c=mk('','');body.appendChild(c);({inv:menuInv,todo:menuTodo,log:menuLog,opt:menuOpt,dbg:menuDbg})[menuTab](c)})}
function menuInv(c){const items=()=>Object.keys(S.inv).filter(k=>S.inv[k]>0);if(!items().length)return c.appendChild(mk('まだ なにも もっていない','msg'));
 pager(c,items,6,k=>card(k,itemName(k),S.inv[k]+'こ'),'1fr 1fr')}
function menuTodo(c){const left=DEBT-S.paid,nx=Math.ceil((S.paid+1)/1000)*1000-S.paid;
 const L=[`はたけの しようりょう：のこり ${left} コイン（つぎの おはなしまで あと ${Math.min(nx,left)}）`,`きょうの こうか かいとり：${itemName(S.flyer)}`,
  `さぎょうばの レベル：はたけ ${lvOf('rika')}／もり ${lvOf('kokugo')}／ぼくじょう ${lvOf('shakai')}／みずうみ ${lvOf('sansu')}`];
 L.forEach(t=>{const d=mk(t,'msg');d.style.padding='8px';d.style.textAlign='left';c.appendChild(d)})}
function menuLog(c){c.appendChild(mk('おはなしの きろくは シナリオを いれてから つかえるよ','msg'))}
function menuOpt(c){const r=mk('','row');r.style.justifyContent='center';r.style.gap='16px';
 r.appendChild(sbtn('BGM '+(OPT.bgm?'オン':'オフ'),()=>{OPT.bgm=!OPT.bgm;openMenu()}));r.appendChild(sbtn('こうかおん '+(OPT.se?'オン':'オフ'),()=>{OPT.se=!OPT.se;openMenu()}));
 r.querySelectorAll('.sb').forEach(b=>b.style.width='180px');c.appendChild(r);
 const r2=mk('','row');r2.style.justifyContent='center';r2.style.marginTop='16px';const g=sbtn(`がくねん：${S.grade}ねん（かえる）`,()=>{S.grade=S.grade%6+1;save();openMenu()});g.style.width='280px';r2.appendChild(g);c.appendChild(r2)}
function menuDbg(c){const box2=mk('','');box2.style.display='grid';box2.style.gridTemplateColumns='1fr 1fr';box2.style.gap='8px';c.appendChild(box2);
 const line=(label,get,set,min,max)=>{const r=mk('','row');r.style.gap='6px';const t=mk(label+'：'+get(),'');t.style.width='176px';r.appendChild(t);
  r.appendChild(sbtn('-',()=>{set(Math.max(min,get()-1));save();hud();openMenu()},get()<=min));r.appendChild(sbtn('+',()=>{set(Math.min(max,get()+1));save();hud();openMenu()},get()>=max));r.querySelectorAll('.sb').forEach(b=>b.style.width='48px');return r};
 box2.appendChild(line('すすんだ わ',()=>S.ch,v=>{S.ch=v},0,10));
 [['rika','はたけ Lv'],['kokugo','もり Lv'],['shakai','ぼくじょう Lv'],['sansu','みずうみ Lv']].forEach(([k,n])=>box2.appendChild(line(n,()=>lvOf(k),v=>{S.cnt[k]=(v-1)*15},1,10)));
 const r=mk('','row');r.style.gap='8px';r.style.flexWrap='wrap';r.style.height='auto';r.style.marginTop='8px';
 [['コイン+1000',()=>{S.coin+=1000}],['げんき まんたん',()=>{S.stamina=40}],['げんき -10',()=>{S.stamina=Math.max(0,S.stamina-10)}],['そざい 10こずつ',()=>{Object.keys(MAT).filter(unlocked).forEach(m=>S.inv[m]=(S.inv[m]||0)+10)}],
  ['ぜんぶ かいきん',()=>{S.ch=10;for(const k in S.cnt)S.cnt[k]=Math.max(S.cnt[k],30)}],['あたらしい ひ',()=>{newDay(true)}],['さいしょから',()=>{if(confirmReset()){localStorage.removeItem(KEY);location.reload()}}]].forEach(([n,f])=>{const b=sbtn(n,()=>{f();save();hud();openMenu()});b.style.width='168px';r.appendChild(b)});c.appendChild(r)}
let resetArm=0;function confirmReset(){if(Date.now()-resetArm<3000)return true;resetArm=Date.now();plus('もういちど おすと けします');return false}
// ---------------- はじめ（学年・主人公）
function title(){openBox('まなびタウン（しさく）',body=>{box.querySelector('.x').classList.add('hide');body.appendChild(mk('がくねんを えらんでね','msg'));const g=mk('','grid6');
 for(let i=1;i<=6;i++){const b=mk(i+'ねん','gb pb');b.onclick=()=>{startAudio();snd('click');S.grade=i;pickChar()};g.appendChild(b)}body.appendChild(g)})}
let prev=null;
function pickChar(){openBox('しゅじんこうを えらんでね',body=>{box.querySelector('.x').classList.add('hide');const cs=mk('','');cs.id='cs';prev={};
 [['b','おとこのこ'],['g','おんなのこ']].forEach(([w,n])=>{const d=mk('','who pb'+(S.who===w?' sel':''));const c=document.createElement('canvas');c.width=26;c.height=26;d.appendChild(c);d.appendChild(mk(n,''));prev[w]=c;d.onclick=()=>{snd('click');S.who=w;pickChar()};cs.appendChild(d)});
 const sw=mk('','sws');Object.entries(PAL.colors).forEach(([k,v])=>{const d=mk('','sw pb'+(S.hair===k?' sel':''));const i=document.createElement('i');i.style.background=`rgb(${v.rgb[0]})`;d.appendChild(i);d.onclick=()=>{snd('click');S.hair=k;pickChar()};sw.appendChild(d)});cs.appendChild(sw);body.appendChild(cs);
 const r=mk('','row');r.style.justifyContent='center';r.style.marginTop='16px';const go=sbtn('けってい',()=>{prev=null;S.started=true;newDay(true);P.x=S.pos[0]*T+16;P.y=S.pos[1]*T+28;P.dir='D';save();closeBox();hud()});go.style.width='200px';r.appendChild(go);body.appendChild(r)})}
function drawPrev(t){if(!prev)return;for(const w of['b','g']){const x=prev[w].getContext('2d');x.imageSmoothingEnabled=false;x.clearRect(0,0,26,26);const f=Math.floor(t/150)%4;x.drawImage(recolor(IM[w+'_idle'],S.hair),f*48+11,2*48+8,26,26,0,0,26,26)}}
// ---------------- ループ
function loop(t){moveTick(t);if(room)drawRoom(t);else if(!sliding)drawWorld(t);drawPrev(t);requestAnimationFrame(loop)}
setInterval(()=>{if(S.started&&!working&&newDay(false)){P.x=S.pos[0]*T+16;P.y=S.pos[1]*T+28;hud()}},30000);
loadAll().then(()=>{load();
 if(!S.started){S.world='north';S.pos=[4,9];P.x=4*T+16;P.y=9*T+28;hud();title()}
 else{const nd=newDay(false);P.x=S.pos[0]*T+16;P.y=S.pos[1]*T+28;hud();
  if(S.set){const w=S.set.w||S.world;const sp=(SPOTS[w]||[]).find(x=>x.id===S.set.id);if(sp&&WK[sp.id]){S.world=w;const L=WK[sp.id].p.slice(-1)[0];P.x=L[0];P.y=L[1];setTimeout(()=>startWork(sp,true),300)}else S.set=null}}
 requestAnimationFrame(t=>{lastT=t;loop(t)})});
