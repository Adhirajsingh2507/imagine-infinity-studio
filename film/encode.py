"""Encode rendered square frames into the film's deliverables.

  preview: python film/encode.py preview <frames dir> [--fps 12]
      → film/render/preview_16x9.mp4 + preview_9x16.mp4, whole film with the stage lines
        burned in (for the owner's review only; on the site the lines are real HTML text).
  final:   python film/encode.py final <frames dir>
      → assets/film/<stage>-<16x9|9x16>.{webm (AV1), mp4 (H.264)} + <stage>-<aspect>.jpg
        (the stage's last frame: poster, reduced-motion and slow-connection still).

Square frames N×N: 16:9 = centre N×(N·9/16); 9:16 = centre (N·9/16)×N.
"""
import json, pathlib, subprocess, sys, tempfile

HERE = pathlib.Path(__file__).resolve().parent
STAGES = json.loads((HERE / "data/stages.json").read_text())
FONT = HERE / "data/fonts/inter-tight-600.ttf"
LINES = {  # content/decisions.md §4 (approved)
    "1-sun": "The next version of your business starts here.",
    "2-earth": "Not built to follow the curve. Built to move beyond it.",
    "3-india": "Four pillars. Infinite possibilities.",
    "4-bengal": "Everything starts somewhere.",
    "5-kolkata": "Your next big move starts with an idea. — Kolkata, India",
}
ASPECTS = {"16x9": (1920, 1080), "9x16": (1080, 1920)}


def crop(aspect):
    if aspect == "16x9":
        return "crop=iw:iw*9/16:0:(ih-iw*9/16)/2"
    return "crop=ih*9/16:ih:(iw-ih*9/16)/2:0"


def run(cmd):
    print(" ".join(map(str, cmd)), flush=True)
    subprocess.run(list(map(str, cmd)), check=True)


def frames_list(src, frames, fps, path):
    with open(path, "w") as fh:
        for f in frames:
            fh.write(f"file '{(src / f'{f:04d}.png').resolve()}'\nduration {1 / fps}\n")
        fh.write(f"file '{(src / f'{frames[-1]:04d}.png').resolve()}'\n")


def preview(src, fps):
    have = sorted(int(p.stem) for p in src.glob("*.png"))
    out = HERE / "render"
    with tempfile.TemporaryDirectory() as tmp:
        lst = pathlib.Path(tmp) / "list.txt"
        frames_list(src, have, fps, lst)
        for aspect, (w, h) in ASPECTS.items():
            scale = 0.5  # preview size: 960×540 / 540×960
            draws = []
            t0 = 0
            for name, (a, b) in STAGES.items():
                n = sum(1 for f in have if a <= f < b) or 1
                start, end = t0 + n / fps * 0.35, t0 + n / fps
                text = LINES[name].replace(":", r"\:").replace("'", r"\'")
                # Fit the line to ~88% of the frame width (Inter Tight ≈ 0.5 em per character).
                size = int(min(w * scale * 0.032, w * scale * 0.88 / (len(LINES[name]) * 0.5)))
                draws.append(
                    f"drawtext=fontfile={FONT}:text='{text}':fontcolor=0xF3E6C8:fontsize={size}:"
                    f"x=(w-text_w)/2:y=h*0.86:alpha='min(1,(t-{start:.2f})/0.8)':enable='between(t,{start:.2f},{end + (5 if name == '5-kolkata' else 0):.2f})'"
                )
                t0 += n / fps
            vf = f"{crop(aspect)},scale={int(w * scale)}:{int(h * scale)}:flags=lanczos,format=yuv420p," + ",".join(draws)
            run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst,
                 "-vf", vf, "-r", fps, "-c:v", "libx264", "-crf", "20", "-preset", "medium",
                 "-movflags", "+faststart", out / f"preview_{aspect}.mp4"])


def final(src, fps=24):
    out = HERE.parent / "assets/film"
    out.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        for name, (a, b) in STAGES.items():
            frames = list(range(a, b + 1))
            lst = pathlib.Path(tmp) / f"{name}.txt"
            frames_list(src, frames, fps, lst)
            for aspect, (w, h) in ASPECTS.items():
                vf = f"{crop(aspect)},scale={w}:{h}:flags=lanczos,format=yuv420p"
                base = out / f"{name}-{aspect}"
                inp = ["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst, "-vf", vf, "-r", fps, "-an"]
                # Phones get a smaller frame budget: 4–8 MB for all five clips; laptops 10–20 MB.
                av1_crf, h264_crf = (40, 27) if aspect == "9x16" else (36, 24)
                run(inp + ["-c:v", "libsvtav1", "-crf", av1_crf, "-preset", 5, "-g", 48, base.with_suffix(".webm")])
                run(inp + ["-c:v", "libx264", "-crf", h264_crf, "-preset", "slow", "-profile:v", "high",
                           "-movflags", "+faststart", base.with_suffix(".mp4")])
                run(["ffmpeg", "-y", "-loglevel", "error", "-i", src / f"{b:04d}.png", "-vf", vf, "-q:v", 3, base.with_suffix(".jpg")])
    sizes = {}
    for p in sorted(out.iterdir()):
        sizes.setdefault(p.stem.split("-")[-1] + p.suffix, 0)
        sizes[p.stem.split("-")[-1] + p.suffix] += p.stat().st_size
    for k, v in sizes.items():
        print(f"{k}: {v / 1e6:.1f} MB total")


if __name__ == "__main__":
    mode, src = sys.argv[1], pathlib.Path(sys.argv[2])
    fps = int(sys.argv[sys.argv.index("--fps") + 1]) if "--fps" in sys.argv else 24
    preview(src, fps) if mode == "preview" else final(src)
