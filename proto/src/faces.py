# 顔グラの 切り出し：assets の mods/faces/manabi-town/1〜13.png から、表情ごとに 160×160 の webp を作り、
# /home/claude/town/data/extra_A.json に fc_だれ_ひょうじょう で 入れる（そのあと splice.py）
import json, io, base64, os, statistics as st
import numpy as np
from PIL import Image
SRC = '/home/claude/assets/mods/faces/manabi-town'
NAMES = {1:('me_g',['futsu','odoroki','kanashii','fushigi','kiri']),2:('me_b',['futsu','odoroki','kanashii','fushigi','kiri']),
 3:('mayor',['futsu','egao','komari']),4:('jii',['futsu','egao','shinmiri']),5:('gen',['futsu','fukigen','egao','shinmiri']),
 6:('nami',['futsu','fukigen','niyari','komari']),7:('hakase',['futsu','fukigen','komari','hirameki']),
 8:('hana',['futsu','fukigen','kanashii','komari','egao']),9:('koko',['futsu','suneru','fukigen','egao']),
 10:('saki',['futsu','komari','komari2','egao']),11:('midori',['futsu']),12:('toru',['futsu']),13:('sora',['futsu'])}
out = {}
for i, (cid, ex) in NAMES.items():
    im = Image.open(f'{SRC}/{i}.png').convert('RGBA'); a = np.array(im)[:, :, 3].copy(); a[900:, :] = 0  # 下の 文字を のぞく
    cols = (a > 20).any(0); segs = []; s = None
    for x, v in enumerate(list(cols) + [False]):
        if v and s is None: s = x
        if not v and s is not None:
            if x - s > 40: segs.append((s, x))
            s = None
    bs = []
    for s0, e0 in segs:
        rows = np.where((a[:, s0:e0] > 20).any(1))[0]; bs.append((s0, rows[0], e0, rows[-1] + 1))
    assert len(bs) == len(ex), (i, len(bs))
    S = int(st.median([b[2] - b[0] for b in bs]) * 0.95); top = int(st.median([b[1] for b in bs])) - 6
    for k, b in enumerate(bs):
        reg = a[top + 40:top + S // 2, b[0]:b[2]] > 20; c = np.where(reg.any(0))[0]; cx = b[0] + int((c[0] + c[-1]) / 2)
        img = im.crop((cx - S // 2, top, cx - S // 2 + S, top + S)).resize((160, 160), Image.LANCZOS)
        buf = io.BytesIO(); img.save(buf, 'WEBP', quality=85, method=6)
        out[f'fc_{cid}_{ex[k]}'] = 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode()
fn = '/home/claude/town/data/extra_A.json'; os.makedirs(os.path.dirname(fn), exist_ok=True)
d = json.load(open(fn)) if os.path.exists(fn) else {}
for k in [k for k in d if k.startswith('fc_')]: d.pop(k)
d.update(out); json.dump(d, open(fn, 'w')); print(len(out), 'faces')
