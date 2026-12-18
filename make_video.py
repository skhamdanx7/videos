import asyncio, io, math, re, subprocess, sys, wave, random, os, json
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import edge_tts
import imageio_ffmpeg

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()

W, H, FPS = 1080, 1920, 30
VOICE = "en-US-AndrewNeural"
DELAY = 0.30          # silence before voice starts
TAIL = 2.8            # hold after last word

SCRIPT = (
    "Ever wished you had an assistant that never sleeps, never forgets, "
    "and works at the speed of light? "
    "That's AI, and here's how it can work for you. "
    "One: it writes for you. Emails, reports, and posts, done in seconds. "
    "Two: it codes with you. Debugging, testing, building, while you focus on the ideas. "
    "Three: it organizes your chaos. Meetings summarized, data sorted, questions answered. "
    "And four: it learns your style, so every single task gets faster and smarter over time. "
    "So stop working harder, and start working smarter. "
    "The future isn't coming. It's already here."
)

BASE = "/workspace/ai-reel"
INTER = f"{BASE}/fonts/inter/InterVariable.ttf"
MONO = f"{BASE}/fonts/jbm/fonts/ttf/JetBrainsMono-Bold.ttf"
MONOR = f"{BASE}/fonts/jbm/fonts/ttf/JetBrainsMono-Regular.ttf"

BG = (9, 13, 24)
GRID = (24, 31, 48)
INK = (233, 238, 248)
DIM = (100, 116, 139)
CYAN = (34, 211, 238)
VIOLET = (139, 92, 246)
GREEN = (74, 222, 128)
AMBER = (251, 191, 36)
RED = (244, 63, 94)

_fonts = {}
def F(path, size, weight=None):
    key = (path, size, weight)
    if key not in _fonts:
        f = ImageFont.truetype(path, size)
        if weight is not None:
            try: f.set_variation_by_axes([weight])
            except Exception: pass
        _fonts[key] = f
    return _fonts[key]

def mix(c1, c2, t):
    return tuple(int(a + (b - a) * t) for a, b in zip(c1, c2))

def ease_out(t): t = min(max(t, 0.0), 1.0); return 1 - (1 - t) ** 3
def ease_io(t): t = min(max(t, 0.0), 1.0); return t * t * (3 - 2 * t)
def clamp(t, a=0.0, b=1.0): return min(max(t, a), b)

# ---------- background ----------
def build_bg():
    y = np.linspace(0, 1, H)[:, None]
    x = np.linspace(0, 1, W)[None, :]
    top = np.array([13, 18, 34]); bot = np.array([6, 9, 17])
    img = top[None, None, :] * (1 - y[..., None]) + bot[None, None, :] * y[..., None]
    def blob(cx, cy, r, col, strength):
        d2 = ((x - cx) * (W / H)) ** 2 + (y - cy) ** 2
        m = np.exp(-d2 / (2 * (r ** 2))) * strength
        return img + col[None, None, :] * m[..., None]
    img = blob(0.25, 0.18, 0.32, np.array([20, 80, 110]), 1.0)
    img = blob(0.85, 0.55, 0.38, np.array([60, 30, 110]), 0.9)
    img = blob(0.35, 0.92, 0.30, np.array([15, 70, 80]), 0.8)
    yy = np.arange(H)[:, None]; xx = np.arange(W)[None, :]
    for gx in range(0, W, 90):
        img += np.array([16, 22, 34]) * (np.abs(xx - gx) < 1).astype(float)[..., None]
    for gy in range(0, H, 90):
        img += np.array([16, 22, 34]) * (np.abs(yy - gy) < 1).astype(float)[..., None]
    r2 = ((x - 0.5) ** 2 + (y - 0.5) ** 2)
    vig = 1 - 0.55 * np.clip(r2 * 2.2, 0, 1)
    img *= vig[..., None]
    return Image.fromarray(np.clip(img, 0, 255).astype(np.uint8), "RGB")

BG_IMG = build_bg()

rng = random.Random(7)
PARTICLES = [(rng.uniform(0, W), rng.uniform(0, H), rng.uniform(14, 46), rng.uniform(1.5, 3.4),
              rng.choice([CYAN, VIOLET, (94, 234, 212)]), rng.uniform(0.25, 0.6)) for _ in range(26)]

# ---------- draw helpers ----------
def text_glow(img, xy, s, font, fill, glow, anchor="mm"):
    d = ImageDraw.Draw(img)
    bb = d.textbbox(xy, s, font=font, anchor=anchor)
    pad = 36
    cx0, cy0 = max(int(bb[0])-pad, 0), max(int(bb[1])-pad, 0)
    cx1, cy1 = min(int(bb[2])+pad, W), min(int(bb[3])+pad, H)
    layer = Image.new("RGBA", (cx1-cx0, cy1-cy0), (0, 0, 0, 0))
    ld = ImageDraw.Draw(layer)
    ox, oy = xy[0]-cx0, xy[1]-cy0
    ld.text((ox, oy), s, font=font, fill=glow+(255,), anchor=anchor)
    g1 = layer.filter(ImageFilter.GaussianBlur(16))
    img.paste(g1, (cx0, cy0), g1)
    g2 = layer.filter(ImageFilter.GaussianBlur(7))
    img.paste(g2, (cx0, cy0), g2)
    d.text(xy, s, font=font, fill=fill, anchor=anchor)

def chip(d, x, y, label, col, pad=22, size=34):
    f = F(INTER, size, 640)
    bb = d.textbbox((0, 0), label, font=f)
    tw, th = bb[2]-bb[0], bb[3]-bb[1]
    d.rounded_rectangle([x, y, x+tw+pad*2, y+th+pad*2+6], radius=18,
                        outline=mix(BG, col, 0.85), width=3, fill=mix(BG, col, 0.13))
    d.text((x+pad-bb[0], y+pad-bb[1]), label, font=f, fill=col)

def cursor_pos(x, y):
    return x, y

def draw_cursor(d, x, y, h, t, col=CYAN):
    if (t * 2.2) % 1.0 < 0.58:
        d.rectangle([x, y, x+6, y+h], fill=col)

KW = {"while","def","return","import","from","for","in","not","and","or","if","else","True","False","None","async","await"}
def code_tokens(line):
    out = []
    for tok in re.findall(r'("[^"]*"|\'[^\']*\'|#.*$|\w+|\s+|.)', line):
        if tok.startswith('#'):
            out.append((tok, DIM))
        elif tok.startswith(('"', "'")):
            out.append((tok, GREEN))
        elif tok in KW:
            out.append((tok, VIOLET))
        elif re.match(r'^\w+$', tok) and tok[0].isalpha() and not tok[0].isupper():
            out.append((tok, mix(CYAN, INK, 0.25)))
        else:
            out.append((tok, INK))
    return out

def draw_code(d, x, y, lines, frac, t, size=40, lh=58):
    f = F(MONOR, size)
    fb = F(MONO, size)
    n_total = sum(len(l) for l in lines)
    shown = int(n_total * clamp(frac))
    count = 0
    cx_pos, cy_pos = x, y
    for i, line in enumerate(lines):
        lx = x
        for tok, col in code_tokens(line):
            if count >= shown:
                draw_cursor(d, lx, y + i*lh + 4, lh - 12, t)
                return
            seg = tok if count + len(tok) <= shown else tok[:shown - count]
            fnt = fb if (tok.strip() and not tok[0].isspace() and tok.strip()[0].isalpha() and tok in KW) else f
            d.text((lx, y + i*lh), seg, font=fnt, fill=col, anchor="ls")
            lx += d.textlength(seg, font=fnt)
            count += len(tok)
        cx_pos, cy_pos = lx, y + i*lh
    draw_cursor(d, cx_pos, cy_pos + 4, lh - 12, t)

def code_window(img, d, title, x, y, w, h):
    d.rounded_rectangle([x, y, x+w, y+h], radius=26, fill=(13, 18, 32),
                        outline=(38, 48, 72), width=3)
    d.rounded_rectangle([x, y, x+w, y+64], radius=26, fill=(19, 26, 44))
    d.rectangle([x, y+40, x+w, y+64], fill=(19, 26, 44))
    for i, c in enumerate([(255, 95, 87), (254, 188, 46), (40, 200, 64)]):
        d.ellipse([x+28+i*44, y+22, x+48+i*44, y+42], fill=c)
    d.text((x+w/2, y+32), title, font=F(MONOR, 28), fill=DIM, anchor="mm")

# ---------- scene renderers ----------
def s_hook(img, d, p, t):
    x, y, w, h = 90, 560, W-180, 700
    code_window(img, d, "hire_assistant.ts", x, y, w, h)
    lines = [
        '> hire_assistant({',
        '    sleep:   false,',
        '    forget:  false,',
        '    speed:   "light",',
        '});',
        '// status: FOUND',
    ]
    draw_code(d, x+44, y+130, lines, p*1.15, t)
    f = F(INTER, 46, 600)
    if p > 0.06:
        a = ease_out((p-0.06)/0.25)
        d.text((W/2, y+h+110), "what if it worked for YOU?", font=f,
               fill=mix(BG, INK, a), anchor="mm")

def s_title(img, d, p, t):
    s = 1.0 + (1 - ease_out(p/0.35)) * 0.18
    fa = ease_out(p/0.3)
    f1 = F(INTER, 92, 800); f2 = F(INTER, 128, 900)
    d.text((W/2, 640), "HOW AI CAN", font=f1, fill=mix(BG, INK, fa), anchor="mm")
    if fa > 0.05:
        text_glow(img, (W/2, 790), "WORK FOR YOU", f2, mix(BG, (255,255,255), fa), CYAN)
    if p > 0.35:
        a = ease_out((p-0.35)/0.25)
        chip(d, W/2-190, 950, "// 4 ways · 45 seconds", mix(BG, CYAN, a))
    if p > 0.55:
        a = ease_out((p-0.55)/0.3)
        d.text((W/2, 1130), "01 write   02 code   03 organize   04 learn",
               font=F(INTER, 38, 600), fill=mix(BG, DIM, a), anchor="mm")

def num_ghost(d, n, alpha=0.10):
    d.text((W-60, 300), n, font=F(INTER, 480, 900),
           fill=mix(BG, (70, 90, 130), alpha), anchor="rm")

def s_write(img, d, p, t):
    num_ghost(d, "01")
    chip(d, 90, 380, "01 · WRITES", CYAN)
    items = ["Emails", "Reports", "Posts"]
    for i, it in enumerate(items):
        st = 0.10 + i*0.14
        if p > st:
            a = ease_out((p-st)/0.22)
            yy = 640 + i*140 - (1-a)*40
            d.text((100, yy), ">>", font=F(MONO, 56), fill=mix(BG, CYAN, a), anchor="lm")
            d.text((210, yy), it, font=F(INTER, 88, 800), fill=mix(BG, INK, a), anchor="lm")
    if p > 0.62:
        a = ease_out((p-0.62)/0.25)
        d.text((W/2, 1180), "done in seconds.", font=F(MONOR, 54),
               fill=mix(BG, GREEN, a), anchor="mm")

def s_code(img, d, p, t):
    num_ghost(d, "02")
    chip(d, 90, 380, "02 · CODES WITH YOU", VIOLET)
    x, y, w, h = 70, 540, W-140, 620
    code_window(img, d, "build.py", x, y, w, h)
    lines = [
        'while you.focus():',
        '    ai.debug(code)',
        '    ai.test(build)',
        '    ai.ship(v2)',
        '',
        '# you dream, it ships',
    ]
    draw_code(d, x+44, y+130, lines, p*1.2, t)
    if p > 0.72:
        a = ease_out((p-0.72)/0.22)
        d.text((W/2, y+h+130), "you stay in the ideas.", font=F(INTER, 52, 700),
               fill=mix(BG, INK, a), anchor="mm")

def s_organize(img, d, p, t):
    num_ghost(d, "03")
    chip(d, 90, 380, "03 · ORGANIZES", GREEN)
    items = ["Meetings -> summarized", "Data -> sorted", "Questions -> answered"]
    for i, it in enumerate(items):
        st = 0.10 + i*0.20
        done = p > st + 0.16
        a = ease_out((p-st)/0.20)
        yy = 640 + i*170
        box = [100, yy-38, 172, yy+34]
        d.rounded_rectangle(box, radius=16, outline=mix(BG, GREEN, a), width=4)
        if done:
            ca = ease_out((p-st-0.16)/0.12)
            d.line([116, yy+2, 132, yy+18], fill=mix(BG, GREEN, ca), width=6)
            d.line([132, yy+18, 160, yy-16], fill=mix(BG, GREEN, ca), width=6)
        d.text((210, yy), it, font=F(INTER, 60, 700),
               fill=mix(BG, INK if done else DIM, a), anchor="lm")

def s_learn(img, d, p, t):
    num_ghost(d, "04")
    chip(d, 90, 380, "04 · LEARNS YOU", AMBER)
    d.text((W/2, 560), "every task gets faster", font=F(INTER, 58, 700),
           fill=mix(BG, INK, ease_out(p/0.25)), anchor="mm")
    bx, bw, by, bh = 120, 150, 1400, 420
    heights = [0.30, 0.45, 0.60, 0.78, 0.97]
    cols = [DIM, mix(BG, CYAN, 0.5), CYAN, VIOLET, (255,255,255)]
    for i, hh in enumerate(heights):
        st = 0.15 + i*0.10
        a = ease_out((p-st)/0.25)
        hgt = bh*hh*a
        x0 = bx + i*(bw+36)
        d.rounded_rectangle([x0, by-hgt, x0+bw, by], radius=14, fill=mix(BG, cols[i], 0.9))
        d.text((x0+bw/2, by+56), f"v{i+1}", font=F(MONOR, 34), fill=DIM, anchor="mm")
    d.line([100, by+2, W-100, by+2], fill=(40, 50, 74), width=3)
    if p > 0.7:
        a = ease_out((p-0.7)/0.2)
        d.text((W/2, 1620), "smarter over time.", font=F(INTER, 48, 700),
               fill=mix(BG, AMBER, a), anchor="mm")

def s_cta(img, d, p, t):
    if p < 0.42:
        a = ease_out(p/0.18)
        d.text((W/2, 760), "STOP working", font=F(INTER, 100, 900),
               fill=mix(BG, DIM, a*0.9), anchor="mm")
        d.text((W/2, 890), "harder.", font=F(INTER, 100, 900),
               fill=mix(BG, (120, 60, 80), a), anchor="mm")
    else:
        a = ease_out((p-0.42)/0.15)
        if a > 0.05:
            text_glow(img, (W/2, 760), "START working", F(INTER, 100, 900), mix(BG, INK, a), CYAN)
            text_glow(img, (W/2, 890), "smarter.", F(INTER, 100, 900), mix(BG, (255,255,255), a), VIOLET)
    if p > 0.62:
        a = ease_out((p-0.62)/0.2)
        d.text((W/2, 1100), "> the future is already here", font=F(MONOR, 52),
               fill=mix(BG, GREEN, a), anchor="mm")
        bb = d.textbbox((W/2, 1100), "> the future is already here", font=F(MONOR, 52), anchor="mm")
        if a > 0.9:
            draw_cursor(d, bb[2]+18, bb[1], 52, t)
    if p > 0.85:
        a = ease_out((p-0.85)/0.15)
        d.text((W/2, 1260), "follow for more", font=F(INTER, 40, 600),
               fill=mix(BG, DIM, a), anchor="mm")

SCENES = [
    ("Ever",   s_hook),
    ("That's", s_title),
    ("One",    s_write),
    ("Two",    s_code),
    ("Three",  s_organize),
    ("And",    s_learn),
    ("So",     s_cta),
]

# ---------- chrome ----------
def chrome(img, d, si, t, total):
    for (x0, y0, sp, r, col, br) in PARTICLES:
        yy = (y0 - t*sp) % (H + 80) - 40
        d.ellipse([x0-r, yy-r, x0+r, yy+r], fill=mix(BG, col, br*0.5))
    if (t * 1.6) % 1.0 < 0.7:
        d.ellipse([78, 92, 100, 114], fill=RED)
    d.text((118, 103), "AI · FOR YOU", font=F(MONO, 30), fill=DIM, anchor="lm")
    d.text((W-80, 103), f"{int(t//60):02d}:{int(t%60):02d}", font=F(MONO, 30),
           fill=DIM, anchor="rm")
    pw = int((W-160) * clamp(t/total))
    d.rounded_rectangle([80, H-56, W-80, H-40], radius=8, fill=(24, 32, 50))
    if pw > 8:
        d.rounded_rectangle([80, H-56, 80+pw, H-40], radius=8, fill=CYAN)

# ---------- voice ----------
async def gen_voice():
    for attempt in range(4):
        try:
            com = edge_tts.Communicate(SCRIPT, VOICE, rate="-8%", boundary="WordBoundary")
            audio = bytearray(); words = []
            async for ch in com.stream():
                if ch["type"] == "audio":
                    audio.extend(ch["data"])
                elif ch["type"] == "WordBoundary":
                    words.append((ch["offset"]/1e7, ch["duration"]/1e7, ch["text"]))
            with open(f"{BASE}/voice.mp3", "wb") as f:
                f.write(bytes(audio))
            return words
        except Exception as e:
            print(f"tts attempt {attempt+1} failed: {e}", flush=True)
            await asyncio.sleep(3)
    raise RuntimeError("TTS failed after retries")

def scene_times(words):
    total = words[-1][0] + words[-1][1] + TAIL
    starts = [None]*len(SCENES)
    si = 0
    for off, dur, txt in words:
        if si >= len(SCENES): break
        tok = txt.strip().strip('",.!?;:\u2014\u2019')
        if tok == SCENES[si][0]:
            starts[si] = off + DELAY
            si += 1
    starts[0] = starts[0] if starts[0] is not None else 0.0
    for i in range(1, len(SCENES)):
        if starts[i] is None:
            starts[i] = starts[i-1] + 0.1
    return starts, total

def build_pad(total):
    sr = 44100
    n = int((total + 0.5) * sr)
    t = np.arange(n) / sr
    lfo = lambda f, ph: 0.5 + 0.5*np.sin(2*np.pi*f*t + ph)
    sig = (np.sin(2*np.pi*110*t) * lfo(0.05, 0) * 0.5 +
           np.sin(2*np.pi*164.81*t) * lfo(0.043, 1.7) * 0.35 +
           np.sin(2*np.pi*220*t) * lfo(0.06, 3.1) * 0.22 +
           np.sin(2*np.pi*55*t) * 0.4)
    sig *= 0.10
    fade_in = int(1.5*sr); fade_out = int(2.5*sr)
    sig[:fade_in] *= np.linspace(0, 1, fade_in)
    sig[-fade_out:] *= np.linspace(1, 0, fade_out)
    pcm = (np.clip(sig, -1, 1) * 32767).astype(np.int16)
    with wave.open(f"{BASE}/pad.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes(pcm.tobytes())

# ---------- render ----------
def main():
    if os.path.exists(f"{BASE}/words.json"):
        words = [tuple(w) for w in json.load(open(f"{BASE}/words.json"))]
        print("using cached voice cues", flush=True)
    else:
        print("generating voiceover...", flush=True)
        words = asyncio.run(gen_voice())
        json.dump(words, open(f"{BASE}/words.json", "w"))
    print(f"voice: {len(words)} word cues, {words[-1][0]+words[-1][1]:.1f}s speech", flush=True)
    starts, total = scene_times(words)
    build_pad(total)
    n_frames = int(total * FPS)
    print(f"total {total:.1f}s -> {n_frames} frames", flush=True)

    ff = subprocess.Popen([
        FFMPEG, "-y",
        "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "pipe:0",
        "-i", f"{BASE}/voice.mp3", "-i", f"{BASE}/pad.wav",
        "-filter_complex",
        f"[1:a]adelay={int(DELAY*1000)}|{int(DELAY*1000)}[v];"
        f"[2:a]volume=0.9[p];[v][p]amix=inputs=2:duration=longest:normalize=0,"
        f"afade=t=out:st={total-1.0:.2f}:d=1.0[a]",
        "-map", "0:v", "-map", "[a]",
        "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "160k", "-t", f"{total:.2f}",
        "-movflags", "+faststart", f"{BASE}/ai_reel.mp4",
    ], stdin=subprocess.PIPE, stderr=subprocess.DEVNULL)

    for fi in range(n_frames):
        t = fi / FPS
        si = len(SCENES) - 1
        for i in range(len(SCENES) - 1):
            if t < starts[i+1]:
                si = i; break
        if t < starts[0] - 0.001:
            si = 0
        d0 = starts[si]; d1 = starts[si+1] if si+1 < len(SCENES) else total
        p = clamp((t - d0) / max(d1 - d0, 0.3))
        img = BG_IMG.copy()
        d = ImageDraw.Draw(img)
        SCENES[si][1](img, d, p, t)
        chrome(img, d, si, t, total)
        if t < 0.5:
            img = Image.blend(Image.new("RGB", (W, H), (0, 0, 0)), img, t/0.5)
        if t > total - 0.7:
            img = Image.blend(img, Image.new("RGB", (W, H), (0, 0, 0)), (t-(total-0.7))/0.7)
        ff.stdin.write(img.tobytes())
        if fi % 150 == 0:
            print(f"frame {fi}/{n_frames}", flush=True)
    ff.stdin.close()
    ff.wait()
    print("done, ffmpeg rc:", ff.returncode, flush=True)

if __name__ == "__main__":
    main()
