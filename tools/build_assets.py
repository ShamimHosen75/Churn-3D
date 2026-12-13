import json, numpy as np
from PIL import Image, ImageFilter
R='/home/claude/art/raw/'; O='/home/claude/Churn-3D/src/assets/art/'
P=json.load(open(R+'placements.json')); P2=json.load(open(R+'placements2.json'))
slugs=['cherry','pistachio','banoffee','cotton','ube','blackout']
def save(im,name,q=88):
    im.save(O+name+'.webp','WEBP',quality=q,method=6)
scoops={'cherry':(392,200,80),'pistachio':(376,180,77),'banoffee':(371,203,77),'cotton':(376,208,78),'ube':(376,199,77),'blackout':(383,195,77)}
fgs={'cherry':(40,540,205,10),'pistachio':(92,525,150,9),'banoffee':(98,560,140,9),'cotton':(50,555,170,10),'ube':(92,585,140,9),'blackout':(62,575,175,10)}
art={}
for s in slugs:
    a={}
    m=Image.open(R+f'{s}-main.png'); save(m,f'{s}-glass'); a['glass']=P[f'{s}-main']
    al=np.asarray(m)[...,3]
    rows=[(y,np.where(al[y]>128)[0]) for y in range(al.shape[0])]
    widths=[(y,xs.max()-xs.min() if len(xs) else 0) for y,xs in rows]
    ybody=int(al.shape[0]*0.6); xs=np.where(al[ybody]>128)[0]; cx=int((xs.min()+xs.max())/2)
    ytop=next(y for y,w in widths if w>110)
    side=170; box=(cx-side//2,ytop-30,cx+side//2,ytop-30+side)
    th=m.crop(box).resize((112,112),Image.LANCZOS); save(th,f'{s}-thumb',90)
    a['glassCx']=P[f'{s}-main'][0]+cx
    sc=Image.open(R+f'{s}-cscoop.png'); save(sc,f'{s}-scoop')
    cxs,cys,w=scoops[s]; h=round(w*sc.height/sc.width); a['scoop']=[cxs-w//2,cys-h//2,w,h]
    for k in 'abc':
        key=f'{s}-{k}'
        if s=='blackout' and k=='b':
            im=Image.open(R+'blackout-b.png'); x,y,w,h=P2['blackout-b']; a[k]=[x,y+184,w,h]
        else:
            im=Image.open(R+key+'.png'); a[k]=P[key]
        save(im,f'{s}-{k}')
    t=Image.open(R+f'{s}-tile.png'); save(t,f'{s}-tile'); a['tile']=[t.width,t.height]
    x,y,w,blur=fgs[s]; scale=w/t.width; tw,thh=int(t.width*scale),int(t.height*scale)
    pad=blur*3; c=Image.new('RGBA',(tw+2*pad,thh+2*pad),(0,0,0,0)); c.paste(t.resize((tw,thh),Image.LANCZOS),(pad,pad))
    # blur premultiplied to avoid dark fringes
    arr=np.asarray(c).astype(np.float32); pm=arr.copy(); pm[...,:3]*=arr[...,3:4]/255
    pmb=np.asarray(Image.fromarray(pm.astype(np.uint8),'RGBA').filter(ImageFilter.GaussianBlur(blur))).astype(np.float32)
    al2=np.maximum(pmb[...,3:4],1); out=pmb.copy(); out[...,:3]=np.clip(pmb[...,:3]*255/al2,0,255)
    save(Image.fromarray(out.astype(np.uint8),'RGBA'),f'{s}-fg',80); a['fg']=[x-pad,y-pad,tw+2*pad,thh+2*pad]
    ci=Image.open(R+(f'{s}-a.png' if s=='ube' else f'{s}-citem.png')); save(ci,f'{s}-card-item'); a['cardItem']=[ci.width,ci.height]
    a['scoopSize']=[sc.width,sc.height]
    art[s]=a
# empty glass: shown with mix-blend-mode: screen on the dark footer, so crush the near-black background to pure black
g=np.asarray(Image.open('/home/claude/ref/stills/0480.png').convert('RGB').crop((596,308,792,676))).astype(np.float32)
g=np.clip((g-20)*1.12,0,255).astype(np.uint8); Image.fromarray(g).save(O+'empty-glass.webp','WEBP',quality=90)
art['emptyGlass']=[196,368]
json.dump(art,open('/home/claude/Churn-3D/src/data/art-placements.json','w'),indent=1)
print('ok')
for s in slugs:
    g=Image.open(R+f'{s}-cglass.png'); save(g,f'{s}-card-glass'); art[s]['cardGlass']=[g.width,g.height]
json.dump(art,open('/home/claude/Churn-3D/src/data/art-placements.json','w'),indent=1)
print('card glasses', {s:art[s]['cardGlass'] for s in slugs})
