import sys
from PIL import Image, ImageFilter, ImageEnhance
SAT_B, CON_B, SAT_BG, BRI_BG, out = float(sys.argv[1]), float(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]), sys.argv[5]
A='/home/claude/manabi-town/assets/'
TRIM={'bg_far':(60,0,80,40),'ground':(10,0,10,24),'fg_grass':(10,0,10,24),'bg_sky':(0,0,0,0)}
def L(n):
    im=Image.open(A+'bg/'+n+'.png').convert('RGBA'); l,t,r,b=TRIM[n]
    return im.crop((l,t,im.width-r,im.height-b))
def adj(im,sat,bri=1.0,con=1.0):
    a=im.getchannel('A'); rgb=im.convert('RGB')
    rgb=ImageEnhance.Color(rgb).enhance(sat); rgb=ImageEnhance.Brightness(rgb).enhance(bri); rgb=ImageEnhance.Contrast(rgb).enhance(con)
    r=rgb.convert('RGBA'); r.putalpha(a); return r
W,H=1920,1080; cv=Image.new('RGBA',(W,H))
def tile(im,y,scale=1.4,dx=0):
    im=im.resize((round(im.width*scale),round(im.height*scale)),Image.LANCZOS)
    pair=[im, im.transpose(Image.FLIP_LEFT_RIGHT)]; x=-dx; i=0
    while x<W: cv.alpha_composite(pair[i%2],(x,y-im.height)) if x>-im.width else None; x+=im.width; i+=1
sky=adj(L('bg_sky'),SAT_BG,BRI_BG); cv.alpha_composite(sky.resize((W,round(sky.height*W/sky.width)),Image.LANCZOS))
tile(adj(L('bg_far'),SAT_BG,BRI_BG),760,dx=300)
tile(adj(L('ground'),SAT_BG,BRI_BG),900,dx=500)
names=['home_r2','fukuya_r1','library_r1','clock_r1','market_r1','ranch_r1']; slot=W/6
for i,n in enumerate(names):
    c=Image.open(A+'buildings/'+n+'.png').convert('RGBA'); c=c.crop(c.getbbox()); c=adj(c,SAT_B,1.0,CON_B)
    al=c.getchannel('A'); big=Image.new('L',(c.width+16,c.height+16)); big.paste(al,(8,8)); big=big.filter(ImageFilter.MaxFilter(15))
    e=Image.new('RGBA',big.size,(255,255,255,255)); e.putalpha(big)
    sh=Image.new('RGBA',big.size,(40,30,20,255)); sh.putalpha(big.filter(ImageFilter.GaussianBlur(6)).point(lambda v:v*110//255))
    x=int(slot*i+(slot-c.width)/2); y=840-c.height
    cv.alpha_composite(sh,(x+2,y-2)); cv.alpha_composite(e,(x-8,y-8)); cv.alpha_composite(c,(x,y))
tile(adj(L('fg_grass'),SAT_BG,BRI_BG),1100,dx=200)
cv.convert('RGB').save(out)
