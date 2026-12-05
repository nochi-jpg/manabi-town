import json, glob, base64, io, re, subprocess, sys, os, math
sys.path.insert(0,'/home/claude')
from comps import comps
from PIL import Image, ImageDraw
P='/home/claude/assets/packs/'; M='/home/claude/assets/mods/'
def g(n):
  fs=[f for f in glob.glob(P+'**/'+n,recursive=True) if 'godot' not in f]; return fs[0]
enc=lambda b,mime:f'data:{mime};base64,'+base64.b64encode(b).decode()
def png(im):
  b=io.BytesIO()
  try:
    if im.mode=='RGBA' and len(im.getcolors(65536) or [0]*999)<=256:
      q=im.quantize(colors=256,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE)
      # 透明が保たれるか確認
      if q.convert('RGBA').tobytes()==im.tobytes():im=q
  except Exception:pass
  im.save(b,'PNG',optimize=True);return enc(b.getvalue(),'image/png')
A={}  # 画像
# ---- マップ
D={}
for n in ['north','west','center','east','south']:
  im=Image.open(f'data/{n}.png').convert('RGBA');A['map_'+n]=png(im)
  D[n]={'road':json.load(open(f'data/{n}_road.json'))}
# ---- 光るふちの形（glow_masks.py で作る）
G={}
for k,v in json.load(open('data/glow_masks.json')).items():A['g_'+k]=v['m'];G[k]={'x':v['x'],'y':v['y']}
for k,v in json.load(open('data/objs.json')).items():A['o_'+k]=v
A.update(json.load(open('data/extra_A.json')))  # ミドリ・サキ（glow_masks.py）
# ---- 主人公（男の子＝ボブ、女の子）
SH={'b':M+'cozy-boy-bob/boy_','g':os.path.dirname(g('girl/girl_idle.png'))+'/girl_'}
for w,pre in SH.items():
  for k in ['walk','idle','hoe','water','chop','hold','hold_idle','hold_walk']:
    A[f'{w}_{k}']=png(Image.open(pre+k+'.png').convert('RGBA'))
PAL=json.load(open(M+'hair-colors/palette.json'))
# ---- NPC（wearables/npc.py の作り方）
src=open(M+'wearables/npc.py').read()
src=src[:src.index('c=Image.new(')]
ns={};cwd=os.getcwd();os.chdir('/tmp');exec(src,ns);os.chdir(cwd)
NPCN={'そんちょう':'mayor','おみせの ひと':'toru','りょうし':'gen','ぼくじょうの ひと':'nami','はかせ':'hakase','おばあさん':'hana','しょうにん':'sora','ともだち':'koko'}
for name,fs in ns['out']:A['npc_'+NPCN[name]]=png(fs[0])
# ---- アイコン
def cell(path,c,r,s=16):return Image.open(g(path)).convert('RGBA').crop((c*s,r*s,c*s+s,r*s+s))
def comp(path,i):
  im,b=comps(P+'**/'+path);return im.crop(b[i])
def fit16(im):
  im=im.crop(im.getbbox());w,h=im.size;s=max(w,h);o=Image.new('RGBA',(s,s));o.paste(im,((s-w)//2,(s-h)//2));return o
ICON={
 'komugi':comp('Farming Plants items v2.png',28),'ichigo':comp('Basic_Grass_Biom_things.png',13),'tamanegi':Image.open(g('onion.png')),
 'mokuzai':Image.open(g('wood.png')),'kinoko':comp('wood n shroms.png',25),'kinomi':comp('wood n shroms.png',12),
 'milk':comp('Simple_Milk_and_grass_item.png',1),'tamago':Image.open(g('Egg_item.png')),'hachimitsu':comp('bread_jam_honey_items.png',1),
 'sakana':Image.open(g('fish_a_01.png')),'oosakana':Image.open(g('fish_b_01.png')),'kai':Image.open(g('shell_01.png')),
 'pan':comp('bread_jam_honey_items.png',4),'yakizakana':Image.open(g('fish_meat_01.png')),'kinokosoup':comp('piknik_foods.png',0),
 'ichigocake':comp('piknik_foods.png',1),'kaisoup':comp('piknik_foods.png',7),'sakanapie':comp('piknik_foods.png',3),
 'nutscookie':comp('piknik_foods.png',2),'hachitoast':comp('bread_jam_honey_items.png',3),
}
for k,im in ICON.items():A['i_'+k]=png(fit16(im.convert('RGBA')))
for k,v in json.load(open('data/icons.json')).items():A['i_'+k]=v  # きのこ・いちごは glow_masks.py で作る
# ---- 家具（Basic_Furniture と new Wooden Furniture）
bf_im,BF=comps(g('Objects/Basic_Furniture.png'))
nf_im,NF=comps(P+'**/new Wooden Furniture.png')
FURN=[ # id,名前,シート,番号,値段,ゆか物か
 ('bed_g','ベッド（みどり）','bf',6,1200,0),('bed_b','ベッド（みずいろ）','bf',7,1200,0),('bed_p','ベッド（ピンク）','bf',8,1200,0),
 ('rug_g','じゅうたん（みどり）','bf',25,500,1),('rug_p','じゅうたん（ピンク）','bf',26,500,1),('rug_b','じゅうたん（あお）','bf',27,500,1),
 ('rug_s','こしかけマット','bf',0,200,1),('rug_l','まどべマット','bf',1,200,1),('rug_n','よるのマット','bf',2,200,1),
 ('plant1','ひまわりの はち','bf',3,300,0),('plant2','はっぱの はち','bf',4,250,0),('plant3','あおい はなの はち','bf',5,250,0),
 ('lamp_g','ランプ（みどり）','bf',9,350,0),('lamp_b','ランプ（あお）','bf',10,350,0),('lamp_p','ランプ（ピンク）','bf',11,350,0),
 ('drawer','ひきだし','bf',12,600,0),('chair_l','いす（ひだり）','bf',13,250,0),('chair_r','いす（みぎ）','bf',14,250,0),
 ('chair_f','いす','bf',15,250,0),('table_s','こづくえ','bf',16,400,0),('table_l','つくえ','bf',20,700,0),('stool','こしかけ','bf',21,200,0),
 ('clock_b','はしらどけい','bf',22,800,0),('clock_r','まるどけい','bf',23,600,0),('clock_s','おきどけい','bf',24,400,0),
 ('dresser','たんす','nf',0,900,0),('dresser2','たんす（き）','nf',20,900,0),('bench','ながいす','nf',13,700,0),('shelf','たな','nf',11,500,0),
]
F=[]
for fid,name,sh,i,price,floor in FURN:
  im=(bf_im if sh=='bf' else nf_im).crop((BF if sh=='bf' else NF)[i])
  A['f_'+fid]=png(im);w=max(1,round(im.width/16));h=max(1,round(im.height/16))
  F.append({'id':fid,'n':name,'p':price,'w':w,'h':h,'fl':floor,'pw':im.width,'ph':im.height})
# ---- 部屋（Sprout の色でかべ・ゆかを描く）
def room_tiles():
  # かべ：たて板（16x32）。上にふちどり、下にはばき
  W=Image.new('RGBA',(16,32));d=ImageDraw.Draw(W)
  base=(222,178,128);dark=(190,140,96);lite=(236,202,152);edge=(122,82,56)
  d.rectangle((0,0,15,31),fill=base)
  for x in (0,8):d.line((x,0,x,27),fill=dark);d.line((x+1,0,x+1,27),fill=lite)
  d.rectangle((0,0,15,2),fill=edge);d.line((0,3,15,3),fill=dark)
  d.rectangle((0,27,15,31),fill=(150,100,66));d.line((0,27,15,27),fill=edge)
  A['wall']=png(W)
  # まど（32x24）
  w=Image.new('RGBA',(32,24));d=ImageDraw.Draw(w)
  d.rectangle((0,0,31,23),fill=edge);d.rectangle((2,2,29,19),fill=(160,214,226));d.rectangle((2,2,29,7),fill=(200,234,240))
  d.line((16,2,16,19),fill=edge);d.line((2,10,29,10),fill=edge);d.rectangle((0,20,31,23),fill=(150,100,66))
  A['window']=png(w)
  # ゆか：よこ板（16x16）4段、つなぎ目をずらす
  fl=Image.new('RGBA',(16,16));d=ImageDraw.Draw(fl)
  pl=[(214,160,106),(206,152,100),(220,168,112),(208,156,102)];seam=(170,118,76)
  for r in range(4):
    y=r*4;d.rectangle((0,y,15,y+2),fill=pl[r]);d.line((0,y+3,15,y+3),fill=seam)
    sx=[3,11,7,14][r];d.line((sx,y,sx,y+2),fill=seam)
  A['floor']=png(fl)
room_tiles()
# 台所（かまど）：たんすを色変えして上にやかん
cnt=nf_im.crop(NF[34]).copy();k=Image.open(g('kettle.png')).convert('RGBA')
st=Image.new('RGBA',(cnt.width,cnt.height+10));st.paste(cnt,(0,10),cnt);st.alpha_composite(k,((cnt.width-16)//2,0))
A['stove']=png(st)
A['door_mat']=png(bf_im.crop(BF[1]))
# ---- UI
bt=Image.open(g('buttons/Square Buttons 26x26.png')).convert('RGBA')
for key,(c,r) in {'btn':(0,1),'btn2':(1,1),'btnw':(0,0)}.items():
  cl=bt.crop((c*48,r*48,c*48+48,r*48+48));A[key]=png(cl.crop(cl.getbbox()))
A['plants']=png(Image.open(g('Objects/Basic_Plants.png')).convert('RGBA'))
A['dirt']=png(Image.open(g('Tilesets/Tilled_Dirt.png')).convert('RGBA').crop((16,80,32,96)))
A['beehive']=png(Image.open(g('Bee/beehive.png')).convert('RGBA'))
# ---- 問題（かな表記）：畑＝理科（1・2年せいかつB）、牧場＝社会（1・2年せいかつA）、森＝国語、湖＝算数
d=json.load(open('/home/claude/nochi-jpg/manabi-resource/dist/questions.json'))['questions']
SUBJ={'rika':{'理科','せいかつB'},'shakai':{'社会','せいかつA'},'kokugo':{'国語'},'sansu':{'算数'}}
Q={k:{} for k in SUBJ}
for q in d:
  for k,ss in SUBJ.items():
    if q['subject'] in ss:
      kk=q['kana'];Q[k].setdefault(str(q['grade']),[]).append([kk['q'],kk['choices'],kk['exp']])
print({k:{g_:len(v) for g_,v in Q[k].items()} for k in Q})
# ---- 音
SND={k:enc(open(f'/home/claude/farm/{f}.mp3','rb').read(),'audio/mpeg') for k,f in {'ok':'bing_1','click':'bip_1','ng':'boo_1','harvest':'flute_1'}.items()}
# ---- 組み立て
tpl=open('tpl.html').read();js=open('story.js').read()+'\n'+open('game.js').read()+'\n'+open('more.js').read()+'\n'+open('events.js').read()
data=json.dumps({'A':A,'D':D,'G':G,'PAL':PAL,'F':F,'SND':SND,'W':json.load(open('data/wear.json'))},ensure_ascii=False)
qjs=json.dumps(Q,ensure_ascii=False)
chars=set(re.sub(r'data:[^"\']+','',tpl+js))|set(qjs)|set(json.dumps(F,ensure_ascii=False))
chars|=set(chr(c) for c in range(0x20,0x7f))
open('chars.txt','w').write(''.join(sorted(chars)))
subprocess.run(['pyftsubset','/home/claude/font/DotGothic16-Regular.ttf','--text-file=chars.txt','--flavor=woff2','--output-file=dot.woff2','--layout-features=*'],check=True)
FONT=enc(open('dot.woff2','rb').read(),'font/woff2')
html=tpl.replace('__FONT__',FONT).replace('/*JS*/',js).replace('/*DATA*/',data).replace('/*Q*/',qjs)
open('manabi-town.html','w').write(html)
print('size',len(html)//1024,'KB  maps',sum(len(A['map_'+n]) for n in D)//1024,'KB  Q',len(qjs)//1024,'KB')
