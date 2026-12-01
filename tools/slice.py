# 1920x1080の横並びシート（ランク1〜3）を 512x512 に切り分ける。使い方: python3 slice.py シート.png 出力フォルダ 名前
import sys
from PIL import Image, ImageFilter
src, outdir, name = sys.argv[1], sys.argv[2], sys.argv[3]
im = Image.open(src).convert('RGBA'); a = im.getchannel('A')
W,H = im.size
cols = [any(a.getpixel((x,y))>10 for y in range(0,H,4)) for x in range(W)]
segs=[];s=None
for x,c in enumerate(cols+[False]):
    if c and s is None: s=x
    if not c and s is not None:
        if x-s>40: segs.append((s,x))
        s=None
print(segs)
outs=[]
parts=[]
for (x0,x1) in segs:
    p_=im.crop((x0,0,x1,H)); parts.append(p_.crop(p_.getbbox()))
pad=24; S=512-pad*2
k=min(min(S/p_.width,(512-pad)/p_.height) for p_ in parts)
for i,part in enumerate(parts,1):
    
    part=part.resize((round(part.width*k),round(part.height*k)),Image.LANCZOS)
    c=Image.new('RGBA',(512,512),(0,0,0,0)); c.alpha_composite(part,((512-part.width)//2,512-part.height))
    c.save(f'{outdir}/{name}_r{i}.png'); outs.append(c)
# preview: kakiwari look (white edge + shadow) on sky
pv=Image.new('RGBA',(1600,620),(196,224,240,255))
from PIL import ImageDraw
ImageDraw.Draw(pv).rectangle((0,540,1600,620),fill=(170,200,120,255))
for i,c in enumerate(outs):
    al=c.getchannel('A').filter(ImageFilter.MaxFilter(13))
    edge=Image.new('RGBA',c.size,(255,255,255,255)); edge.putalpha(al)
    sh=Image.new('RGBA',c.size,(0,0,0,90)); sh.putalpha(al.point(lambda v:v*90//255))
    x=40+i*520
    pv.alpha_composite(sh,(x+14,40+10)); pv.alpha_composite(edge,(x,40)); pv.alpha_composite(c,(x,40))
pv.convert('RGB').save(f'{outdir}/preview.png')
