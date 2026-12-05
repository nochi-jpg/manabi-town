import asyncio,sys
from playwright.async_api import async_playwright
JS=open(__import__('os').path.join(__import__('os').path.dirname(__file__),'uicheck.js')).read()
SCREENS=[("menu-inv","menuTab='inv';openMenu()"),("menu-todo","menuTab='todo';openMenu()"),("menu-log","menuTab='log';openMenu()"),("menu-opt","menuTab='opt';openMenu()"),
 ("dbg0","menuTab='dbg';dbgPg=0;openMenu()"),("dbg1","menuTab='dbg';dbgPg=1;openMenu()"),("dbg2","menuTab='dbg';dbgPg=2;openMenu()"),("dbg3","menuTab='dbg';dbgPg=3;openMenu()"),
 ("zakka-sell","zTab='sell';openZakka()"),("zakka-trade0","zTab='trade';S.trade=null;openZakka()"),("zakka-trade1","zTab='trade';S.trade={item:'h_crown',t:Date.now(),code:makeCode('h_crown')};openZakka()"),
 ("cloth-buy","clothTab='buy';openCloth()"),("cloth-wear-hat","clothTab='wear';wCat='hat';openCloth()"),("cloth-wear-shirt","clothTab='wear';wCat='shirt';openCloth()"),
 ("furn","openFurn()"),("mayor","openMayor()"),("board","openBoard()"),("letter0","openLetter(0,false)"),("letter-rep","openLetter(0,false);for(let i=0;i<4;i++)[...document.querySelectorAll('.pager .btn')].pop().click()"),
 ("cook","openCook&&openCook()"),("work-ask","askWork(SPOTS.north.find(s=>s.id==='w_komugi'))")]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':960,'height':540});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('file://'+__import__('os').path.abspath(__import__('os').path.join(__import__('os').path.dirname(__file__),'..','manabi-town.html'))+'');await pg.wait_for_timeout(900)
    await pg.locator('.sb',has_text='はじめから').click();await pg.wait_for_timeout(1200)
    await pg.get_by_text('3ねん').click();await pg.wait_for_timeout(150);await pg.get_by_text('けってい').click();await pg.wait_for_timeout(1500)
    for i in range(300):  # 1わの イベントを さいごまで すすめる
      if not await pg.evaluate("!!EV"):break
      await pg.evaluate("if(talkOpen()){if(talkTy){clearInterval(talkTy);talkTy=null}$('talk').click()}");await pg.wait_for_timeout(120)
    await pg.evaluate("$('talk').classList.add('hide');talkCb=null;DBG=true;S.ch=7;S.qdone=[3,5,7];S.coin=9000;S.inv={komugi:12,sakana:30,milk:5,mokuzai:20,tamago:4};S.wear={h_crown:1,s_1_shima:1};S.furn={bed:1};hud()")
    await pg.add_script_tag(content=JS)
    allp=[]
    for tag,js in SCREENS:
      try:await pg.evaluate("try{closeBox()}catch(e){};"+js)
      except Exception as e:print(tag,'ERR',str(e)[:80]);continue
      await pg.mouse.move(2,530);await pg.wait_for_timeout(250);r=await pg.evaluate(f"uiCheck({tag!r})");allp+=r
      if len(sys.argv)>1 and tag in sys.argv[1:]:await pg.screenshot(path=f'ui_{tag}.png')
    print(len(allp));[print(x) for x in allp]
    print('errs',errs);await b.close()
asyncio.run(main())
