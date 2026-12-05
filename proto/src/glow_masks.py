# 光るふちの形（クリックできる建物・看板などのシルエット）を作る
# assets の地図コード（demos/manabi-town/*.py）を実行して、put/place した物の位置と形を記録し、
# game.js の SPOTS の範囲(r)にいちばん重なる物の形を data/glow_masks.json に書き出す。
# 使い方：python3 src/glow_masks.py  （/home/claude/mock → assets/demos/manabi-town のリンクと terrain.json が必要）
import sys,os,re,json,io,base64
HERE=os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0,'/home/claude/mock');cwd=os.getcwd();os.chdir('/tmp')
from PIL import Image
import maplib as M
REC=[];_put,_place=M.put,M.place
def put(im,x,y,anchor='tl'):
  if anchor=='bottom':x-=im.width//2;y-=im.height
  REC.append((im.split()[-1].copy(),int(x),int(y)));_put(im,x,y)
def place(im,x,y,road=(),mark=True,gap=150):
  ok=_place(im,x,y,road,mark,gap)
  if ok:REC.append((im.split()[-1].copy(),int(x),int(y)))
  return ok
M.put=put;M.place=place;M.ground=lambda *a,**k:None
js=open(os.path.join(HERE,'game.js')).read()
OBJ={'center':['zakka','mayor','board','furn','cloth'],'north':['home','mail','sign'],'west':['w_hachimitsu'],'east':['w_kinomi'],'south':['w_oosakana']}
out={}
for w,ids in OBJ.items():
  REC.clear();os.environ.pop('GAME',None)
  src=open(f'/home/claude/mock/{w}.py').read().replace('.save(','.__class__ and (lambda *a:None)(')
  exec(compile(src,w,'exec'),{'__name__':'m'})
  for i in ids:
    x,y,rw,rh=map(int,re.search(r"id:'%s'[^}]*?r:\[(\d+),(\d+),(\d+),(\d+)\]"%i,js).groups())
    best=[]
    for (a,px,py) in REC:
      ox=max(0,min(x+rw,px+a.width)-max(x,px));oy=max(0,min(y+rh,py+a.height)-max(y,py))
      if ox*oy>0 and a.getbbox():best.append((ox*oy,a,px,py))
    _,a,px,py=max(best,key=lambda t:t[0])
    m=Image.new('L',(960,540));m.paste(255,(px,py),a.point(lambda v:255 if v>127 else 0))
    bb=m.getbbox();mk=m.crop(bb);c=Image.new('RGBA',mk.size,(255,255,255,0));c.putalpha(mk)
    b=io.BytesIO();c.save(b,'PNG',optimize=True)
    out[i]={'x':bb[0],'y':bb[1],'m':'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()}
    print(w,i,bb)
# 作業で使う物の絵（木を切る広場に立てる木）
def durl(im):
  b=io.BytesIO();im.save(b,'PNG',optimize=True);return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
objs={'tree':durl(M.TR(10))}
# アイテムの絵（16x16）：きのこ＝森の地図の白いきのこ（足もとの草を消し、柄の下にふちを足す）／いちご＝自作のドット
def fit16(im):
  im=im.crop(im.getbbox());o=Image.new('RGBA',(16,16));o.paste(im,((16-im.width)//2,(16-im.height)//2),im);return o
REC.clear();os.environ.pop('GAME',None)
exec(compile(open('/home/claude/mock/east.py').read().replace('.save(','.__class__ and (lambda *a:None)('),'east','exec'),{'__name__':'m'})
ea,ex,ey=[r for r in REC if (r[1],r[2])==(262,350)][0]
emap=M.cv.crop((0,0,960,540))
mush=emap.crop((ex,ey,ex+ea.width,ey+ea.height));mush.putalpha(ea.point(lambda v:255 if v>127 else 0));mush=mush.resize((ea.width//2,ea.height//2),Image.NEAREST)
px=mush.load();OUT=(0x79,0x5e,0x53,255)
for yy in range(mush.height):
  for xx in range(mush.width):
    if px[xx,yy][3] and px[xx,yy][:3]==(0x7a,0x85,0x54):px[xx,yy]=(0,0,0,0)
mush=mush.crop(mush.getbbox());m2=Image.new('RGBA',(mush.width,mush.height+1));m2.paste(mush,(0,0));px=m2.load()
H=mush.height
stem=[xx for xx in range(mush.width) if px[xx,H-1][3]]
for xx in stem:px[xx,H]=OUT
px[min(stem)-1,H-1]=OUT;px[max(stem)+1,H-1]=OUT
ICON={'kinoko':fit16(m2)}
P=["................",".......Gd.......","....GdGGGGdG....","...GGGGGGGGGG...","...dRRGGGGRRd...","..dRlRRRRRRRRd..","..dRlRSRRRRSRd..","..dRRRRRRSRRRd..",
   "..dRRSRRRRRRRd..","...dRRRRSRRRd...","...dRRSRRRRRd...","....dRRRRSRd....",".....dRSRRd.....","......dRRd......",".......dd.......","................"]
col={'R':(0xd8,0x43,0x4a),'l':(0xee,0x6a,0x5e),'S':(0xff,0xe9,0xa8),'G':(0x5f,0x9a,0x48)}
st=Image.new('RGBA',(16,16))
for yy,row in enumerate(P):
  for xx,ch in enumerate(row):
    if ch in col:st.putpixel((xx,yy),col[ch]+(255,))
al=st.split()[-1];ol=Image.new('RGBA',(16,16))
for yy in range(16):
  for xx in range(16):
    nb=[st.getpixel((xx+dx,yy+dy)) for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)) if 0<=xx+dx<16 and 0<=yy+dy<16 and al.getpixel((xx+dx,yy+dy))]
    if not al.getpixel((xx,yy)) and nb:ol.putpixel((xx,yy),(0x3f,0x6e,0x3a,255) if any(q[:3]==col['G'] for q in nb) else (0x7a,0x2a,0x34,255))
ICON['ichigo']=Image.alpha_composite(ol,st)
icons={k:durl(v) for k,v in ICON.items()}
for k,v in ICON.items():v.resize((96,96),Image.NEAREST).save(f'/tmp/icon_{k}.png')
# 着せかえの ぼうし（assets mods/wearables/wear.py の HATS）
wsrc=open('/home/claude/assets/mods/wearables/wear.py').read();wsrc=wsrc[wsrc.index('OL=(35,19,18)'):wsrc.index('SIDE=')]
wns={};exec(wsrc,wns)
wearj={'hats':{k:[v[0],{c:list(rgb) for c,rgb in v[1].items()}] for k,v in wns['HATS'].items()}}
# ミドリさん・サキさん（assets mods/wearables/npc.py の作り方で、今いる人を改造）
nsrc=open('/home/claude/assets/mods/wearables/npc.py').read();nsrc=nsrc[:nsrc.index('NPC=[')]
nns={};exec(nsrc,nns)
def mknpc(base,hair,shirt,acc):
  f=nns['frame'](base,2,0);nns['recol'](f,nns['HAIR'][base],nns['HC'][hair]);nns['recol'](f,nns['SHIRT'][base],nns['SC'][shirt])
  for a in acc:nns[a](f)
  return f
# 村の人の ぜんぶの 向き・歩くコマ（立つ・歩く）。じいちゃんは 今いる人を改造
NPCS={'mayor':('boy','gin','navy',['glasses','beard']),'toru':('bob','kuro','red',['apron']),'gen':('boy','kuro','white',['hat']),'nami':('long','chairo','green',[]),
 'hakase':('bob','midori','white',['glasses']),'hana':('bob','gin','purple',['glasses']),'sora':('boy','ao','yellow',['hat']),'koko':('long','pink','pink',[]),
 'midori':('long','kiniro','yellow',['apron']),'saki':('bob','kuro','purple',['glasses']),'jii':('boy','gin','green',['beard'])}
WALKP={'boy':nns['g']('boy/boy_walk.png'),'bob':nns['M']+'cozy-boy-bob/boy_walk.png','long':nns['g']('girl/girl_walk.png')}
def npcSheet(base,hair,shirt,acc,kind):
  src=nns['BASE'][base] if kind=='idle' else Image.open(WALKP[base]).convert('RGBA')
  out=src.copy()
  for r in range(src.height//48):
    for c in range(src.width//48):
      f=src.crop((c*48,r*48,c*48+48,r*48+48))
      if not f.getbbox():continue
      nns['recol'](f,nns['HAIR'][base],nns['HC'][hair]);nns['recol'](f,nns['SHIRT'][base],nns['SC'][shirt])
      for a in acc:
        try:nns[a](f)
        except Exception:pass
      out.paste(f,(c*48,r*48))
  return out
extra={'npc_midori':durl(mknpc('long','kiniro','yellow',['apron'])),'npc_saki':durl(mknpc('bob','kuro','purple',['glasses']))}
for k,(b_,h_,s_,a_) in NPCS.items():
  for kind in ('idle','walk'):
    sh=npcSheet(b_,h_,s_,a_,kind);extra[f'ns_{k}_{kind}']=durl(sh)
    if kind=='idle':sh.save(f'/tmp/ns_{k}.png')
mknpc('long','kiniro','yellow',['apron']).resize((192,192),Image.NEAREST).save('/tmp/npc_midori.png');mknpc('bob','kuro','purple',['glasses']).resize((192,192),Image.NEAREST).save('/tmp/npc_saki.png')
os.chdir(cwd);json.dump(out,open('/home/claude/town/data/glow_masks.json','w'));json.dump(objs,open('/home/claude/town/data/objs.json','w'));json.dump(icons,open('/home/claude/town/data/icons.json','w'));json.dump(wearj,open('/home/claude/town/data/wear.json','w'),ensure_ascii=False);json.dump(extra,open('/home/claude/town/data/extra_A.json','w'))
