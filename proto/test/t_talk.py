# 会話まどの はみ出しチェック：物語・とどけもの・町の会話の ぜんぶの せりふを 顔つきで 出して、まどから はみ出す 文を 数える
import asyncio,os
from playwright.async_api import async_playwright
JS="""()=>{const out=[];const L=[];
for(const k in EP)for(const s of EP[k].s)if(typeof s[0]==='string'&&s[0][0]!=='@')L.push([s[0],s[1],s[2]]);
for(const k in QDONE)for(const s of QDONE[k].s)if(typeof s[0]==='string'&&s[0][0]!=='@')L.push([s[0],s[1],s[2]]);
for(const id in TALKS)for(const c in TALKS[id])for(const t of TALKS[id][c])L.push([id,t]);
for(const who of ['b','g']){S.who=who;for(const [w,tx,ex] of L){say(NAMES[w]!=null?NAMES[w]:w,tx,null,w+(ex?':'+ex:''));clearInterval(talkTy);talkTy=null;
 const t=$('talk'),sp=t.querySelector('span');sp.textContent=t._full;if(t.scrollHeight>t.clientHeight+1||sp.getBoundingClientRect().bottom>t.getBoundingClientRect().bottom-12)out.push(w+'：'+t._full)}}
$('talk').classList.add('hide');return [L.length,out]}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':960,'height':540});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','manabi-town.html')));await pg.wait_for_timeout(900)
    n,out=await pg.evaluate(JS);print('せりふ',n);[print(' はみだし',o) for o in out];print('合計',len(out));print('errs',errs)
asyncio.run(main())
