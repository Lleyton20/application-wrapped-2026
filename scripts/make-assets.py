#!/usr/bin/env python3
"""Generate OG image (1200x630), favicon and PWA icons for Application Wrapped.
Run: python3 scripts/make-assets.py  (needs Pillow)"""
import math, random
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
PUB = ROOT / "public"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
GREEN, BLUE, PURPLE, AMBER, PINK, INK, WHITE = "#00dc82", "#0aa6ff", "#7c3aed", "#ffb020", "#ff4ecd", "#0b1020", "#ffffff"
COLORS = [GREEN, BLUE, PURPLE, AMBER, PINK]

def font(size, bold=True):
    return ImageFont.truetype(BOLD if bold else REG, size)

def gradient(w, h):
    img = Image.new("RGB", (w, h), INK)
    px = img.load()
    stops = [(11,16,32), (46,16,101), (8,47,73)]
    for y in range(h):
        t = y / max(h-1, 1)
        a, b = (stops[0], stops[1]) if t < .55 else (stops[1], stops[2])
        u = t/.55 if t < .55 else (t-.55)/.45
        c = tuple(int(a[i] + (b[i]-a[i])*u) for i in range(3))
        for x in range(w):
            px[x, y] = c
    return img

def blob(img, cx, cy, r, color):
    overlay = Image.new("RGBA", img.size, (0,0,0,0))
    d = ImageDraw.Draw(overlay)
    rgb = tuple(int(color[i:i+2], 16) for i in (1,3,5))
    for i in range(24, 0, -1):
        alpha = int(90 * (1 - i/24))
        rr = r * i/24
        d.ellipse([cx-rr, cy-rr, cx+rr, cy+rr], fill=rgb + (alpha,))
    img.paste(Image.alpha_composite(img.convert("RGBA"), overlay).convert("RGB"), (0,0))

def confetti(d, w, h, seed=7, n=140):
    rnd = random.Random(seed)
    for _ in range(n):
        x, y, s = rnd.uniform(0,w), rnd.uniform(0,h), rnd.uniform(5,15)
        c, a = rnd.choice(COLORS), rnd.uniform(0, math.pi)
        pts = [(x+math.cos(a)*s, y+math.sin(a)*s), (x-math.sin(a)*s*.4, y+math.cos(a)*s*.4),
               (x-math.cos(a)*s, y-math.sin(a)*s), (x+math.sin(a)*s*.4, y-math.cos(a)*s*.4)]
        d.polygon(pts, fill=c)

def sticker(d, xy, text, fill, angle=-4, size=34):
    f = font(size)
    tw = d.textlength(text, font=f)
    pad_x, pad_y = 26, 14
    w, h = int(tw + pad_x*2), size + pad_y*2
    layer = Image.new("RGBA", (w+16, h+16), (0,0,0,0))
    ld = ImageDraw.Draw(layer)
    ld.rounded_rectangle([8,8,w+8,h+8], radius=h//2, fill=fill, outline=INK, width=5)
    ld.text((8+pad_x, 8+pad_y-2), text, font=f, fill=INK)
    layer = layer.rotate(angle, expand=True, resample=Image.BICUBIC)
    return layer, xy

def og_image():
    W, H = 1200, 630
    img = gradient(W, H)
    blob(img, 120, 90, 320, GREEN); blob(img, 1080, 120, 340, PURPLE)
    blob(img, 1020, 560, 300, PINK); blob(img, 90, 580, 280, BLUE)
    d = ImageDraw.Draw(img)
    confetti(d, W, H)
    d.text((70, 58), "APPLICATION WRAPPED 2026", font=font(34), fill=GREEN)
    d.text((66, 118), "YOUR JOB", font=font(128), fill=WHITE)
    d.text((66, 248), "SEARCH,", font=font(128), fill=WHITE)
    # outlined WRAPPED.
    d.text((66, 378), "WRAPPED.", font=font(128), fill=INK, stroke_width=4, stroke_fill=GREEN)
    d.text((70, 540), "63 apps · 4 tracks · 1 archetype · AI roast · 2027 prediction", font=font(32, False), fill=WHITE)
    for layer, xy in [sticker(d, (735, 92), "63 APPS · 1 DAY", AMBER, -5),
                      sticker(d, (705, 190), "THE VOLUME SNIPER", GREEN, 3),
                      sticker(d, (745, 288), "AI ROAST INSIDE", PINK, -3)]:
        img.paste(layer, xy, layer)
    img.save(PUB / "og-image.png")
    print("og-image.png", img.size)

def icon(size, path, maskable=False):
    img = gradient(size, size)
    blob(img, size*.15, size*.1, size*.55, GREEN)
    blob(img, size*.9, size*.9, size*.55, PURPLE)
    d = ImageDraw.Draw(img)
    confetti(d, size, size, seed=size, n=size//6)
    # Gift box: body, lid, ribbon — drawn, no emoji font needed.
    m = size * (.30 if maskable else .22)
    x0, y0, x1, y1 = m, size*.42, size-m, size*.82
    d.rounded_rectangle([x0, y0, x1, y1], radius=size*.05, fill=GREEN, outline=INK, width=max(3, size//64))
    d.rounded_rectangle([x0-size*.05, size*.32, x1+size*.05, size*.45], radius=size*.04, fill=AMBER, outline=INK, width=max(3, size//64))
    d.rectangle([size*.465, size*.32, size*.535, size*.82], fill=PINK, outline=INK, width=max(2, size//96))
    for cx in (size*.40, size*.60):  # bow loops
        d.ellipse([cx-size*.11, size*.16, cx+size*.11, size*.34], outline=PINK, width=max(4, size//36))
    img.save(path)
    print(path.name, img.size)

if __name__ == "__main__":
    og_image()
    icon(512, PUB / "icon-512.png")
    icon(512, PUB / "icon-maskable-512.png", maskable=True)
    icon(192, PUB / "icon-192.png")
    icon(180, PUB / "apple-touch-icon.png")
    fav = Image.open(PUB / "icon-192.png").resize((64, 64), Image.LANCZOS)
    fav.save(PUB / "favicon.ico", sizes=[(16,16), (32,32), (48,48), (64,64)])
    fav.resize((32,32), Image.LANCZOS).save(PUB / "favicon-32.png")
    print("favicon.ico + favicon-32.png")
