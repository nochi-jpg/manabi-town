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
os.chdir(cwd);json.dump(out,open('/home/claude/town/data/glow_masks.json','w'));json.dump(objs,open('/home/claude/town/data/objs.json','w'))
