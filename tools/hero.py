"""Animate docs/images/banner.webp into hero.webp. Needs Pillow and numpy."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

IMAGES = Path(__file__).resolve().parents[1] / "docs" / "images"
FRAMES, MS, WIDTH = 60, 60, 1280
TAU = 2 * np.pi

source = Image.open(IMAGES / "banner.webp").convert("RGB")
scale = WIDTH / source.width
size = (WIDTH, round(source.height * scale))
art = np.asarray(source).astype(np.float32)
S = lambda *v: [round(n * scale) for n in v]

# Cut the robot out. The backdrop behind it is one flat navy tone.
x0, y0, x1, y1 = 1330, 105, 1650, 408
patch = art[y0:y1, x0:x1]
night = np.median(art[60:110, 1420:1650].reshape(-1, 3), axis=0)
distance = np.abs(patch - night).max(axis=2)
alpha = np.clip((distance - 14) / 26, 0, 1)
alpha[250:, :22] = 0  # sparks and the ledge stay on the background
py, px = np.mgrid[y0:y1, x0:x1]
alpha[(px > 1500) & (py > 382 - (px - 1530) * 0.32)] = 0  # the right platform stays too
sprite = Image.fromarray(np.dstack([patch, alpha * 255]).astype(np.uint8), "RGBA")
base = art.copy()
base[y0:y1, x0:x1] = patch * (1 - alpha[..., None]) + night * alpha[..., None]
base_img = Image.fromarray(base.astype(np.uint8)).resize(size, Image.LANCZOS)
sprite = sprite.resize(S(sprite.width, sprite.height), Image.LANCZOS)
base = np.asarray(base_img).astype(np.float32)

yy, xx = np.mgrid[0:size[1], 0:size[0]].astype(np.float32)
r, g, b = base[..., 0], base[..., 1], base[..., 2]
right = xx > 1540 * scale
lime = np.clip((g - b - 60) / 90, 0, 1) * np.clip((g - r + 40) / 60, 0, 1) * right
wire = np.clip((np.minimum(g, b) - r - 40) / 90, 0, 1) * right
title = np.clip((np.maximum(r, g) - 150) / 60, 0, 1) * (xx < 990 * scale)
lamp = np.exp(-(((xx - 1255 * scale) / (170 * scale)) ** 2 + ((yy - 150 * scale) / (120 * scale)) ** 2))

rng = np.random.default_rng(4)
sparks = [(rng.uniform(-1.9, 1.2), rng.uniform(110, 330), rng.random(), rng.uniform(2, 5)) for _ in range(44)]
frames = []
for i in range(FRAMES):
    t = i / FRAMES
    out = base.copy()
    out += lime[..., None] * np.array([40, 60, 8]) * np.sin(TAU * t * 2)
    band = np.exp(-((((yy / size[1] + xx / size[0] * 0.5) - 1.5 + (t * 2 % 1) * 1.6) / 0.07) ** 2))
    out += (wire * band)[..., None] * np.array([190, 160, 120])
    shine = np.exp(-(((xx - yy * 0.4) / size[0] - (-0.15 + 0.85 * min(1, t * 2.2))) / 0.022) ** 2)
    out += (title * shine)[..., None] * np.array([90, 80, 120])
    flicker = 1 if i % 20 not in (11, 13) else 0.35
    out += (lamp * (0.10 + 0.05 * np.sin(TAU * t * 3)) * flicker)[..., None] * np.array([255, 170, 70])
    frame = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).convert("RGBA")

    light = Image.new("RGBA", size)
    pen = ImageDraw.Draw(light)
    for angle, speed, phase, radius in sparks:
        life = (t * 3 + phase) % 1
        px = (1312 + np.cos(angle) * speed * life) * scale
        py = (398 + np.sin(angle) * speed * life + 170 * life * life) * scale
        k, rad = (1 - life) ** 1.4, radius * scale * (1.3 - life * 0.6)
        pen.line([px, py, px - np.cos(angle) * 9 * k, py - np.sin(angle) * 9 * k], fill=(255, int(150 + 90 * k), int(60 + 110 * k), int(255 * k)), width=max(1, round(rad)))
    frame.alpha_composite(light.filter(ImageFilter.GaussianBlur(5)))
    frame.alpha_composite(light)

    hop = np.sin(TAU * t)
    pose = sprite.rotate(-3.2 * np.cos(TAU * t), Image.BICUBIC, expand=False)
    frame.alpha_composite(pose, (round((x0 + 22 * np.cos(TAU * t)) * scale), max(0, round((y0 - 8 - 20 * hop) * scale))))
    frames.append(frame.convert("RGB"))

frames[0].save(IMAGES / "hero.webp", save_all=True, append_images=frames[1:], duration=MS, loop=0, quality=66, method=3)
print("hero.webp", (IMAGES / "hero.webp").stat().st_size // 1024, "KB")
