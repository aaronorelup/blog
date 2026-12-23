# Near is white, far is black: depth.py <picture> <out.png>. Depth Anything V2 (small) runs on the CPU in seconds; the
# model (99 MB) is fetched once into ~/.cache/ao-depth.
import os
import sys
import urllib.request

import numpy as np
import onnxruntime as ort
from PIL import Image

URL = 'https://huggingface.co/onnx-community/depth-anything-v2-small/resolve/main/onnx/model.onnx'
model = os.path.expanduser('~/.cache/ao-depth/model.onnx')
if not os.path.exists(model):
    os.makedirs(os.path.dirname(model), exist_ok=True)
    urllib.request.urlretrieve(URL, model + '.part')
    os.replace(model + '.part', model)

picture = Image.open(sys.argv[1]).convert('RGB')
w = 14 * (74 if picture.width / picture.height > 1.9 else 56)
h = round(w * picture.height / picture.width / 14) * 14
x = np.asarray(picture.resize((w, h), Image.LANCZOS), dtype=np.float32) / 255
x = ((x - [.485, .456, .406]) / [.229, .224, .225]).astype(np.float32).transpose(2, 0, 1)[None]
session = ort.InferenceSession(model, providers=['CPUExecutionProvider'])
depth = session.run(None, {session.get_inputs()[0].name: x})[0][0]
lo, hi = np.percentile(depth, 1), np.percentile(depth, 99.5)
# The floor in front takes most of the range; the root gives the furniture some of it back.
depth = np.clip((depth - lo) / (hi - lo), 0, 1) ** .6
Image.fromarray((depth * 255).astype('uint8')).save(sys.argv[2])
