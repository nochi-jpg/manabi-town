# 組み立て直し（かんたん版）
# build.py に必要な素材（音・問題・フォントなど）がそろっていないときに使う。
# いまの manabi-town.html から DATA（絵・音）と QDB（問題）を取り出し、
# tpl.html と game.js を新しくして、data/ の追加の絵（光るふち・木）を足し、フォントを作り直す。
# 使い方：cd proto/src && python3 splice.py
import json, re, subprocess, base64, os
OUT = '../manabi-town.html'
FONT_TTF = '/home/claude/assets/fonts/dotgothic16/DotGothic16-Regular.ttf'
h = open(OUT).read()
i = h.index('const DATA=') + len('const DATA=')
j = h.index(', QDB=')
k = h.index(';\n', j)
data = json.loads(h[i:j])
qjs = h[j + len(', QDB='):k]
# 追加の絵
GLF = '/home/claude/town/data/glow_masks.json'  # ないときは いまの HTML の ものを そのまま つかう
if os.path.exists(GLF):
    GL = json.load(open(GLF))
    data['G'] = {kk: {'x': v['x'], 'y': v['y']} for kk, v in GL.items()}
    for kk, v in GL.items():
        data['A']['g_' + kk] = v['m']
if os.path.exists('/home/claude/town/data/objs.json'):
    for kk, v in json.load(open('/home/claude/town/data/objs.json')).items():
        data['A']['o_' + kk] = v
# 主人公の「手をあげる」動き（hold）
import glob
GIRL = os.path.dirname([f for f in glob.glob('/home/claude/assets/packs/**/girl/girl_idle.png', recursive=True) if 'godot' not in f][0])
for w, path in {'b': '/home/claude/assets/mods/cozy-boy-bob/boy_hold.png', 'g': GIRL + '/girl_hold.png'}.items():
    if w + '_hold' not in data['A']:
        data['A'][w + '_hold'] = 'data:image/png;base64,' + base64.b64encode(open(path, 'rb').read()).decode()
if os.path.exists('/home/claude/town/data/icons.json'):
    for kk, v in json.load(open('/home/claude/town/data/icons.json')).items():
        data['A']['i_' + kk] = v
for fn, pre in [('/home/claude/town/data/extra_A.json', ''), ]:
    if os.path.exists(fn):
        data['A'].update(json.load(open(fn)))
if os.path.exists('/home/claude/town/data/wear.json'):
    data['W'] = json.load(open('/home/claude/town/data/wear.json'))
tpl = open('tpl.html').read()
js = open('story.js').read() + '\n' + open('game.js').read() + '\n' + open('more.js').read() + '\n' + open('events.js').read() + '\n' + open('shop.js').read()
# 使う文字だけのフォント
chars = set(re.sub(r'data:[^"\']+', '', tpl + js)) | set(qjs) | set(json.dumps(data.get('F', []), ensure_ascii=False))
chars |= set(chr(c) for c in range(0x20, 0x7f))
open('/tmp/chars.txt', 'w').write(''.join(sorted(chars)))
subprocess.run(['pyftsubset', FONT_TTF, '--text-file=/tmp/chars.txt', '--flavor=woff2',
                '--output-file=/tmp/dot.woff2', '--layout-features=*'], check=True)
font = 'data:font/woff2;base64,' + base64.b64encode(open('/tmp/dot.woff2', 'rb').read()).decode()
dj = json.dumps(data, ensure_ascii=False)
html = tpl.replace('__FONT__', font).replace('/*JS*/', js).replace('/*DATA*/', dj).replace('/*Q*/', qjs)
open(OUT, 'w').write(html)
print('size', len(html) // 1024, 'KB')
