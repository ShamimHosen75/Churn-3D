import json, sys, numpy as np
from PIL import Image
cfg = json.load(open(sys.argv[1])); outdir = sys.argv[2]; placed={}
for name, spec in cfg.items():
    im = np.array(Image.open(spec['src']).convert('RGB').crop(tuple(spec['box'])))
    a = np.maximum.reduce([np.array(Image.open(f"{outdir}/masks/{name}.{m}.png").convert('L')) for m in spec.get('models',['bi'])])
    rgba = np.dstack([im,a]); x0,y0=spec['box'][:2]
    for b in spec.get('erase', []):
        rgba[max(0,b[1]-y0):max(0,b[3]-y0), max(0,b[0]-x0):max(0,b[2]-x0), 3] = 0
    a=rgba[...,3]; ys,xs=np.where(a>8)
    if len(xs):
        bx0,by0,bx1,by1=max(0,xs.min()-2),max(0,ys.min()-2),min(a.shape[1],xs.max()+3),min(a.shape[0],ys.max()+3)
        rgba=rgba[by0:by1,bx0:bx1]; placed[name]=[x0+int(bx0),y0+int(by0),int(bx1-bx0),int(by1-by0)]
    Image.fromarray(rgba,'RGBA').save(f"{outdir}/{name}.png")
json.dump(placed,open(f"{outdir}/placements.json",'w'),indent=1)
