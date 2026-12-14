#!/usr/bin/env python3
"""Generate OG image (1200x630), favicon and PWA icons for Application Wrapped.
Mature premium palette: deep ink-navy, one emerald accent, off-white.
Run: python3 scripts/make-assets.py  (needs Pillow)"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
PUB = ROOT / "public"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
INK = (5, 11, 20)        # #050b14
NAVY = (12, 36, 56)      # #0c2438
ACCENT = (24, 201, 143)  # #18c98f emerald
SOFT = (99, 230, 190)    # #63e6be
DEEP = (11, 122, 92)     # #0b7a5c
PAPER = (245, 248, 247)  # #f5f8f7
MUTED = (159, 179, 188)  # #9fb3bc

def font(size, bold=True):
    return ImageFont.truetype(BOLD if bold else REG, size)

def lerp(a, b, u):
    return tuple(int(a[i] + (b[i] - a[i]) * u) for i in range(3))

def gradient(w, h):
    """Seamless diagonal: ink -> navy -> deep emerald, corner to corner."""
    img = Image.new("RGB", (w, h), INK)
    px = img.load()
    for y in range(h):
        for x in range(w):
            t = (x / max(w - 1, 1) * .55 + y / max(h - 1, 1) * .45)
            px[x, y] = lerp(INK, NAVY, t / .6) if t < .6 else lerp(NAVY, DEEP, (t - .6) / .4 * .55)
    return img

def glow(img, cx, cy, r, color, strength=70):
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    for i in range(28, 0, -1):
        alpha = int(strength * (1 - i / 28) ** 2)
        rr = r * i / 28
        d.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=color + (alpha,))
    img.paste(Image.alpha_composite(img.convert("RGBA"), overlay).convert("RGB"), (0, 0))

def og_image():
    W, H = 1200, 630
    img = gradient(W, H)
    glow(img, 1060, 60, 430, ACCENT, 64)
    glow(img, 60, 620, 360, DEEP, 50)
    d = ImageDraw.Draw(img)
    # hairline frame + accent rule
    d.rounded_rectangle([36, 36, W - 36, H - 36], radius=28, outline=(90, 115, 125), width=2)
    d.text((84, 78), "APPLICATION WRAPPED 2026", font=font(30), fill=SOFT)
    d.rectangle([86, 128, 190, 134], fill=ACCENT)
    d.text((80, 176), "Your job", font=font(104), fill=PAPER)
    d.text((80, 296), "search, ", font=font(104), fill=PAPER)
    w = d.textlength("search, ", font=font(104))
    d.text((80 + w, 296), "wrapped.", font=font(104), fill=ACCENT)
    d.text((84, 462), "63 applications · 4 tracks · 1 archetype", font=font(36, False), fill=PAPER)
    d.text((84, 516), "AI insights · 2027 prediction · Netlify Database + AI Gateway",
           font=font(28, False), fill=MUTED)
    img.save(PUB / "og-image.png")
    print("og-image.png", img.size)

def icon(size, path, maskable=False):
    img = gradient(size, size)
    glow(img, size * .85, size * .1, size * .6, ACCENT, 80)
    d = ImageDraw.Draw(img)
    # Minimal mark: rounded square outline + emerald dot grid (3x3), one lit.
    m = size * (.30 if maskable else .21)
    d.rounded_rectangle([m, m, size - m, size - m], radius=size * .09,
                        outline=PAPER, width=max(3, size // 42))
    inner = size - 2 * m
    for r in range(3):
        for c in range(3):
            cx = m + inner * (.28 + .22 * c)
            cy = m + inner * (.28 + .22 * r)
            rad = size * .035
            fill = ACCENT if (r, c) == (1, 1) else (245, 248, 247)
            if (r, c) != (1, 1):
                fill = tuple(int(v * .45) for v in PAPER)
            d.ellipse([cx - rad, cy - rad, cx + rad, cy + rad], fill=fill)
    img.save(path)
    print(path.name, img.size)

if __name__ == "__main__":
    og_image()
    icon(512, PUB / "icon-512.png")
    icon(512, PUB / "icon-maskable-512.png", maskable=True)
    icon(192, PUB / "icon-192.png")
    icon(180, PUB / "apple-touch-icon.png")
    fav = Image.open(PUB / "icon-192.png").resize((64, 64), Image.LANCZOS)
    fav.save(PUB / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])
    fav.resize((32, 32), Image.LANCZOS).save(PUB / "favicon-32.png")
    print("favicon.ico + favicon-32.png")
