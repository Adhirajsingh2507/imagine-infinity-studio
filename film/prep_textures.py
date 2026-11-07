"""Turn the downloaded sources into the textures the Blender scene reads (film/data/tex/).

Global maps are plate carrée (equirectangular) 8192×4096: x = (lon+180)/360, y = (90-lat)/180.
Regional insets are plate carrée crops; each writes a <name>.json with its lon/lat box.

Overlay masks (RGBA PNG, read as channel-packed data):
  R = highlighted area fill · G = boundary (1 = line core, lower = soft glow around it)
  B = roads (1 = road core, lower = soft halo) · A = unused (opaque)

Run: film/data/.venv/bin/python film/prep_textures.py [globals|overlays]
"""
import json, sys, zipfile, io, pathlib
import numpy as np
import shapefile
from PIL import Image, ImageDraw, ImageFilter
from shapely.geometry import shape, mapping
from shapely.ops import unary_union

Image.MAX_IMAGE_PIXELS = None
HERE = pathlib.Path(__file__).parent
SRC, OSM, TEX = HERE / "data/src", HERE / "data/osm", HERE / "data/tex"
W, H = 8192, 4096

# Inset boxes (west, south, east, north) and degrees per pixel.
INDIA_BOX, INDIA_RES = (66.0, 4.0, 100.0, 40.0), 1 / 60       # Blue Marble native (~1.9 km)
INDIA_OVL_RES = 0.01                                            # ~1.1 km
WB_BOX, WB_RES = (85.5, 21.0, 90.5, 27.5), 0.0014               # matches landsat_wb
KOL_BOX, KOL_RES = (88.05, 22.25, 88.70, 22.88), 0.00012        # ~13 m, landsat_kolkata box


def load_scaled(path, size):
    im = Image.open(path)
    im.draft("RGB", (size[0], size[1]))  # JPEG DCT downscale on load: keeps memory low
    return im.convert("RGB").resize(size, Image.LANCZOS)


def save_box(name, box, size):
    (TEX / f"{name}.json").write_text(json.dumps({"bbox": list(box), "size": list(size)}))


def globals_():
    TEX.mkdir(parents=True, exist_ok=True)
    day = load_scaled(SRC / "world.topo.200412.3x21600x10800.jpg", (W, H))
    day.save(TEX / "day_8k.jpg", quality=95)
    night_lights()
    load_scaled(SRC / "gebco_08_rev_elev_21600x10800.jpg", (W, H)).convert("L").save(TEX / "elev_8k.png")

    # India inset at full Blue Marble resolution (crop of the 21600 map).
    full = Image.open(SRC / "world.topo.200412.3x21600x10800.jpg").convert("RGB")
    w, s, e, n = INDIA_BOX
    px = lambda lon, lat: (round((lon + 180) * 60), round((90 - lat) * 60))
    (x0, y0), (x1, y1) = px(w, n), px(e, s)
    full.crop((x0, y0, x1, y1)).save(TEX / "india_day.jpg", quality=95)
    save_box("india_day", INDIA_BOX, (x1 - x0, y1 - y0))
    del full

    # Water mask from Natural Earth 10 m land polygons (1 = water).
    land = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(land)
    with zipfile.ZipFile(SRC / "ne_10m_land.zip") as z:
        r = shapefile.Reader(shp=io.BytesIO(z.read("ne_10m_land.shp")), dbf=io.BytesIO(z.read("ne_10m_land.dbf")))
        for shp in r.shapes():
            pts, parts = shp.points, list(shp.parts) + [len(shp.points)]
            for a, b in zip(parts, parts[1:]):
                d.polygon([((x + 180) / 360 * W, (90 - y) / 180 * H) for x, y in pts[a:b]], fill=255)
    Image.fromarray(255 - np.asarray(land)).save(TEX / "water_8k.png")

    print("globals done")
    clouds(day)


def night_lights():
    """Black Marble's colour map shows faint moonlit land too; keep only the lights, warm-tinted."""
    nl = np.asarray(load_scaled(SRC / "BlackMarble_2016_3km.jpg", (W, H)), np.float32) / 255
    lum = nl @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    lights = np.clip((lum - 0.2) / 0.8, 0, 1) ** 1.3
    warm = np.array([1.0, 0.80, 0.52], np.float32)
    Image.fromarray((lights[..., None] * warm * 255).astype(np.uint8)).save(TEX / "night_8k.jpg", quality=95)


def clouds(day=None):
    if day is None:
        day = Image.open(TEX / "day_8k.jpg").convert("RGB")
    # Clouds: two VIIRS passes of the same day (2025-12-10), min() removes each pass's sun-glint
    # stripes. Cloud = what is brighter and whiter than the cloud-free Blue Marble ground.
    a = np.asarray(Image.open(SRC / "clouds_VIIRS_SNPP.jpg").convert("RGB"), np.float32) / 255
    b = np.asarray(Image.open(SRC / "clouds_VIIRS_NOAA20.jpg").convert("RGB"), np.float32) / 255
    v = np.minimum(a, b); del a, b
    g = np.asarray(day, np.float32) / 255
    # Clouds are bright in every channel (ground is low in blue, ocean low in red); snow and
    # ice are bright in the Blue Marble too, so the ground's own minimum is subtracted.
    vmin, gmin = v.min(-1), g.min(-1)
    cloud = np.clip((vmin - gmin * 1.1 - 0.16) / 0.42, 0, 1)
    cloud[v.max(-1) < 0.02] = 0  # polar night: no data
    Image.fromarray((cloud ** 0.85 * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8)).save(TEX / "clouds_8k.png")
    print("clouds done")


def lowpass(a, r):
    """Gaussian blur (sigma ≈ r px) of a 2-D float array: block-average down, blur, scale back up."""
    f = max(1, int(r // 6))
    H, W = a.shape
    h, w = -(-H // f), -(-W // f)
    small = np.pad(a, ((0, h * f - H), (0, w * f - W))).reshape(h, f, w, f).mean((1, 3))
    sig = r / f
    x = np.arange(-int(3 * sig), int(3 * sig) + 1)
    k = np.exp(-0.5 * (x / sig) ** 2)
    k /= k.sum()
    for ax in (0, 1):  # zero-padded 'same' convolution along each axis
        pad = [(0, 0), (0, 0)]
        pad[ax] = (len(x) // 2, len(x) // 2)
        p = np.pad(small, pad)
        small = sum(k[i] * np.take(p, range(i, i + small.shape[ax]), axis=ax) for i in range(len(x)))
    up = Image.fromarray(small.astype(np.float32), "F").resize((w * f, h * f), Image.BILINEAR)
    return np.asarray(up)[:H, :W]


def match_landsat():
    """Give each Landsat mosaic the Blue Marble's broad colour, keeping Landsat's fine detail.

    gain = blur(Blue Marble) / blur(Landsat), at a scale of ~10–20 km, multiplied into Landsat.
    The blurs are taken over each Landsat scene's own pixels only (landsat_<name>_ids.png from
    fetch_landsat.py), so a scene edge is never averaged across: the tone step between scenes of
    different dates cancels exactly instead of leaving a softened seam.
    Writes landsat_<name>_m.png (+ .json); the scene uses these when present.
    """
    full = Image.open(SRC / "world.topo.200412.3x21600x10800.jpg").convert("RGB")
    lin = lambda x: x ** 2.2  # work in linear light so the ratio behaves like a gain
    for name, radius_km in (("wb", 20), ("kolkata", 8)):
        meta = json.loads((TEX / f"landsat_{name}.json").read_text())
        w, s, e, n = meta["bbox"]
        ls = Image.open(TEX / f"landsat_{name}.png").convert("RGB")
        ids_path = TEX / f"landsat_{name}_ids.png"
        ids = np.asarray(Image.open(ids_path)) if ids_path.exists() else np.ones(ls.size[::-1], np.uint8)
        bm = full.crop((round((w + 180) * 60), round((90 - n) * 60), round((e + 180) * 60), round((90 - s) * 60)))
        bm = bm.resize(ls.size, Image.BICUBIC)
        px_km = (e - w) * 111 * 0.92 / ls.size[0]
        r = radius_km / px_km
        L = lin(np.asarray(ls, np.float32) / 255)
        B = lin(np.asarray(bm, np.float32) / 255)
        # Target: the Blue Marble blurred over everything (smooth across scene edges), so both
        # sides of an edge are pulled to the same value there and the step vanishes.
        edge = lowpass(np.ones(ids.shape, np.float32), r)  # undo zero padding at the borders
        lo_bm = np.stack([lowpass(B[..., c], r) / edge for c in range(3)], -1)
        gain = np.ones_like(L)
        for k in np.unique(ids):
            if k == 0:
                continue
            m = ids == k
            den = np.maximum(lowpass(m.astype(np.float32), r)[m], 1e-6)
            for c in range(3):
                lo_ls = lowpass(np.where(m, L[..., c], 0), r)[m] / den
                gain[..., c][m] = np.clip(lo_bm[..., c][m] / np.maximum(lo_ls, 1e-4), 0.03, 30.0)
        out = np.clip(L * gain, 0, 1) ** (1 / 2.2)
        Image.fromarray((out * 255 + 0.5).astype(np.uint8)).save(TEX / f"landsat_{name}_m.png")
        (TEX / f"landsat_{name}_m.json").write_text(json.dumps(meta))
        print("matched", name, ls.size, f"blur {r:.0f}px")


# ---- overlays ---------------------------------------------------------------------------

def india_shape():
    gj = json.loads((SRC / "india-composite.geojson").read_text())
    return unary_union([shape(f["geometry"]) for f in gj["features"]])


def state_shape(name):
    r = shapefile.Reader(str(SRC / "Admin2"))
    names = [f[0] for f in r.fields[1:]]
    for rec, shp in zip(r.records(), r.shapes()):
        if any("bengal" in str(v).lower() for v in rec):
            return shape(shp.__geo_interface__)
    raise SystemExit(f"{name} not found in Admin2 ({names})")


class Canvas:
    def __init__(self, box, res):
        self.box, self.res = box, res
        w, s, e, n = box
        self.size = (round((e - w) / res), round((n - s) / res))
        self.layers = {k: Image.new("L", self.size, 0) for k in "RGB"}

    def xy(self, coords):
        w, s, e, n = self.box
        return [((x - w) / self.res, (n - y) / self.res) for x, y in coords]

    def fill(self, geom, ch="R"):
        d = ImageDraw.Draw(self.layers[ch])
        for poly in getattr(geom, "geoms", [geom]):
            d.polygon(self.xy(poly.exterior.coords), fill=255)
            for hole in poly.interiors:
                d.polygon(self.xy(hole.coords), fill=0)

    def lines(self, lines, ch, width):
        d = ImageDraw.Draw(self.layers[ch])
        for ln in lines:
            if len(ln) > 1:
                d.line(self.xy(ln), fill=255, width=max(1, round(width)), joint="curve")

    def outline(self, geom, ch, width):
        rings = []
        for poly in getattr(geom, "geoms", [geom]):
            rings.append(list(poly.exterior.coords))
        self.lines(rings, ch, width)

    def glowify(self, ch, radius, strength=0.6):
        core = self.layers[ch]
        glow = core.filter(ImageFilter.GaussianBlur(radius))
        g = np.asarray(glow, np.float32)
        g = np.clip(g / max(g.max(), 1) * 255 * strength * 1.6, 0, 255 * strength)
        self.layers[ch] = Image.fromarray(np.maximum(np.asarray(core, np.float32), g).astype(np.uint8))

    def save(self, name):
        rgba = Image.merge("RGBA", (self.layers["R"], self.layers["G"], self.layers["B"], Image.new("L", self.size, 255)))
        rgba.save(TEX / f"{name}.png")
        save_box(name, self.box, self.size)
        print(name, self.size)


def osm(name):
    return json.loads((OSM / f"{name}.json").read_text())


def overlays():
    india, wb = india_shape(), state_shape("West Bengal")
    meta = {"india_centroid": list(india.representative_point().coords[0]),
            "india_centre": list(india.centroid.coords[0])}

    c = Canvas(INDIA_BOX, INDIA_OVL_RES)
    c.fill(india)
    c.outline(india, "G", 2); c.glowify("G", 6)
    c.lines(osm("india_nh"), "B", 1.4); c.glowify("B", 2.5, 0.45)
    c.save("ovl_india")

    c = Canvas(WB_BOX, WB_RES)
    c.fill(wb)
    c.outline(wb, "G", 3); c.outline(india, "G", 2); c.glowify("G", 10)
    c.lines(osm("wb_roads"), "B", 2.2); c.glowify("B", 4, 0.45)
    c.save("ovl_wb")

    cities = osm("city_bounds")
    c = Canvas(KOL_BOX, KOL_RES)
    # Kolkata Municipal Corporation (admin level 8). OSM has no Howrah city outline; Howrah is
    # in the final frame but only Kolkata is highlighted (decisions §2).
    for key, rings in cities.items():
        if key != "Kolkata|8":
            continue
        from shapely.geometry import Polygon
        from shapely.ops import polygonize
        geom = unary_union(list(polygonize([tuple(map(tuple, r)) for r in rings])))
        if not geom.is_empty:
            c.fill(geom)
            c.outline(geom, "G", 5)
            meta[key] = list(geom.centroid.coords[0])
    c.glowify("G", 18)
    c.lines(osm("kolkata_roads"), "B", 5); c.glowify("B", 9, 0.45)
    c.save("ovl_kolkata")
    (TEX / "meta.json").write_text(json.dumps(meta, indent=1))
    print(meta)


if __name__ == "__main__":
    which = sys.argv[1:] or ["globals", "overlays"]
    if "globals" in which:
        globals_()
    if "clouds" in which:
        clouds()
    if "night" in which:
        night_lights()
    if "match" in which:
        match_landsat()
    if "overlays" in which:
        overlays()
