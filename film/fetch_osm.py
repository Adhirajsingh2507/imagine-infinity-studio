"""Fetch OpenStreetMap data for the Earth film (roads + city boundaries) via the Overpass API.

Writes compact JSON polylines to film/data/osm/<name>.json: [[ [lon,lat], ... ], ...].
Data © OpenStreetMap contributors (ODbL) — credited in the site footer.
Run: film/data/.venv/bin/python film/fetch_osm.py [name ...]
"""
import json, sys, time, pathlib, requests

OUT = pathlib.Path(__file__).parent / "data" / "osm"
API = "https://overpass-api.de/api/interpreter"

# Kolkata + Howrah final frame (~30 km across) with margin.
KOL_BBOX = "22.33,88.12,22.80,88.62"

QUERIES = {
    # India stage: national highways.
    "india_nh": """[out:json][timeout:900];
area["ISO3166-1"="IN"][admin_level=2]->.a;
way(area.a)[highway~"^(motorway|trunk|primary)$"][ref~"(^|;)\\\\s*NH"];
out geom qt;""",
    # West Bengal stage: state highways (+ national highways inside the state).
    "wb_roads": """[out:json][timeout:600];
area["ISO3166-2"="IN-WB"]->.a;
(way(area.a)[highway][ref~"(^|;)\\\\s*SH"];
 way(area.a)[highway~"^(motorway|trunk|primary)$"][ref~"(^|;)\\\\s*NH"];);
out geom qt;""",
    # Kolkata stage: main city roads.
    "kolkata_roads": f"""[out:json][timeout:300];
way({KOL_BBOX})[highway~"^(motorway|trunk|primary|secondary)$"];
out geom qt;""",
    # City outlines: Kolkata Municipal Corporation and Howrah.
    "city_bounds": """[out:json][timeout:300];
(relation["boundary"="administrative"]["name"~"^(Kolkata|Howrah)"](22.3,88.1,22.8,88.6););
out geom;""",
}


def lines(data):
    out = []
    for el in data["elements"]:
        if el["type"] == "way" and "geometry" in el:
            out.append([[round(p["lon"], 6), round(p["lat"], 6)] for p in el["geometry"]])
        elif el["type"] == "relation":
            for m in el.get("members", []):
                if m.get("role") in ("outer", "") and "geometry" in m:
                    out.append([[round(p["lon"], 6), round(p["lat"], 6)] for p in m["geometry"]])
    return out


def main(names):
    OUT.mkdir(parents=True, exist_ok=True)
    for name in names:
        for attempt in range(4):
            r = requests.post(API, data={"data": QUERIES[name]}, timeout=1000,
                              headers={"User-Agent": "imagine-infinity-film/1.0"})
            if r.ok:
                break
            print(name, "HTTP", r.status_code, "retrying", flush=True)
            time.sleep(30 * (attempt + 1))
        r.raise_for_status()
        data = r.json()
        if name == "city_bounds":
            # Keep relation names so the renderer can pick each city.
            res = {}
            for el in data["elements"]:
                tags = el.get("tags", {})
                res.setdefault(f'{tags.get("name")}|{tags.get("admin_level")}', []).extend(lines({"elements": [el]}))
        else:
            res = lines(data)
        (OUT / f"{name}.json").write_text(json.dumps(res, separators=(",", ":")))
        print(name, len(res), flush=True)


if __name__ == "__main__":
    main(sys.argv[1:] or list(QUERIES))
