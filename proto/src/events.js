// ================= イベントシーン（マップの上で演じる）とタイトル画面
let EV=null;
const TODC={morning:'#fff0dc',day:'#ffffff',evening:'#ffcfa6',night:'#8890c8'};
const nsKey=(id,kind)=>'ns_'+id+'_'+kind;
// ---------------- 村の人を 4方向の シートで 描く
function drawActor(x2,id,a,t){const kind=a.moving?'walk':'idle',key=nsKey(id,kind),sh=IM[key];if(!sh)return;const {cols,rpd,n}=frameInfo(key,sh);
 const fr=a.moving?Math.floor(t/90)%n:Math.floor(t/240)%n,row=DIRI[a.dir||'D']*rpd+Math.floor(fr/cols),col=fr%cols;const hy=hopY(a,t);
 x2.drawImage(sh,col*48,row*48,48,48,Math.round(a.x-48),Math.round(a.y-80-hy),96,96);drawEmo(x2,a.x,a.y-hy,a,t)}
function hopY(a,t){if(!a.hop)return 0;const e=t-a.hop;if(e>360){a.hop=0;return 0}return Math.round(Math.sin(e/360*Math.PI)*18)}
// 頭の上の マーク（ドットで 描く）
const EMOP={'!':['.##.','.##.','.##.','.##.','....','.##.'],'?':['.###.','##.##','...##','..##.','.....','..##.'],'…':['.......','.......','.......','.......','.......','##.##.##'],
 heart:['.##.##.','#######','#######','.#####.','..###..','...#...'],note:['..####','..#..#','..#..#','.##.##','###.##','.#....']};
const EMOC={'!':'#d0503a','?':'#3f7fd0','…':'#5a3e2b',heart:'#e8566a',note:'#5f9a48'};
function drawEmo(x2,x,y,a,t){if(!a.emo)return;const e=t-a.emoT;if(e>1500){a.emo=null;return}const pop=Math.min(1,e/140),pat=EMOP[a.emo];if(!pat)return;
 const W=32,H=28,bx=Math.round(x-W/2),by=Math.round(y-124-(1-pop)*10);x2.save();x2.globalAlpha=pop;
 x2.fillStyle='#5a3e2b';x2.fillRect(bx-2,by-2,W+4,H+4);x2.fillRect(bx+W/2-4,by+H,8,6);x2.fillStyle='#fff8e8';x2.fillRect(bx,by,W,H);x2.fillRect(bx+W/2-2,by+H,4,4);
 const pw=pat[0].length*3,ph=pat.length*3,ox=bx+Math.round((W-pw)/2),oy=by+Math.round((H-ph)/2);x2.fillStyle=EMOC[a.emo];
 pat.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==='#')x2.fillRect(ox+i*3,oy+j*3,3,3)});x2.restore()}
// ---------------- イベントの 人物の うごき
function evTick(dt){if(!EV)return;for(const id in EV.actors){const a=EV.actors[id];if(id==='me'||!a.path||!a.path.length){if(a.moving&&id!=='me'){a.moving=false;const f=a.done;a.done=null;f&&f()}continue}
 const [tx,ty]=a.path[0],dx=tx-a.x,dy=ty-a.y,d=Math.hypot(dx,dy),st=SPEED*dt;a.moving=true;a.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'L':'R'):(dy<0?'U':'D');
 if(d<=st){a.x=tx;a.y=ty;a.path.shift()}else{a.x+=dx/d*st;a.y+=dy/d*st}}}
function actor(id){if(id==='me')return EV.actors.me;return EV.actors[id]}
function posOf(id){if(id==='me')return[P.x,P.y];const a=EV.actors[id];return a?[a.x,a.y]:null}
const evWait=ms=>new Promise(r=>setTimeout(r,ms));
function fadeTo(v,ms=380){const f=$('fade');f.style.transition=`opacity ${ms}ms`;f.style.opacity=v;return evWait(ms+30)}
function evCam(x,y,z,ms=600){camApply(480-x*(z||1.6),194-y*(z||1.6),z||1.6,ms)}
// 話す人：足もとが 会話まどの すぐ上（y=300）に 来るように
function evFeet(x,y,z,ms=500){camApply(480-x*z,300-y*z,z,ms)}
function placeCast(cast){EV.actors={me:{}};for(const id in cast||{}){let v=cast[id];
 if(v==='spot'){const sp=SPOTS[S.world].find(s=>s.npc===id);if(!sp)continue;v=[sp.at[0],sp.at[1],'D']}
 if(id==='me'){P.x=v[0];P.y=v[1];P.dir=v[2]||'D';P.moving=false;P.path=[];continue}EV.actors[id]={x:v[0],y:v[1],dir:v[2]||'D',path:[]}}}
async function evStep(st){
 if(typeof st[0]==='string'&&st[0][0]!=='@'){const [w,tx]=st;const p=posOf(w);if(p&&!EV.lock)evFeet(p[0],p[1],EV.z||1.7,500);return new Promise(r=>say(NAMES[w]!=null?NAMES[w]:w,tx,r))}
 const [c,a,b,d2]=st;
 switch(c){
  case '@go':case '@go&':{const pts=a==='me'?null:b;let pr;if(a==='me')pr=walkPath(b);else{const ac=actor(a);if(!ac)return;ac.path=pts.map(p=>p.slice());pr=new Promise(r=>ac.done=r)}if(c==='@go')await pr;return}
  case '@face':{if(a==='me')P.dir=b;else if(actor(a))actor(a).dir=b;return}
  case '@look':{const p=posOf(a),q=posOf(b);if(!p||!q)return;const dx=q[0]-p[0],dy=q[1]-p[1],dd=Math.abs(dx)>Math.abs(dy)?(dx<0?'L':'R'):(dy<0?'U':'D');if(a==='me')P.dir=dd;else actor(a).dir=dd;return}
  case '@emo':{const o=a==='me'?EV.actors.me:actor(a);if(!o)return;o.emo=b;o.emoT=performance.now();tone(b==='!'?880:b==='?'?660:b==='heart'?1047:523,b==='!'?1320:b==='?'?880:1319,.12,'square',.05);await evWait(500);return}
  case '@hop':{const o=a==='me'?EV.actors.me:actor(a);if(o){o.hop=performance.now();tone(523,784,.08,'square',.04)}await evWait(380);return}
  case '@cam':{EV.z=d2||1.6;evCam(a,b,d2,800);await evWait(500);return}
  case '@camOn':{const p=posOf(a);EV.z=b||1.7;if(p)evFeet(p[0],p[1],b||1.7,700);await evWait(400);return}
  case '@lock':{EV.lock=a!==false;return}
  case '@wait':return evWait(a);
  case '@hide':{delete EV.actors[a];if(a==='me'){P.x=-200;P.y=-200}return}
  case '@at':{if(a==='me'){P.x=b;P.y=d2;P.dir=st[4]||'D'}else EV.actors[a]={x:b,y:d2,dir:st[4]||'D',path:[]};return}
  case '@w':{await fadeTo(1);S.world=a;placeCast(b);tintUpd();await fadeTo(0);return}
  case '@tod':{EV.tod=a;tintUpd();await evWait(400);return}
  case '@shake':{thud();shake(6,220);await evWait(260);return}
  case '@se':{if(a==='water'){for(let i=0;i<5;i++)setTimeout(()=>drip(),i*140)}return}
  case '@sprout':{EV.sprout=performance.now();seGrade(2);for(let i=0;i<20;i++)parts.push({t0:performance.now()+i*30,life:900,x:690+(Math.random()*2-1)*40,y:160,vx:(Math.random()*2-1)*.4,vy:-1,gy:0,c:i%2?'#fff3a0':'#bdf27a',s:4});return}}}
// めが でる（10わ）
// ふたばの め（ドットの かたちを 大きく していく）
const SPR=['.ggg.....ggg.','gGGGg...gGGGg','gGGGGg.gGGGGg','.gGGGGsGGGGg.','..ggGGsGGgg..','....ggsgg....','......s......','......s......','......s......'];
function drawSprout(x2,t){if(!EV||!EV.sprout||S.world!=='north')return;const e=t-EV.sprout,u=Math.min(1,e/1000),k=Math.max(1,Math.round(1+u*2)),W=SPR[0].length*k,H=SPR.length*k,x=Math.round(696-W/2),y=Math.round(160-H);
 const C={g:'#3f6e3a',G:'#6fae5a',s:'#4f8a42'};SPR.forEach((r,j)=>{for(let i=0;i<r.length;i++){const c=C[r[i]];if(!c)continue;x2.fillStyle=c;x2.fillRect(x+i*k,y+j*k,k,k)}})}
async function runEvent(ev,title,done){if(EV)return;const w0=S.world,p0=[P.x,P.y,P.dir];busy=true;showTip('');
 EV={actors:{me:{}},tod:ev.tod||null,z:1.7};const st=$('stage');st.classList.add('ev');
 if(ev.w){await fadeTo(1,300);if(title){$('fade').style.opacity=1;await banner(title[0],title[1])}S.world=ev.w}
 placeCast(ev.cast);tintUpd();if(!ev.w)evFeet(P.x,P.y,1.8,500);if(ev.w)await fadeTo(0);
 for(const s of ev.s)await evStep(s);
 await evWait(200);if(ev.w)await fadeTo(1);EV=null;st.classList.remove('ev');if(ev.w){S.world=w0;P.x=p0[0];P.y=p0[1];P.dir=p0[2]}P.path=[];P.moving=false;camReset(ev.w?0:500);tintUpd();
 if(ev.w)await fadeTo(0);busy=false;hud();arrows();done&&done()}
// ---------------- タイトル画面（村を ゆっくり 見せる）
let TTL=null;
const TT_MEL=[67,0,72,0,76,0,74,72,71,0,72,0,74,0,0,0,65,0,69,0,72,0,71,69,67,0,69,0,71,0,0,0],TT_BASS=[48,48,53,53,55,55,48,48];
async function showTitle(){TTL={i:0,w0:S.world,p0:[P.x,P.y]};const st=$('stage');st.classList.add('ttl');P.x=-200;P.y=-200;
 const tl=$('titleScr');tl.classList.remove('hide');tl.innerHTML='';const logo=mk('','tlogo');logo.style.backgroundImage=`url(${A.logo})`;const sub=mk('はたけを まもる 10の おはなし','tsub');const bx=mk('','tbtns');
 const has=!!S.started;const b1=sbtn('はじめから',()=>{if(has){openBox('はじめから',body=>{body.appendChild(mk('さいしょから はじめると、いまの データは きえます。いいですか？','msg'));
   const r=mk('','row');r.style.justifyContent='center';r.style.gap='24px';r.appendChild(sbtn('はじめる',()=>{closeBox();const v=NEW();for(const k in S)delete S[k];Object.assign(S,v);save();titleGo(true)}));r.appendChild(sbtn('やめる',()=>closeBox()));r.querySelectorAll('.sb').forEach(b=>b.style.width='160px');body.appendChild(r)})}else titleGo(true)});
 const b2=sbtn('つづきから',()=>titleGo(false),!has);const b3=sbtn('セーブカードを よみこむ',loadCard);
 [b1,b2,b3].forEach(b=>{b.style.width='320px';bx.appendChild(b)});tl.append(logo,sub,bx);
 tl.onpointerdown=()=>startAudio();titlePan()}
const TTW=['center','north','west','east','south'];
async function titlePan(){while(TTL){const w=TTW[TTL.i++%TTW.length];await fadeTo(1,500);if(!TTL)return;S.world=w;EV={actors:{me:{}},tod:['day','morning'][TTL.i%2],z:1.4};
  // 村の人を 道に そって 歩かせる
  const L=SPOTS[w].filter(s=>s.npc);L.forEach((s,k)=>{const a={x:s.at[0],y:s.at[1]+28,dir:'D',path:[]};EV.actors[s.npc]=a;const y=a.y,x0=a.x;a.path=[[x0+(k%2?-120:120),y],[x0,y]];a.loop=1});
  tintUpd();camApply(0,-120*1.3,1.3,0);await fadeTo(0,500);camApply(960-960*1.3,-60*1.3,1.3,8000);
  for(let k=0;k<16&&TTL;k++){await evWait(500);if(!TTL||!EV)return;for(const id in EV.actors){const a=EV.actors[id];if(a.path&&!a.path.length&&a.loop){a.path=[[a.x+(Math.random()<.5?-100:100),a.y],[a.x,a.y]]}}}}}
async function titleGo(fresh){if(!TTL)return;S.world=TTL.w0;TTL=null;await fadeTo(1,400);EV=null;$('titleScr').classList.add('hide');$('stage').classList.remove('ttl');camReset(0);tintUpd();
 if(fresh||!S.started){S.world='north';S.pos=[4,9];P.x=4*T+16;P.y=9*T+28;hud();await fadeTo(0,400);title()}else{resumeGame();await fadeTo(0,400)}}
