"""Render frames of the Earth film.

  blender -b film/data/earth_film.blend -P film/render.py -- [--res 1920] [--samples 64]
          [--frames 1,192,336 | --stage 3-india | --all] [--step 1] [--out film/render/<name>]

Writes PNG frames <out>/####.png (square; cut to 16:9 / 9:16 by encode.py).
Preview = --res 480 --samples 12 --step 2. Final render = defaults, --all (owner's go only).
"""
import json, sys, pathlib, time
import bpy

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
opt = {"--res": "1920", "--samples": "64", "--step": "1", "--out": None}
flags = set()
i = 0
while i < len(argv):
    if argv[i] in ("--all",):
        flags.add(argv[i]); i += 1
    else:
        opt[argv[i]] = argv[i + 1]; i += 2

sc = bpy.context.scene
stages = json.loads(sc["stages"])
sc.render.resolution_x = sc.render.resolution_y = int(opt["--res"])
sc.render.resolution_percentage = 100
sc.cycles.samples = int(opt["--samples"])
sc.cycles.use_adaptive_sampling = True
sc.render.image_settings.file_format = "PNG"
sc.render.image_settings.color_depth = "8"
sc.render.use_persistent_data = True  # keep textures/BVH between frames

if "--frames" in opt:
    frames = [int(x) for x in opt["--frames"].split(",")]
elif "--stage" in opt:
    a, b = stages[opt["--stage"]]
    frames = list(range(a, b + 1, int(opt["--step"])))
    if frames[-1] != b:
        frames.append(b)
else:
    frames = list(range(sc.frame_start, sc.frame_end + 1, int(opt["--step"])))

root = pathlib.Path(bpy.data.filepath).parent.parent
out = pathlib.Path(opt["--out"] or root / "render" / f"r{opt['--res']}")
out.mkdir(parents=True, exist_ok=True)
for f in frames:
    path = out / f"{f:04d}.png"
    if path.exists():
        continue  # resumable
    t = time.time()
    sc.frame_set(f)
    sc.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)
    print(f"frame {f} {time.time() - t:.1f}s", flush=True)
