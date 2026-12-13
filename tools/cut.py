import sys, numpy as np
from PIL import Image
from rembg import remove, new_session
model, src, box, out = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
x0,y0,x1,y1 = map(int, box.split(','))
im = Image.open(src).convert('RGB').crop((x0,y0,x1,y1))
s = new_session(model)
res = remove(im, session=s, post_process_mask=True)
res.save(out)
