"""Record the README animations from the real demo. Needs playwright and Pillow.

python tools/capture.py            all clips
python tools/capture.py play       one clip: play, coyote, buffer, variable or dedupe
"""
import base64
from concurrent.futures import ThreadPoolExecutor
import functools
import http.server
import io
from pathlib import Path
import subprocess
import sys
import threading

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "docs" / "images"
LABS = ["coyote", "buffer", "variable", "dedupe"]
MS = 50  # 20 frames per second


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".mjs": "text/javascript"}

    def log_message(self, *args):
        pass


def browser(p):
    for channel in (None, "chrome", "msedge"):
        try:
            return p.chromium.launch(channel=channel)
        except Exception as error:
            last = error
    raise last


def record(clip):
    from PIL import Image
    from playwright.sync_api import sync_playwright

    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=str(ROOT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    width = 880 if clip == "play" else 560
    grab = """([n, ms, width]) => {
      __game.frame(0); // draw once so the canvas has its final size
      const source = document.querySelector('#c'), small = document.createElement('canvas');
      small.width = width; small.height = Math.round(source.height * width / source.width);
      const ctx = small.getContext('2d'); ctx.imageSmoothingQuality = 'high';
      return Array.from({ length: n }, () => {
        __game.frame(ms); ctx.drawImage(source, 0, 0, small.width, small.height);
        return [small.toDataURL('image/jpeg', 0.94), __game.state()];
      });
    }"""
    frames, times = [], []
    with sync_playwright() as p:
        page = browser(p).new_page()
        for attempt in range(4):  # Python's file server on Windows sometimes resets a connection
            page.goto(f"http://127.0.0.1:{server.server_port}/demo/?capture&lang=en")
            try:
                page.wait_for_function("window.__game", timeout=3000)
                break
            except Exception:
                if attempt == 3:
                    raise
        page.evaluate("c => c === 'play' ? __game.autoplay('high') : __game.lab(c)", clip)
        tail = None
        while tail is None or tail > 0:
            for url, state in page.evaluate(grab, [20, MS, width]):
                frames.append(Image.open(io.BytesIO(base64.b64decode(url.split(",", 1)[1]))).convert("RGB"))
                times.append(MS)
                if tail is not None:
                    tail -= 1
                elif state.get("status") == "won" or state.get("done"):
                    tail = 20 if clip == "play" else 4
                if tail == 0:
                    break
            if len(frames) > 900:
                raise SystemExit(f"{clip}: never finished")
    if clip != "play" and state["passed"] != [False, True]:
        raise SystemExit(f"{clip}: expected OFF to fail and ON to pass, got {state['passed']}")
    times[-1] = 1400
    name = OUT / ("play.webp" if clip == "play" else f"lab-{clip}.webp")
    done = io.BytesIO()  # encode first, so a failure cannot leave an empty file behind
    frames[0].save(done, "WEBP", save_all=True, append_images=frames[1:], duration=times, loop=0, quality=62, method=3)
    name.write_bytes(done.getvalue())
    if clip == "play":
        frames[len(frames) * 5 // 9].save(OUT / "play-still.webp", quality=84)
    else:
        frames[-1].save(OUT / f"lab-{clip}-still.webp", quality=84)
    print(f"{name.name}: {len(frames)} frames, {name.stat().st_size // 1024} KB", flush=True)


if __name__ == "__main__":
    if len(sys.argv) > 1:
        record(sys.argv[1])
    else:
        # Three browsers at a time. More of them starve each other and time out.
        with ThreadPoolExecutor(3) as pool:
            codes = pool.map(lambda clip: subprocess.call([sys.executable, __file__, clip]), ["play", *LABS])
            sys.exit(max(codes))
