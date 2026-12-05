// ================= v0.1 の のこり：物語・てがみ・ふくや・こうかん・セーブカード・メニュー・デバッグ
// ---------------- 物語
function playScene(L,done){let i=0;const next=()=>{if(i>=L.length){hud();done&&done();return}const [w,tx,ex]=L[i++];say(NAMES[w]!=null?NAMES[w]:w,tx,next,w+(ex?':'+ex:''))};next()}
async function startEp(n,done){S.ch=Math.max(S.ch,n);if(QUEST[n]&&!S.qdone.includes(n)&&!S.quest.includes(n))S.quest.push(n);
 if(n===10){S.clear=true;S.wear.h_hanakanmuri=(S.wear.h_hanakanmuri||0)+1}save();hud();
 runEvent(EP[n],[EPT[n],`だい ${n} わ`],done)}
function playEpChain(L){if(!L.length)return;const n=L.shift();startEp(n,()=>playEpChain(L))}
function replayEp(n){runEvent(EP[n],[EPT[n],`だい ${n} わ`],()=>{if(QDONE[n])replayQ(n)})}
function replayQ(n){const npc=QUEST[n].npc,w=Object.keys(SPOTS).find(k=>SPOTS[k].some(s=>s.npc===npc)),sp=SPOTS[w].find(s=>s.npc===npc);
 runEvent({w,tod:'day',cast:{[npc]:'spot',me:[sp.at[0]+56,sp.at[1]+40,'L']},s:QDONE[n].s})}
const nextEpAt=()=>{for(let n=2;n<=10;n++)if(S.ch<n)return EPAT[n];return 0};
// そんちょう（へんさい）：くぎりを こえたら その場で 話が はじまる
function openMayor(){openBox('そんちょうの いえ',body=>{const d=()=>{body.innerHTML='';const left=DEBT-S.paid,nx=nextEpAt();
 body.appendChild(mk(left>0?`はたけの しようりょう：のこり ${left} コイン`:'ぜんぶ かえしおわった！ ほんとうに ありがとう。','msg'));
 if(left>0&&nx)body.appendChild(mk(`あと ${nx-S.paid} コイン かえすと、つぎの おはなしが はじまるよ`,'msg'));
 const r=mk('','row');r.style.justifyContent='center';r.style.gap='16px';[100,1000].forEach(v=>r.appendChild(sbtn(v+' かえす',()=>{if(!pay(v))d()},S.coin<v||left<=0)));
 r.appendChild(sbtn('ぜんぶ',()=>{if(!pay(Math.min(S.coin,left)))d()},S.coin<=0||left<=0));r.querySelectorAll('.sb').forEach(b=>b.style.width='140px');body.appendChild(r)};d()})}
function pay(v){v=Math.min(v,S.coin,DEBT-S.paid);if(v<=0)return false;const before=S.paid;S.coin-=v;S.paid+=v;snd('ok');save();hud();
 const L=[];for(let n=2;n<=10;n++)if(S.paid>=EPAT[n]&&S.ch<n)L.push(n);
 if(L.length){closeBox();const go=()=>setTimeout(()=>playEpChain(L),200);if(room==='shop')leaveShop(go);else go();return true}
 if(before<9000&&S.paid>=9000){closeBox();say('そんちょう','あと すこしだね。おまつりまで いっしょに がんばろう。');return true}return false}
// 村の人と はなす（おねがいの とちゅうなら とどける）
function talkTo(s){const nm=s.lb.replace(/（.*/,'');{const dx=P.x-s.at[0],dy=P.y-s.at[1];s._dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'L':'R'):(dy<0?'U':'D')}const n=S.quest.find(q=>QUEST[q].npc===s.npc);
 if(n){const q=QUEST[n];if((S.inv[q.mat]||0)>=q.n){S.inv[q.mat]-=q.n;S.quest=S.quest.filter(x=>x!==n);S.qdone.push(n);const li=LETTERS.findIndex(l=>l.after===n);if(li>=0&&!S.mail.includes(li))S.mail.push(li);
   snd('ok');save();hud();return runEvent({cast:QDONE[n].cast,s:QDONE[n].s})}
  return say(nm,`${QWAIT[s.npc]}（いま ${S.inv[q.mat]||0}こ）`,null,s.npc)}
 const T=TALKS[s.npc]||{};let L=null;for(let c=S.ch;c>=0&&!L;c--)L=T[c];L=L||['……'];const i=(S.talkI[s.npc]||0)%L.length;S.talkI[s.npc]=i+1;save();say(nm,L[i],null,npcFace(s.npc))}
// ---------------- じいちゃんの てがみ
function letterPages(i){const L=LETTERS[i],P=L.pages.slice(),pr=i>0?S.reply[i-1]:null;P[0]='まごへ。'+(L.open&&pr!=null?L.open[pr]+' ':'')+P[0];return P}
function openLetter(i,review){let pg=0;const P=letterPages(i),L=LETTERS[i];
 openBox('じいちゃんからの てがみ',body=>{const nav=mk('','pager');const pv=mk('まえ','btn pb'),lb=mk('',''),nx=mk('つぎ','btn pb');nav.append(pv,lb,nx);box.appendChild(nav);
  const draw=()=>{body.innerHTML='';const last=pg>=P.length;lb.textContent=Math.min(pg+1,P.length+1)+' / '+(P.length+1);pv.classList.toggle('off',pg===0);nx.classList.toggle('off',last);
   if(!last)return body.appendChild(mk(fill(P[pg]),'letter'));
   if(review){body.appendChild(mk('あなたの へんじ','msg'));body.appendChild(mk(S.reply[i]!=null?`「${L.rep[S.reply[i]]}」`:'（まだ だしていない）','letter c'));return}
   body.appendChild(mk('へんじを えらんでね','msg'));const col=mk('','reps');L.rep.forEach((t,k)=>{const b=sbtn(t,()=>{S.reply[i]=k;S.mail=S.mail.filter(x=>x!==i);if(!S.letters.includes(i))S.letters.push(i);save();closeBox();plus('へんじを だした！')});col.appendChild(b)});body.appendChild(col)};
  pv.onclick=()=>{snd('click');pg--;draw()};nx.onclick=()=>{snd('click');pg++;draw()};draw()})}
function openMail(){if(S.mail.length)return openLetter(S.mail[0],false);say('チラシ',`きょうの こうか かいとり：${itemName(S.flyer)} が いつもの 1.5ばい！（ソラの ざっかや）`)}
// ---------------- 着せかえ（ぼうし・ふく・スカート）
const WD=DATA.W||{hats:{}};
const HATID={'むぎわら':'mugiwara','キャップ':'cap','ニットぼう':'knit','おうかん':'crown','はなかんむり':'hanakanmuri','ねこみみ':'nekomimi','まじょ':'majo','シルクハット':'silk','リボン':'ribbon'};
const HATN={'むぎわら':'むぎわらぼうし','まじょ':'まじょの ぼうし'},HATP={crown:900,silk:800,majo:700,nekomimi:600,hanakanmuri:500,ribbon:400};
const WCOL=[['あか',[204,84,70]],['あお',[70,110,190]],['ピンク',[236,140,170]],['みどり',[104,172,92]],['きいろ',[236,196,96]],['くろ',[58,52,66]],['しろ',[240,236,226]]];
const WPAT=[['mu','むじ'],['shima','しま'],['dot','ドット'],['check','チェック']];
const SKC=[['あか',[204,84,70],[160,56,50]],['こん',[70,84,130],[48,58,96]],['ピンク',[236,140,170],[206,104,140]],['みどり',[104,172,92],[78,138,72]],['きいろ',[236,196,96],[196,152,62]]];
const WCAT=[];
for(const k in WD.hats){const id='h_'+(HATID[k]||k);WCAT.push({id,k:'hat',src:k,n:HATN[k]||k,p:HATP[HATID[k]]||300})}
WCOL.forEach(([cn,c1],ci)=>WPAT.forEach(([pk,pn])=>{const c2=pk==='check'?c1.map(v=>Math.round(v*.7)):cn==='しろ'?(pk==='dot'?[204,84,70]:[70,110,190]):[240,236,226];
 WCAT.push({id:`s_${ci}_${pk}`,k:'shirt',pat:pk,c1,c2:pk==='mu'?c1:c2,n:`ふく（${cn}・${pn}）`,p:pk==='mu'?200:300})}));
SKC.forEach(([cn,c1,c2],i)=>WCAT.push({id:'k_'+i,k:'skirt',c1,c2,n:`スカート（${cn}）`,p:300}));
const WBY={};WCAT.forEach(w=>WBY[w.id]=w);
function wearShop(r){const ids=WCAT.map(w=>w.id),out=[];while(out.length<8&&ids.length)out.push(ids.splice(Math.floor(r()*ids.length),1)[0]);return out}
const SHC=[[90,127,153],[47,97,120]],PANTS=[[146,144,135],[123,119,112]],SKIN=[235,211,176],OLH=[35,19,18],OLS=[67,28,25];
const DC={};
function dressed(k){return dressedO(k,S.outfit||{})}
function dressedO(k,o){const base=recolor(IM[S.who+'_'+k],S.hair);if(!o.hat&&!o.shirt&&!o.skirt)return base;const key=[S.who,k,S.hair,o.hat||'',o.shirt||'',o.skirt||''].join('|');if(DC[key])return DC[key];
 const c=document.createElement('canvas');c.width=base.width;c.height=base.height;const x=c.getContext('2d');x.drawImage(base,0,0);const d=x.getImageData(0,0,c.width,c.height);
 for(let cy=0;cy+48<=c.height;cy+=48)for(let cx=0;cx+48<=c.width;cx+=48)dressCell(d.data,c.width,cx,cy,o,PAL.colors[S.hair].rgb);x.putImageData(d,0,0);return DC[key]=c}
function dressCell(a,W,ox,oy,o,HR){const at=(x,y)=>((oy+y)*W+ox+x)*4,is=(i,c)=>a[i]===c[0]&&a[i+1]===c[1]&&a[i+2]===c[2],isAny=(i,L)=>L.some(c=>is(i,c));
 const put=(x,y,c)=>{if(x<0||y<0||x>=48||y>=48)return;const i=at(x,y);a[i]=c[0];a[i+1]=c[1];a[i+2]=c[2];a[i+3]=255};
 const hp=[];let t=99;for(let y=0;y<48;y++)for(let x=0;x<48;x++){const i=at(x,y);if(a[i+3]&&isAny(i,HR)){hp.push([x,y]);if(y<t)t=y}}
 if(!hp.length)return;
 // スカート（ふくの いろを かえる まえに しらべる）
 if(o.skirt){const w=WBY[o.skirt];const sp=[];for(let y=0;y<48;y++)for(let x=0;x<48;x++){const i=at(x,y);if(a[i+3]&&isAny(i,SHC))sp.push([x,y])}
  if(sp.length){const sl=Math.min(...sp.map(p=>p[0])),sr=Math.max(...sp.map(p=>p[0])),sb=Math.max(...sp.map(p=>p[1]));const pp=[];
   for(let y=sb-1;y<Math.min(48,sb+6);y++)for(let x=sl-1;x<=sr+1;x++){if(x<0||x>=48)continue;const i=at(x,y);if(a[i+3]&&isAny(i,PANTS))pp.push([x,y])}
   if(pp.length){const rows=[...new Set(pp.map(p=>p[1]))].sort((p,q)=>p-q);const srows=rows.length>=3?rows.slice(0,2):rows.slice(0,1);
    srows.forEach((y,k)=>{const xs=pp.filter(p=>p[1]===y).map(p=>p[0]),L=Math.min(...xs),R=Math.max(...xs);for(let x=L-k;x<=R+k;x++)put(x,y,k===0?w.c1:w.c2);put(L-k-1,y,OLS);put(R+k+1,y,OLS)});
    const y2=srows[srows.length-1]+1,xs=pp.filter(p=>p[1]===srows[srows.length-1]).map(p=>p[0]),L2=Math.min(...xs)-srows.length+1,R2=Math.max(...xs)+srows.length-1;
    for(let x=L2;x<=R2;x++){if(x<0||x>=48||y2>=48)continue;const i=at(x,y2);if(!a[i+3]||isAny(i,PANTS)||is(i,OLS))put(x,y2,OLS)}
    pp.forEach(([x,y])=>{if(y>y2)put(x,y,SKIN)})}}}
 // ふく（目より 下だけ）
 if(o.shirt){const w=WBY[o.shirt];for(let y=t+10;y<48;y++)for(let x=0;x<48;x++){const i=at(x,y);if(!a[i+3])continue;const dk=is(i,SHC[1]);if(!dk&&!is(i,SHC[0]))continue;
  let c=w.pat==='mu'?w.c1:w.pat==='shima'?(y%2?w.c1:w.c2):w.pat==='dot'?((x%3===1&&y%3===1)?w.c2:w.c1):(((x>>1)+(y>>1))%2?w.c1:w.c2);if(dk)c=c.map(v=>Math.round(v*.78));put(x,y,c)}}
 // ぼうし（かみの てっぺんに あわせる）
 if(o.hat){const w=WBY[o.hat],hd=WD.hats[w.src];if(!hd)return;const [art,col]=hd,h=art.length,ww=art[0].length;const row=hp.filter(p=>p[1]===t+5),xs=(row.length?row:hp).map(p=>p[0]);
  const L=Math.min(...xs),R=Math.max(...xs),cx=(L+R)>>1;let hx=cx-(ww>>1),hy=t+3-h+1;if(w.src==='リボン'){hx=R-ww+2;hy=t-1}if(w.src==='ねこみみ')hy=t-2;
  art.forEach((r,j)=>{for(let k=0;k<r.length;k++){const ch=r[k];if(ch==='.')continue;put(hx+k,hy+j,ch==='#'?OLH:col[ch])}})}}
function wIco(id,size){const c=document.createElement('canvas');c.width=32;c.height=32;c.className='px';const x=c.getContext('2d');x.imageSmoothingEnabled=false;const w=WBY[id];
 const o={};o[w.k]=id;const sh=dressedO('idle',o);x.drawImage(sh,8,2*48+(w.k==='hat'?4:w.k==='shirt'?12:16),32,32,0,0,32,32);c.style.width=c.style.height=(size||48)+'px';return c}
function anyIco(id,size){return WBY[id]?wIco(id,size):ico(id,size)}
const anyName=id=>WBY[id]?WBY[id].n:(FCAT.find(f=>f.id===id)||{n:id}).n;
function wcard(id,name,right,btns){const c=mk('','card pb');c.appendChild(anyIco(id));c.appendChild(mk(name,'nm'));if(right!=null)c.appendChild(mk(right,'pr'));(btns||[]).forEach(b=>c.appendChild(b));return c}
// ふくや：かう／きがえる
let clothTab='buy',wCat='hat',wPrev=null;
function openCloth(){if(!clothOpen())return say('ふくや','「しばらく おやすみします」と はりがみが ある。');
 openBox('サキの ふくや',body=>{const tabs=mk('','tabs');[['buy','かう'],['wear','きがえる']].forEach(([k,n])=>{const b=mk(n,'btn pb'+(clothTab===k?' sel':''));b.onclick=()=>{snd('click');clothTab=k;openCloth()};tabs.appendChild(b)});body.appendChild(tabs);
  if(clothTab==='buy')return pager(body,()=>S.shopW,3,(id,redraw)=>{const w=WBY[id],have=(S.wear[id]||0)>0;
   return wcard(id,w.n+(have?'（もってる）':''),w.p+'コイン',[sbtn('かう',()=>{if(S.coin<w.p)return;S.coin-=w.p;S.wear[id]=(S.wear[id]||0)+1;snd('ok');save();hud();redraw()},S.coin<w.p||have)])});
  wardrobe(body)})}
function wardrobe(body){const wrap=mk('','wrd');const pv=document.createElement('canvas');pv.width=34;pv.height=34;pv.className='wprev pb';wPrev=pv;const right=mk('','wr');wrap.append(pv,right);body.appendChild(wrap);
 const cats=mk('','row');[['hat','ぼうし'],['shirt','ふく'],['skirt','スカート']].forEach(([k,n])=>{const b=sbtn(n,()=>{wCat=k;openCloth()});b.style.width='120px';if(wCat===k)b.classList.add('sel');cats.appendChild(b)});right.appendChild(cats);
 const items=()=>['none'].concat(Object.keys(S.wear).filter(id=>S.wear[id]>0&&WBY[id]&&WBY[id].k===wCat));
 const lst=mk('','');right.appendChild(lst);
 pager(lst,items,3,(id,redraw)=>{const on=id==='none'?!S.outfit[wCat]:S.outfit[wCat]===id;
  const c=id==='none'?(()=>{const d=mk('','card pb');d.appendChild(mk('','sp48'));d.appendChild(mk('なし','nm'));return d})():wcard(id,WBY[id].n,null,[]);
  const b=sbtn(on?'きてる':'きる',()=>{S.outfit[wCat]=id==='none'?null:id;save();snd('ok');redraw()},on);c.appendChild(b);return c})}
(function wloop(t){if(wPrev&&document.body.contains(wPrev)){const x=wPrev.getContext('2d');x.imageSmoothingEnabled=false;x.clearRect(0,0,34,34);const sh=dressed('idle');const {cols,rpd}=frameInfo('idle',sh);const f=Math.floor(t/160)%cols;x.drawImage(sh,f*48+7,DIRI.D*rpd*48+5,34,34,0,0,34,34)}requestAnimationFrame(wloop)})(0);
// ---------------- ざっかや：かいとり／こうかん
let zTab='sell';
function openZakka(){openBox('ソラの ざっかや',body=>{const tabs=mk('','tabs');[['sell','かいとり'],['trade','こうかん']].forEach(([k,n])=>{const b=mk(n,'btn pb'+(zTab===k?' sel':''));b.onclick=()=>{snd('click');zTab=k;openZakka()};tabs.appendChild(b)});body.appendChild(tabs);
 if(zTab==='sell'&&S.flyer)tabs.appendChild(mk(`きょうの こうか：${itemName(S.flyer)}（1.5ばい）`,'tnote'));
 if(zTab==='trade')return tradeUI(body);
 const items=()=>Object.keys(S.inv).filter(k=>S.inv[k]>0);
 if(!items().length){body.appendChild(mk('うれる ものが まだ ないよ。さぎょうばで あつめてきてね。','msg'));return}
 pager(body,items,3,(k,redraw)=>card(k,`${itemName(k)}　${S.inv[k]}こ`,itemPrice(k)+'コイン',[sbtn('ひとつ',()=>{sell(k,1);redraw()}),sbtn('ぜんぶ',()=>{sell(k,S.inv[k]);redraw()})]))})}
// こうかんコード：さいしょの1もじが キー（5しゅるい）。キーごとに ちがう きまりで まぜ、さいごの2もじで まちがいを みつける
const B36='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ',CKEY='KMQTW',TRADEMIN=5;
const tradeIds=()=>FCAT.map(f=>f.id).concat(WCAT.map(w=>w.id));
function rid(){let s='';for(let i=0;i<6;i++)s+=B36[Math.random()*36|0];return s}
const PERM={};function perm(k){if(PERM[k])return PERM[k];const r=rng('mtkey'+k),a=B36.split('');for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return PERM[k]=a.join('')}
const encC=(p,k)=>p.split('').map((ch,i)=>perm(k)[(B36.indexOf(ch)+k*7+3+i*(k+2))%36]).join('');
const decC=(s,k)=>s.split('').map((ch,i)=>B36[((perm(k).indexOf(ch)-k*7-3-i*(k+2))%36+36*64)%36]).join('');
function chkC(s){let h=7;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i)*(i+3))%1296;return B36[Math.floor(h/36)]+B36[h%36]}
function makeCode(id,pid){const idx=tradeIds().indexOf(id);const t=Math.floor(Date.now()/60000).toString(36).toUpperCase().padStart(7,'0');
 const k=Math.random()*5|0,body=CKEY[k]+encC((pid||S.pid)+t+idx.toString(36).toUpperCase().padStart(2,'0'),k);return body+chkC(body)}
function readCode(c){c=String(c).toUpperCase().replace(/[^0-9A-Z]/g,'');if(c.length!==18)return null;const body=c.slice(0,16);if(chkC(body)!==c.slice(16))return null;const k=CKEY.indexOf(body[0]);if(k<0)return null;
 const p=decC(body.slice(1),k);const id=tradeIds()[parseInt(p.slice(13),36)];return id?{pid:p.slice(0,6),t:parseInt(p.slice(6,13),36),id,code:c}:null}
const fmtC=c=>c.match(/.{1,6}/g).join('-');
function tradeItems(){const L=[];for(const id in S.furn)if(owned(id)>0)L.push(id);for(const id in S.wear)if(S.wear[id]>0&&!Object.values(S.outfit).includes(id))L.push(id);return L}
function hasItem(id){return WBY[id]?(S.wear[id]||0)>0:owned(id)>0}
function tradeUI(body){if(!S.pid){S.pid=rid();save()}const t=S.trade,live=t&&Date.now()-t.t<TRADEMIN*60e3&&hasItem(t.item);
 if(!live){S.trade=null;body.appendChild(mk('ともだちに わたす しなを えらんでね（かぐと ふくだけ）','msg sm'));
  if(!tradeItems().length)return body.appendChild(mk('わたせる しなが ないよ。（おいてある かぐ・きている ふくは わたせない）','msg'));
  return pager(body,tradeItems,3,(id)=>wcard(id,anyName(id),null,[(b=>{b.style.width='136px';return b})(sbtn('これに する',()=>{S.trade={item:id,t:Date.now(),code:makeCode(id)};save();snd('click');openZakka()}))]))}
 const left=Math.max(0,Math.ceil((TRADEMIN*60e3-(Date.now()-t.t))/60000));
 const r1=mk('','row tr');r1.appendChild(anyIco(t.item,40));r1.appendChild(mk(`わたす しな：${anyName(t.item)}（あと ${left}ふん）`,''));body.appendChild(r1);
 const r2=mk('','row tr');r2.appendChild(mk('あなたの コード','lbw'));const my=document.createElement('input');my.className='codein pb';my.readOnly=true;my.value=fmtC(t.code);r2.appendChild(my);
 r2.appendChild(sbtn('コピー',()=>{try{navigator.clipboard.writeText(my.value)}catch(e){}my.select();plus('コピーしたよ')}));body.appendChild(r2);
 const r3=mk('','row tr');r3.appendChild(mk('ともだちの コード','lbw'));const fr=document.createElement('input');fr.className='codein pb';fr.placeholder='ここに はりつけ';fr.maxLength=24;r3.appendChild(fr);
 r3.appendChild(sbtn('こうかん',()=>doTrade(fr.value)));body.appendChild(r3);
 const r4=mk('','row');r4.style.justifyContent='center';r4.style.gap='16px';r4.appendChild(sbtn('やめる',()=>{S.trade=null;save();openZakka()}));
 if(DBG)r4.appendChild(sbtn('ためしの コード',()=>{fr.value=fmtC(makeCode(tradeIds()[Math.random()*tradeIds().length|0],rid()))}));r4.querySelectorAll('.sb').forEach(b=>b.style.width='180px');body.appendChild(r4)}
function doTrade(v){const r=readCode(v),t=S.trade;const ng=m=>{tone(300,150,.25,'triangle',.07);plus(m)};
 if(!r)return ng('この コードは つかえません');if(r.pid===S.pid)return ng('じぶんの コードは つかえないよ');if(S.used.includes(r.code))return ng('この コードは もう つかったよ');
 if(!t||Date.now()-t.t>TRADEMIN*60e3||!hasItem(t.item)){S.trade=null;save();openZakka();return ng('じかんぎれ。もう いちど えらんでね')}
 if(WBY[t.item]){S.wear[t.item]--;for(const k in S.outfit)if(S.outfit[k]===t.item&&!S.wear[t.item])S.outfit[k]=null}else S.furn[t.item]--;
 if(WBY[r.id])S.wear[r.id]=(S.wear[r.id]||0)+1;else S.furn[r.id]=(S.furn[r.id]||0)+1;
 S.used.push(r.code);S.trade=null;save();hud();seGrade(2);closeBox();say('ソラ',`こうかん せいりつ！ ${anyName(r.id)}を もらったよ。`)}
// ---------------- セーブカード（絵の 下の しまもように データを うめこむ）
const CARD_W=640,CARD_H=360,STRIP=16;
function hash32(b){let h=2166136261>>>0;for(const v of b){h^=v;h=Math.imul(h,16777619)>>>0}return h}
function makeCard(){const c=document.createElement('canvas');c.width=CARD_W;c.height=CARD_H;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
 x.fillStyle='#5a3e2b';x.fillRect(0,0,CARD_W,CARD_H-STRIP);x.fillStyle='#f6eac8';x.fillRect(8,8,CARD_W-16,CARD_H-STRIP-16);x.fillStyle='#e8d3a4';x.fillRect(24,64,224,240);
 const sh=dressed('idle'),{rpd}=frameInfo('idle',sh);x.drawImage(sh,0,DIRI.D*rpd*48,48,48,16,48,240,240);
 x.fillStyle='#5a3e2b';x.font='32px Dot';x.textBaseline='top';x.fillText('まなびタウン セーブカード',24,20);x.font='24px Dot';
 const L=[`${S.grade}ねん　${S.who==='g'?'おんなのこ':'おとこのこ'}`,`おはなし：${S.ch} わ まで`,`かえした：${S.paid} / ${DEBT}`,`コイン：${S.coin}`,`ひづけ：${S.day}`];L.forEach((t,i)=>x.fillText(t,272,84+i*44));
 x.font='16px Dot';x.fillText('この カードを よみこむと つづきから あそべるよ',24,314);
 const json=new TextEncoder().encode(JSON.stringify(Object.assign({},S,{set:null,trade:null})));const n=json.length,cap=CARD_W*STRIP*3-12;if(n>cap)return null;
 const bytes=new Uint8Array(CARD_W*STRIP*3);bytes.set([77,84,67,1,n>>>24&255,n>>>16&255,n>>>8&255,n&255]);bytes.set(json,8);const h=hash32(json);bytes.set([h>>>24&255,h>>>16&255,h>>>8&255,h&255],8+n);
 for(let i=12+n;i<bytes.length;i++)bytes[i]=(i*37+((i/3|0)%CARD_W)*11)&255; // のこりは もようで うめる
 const img=x.createImageData(CARD_W,STRIP);for(let p=0;p<CARD_W*STRIP;p++){img.data[p*4]=bytes[p*3];img.data[p*4+1]=bytes[p*3+1];img.data[p*4+2]=bytes[p*3+2];img.data[p*4+3]=255}x.putImageData(img,0,CARD_H-STRIP);return c}
function readCard(c){if(c.width!==CARD_W||c.height!==CARD_H)return null;const d=c.getContext('2d').getImageData(0,CARD_H-STRIP,CARD_W,STRIP).data;const b=new Uint8Array(CARD_W*STRIP*3);
 for(let p=0;p<CARD_W*STRIP;p++){b[p*3]=d[p*4];b[p*3+1]=d[p*4+1];b[p*3+2]=d[p*4+2]}if(b[0]!==77||b[1]!==84||b[2]!==67)return null;
 const n=(b[4]<<24|b[5]<<16|b[6]<<8|b[7])>>>0;if(n<=0||n>b.length-12)return null;const js=b.slice(8,8+n),h=(b[8+n]<<24|b[9+n]<<16|b[10+n]<<8|b[11+n])>>>0;if(hash32(js)!==h)return null;
 try{const s=JSON.parse(new TextDecoder().decode(js));return s&&s.v===1?s:null}catch(e){return null}}
function saveCard(){const c=makeCard();if(!c)return plus('データが おおきすぎて つくれなかった');const a=document.createElement('a');a.href=c.toDataURL('image/png');a.download='manabi-town-save.png';document.body.appendChild(a);a.click();a.remove();plus('セーブカードを ほぞんしたよ')}
function loadCard(){const f=document.createElement('input');f.type='file';f.accept='image/png';f.onchange=()=>{const file=f.files[0];if(!file)return;const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0);URL.revokeObjectURL(im.src);
  const s=readCard(c);if(!s)return plus('この がぞうは セーブカードじゃ ないみたい');
  openBox('セーブカード',body=>{body.appendChild(mk(`${s.grade}ねん・おはなし ${s.ch} わ まで・かえした ${s.paid}・コイン ${s.coin}`,'msg'));body.appendChild(mk('この データで つづけますか？（いまの データは きえます）','msg'));
   const r=mk('','row');r.style.justifyContent='center';r.style.gap='24px';r.appendChild(sbtn('つづける',()=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}location.reload()}));r.appendChild(sbtn('やめる',()=>closeBox()));r.querySelectorAll('.sb').forEach(b=>b.style.width='160px');body.appendChild(r)})};
  im.src=URL.createObjectURL(file)};f.click()}
// ---------------- メニュー
let menuTab='inv',optN=0,optT=0;const DBGK='manabi-town-dbg';let DBG=false;try{DBG=localStorage.getItem(DBGK)==='1'}catch(e){}
$('menuBtn').onclick=()=>{if(EV||TTL||working||talkOpen())return;startAudio();snd('click');openMenu()};
function optTap(){const n=Date.now();if(n-optT>5000)optN=0;optT=n;optN++;if(optN>=20){optN=0;DBG=!DBG;try{DBG?localStorage.setItem(DBGK,'1'):localStorage.removeItem(DBGK)}catch(e){}plus(DBG?'デバッグモード オン':'デバッグモード オフ')}}
function openMenu(){if(!DBG&&menuTab==='dbg')menuTab='inv';openBox('メニュー',body=>{const tabs=mk('','tabs');const T=[['inv','もちもの'],['todo','やること'],['log','きろく'],['opt','せってい']];if(DBG)T.push(['dbg','デバッグ']);
 T.forEach(([k,n])=>{const b=mk(n,'btn pb'+(menuTab===k?' sel':''));b.onclick=()=>{snd('click');if(k==='opt')optTap();menuTab=k;openMenu()};tabs.appendChild(b)});body.appendChild(tabs);
 const c=mk('','');body.appendChild(c);({inv:menuInv,todo:menuTodo,log:menuLog,opt:menuOpt,dbg:menuDbg})[menuTab](c)})}
function menuInv(c){const items=()=>Object.keys(S.inv).filter(k=>S.inv[k]>0);if(!items().length)return c.appendChild(mk('まだ なにも もっていない','msg'));
 pager(c,items,6,k=>card(k,itemName(k),S.inv[k]+'こ'),'1fr 1fr')}
function menuTodo(c){const left=DEBT-S.paid,nx=nextEpAt();
 const L=[left>0?`はたけの しようりょう：のこり ${left} コイン`:'はたけの しようりょう：ぜんぶ かえした！',nx?`つぎの おはなしまで：あと ${nx-S.paid} コイン`:'おはなしは さいごまで すすんだ',
  ...S.quest.map(n=>`おねがい：${NAMES[QUEST[n].npc]}に ${itemName(QUEST[n].mat)}を ${QUEST[n].n}こ（いま ${S.inv[QUEST[n].mat]||0}こ）`),
  `さぎょうばの レベル：はたけ ${lvOf('rika')}／もり ${lvOf('kokugo')}／ぼくじょう ${lvOf('shakai')}／みずうみ ${lvOf('sansu')}`];
 L.slice(0,5).forEach(t=>{const d=mk(t,'msg');d.style.padding='6px 8px';d.style.textAlign='left';c.appendChild(d)})}
function menuLog(c){const items=()=>{const L=[];for(let n=1;n<=S.ch;n++)L.push({ep:n});S.letters.forEach(i=>L.push({let:i}));return L};
 if(!items().length)return c.appendChild(mk('まだ きろくが ないよ','msg'));
 pager(c,items,3,it=>{const d=mk('','card pb');d.appendChild(mk(it.ep?`だい ${it.ep} わ「${EPT[it.ep]}」`:`じいちゃんの てがみ ${it.let+1}`,'nm'));
  d.appendChild(sbtn(it.ep?'みる':'よむ',()=>{closeBox();it.ep?replayEp(it.ep):openLetter(it.let,true)}));return d})}
function menuOpt(c){const g=mk('','opt');const line=(lb,btns)=>{g.appendChild(mk(lb,'lb'));const r=mk('','row');btns.forEach(b=>r.appendChild(b));g.appendChild(r)};
 line('おと',[sbtn('BGM '+(OPT.bgm?'オン':'オフ'),()=>{OPT.bgm=!OPT.bgm;openMenu()}),sbtn('こうかおん '+(OPT.se?'オン':'オフ'),()=>{OPT.se=!OPT.se;openMenu()})]);
 line('がくねん',[sbtn(`${S.grade}ねん（かえる）`,()=>{S.grade=S.grade%6+1;save();openMenu()})]);
 line('セーブカード',[sbtn('カードを つくる',saveCard),sbtn('カードを よみこむ',loadCard)]);c.appendChild(g);
 c.appendChild(mk('セーブカードは、ブラウザの データが きえた ときの ために つくっておこう','msg sm'))}
// ---------------- デバッグ（せってい を 20かい おすと でる）
let dbgPg=0,resetArm=0;function confirmReset(){if(Date.now()-resetArm<3000)return true;resetArm=Date.now();plus('もういちど おすと けします');return false}
function menuDbg(c){const pages=[['おはなし',dbgStory],['すすみ',dbgLv],['ふやす',dbgGive],['テスト',dbgTest]];dbgPg=Math.min(dbgPg,pages.length-1);
 const nav=mk('','pager');const pv=mk('まえ','btn pb'),lb=mk(`${pages[dbgPg][0]}（${dbgPg+1}/${pages.length}）`,''),nx=mk('つぎ','btn pb');pv.classList.toggle('off',dbgPg===0);nx.classList.toggle('off',dbgPg>=pages.length-1);
 pv.onclick=()=>{snd('click');dbgPg--;openMenu()};nx.onclick=()=>{snd('click');dbgPg++;openMenu()};nav.append(pv,lb,nx);box.appendChild(nav);pages[dbgPg][1](c)}
function dbgGrid(c,list,cls){const g=mk('','dgrid'+(cls?' '+cls:''));list.forEach(([n,f])=>g.appendChild(sbtn(n,f)));c.appendChild(g)}
function dbgStory(c){dbgGrid(c,[...Array(10)].map((_,i)=>[`${i+1}わを みる`,()=>{closeBox();replayEp(i+1)}]).concat(LETTERS.map((l,i)=>[`てがみ ${i+1}`,()=>openLetter(i,false)])),'c4')}
function dbgLv(c){const box2=mk('','');box2.style.display='grid';box2.style.gridTemplateColumns='1fr 1fr';box2.style.gap='8px';c.appendChild(box2);
 const line=(label,get,set,min,max)=>{const r=mk('','row');r.style.gap='10px';const t=mk(label+'：'+get(),'');t.style.width='176px';r.appendChild(t);
  r.appendChild(sbtn('-',()=>{set(Math.max(min,get()-1));save();hud();openMenu()},get()<=min));r.appendChild(sbtn('+',()=>{set(Math.min(max,get()+1));save();hud();openMenu()},get()>=max));r.querySelectorAll('.sb').forEach(b=>b.style.width='48px');return r};
 box2.appendChild(line('すすんだ わ',()=>S.ch,v=>{S.ch=v;S.paid=Math.max(S.paid,v>=2?EPAT[Math.min(v,10)]:0)},1,10));
 [['rika','はたけ Lv'],['kokugo','もり Lv'],['shakai','ぼくじょう Lv'],['sansu','みずうみ Lv']].forEach(([k,n])=>box2.appendChild(line(n,()=>lvOf(k),v=>{S.cnt[k]=(v-1)*15},1,10)));
 const r=mk('','');c.appendChild(r);dbgGrid(r,[['おねがい ぜんぶ おわり',()=>{for(const n in QUEST)if(+n<=S.ch&&!S.qdone.includes(+n)){S.qdone.push(+n);const li=LETTERS.findIndex(l=>l.after===+n);if(!S.letters.includes(li)&&!S.mail.includes(li))S.mail.push(li)}S.quest=[];save();openMenu()}],
  ['おねがいを もどす',()=>{S.qdone=[];S.mail=[];S.letters=[];S.reply={};S.quest=Object.keys(QUEST).map(Number).filter(n=>n<=S.ch);save();openMenu()}]])}
function dbgGive(c){dbgGrid(c,[['コイン +1000',()=>{S.coin+=1000}],['コイン +10000',()=>{S.coin+=10000}],['げんき まんたん',()=>{S.stamina=SMAX}],['じかんを すすめる',()=>{S.stamina=Math.max(0,S.stamina-SETN)}],
  ['そざい 10こずつ',()=>{Object.keys(MAT).filter(unlocked).forEach(m=>S.inv[m]=(S.inv[m]||0)+10)}],['かぐと ふくを ぜんぶ',()=>{FCAT.forEach(f=>S.furn[f.id]=(S.furn[f.id]||0)+1);WCAT.forEach(w=>S.wear[w.id]=(S.wear[w.id]||0)+1)}],
  ['あたらしい ひ',()=>{newDay(true)}],['おみせを いれかえる',()=>{const r=rng(String(Math.random()));const ids=FCAT.map(f=>f.id);S.shopF=[];while(S.shopF.length<8&&ids.length)S.shopF.push(ids.splice(Math.floor(r()*ids.length),1)[0]);S.shopW=wearShop(r);S.orders=makeOrders(r)}],
  ['ぜんぶ かいきん',()=>{S.ch=10;S.paid=Math.max(S.paid,EPAT[10]);for(const n in QUEST)if(!S.qdone.includes(+n))S.qdone.push(+n);S.quest=[];for(const k in S.cnt)S.cnt[k]=Math.max(S.cnt[k],30)}]].map(([n,f])=>[n,()=>{f();save();hud();plus(n);openMenu()}]))}
function dbgTest(c){dbgGrid(c,[['ためしの こうかんコード',()=>{const code=fmtC(makeCode(tradeIds()[Math.random()*tradeIds().length|0],rid()));try{navigator.clipboard.writeText(code)}catch(e){}closeBox();say('デバッグ',`ためしの コード：${code}（コピーしたよ）`)}],
  ['セーブカードの テスト',()=>{const cd=makeCard();if(!cd)return plus('つくれなかった');const back=readCard(cd);const ok=back&&JSON.stringify(back)===JSON.stringify(Object.assign({},S,{set:null,trade:null}));plus(ok?'テスト OK：よみもどせた':'テスト NG')}],
  ['セーブカードを つくる',saveCard],['デバッグモードを けす',()=>{DBG=false;try{localStorage.removeItem(DBGK)}catch(e){}menuTab='inv';openMenu()}],
  ['セーブデータを けす',()=>{if(confirmReset()){try{localStorage.removeItem(KEY)}catch(e){}location.reload()}}]])}
