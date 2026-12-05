// ================= 顔グラ と お店の中（2026-12-06）
// ---------------- 顔グラ：A['fc_だれ_ひょうじょう']。face は 'gen' か 'gen:fukigen'。ないときは なまえから さがす
function faceKey(name,face){let id,ex;if(face){[id,ex]=String(face).split(':')}else{id=Object.keys(NAMES).find(k=>k&&NAMES[k]===name);if(!id)return null}
 if(id==='me'){id='me_'+(S.who==='g'?'g':'b');if(ex==='egao')ex='futsu'}
 let k='fc_'+id+'_'+(ex||'futsu');if(!A[k])k='fc_'+id+'_futsu';return A[k]?k:null}
// 町で はなす ときの 顔（みせが しまっている あいだの ココ・サキ）
function npcFace(id){if(id==='koko'&&!clothOpen())return 'koko:suneru';if(id==='saki'&&!clothOpen())return 'saki:komari';return id}
// ---------------- お店の中
// keeper＝カウンターの 人、open＝みせが あいているか、menu＝おみせの まど、dark＝つくえの 色
const SHOP={
 zakka:{n:'ざっかや',keeper:'sora',open:()=>true,menu:()=>openZakka(),tip:'ソラ（かいとり・こうかん）'},
 furn:{n:'かぐや',keeper:'toru',open:()=>furnOpen(),menu:()=>openFurn(),tip:'トオル（かぐを かう）'},
 cloth:{n:'ふくや',keeper:'saki',open:()=>clothOpen(),menu:()=>openCloth(),tip:'サキ（ふくを かう・きがえる）'},
 mayor:{n:'そんちょうの いえ',keeper:'mayor',open:()=>true,menu:()=>openMayor(),tip:'そんちょう（おかねを かえす）',dark:1,
  greet:['やあ、よく きたね。すこしずつで いいからね。','いつも ありがとう。むりは しないでおくれよ。']},
};
let SHOPID=null,shopP=null;const SW=14,SH=4,SO={x:144,y:150};
const sX=c=>SO.x+c*RS,sY=r=>SO.y+r*RS;
async function enterShop(id){if(busy)return;busy=true;showTip('');await fadeTo(1,220);
 SHOPID=id;room='shop';edit=false;holding=null;shopP=[P.x,P.y,P.dir];
 $('room').classList.remove('hide');$('backBtn').classList.remove('hide');$('backBtn').textContent='そとへ';
 ['rmL','rmR','editBtn','tray'].forEach(k=>$(k).classList.add('hide'));$('roomName').textContent=SHOP[id].n;arrows();hud();
 await fadeTo(0,220);busy=false;shopGreet()}
function shopGreet(){const sh=SHOP[SHOPID],k=sh.keeper;let line;
 if(sh.greet){const i=(S.talkI[k]||0)%sh.greet.length;S.talkI[k]=i+1;line=sh.greet[i]}
 else{const T=TALKS[k]||{};let L=null;for(let c=S.ch;c>=0&&!L;c--)L=T[c];L=L||['いらっしゃい。'];const i=(S.talkI[k]||0)%L.length;S.talkI[k]=i+1;line=L[i]}
 save();say(NAMES[k],line,()=>{if(room==='shop'&&sh.open())sh.menu()},sh.open()?(sh.greet?k+':egao':k):npcFace(k))}
function leaveShopNow(){if(room!=='shop')return;room=null;SHOPID=null;if(shopP){P.x=shopP[0];P.y=shopP[1];P.dir=shopP[2]}
 $('room').classList.add('hide');$('backBtn').classList.add('hide');$('backBtn').textContent='もどる';['rmL','rmR','editBtn'].forEach(k=>$(k).classList.remove('hide'));$('tray').classList.add('hide');arrows();hud()}
async function leaveShop(then){if(busy)return;busy=true;await fadeTo(1,220);leaveShopNow();await fadeTo(0,220);busy=false;then&&then()}
// カウンターの 人・カウンターを クリック
const shopHit=(x,y)=>x>=sX(4)&&x<sX(10)&&y>=sY(1)-84&&y<sY(2);
function shopClick(x,y){if(busy||talkOpen()||ovOpen())return;if(shopHit(x,y)){snd('click');const sh=SHOP[SHOPID];if(sh.open())sh.menu();else shopGreet()}}
function shopMove(x,y){const on=shopHit(x,y);RC.style.cursor=on?'pointer':'default';if(!isTouch)showTip(on?SHOP[SHOPID].tip:'',x,y)}
// ---------------- お店の中を 描く
function fdraw(id,c,r,wt){const im=IM['f_'+id];if(!im)return;const w=im.width*3,h=im.height*3;rx.drawImage(im,sX(c)+((wt||1)*RS-w)/2,sY(r+1)-h,w,h)}
function icoAt(k,x,y,s){const im=IM['i_'+(ICO[k]||k)];if(im)rx.drawImage(im,Math.round(x-s/2),Math.round(y-s),s,s)}
const WCV={};function wearAt(id,x,y,s){if(!WBY[id])return;const c=WCV[id]||(WCV[id]=wIco(id,32));rx.drawImage(c,Math.round(x-s/2),Math.round(y-s),s,s)}
function counter(c0,c1,dark){const x=sX(c0),y=sY(1),w=(c1-c0)*RS;const C=dark?['#b07a52','#8d5c3c','#6e4430']:['#e8b878','#c98d58','#9a6440'];
 rx.fillStyle='#5a3e2b';rx.fillRect(x-3,y-3,w+6,RS+6);rx.fillStyle=C[1];rx.fillRect(x,y+14,w,RS-14);rx.fillStyle=C[2];
 for(let i=16;i<w;i+=24)rx.fillRect(x+i,y+18,3,RS-22);rx.fillStyle=C[0];rx.fillRect(x,y,w,14);rx.fillStyle='rgba(255,255,255,.25)';rx.fillRect(x,y,w,3);rx.fillStyle='#5a3e2b';rx.fillRect(x,y+14,w,3)}
// ふくの かたち（ドット 12×11）
const SHIRT=['..##....##..','.#aa####aa#.','#aaaaaaaaaa#','#aaaaaaaaaa#','.##aaaaaa##.','..#aaaaaa#..','..#aaaaaa#..','..#bbbbbb#..','..#aaaaaa#..','..#aaaaaa#..','..########..'];
function shirt(x,y,c1,s){const c2='rgb('+c1.map(v=>Math.round(v*.75)).join(',')+')',c=('rgb('+c1.join(',')+')');for(let j=0;j<SHIRT.length;j++)for(let i=0;i<12;i++){const ch=SHIRT[j][i];if(ch==='.')continue;rx.fillStyle=ch==='#'?'#5a3e2b':ch==='a'?c:c2;rx.fillRect(Math.round(x-6*s+i*s),Math.round(y+j*s),s,s)}}
function rug(c,r,w,col){const x=sX(c)+6,y=sY(r)+10,ww=w*RS-12,h=RS-20;rx.fillStyle='#5a3e2b';rx.fillRect(x-3,y-3,ww+6,h+6);rx.fillStyle=col[0];rx.fillRect(x,y,ww,h);rx.fillStyle=col[1];rx.fillRect(x+6,y+6,ww-12,3);rx.fillRect(x+6,y+h-9,ww-12,3)}
function rack(c0,c1,ids){const x0=sX(c0)+10,x1=sX(c1)-10,y=sY(0)-62;rx.fillStyle='#5a3e2b';rx.fillRect(x0-3,y-3,x1-x0+6,9);rx.fillStyle='#a8774a';rx.fillRect(x0,y,x1-x0,3);
 const n=ids.length;ids.forEach((c1,i)=>{const cx=x0+(x1-x0)*(i+.5)/n;rx.fillStyle='#5a3e2b';rx.fillRect(cx-1,y+3,3,6);shirt(cx,y+8,c1,3)})}
function mirror(c){const x=sX(c)+8,y=sY(0)-84,w=RS*2-16,h=78;rx.fillStyle='#5a3e2b';rx.fillRect(x-3,y-3,w+6,h+6);rx.fillStyle='#e8b878';rx.fillRect(x,y,w,h);
 rx.fillStyle='#bfe3ea';rx.fillRect(x+6,y+6,w-12,h-12);rx.fillStyle='rgba(255,255,255,.6)';rx.fillRect(x+12,y+12,6,h-30);rx.fillRect(x+22,y+12,4,h-40)}
function drawShop(t){rx.fillStyle='#3b2d2a';rx.fillRect(0,0,960,540);const sh=SHOP[SHOPID],id=SHOPID;
 for(let i=0;i<SW;i++)rx.drawImage(IM.wall,sX(i),sY(0)-RS*2,RS,RS*2);
 [5,8].forEach(c=>rx.drawImage(IM.window,sX(c)+RS/2,sY(0)-RS*1.7,RS*2,RS*1.5));
 rx.fillStyle='#5a3e2b';rx.fillRect(SO.x-6,sY(0)-RS*2-6,SW*RS+12,6);
 for(let j=0;j<SH;j++)for(let i=0;i<SW;i++)rx.drawImage(IM.floor,sX(i),sY(j),RS,RS);
 rx.fillRect(SO.x-6,sY(0)-RS*2,6,RS*2+SH*RS+6);rx.fillRect(SO.x+SW*RS,sY(0)-RS*2,6,RS*2+SH*RS+6);rx.fillRect(SO.x-6,sY(SH),SW*RS+12,6);
 rx.drawImage(IM.door_mat,sX(6),sY(SH)-RS*0.6,RS*2,RS*0.8);
 const W=Object.keys(WBY);
 // おくの れつ（かべぎわ）
 if(id==='zakka'){fdraw('shelf',0,0);fdraw('shelf',1,0);fdraw('shelf',2,0);['komugi','sakana','milk','mokuzai','tamago','kinoko'].forEach((k,i)=>icoAt(k,sX(i>>1)+(i%2?32:16),sY(0)+RS-38-(i%2?0:0),28));
  fdraw('drawer',11,0);fdraw('plant2',13,0);rug(6,2,2,['#7fb7d8','#e8f4f8'])}
 if(id==='furn'){fdraw('bed_g',0,0);fdraw('bed_p',1,0);fdraw('clock_b',2,0);fdraw('dresser',11,0);fdraw('lamp_g',12,0);fdraw('plant1',13,0);rug(5,2,4,['#8cc46e','#e8f0c8'])}
 if(id==='cloth'){rack(0,4,WCOL.slice(0,5).map(w=>w[1]));mirror(11);fdraw('dresser2',13,0);fdraw('plant3',10,0);rug(6,2,2,['#e89ab4','#fbe0ea'])}
 if(id==='mayor'){fdraw('shelf',0,0);fdraw('shelf',1,0);fdraw('clock_b',2,0);fdraw('drawer',11,0);fdraw('plant2',13,0);rug(5,2,4,['#c46a5a','#f0d090'])}
 // カウンターの 人 → カウンター → カウンターの 上
 drawActor(rx,sh.keeper,{x:sX(7),y:sY(1)+12,dir:'D'},t);counter(4,10,sh.dark);
 if(id==='zakka'){icoAt('ichigo',sX(5),sY(1)+12,28);icoAt('sakana',sX(5)+30,sY(1)+12,28);icoAt('komugi',sX(9),sY(1)+12,28)}
 if(id==='furn'){fdraw('lamp_p',4,0);fdraw('plant3',9,0)}
 if(id==='cloth'){[[5,WCOL[4][1]],[9,WCOL[1][1]]].forEach(([c,col])=>{for(let k=0;k<3;k++){rx.fillStyle='#5a3e2b';rx.fillRect(sX(c)+6,sY(1)+6-k*7,36,8);rx.fillStyle='rgb('+col.map(v=>Math.round(v*(k%2?.8:1))).join(',')+')';rx.fillRect(sX(c)+8,sY(1)+7-k*7,32,5)}})}
 if(id==='mayor'){rx.fillStyle='#5a3e2b';rx.fillRect(sX(5)+4,sY(1)+1,34,10);rx.fillStyle='#fff6e0';rx.fillRect(sX(5)+6,sY(1)+2,30,7);fdraw('lamp_g',9,0)}
 // まえの れつ
 if(id==='furn'){fdraw('chair_r',11,2);fdraw('table_l',12,2);fdraw('chair_l',13,2);fdraw('bench',0,2,2)}
 if(id==='cloth'){fdraw('stool',1,2);fdraw('chair_f',12,2)}
 if(id==='zakka'){fdraw('table_s',12,2);icoAt('ichigo',sX(12)+24,sY(2)+18,24)}
 if(id==='mayor'){fdraw('bench',11,2,2)}
 // しゅじんこう（ドアの まえで うえを むく）
 const keep=[P.x,P.y,P.dir,P.moving];P.x=sX(7);P.y=sY(3)+40;P.dir='U';P.moving=false;drawPlayer(rx,t);[P.x,P.y,P.dir,P.moving]=keep}
