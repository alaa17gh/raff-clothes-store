"""raw/*.jpg (free Pexels photos) -> public/products/*.png with transparent background.
Pipeline: rembg (isnet) -> wipe hands/props -> morphological opening (drops thin rods, hanger wires, fingers)
-> keep largest blob -> crop.  Needs: pip install rembg onnxruntime pillow scipy"""
import glob, os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
from rembg import remove, new_session

PRE = {  # fractions of original (x0,y0,x1,y1) wiped before opening
    "c6786666": [(0.81, 0.30, 1.0, 0.45)],
    "d22441291": [(0, 0, 1, 0.27)],
    "g11674381": [(0.70, 0, 1, 0.5)],
    "g8148576": [(0, 0, 0.40, 0.22), (0.62, 0, 1, 0.22)],
}
POST = {
    "h10688062": [(0, 0.75, 1, 1), (0.775, 0, 1, 1), (0, 0.5, 0.2, 1)],  # fractions of cropped result wiped after cropping
    "p37704850": [(0, 0, 0.34, 0.15), (0.56, 0, 1, 0.15), (0, 0, 1, 0.065)],
}
POLY = {  # polygons (fractions of cropped result) wiped after cropping: hand resting on the shoulder
    "c6786666": [[(0.761, 0), (1, 0), (1, 0.125), (0.893, 0.125), (0.859, 0.0975), (0.761, 0.0775)]],
}
ROT = {"g11674381": 20}  # degrees CCW: garments photographed lying at an angle
LIGHTKILL = {"h10688062"}
OPEN = {"default": 41, "h5465837": 9, "h10919291": 13, "h8502477": 15, "i20197657": 21, "i15763948": 21, "h16266287": 11, "h36955843": 15, "h10688062": 15, "h16198425": 13}
s = new_session("isnet-general-use")
os.makedirs("public/products", exist_ok=True)

def erase(a, boxes):
    h, w = a.shape
    for x0, y0, x1, y1 in boxes:
        a[int(y0*h):int(y1*h), int(x0*w):int(x1*w)] = 0

for f in sorted(glob.glob("raw/*.jpg")):
    name = os.path.basename(f)[:-4]
    im = Image.open(f).convert("RGB")
    im.thumbnail((1000, 1400))
    out = remove(im, session=s)
    a = np.array(out.getchannel("A"))
    erase(a, PRE.get(name, []))
    if name in LIGHTKILL:  # white studio props around a dark bottle: drop near-white, low-saturation pixels
        rgb = np.array(out.convert("RGB")).astype(int)
        light = (rgb.min(2) > 120) & ((rgb.max(2) - rgb.min(2)) < 40)
        a = np.where(light, 0, a).astype(np.uint8)
    m = a > 40
    k = OPEN.get(name, OPEN["default"])
    opened = ndi.binary_opening(m, structure=np.ones((k, k)))
    lab, n = ndi.label(opened)
    if n:
        sizes = ndi.sum(opened, lab, range(1, n+1))
        opened = lab == (1 + int(np.argmax(sizes)))
    keep = ndi.binary_dilation(opened, iterations=k//2+2) & (a > 8)   # restore soft edges
    a2 = np.where(keep, a, 0).astype(np.uint8)
    out.putalpha(Image.fromarray(a2))
    out = out.crop(Image.fromarray(a2).point(lambda v: 255 if v > 20 else 0).getbbox())
    if name in POLY:
        from PIL import ImageDraw
        al = out.getchannel("A"); dr = ImageDraw.Draw(al)
        for poly in POLY[name]:
            dr.polygon([(x*out.width, y*out.height) for x, y in poly], fill=0)
        out.putalpha(al)
    if name == "c6786666":  # a hand rests on the shoulder: redraw a clean shoulder line in fabric colour
        from PIL import ImageDraw
        arr = np.array(out).astype(int); H, W = arr.shape[:2]
        fabric = arr[int(0.35*H):int(0.45*H), int(0.4*W):int(0.6*W), :3].reshape(-1, 3).mean(0)
        poly = [(0.757, 0.081), (0.820, 0.094), (0.861, 0.115), (0.890, 0.144), (0.905, 0.188), (0.909, 0.215), (0.757, 0.215), (0.757, 0.081)]
        m = Image.new("L", (W, H), 0); ImageDraw.Draw(m).polygon([(x*W, y*H) for x, y in poly], fill=255)
        m = np.array(m.filter(ImageFilter.GaussianBlur(1.2))) / 255.0
        x0, y0 = int(0.757*W), int(0.0*H); x1, y1 = W, int(0.215*H)
        sub = arr[y0:y1, x0:x1]; mm = m[y0:y1, x0:x1]
        skin = (sub[..., 0] - sub[..., 2] > 80) | (sub[..., 3] < 128)
        skin = ndi.binary_dilation(skin, iterations=3)
        inside = mm > 0.5
        sub[inside & skin, :3] = fabric
        sub[..., 3] = np.where(inside, 255, np.where(mm > 0, (mm * 255), 0)).astype(int)
        arr[y0:y1, x0:x1] = sub; out = Image.fromarray(arr.astype(np.uint8))
    if name in POST:
        arr = np.array(out); al = arr[..., 3].copy(); erase(al, POST[name]); arr[..., 3] = al
        out = Image.fromarray(arr)
        out = out.crop(out.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox())
    if name in ROT:
        out = out.rotate(ROT[name], expand=True, resample=Image.BICUBIC)
        out = out.crop(out.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox())
    out.thumbnail((800, 1000))
    out.save(f"public/products/{name}.png", optimize=True)
    print(name, out.size, flush=True)
