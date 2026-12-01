# 透明背景のシート（何段でもOK・下に文字ラベルがあってもOK）から建物を切り出し、512x512にする。
# 文字ラベル（高さ60px未満の段）は自動で無視する。全部同じ倍率で縮める（拡大はしない）。
# 使い方: python3 slice_grid.py シート.png 出力フォルダ 名前1 名前2 ...（左上から右へ、段ごとの順）
# 縮尺を指定するとき: 名前の前に --scale 0.5 のように書く（施設シート20と同じ縮尺にそろえるため）
import sys
import numpy as np
from PIL import Image
src, outdir, names = sys.argv[1], sys.argv[2], sys.argv[3:]
fixed=None
if names[:1]==['--scale']: fixed=float(names[1]); names=names[2:]
im = Image.open(src).convert('RGBA'); A = np.array(im)[:, :, 3] > 10
def runs(v, mingap=1):
    out=[]; s=None
    for i,x in enumerate(list(v)+[False]):
        if x and s is None: s=i
        if not x and s is not None: out.append((s,i)); s=None
    # すき間が mingap 未満ならつなげる
    m=[]
    for r in out:
        if m and r[0]-m[-1][1] < mingap: m[-1]=(m[-1][0], r[1])
        else: m.append(r)
    return m
parts=[]
for y0,y1 in runs(A.any(1)):
    if y1-y0 < 60: continue  # 文字ラベルの段
    for x0,x1 in runs(A[y0:y1].any(0), mingap=20):
        if x1-x0 < 40: continue
        p=im.crop((x0,y0,x1,y1)); parts.append(p.crop(p.getbbox()))
assert len(parts)==len(names), f'{len(parts)}個見つかったが名前は{len(names)}個'
pad=24
k=fixed if fixed else min(1.0, min(min((512-pad*2)/p.width, (512-pad)/p.height) for p in parts))
for p,n in zip(parts,names):
    p=p.resize((round(p.width*k), round(p.height*k)), Image.LANCZOS)
    c=Image.new('RGBA',(512,512),(0,0,0,0)); c.alpha_composite(p,((512-p.width)//2, 512-p.height))
    c.save(f'{outdir}/{n}.png'); print(n, p.size)
