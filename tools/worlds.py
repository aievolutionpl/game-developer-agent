"""Build the world cards and the animated showcase. Needs Pillow and numpy.

python tools/worlds.py FOLDER_WITH_SOURCE_PNGS
"""
import io
from pathlib import Path
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

IMAGES = Path(__file__).resolve().parents[1] / "docs" / "images"
# name, particle colour, drift per second in pixels, count, zoom centre, vertical crop from 0 top to 1 bottom
WORLDS = [
    ("duel", (255, 190, 110), (26, -70), 46, (0.5, 0.2), 0.0),
    ("explore", (255, 238, 190), (34, -8), 34, (0.55, 0.4), 0.46),
    ("race", (170, 215, 255), (-210, 300), 90, (0.45, 0.55), 0.5),
    ("station", (255, 226, 190), (-22, 9), 40, (0.5, 0.5), 0.46),
    ("stealth", (235, 243, 255), (-46, 88), 110, (0.55, 0.5), 0.46),
    ("strategy", (255, 226, 150), (20, -20), 34, (0.5, 0.3), 0.12),
]
SIZE, FPS, HOLD, FADE = (800, 366), 10, 21, 6


def crop(image, ratio, bias):
    height = round(image.width / ratio)
    top = round((image.height - height) * bias)
    return image.crop((0, top, image.width, top + height))


def scene(source, colour, drift, count, centre, bias, seed):
    """One slow push in with particles that wrap around the frame."""
    rng = np.random.default_rng(seed)
    dots = rng.random((count, 4))
    wide = crop(source, SIZE[0] / SIZE[1], bias)
    for i in range(HOLD + FADE):
        zoom = 1 + 0.085 * i / (HOLD + FADE)
        w, h = wide.width / zoom, wide.height / zoom
        left, top = (wide.width - w) * centre[0], (wide.height - h) * centre[1]
        frame = wide.resize(SIZE, Image.LANCZOS, box=(left, top, left + w, top + h)).convert("RGBA")
        layer = Image.new("RGBA", SIZE)
        pen = ImageDraw.Draw(layer)
        for x, y, depth, phase in dots:
            speed = 0.35 + depth
            px = (x * SIZE[0] + drift[0] * speed * i / FPS) % SIZE[0]
            py = (y * SIZE[1] + drift[1] * speed * i / FPS) % SIZE[1]
            alpha = int((70 + 150 * depth) * (0.65 + 0.35 * np.sin(i / 3 + phase * 6)))
            if abs(drift[1]) > 200:  # rain leaves streaks
                pen.line([px, py, px + drift[0] * 0.05, py + drift[1] * 0.05], fill=(*colour, alpha // 3), width=1)
            else:
                r = 0.8 + 1.7 * depth
                pen.ellipse([px - r, py - r, px + r, py + r], fill=(*colour, alpha))
        frame.alpha_composite(layer.filter(ImageFilter.GaussianBlur(2)))
        frame.alpha_composite(layer)
        yield frame.convert("RGB")


def main(folder):
    clips = []
    for i, (name, *look) in enumerate(WORLDS):
        source = Image.open(Path(folder) / f"{name}.png").convert("RGB")
        crop(source, 16 / 9, look[-1]).resize((960, 540), Image.LANCZOS).save(IMAGES / f"world-{name}.webp", quality=82, method=6)
        clips.append(list(scene(source, *look, seed=i)))
    frames = []
    for i, clip in enumerate(clips):
        after = clips[(i + 1) % len(clips)]
        # The next clip starts moving during the fade, so its first frames are skipped here.
        frames += clip[FADE:HOLD]
        frames += [Image.blend(clip[HOLD + k], after[k], (k + 1) / (FADE + 1)) for k in range(FADE)]
    out = io.BytesIO()
    frames[0].save(out, "WEBP", save_all=True, append_images=frames[1:], duration=round(1000 / FPS), loop=0, quality=36, method=4)
    (IMAGES / "worlds.webp").write_bytes(out.getvalue())
    print(len(frames), "frames", len(out.getvalue()) // 1024, "KB")


main(sys.argv[1])
