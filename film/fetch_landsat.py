"""Landsat 8/9 surface-reflectance mosaics for the West Bengal and Kolkata zooms (public domain, USGS).

Read from Microsoft Planetary Computer's free STAC catalogue (no login), warped to plain
lon/lat (EPSG:4326) so the Blender shader can map them by latitude/longitude like the globe.
Writes film/data/tex/landsat_<name>.png (8-bit sRGB) + <name>.json with its lon/lat box, and
landsat_<name>_ids.png: which scene (1, 2, …) each pixel came from, for per-scene colour matching.
Run: film/data/.venv/bin/python film/fetch_landsat.py [wb|kolkata]
"""
import json, math, sys, pathlib
import numpy as np
import planetary_computer as pc
import rasterio
from rasterio.vrt import WarpedVRT
from rasterio.transform import from_bounds
from rasterio.enums import Resampling
from pystac_client import Client
from PIL import Image

OUT = pathlib.Path(__file__).parent / "data" / "tex"

# name: (west, south, east, north), degrees per pixel, max scenes
REGIONS = {
    "wb": ((85.5, 21.0, 90.5, 27.5), 0.0014, 30),       # ~150 m
    "kolkata": ((88.05, 22.25, 88.70, 22.88), 0.00027, 6),  # ~30 m (Landsat native)
}
DATES = "2024-11-01/2025-02-28"  # dry season: clearest skies over Bengal


def main(name):
    (w, s, e, n), res, max_items = REGIONS[name]
    width, height = round((e - w) / res), round((n - s) / res)
    transform = from_bounds(w, s, e, n, width, height)
    cat = Client.open("https://planetarycomputer.microsoft.com/api/stac/v1", modifier=pc.sign_inplace)
    items = list(cat.search(
        collections=["landsat-c2-l2"], bbox=[w, s, e, n], datetime=DATES,
        query={"eo:cloud_cover": {"lt": 8}, "platform": {"in": ["landsat-8", "landsat-9"]}},
    ).items())
    items.sort(key=lambda it: it.properties["eo:cloud_cover"])
    # Best (least cloudy) scene per WRS path/row tile first; the rest only fill gaps.
    best, rest = {}, []
    for it in items:
        key = (it.properties.get("landsat:wrs_path"), it.properties.get("landsat:wrs_row"))
        if key in best:
            rest.append(it)
        else:
            best[key] = it
    items = list(best.values()) + rest
    print(name, len(items), "scenes,", len(best), "tiles", flush=True)
    # Read a reduced overview when the output is much coarser than Landsat's 30 m (≈0.00027°).
    factor = res / 0.00027
    ovr = min(3, int(math.log2(factor)) - 1) if factor >= 4 else None

    rgb = np.zeros((3, height, width), np.float32)
    filled = np.zeros((height, width), bool)
    ids = np.zeros((height, width), np.uint8)
    for it in items[:max_items]:
        bands = []
        for b in ("red", "green", "blue"):
            kw = {"overview_level": ovr} if ovr is not None else {}
            with rasterio.open(it.assets[b].href, **kw) as src, WarpedVRT(
                src, crs="EPSG:4326", transform=transform, width=width, height=height,
                resampling=Resampling.average, nodata=0,
            ) as vrt:
                bands.append(vrt.read(1, out_dtype="float32"))
        valid = (bands[0] > 0) & ~filled
        if not valid.any():
            continue
        for i, band in enumerate(bands):
            rgb[i][valid] = band[valid] * 0.0000275 - 0.2  # Collection 2 L2 scale/offset
        filled |= valid
        ids[valid] = ids.max() + 1
        print(" +", it.id, it.properties["eo:cloud_cover"], f"{filled.mean():.1%}", flush=True)
        if filled.all():
            break

    # Reflectance → display: gentle gain, then sRGB-ish gamma (matched by eye to Blue Marble).
    img = np.clip(rgb * 2.6, 0, 1) ** (1 / 2.2)
    img = (np.moveaxis(img, 0, -1) * 255 + 0.5).astype(np.uint8)
    OUT.mkdir(parents=True, exist_ok=True)
    Image.fromarray(img).save(OUT / f"landsat_{name}.png", optimize=True)
    Image.fromarray(ids).save(OUT / f"landsat_{name}_ids.png")
    (OUT / f"landsat_{name}.json").write_text(json.dumps({"bbox": [w, s, e, n], "size": [width, height],
                                                         "coverage": float(filled.mean())}))
    print(name, "done", width, height, f"coverage {filled.mean():.1%}")


if __name__ == "__main__":
    for nm in sys.argv[1:] or list(REGIONS):
        main(nm)
