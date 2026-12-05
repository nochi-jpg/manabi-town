import asyncio
from playwright.async_api import async_playwright
CHK="""((tag)=>{const ids=[...document.querySelectorAll('#stage > *, #room > *')].filter(e=>{const st=getComputedStyle(e),r=e.getBoundingClientRect();return e.id&&!['view','tint','ov','flash','big','banner','mk','mg','room','rcv','roomCv','fade','titleScr'].includes(e.id)&&e.tagName!=='CANVAS'&&!(e.classList.contains('bar')&&!document.getElementById('stage').classList.contains('ev'))&&r.width>0&&st.display!=='none'&&+st.opacity>0&&!e.classList.contains('hide')&&!e.classList.contains('away')});
 const out=[];const sr=document.getElementById('stage').getBoundingClientRect();
 for(const e of ids){const r=e.getBoundingClientRect();if(r.left<sr.left-1||r.top<sr.top-1||r.right>sr.right+1||r.bottom>sr.bottom+1)out.push(tag+' はみだし #'+e.id)}
 for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){const p=ids[i].getBoundingClientRect(),q=ids[j].getBoundingClientRect();const ix=Math.min(p.right,q.right)-Math.max(p.left,q.left),iy=Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top);
  if(ix>1&&iy>1)out.push(tag+' かぶり #'+ids[i].id+' と #'+ids[j].id);else if(iy>1&&ix<=0&&-ix<7.5)out.push(tag+' すきま せまい #'+ids[i].id+' と #'+ids[j].id+' '+Math.round(-ix))}
 return [ids.map(e=>e.id).join(','),out]})"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':960,'height':540})
    await pg.goto('file://'+__import__('os').path.abspath(__import__('os').path.join(__import__('os').path.dirname(__file__),'..','manabi-town.html'))+'');await pg.wait_for_timeout(900)
    await pg.locator('.sb',has_text='はじめから').click();await pg.wait_for_timeout(1200)
    await pg.get_by_text('3ねん').click();await pg.wait_for_timeout(150);await pg.get_by_text('けってい').click();await pg.wait_for_timeout(1500)
    for i in range(300):  # 1わの イベントを さいごまで すすめる
      if not await pg.evaluate("!!EV"):break
      await pg.evaluate("if(talkOpen()){if(talkTy){clearInterval(talkTy);talkTy=null}$('talk').click()}");await pg.wait_for_timeout(120)
    await pg.evaluate("$('talk').classList.add('hide');talkCb=null;S.ch=7;S.qdone=[3,5,7];hud()")
    res=[]
    for w in ['center','north','west','east','south']:
      await pg.evaluate(f"S.world='{w}';P.x=-100;hud();guideUpd()");await pg.wait_for_timeout(300);res.append(await pg.evaluate(CHK+f"('map-{w}')"))
    await pg.evaluate("replayEp(4)");await pg.wait_for_timeout(2600)
    for i in range(40):
      if await pg.evaluate("talkOpen()"):break
      await pg.wait_for_timeout(150)
    res.append(await pg.evaluate(CHK+"('event')"));await pg.screenshot(path='h_event.png')
    for i in range(300):
      if not await pg.evaluate("!!EV"):break
      await pg.evaluate("if(talkOpen()){if(talkTy){clearInterval(talkTy);talkTy=null}$('talk').click()}");await pg.wait_for_timeout(120)
    await pg.evaluate("say('ゲン','テスト')");await pg.wait_for_timeout(200);res.append(await pg.evaluate(CHK+"('talk')"));await pg.evaluate("$('talk').classList.add('hide')")
    await pg.evaluate("S.world='north';const s=SPOTS.north.find(x=>x.id==='w_komugi');P.x=s.st[0]*T+16;P.y=s.st[1]*T+28;setTimeout(()=>startWork(s,false),0)");await pg.wait_for_timeout(3500)
    res.append(await pg.evaluate(CHK+"('work-q')"));await pg.screenshot(path='h_work.png')
    await pg.evaluate("location.reload()");await pg.wait_for_timeout(1500)
    await pg.evaluate("working=null;S.set=null;$('talk').classList.add('hide');panelOut();enterHome()");await pg.wait_for_timeout(600);res.append(await pg.evaluate(CHK+"('home')"));await pg.screenshot(path='h_home.png')
    await pg.evaluate("leaveHome()");await pg.wait_for_timeout(200)
    for sid in ['zakka','furn','cloth','mayor']:  # お店の中（あいさつの まど あり）
      await pg.evaluate(f"enterShop('{sid}')");await pg.wait_for_timeout(900);res.append(await pg.evaluate(CHK+f"('shop-{sid}')"));await pg.evaluate("if(talkTy){clearInterval(talkTy);talkTy=null}$('talk').click();closeBox();leaveShopNow()");await pg.wait_for_timeout(300)
    n=0
    for ids,out in res:
      print(ids);[print('  ',x) for x in out];n+=len(out)
    print('合計',n);await b.close()
asyncio.run(main())
