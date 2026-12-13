import json, sys, os, gc, numpy as np
from PIL import Image
from rembg import remove, new_session
cfg = json.load(open(sys.argv[1])); outdir = sys.argv[2]; model=sys.argv[3]
os.makedirs(outdir+'/masks',exist_ok=True)
s = new_session({'bi':'birefnet-general','isn':'isnet-general-use'}[model])
only=sys.argv[4] if len(sys.argv)>4 else None
for name, spec in cfg.items():
    if only and name!=only: continue
    if model not in spec.get('models',['bi']): continue
    p=f"{outdir}/masks/{name}.{model}.png"
    if os.path.exists(p): continue
    im = Image.open(spec['src']).convert('RGB').crop(tuple(spec['box']))
    remove(im, session=s, only_mask=True).save(p); print(name, model, flush=True); gc.collect()
