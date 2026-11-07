"""Build the Earth-film scene (decisions §2) in Blender 5.2, headless:

  ~/apps/blender-5.2.3-linux-x64/blender -b --factory-startup -P film/build_scene.py

Saves film/data/earth_film.blend. Units: 1 Blender unit = 1000 km (Earth radius 6.371).
One square 1920×1920 render feeds both cuts: the centred 1920×1080 (laptop, 16:9) and
1080×1920 (phone, 9:16). Every shot keeps its subject inside the centre 1080×1080.

Five stage clips at 24 fps, each starting on the previous clip's last frame (STAGES below).
Earth rotation, camera and all fades are baked per frame from the functions here.
"""
import json, math, pathlib
import bpy
from mathutils import Vector, Matrix, Quaternion

HERE = pathlib.Path(__file__).resolve().parent
TEX, FONTS = HERE / "data/tex", HERE / "data/fonts"
META = json.loads((TEX / "meta.json").read_text())

R = 6.371
KM = 0.001
FPS = 24
# name: (first frame, last frame). Clips share their boundary frame.
STAGES = {
    "1-sun": (1, 192),        # 8 s  wide: sun beside the limb, Earth spinning
    "2-earth": (192, 336),    # 6 s  swing round to the lit side, closer, still spinning
    "3-india": (336, 456),    # 5 s  zoom to India; glow, roads, chakra + ring text arrive
    "4-bengal": (456, 576),   # 5 s  zoom to West Bengal
    "5-kolkata": (576, 696),  # 5 s  zoom to Kolkata + Howrah, ~30 km across
}
LENS, SENSOR = 35.0, 36.0
SAFE = math.atan(SENSOR / 2 / LENS * 1080 / 1920)  # half-angle of the centre 1080 square

INDIA = tuple(META["india_centroid"])   # (lon, lat) camera aim for the India shot
# The chakra is locked to the centre of the frame (owner, 2026-11-06): each frame it sits where
# the camera's centre ray meets a shell just above the clouds (7 km), facing the camera.
CHAKRA_ALT = 0.015
WB = (87.85, 24.35)                     # centre of West Bengal's extent
KOL = (88.33, 22.57)                    # Kolkata + Howrah frame centre
SUN_LONLAT = (118.0, -23.0)             # subsolar point (December, ~10 am in Kolkata)
SPIN = math.radians(80)                 # Earth turns this much through stages 1–2


def n(lon, lat):
    lo, la = math.radians(lon), math.radians(lat)
    return Vector((math.cos(la) * math.cos(lo), math.cos(la) * math.sin(lo), math.sin(la)))


SUN = n(*SUN_LONLAT)


def smooth(t):
    t = min(max(t, 0.0), 1.0)
    return t * t * t * (t * (t * 6 - 15) + 10)


def lerp(a, b, t):
    return a + (b - a) * t


def stage_t(frame, name):
    a, b = STAGES[name]
    return (frame - a) / (b - a)


# ---- per-frame state ----------------------------------------------------------------------

def earth_angle(f):
    """Earth's spin (radians about +Z). 0 from stage 3 on, so local lon/lat = world."""
    a, _ = STAGES["1-sun"]
    _, b = STAGES["2-earth"]
    t = (f - a) / (b - a)
    # Fast at first, settling into place as stage 2 ends (ease-out).
    return -SPIN * (1 - t) ** 2 if t < 1 else 0.0


def surface_cam(lonlat, alt_km):
    p = n(*lonlat)
    return p * (R + alt_km * KM), p * R


def cam_state(f):
    """Return (camera position, look-at target) in world space."""
    # Stage-1 camera: night side, sun 12° from Earth's centre, both inside the safe square.
    d1 = 11 * R
    side = Vector((0, 0, 1)).cross(SUN).normalized()
    up = SUN.cross(side).normalized()
    # Earth and sun 22° apart along the frame diagonal, the camera aimed between them, so both
    # stay inside the centre square (phone and laptop cuts).
    axis = (side + up).normalized()
    c1_dir = (-(Quaternion(axis, math.radians(22)) @ SUN)).normalized()
    pos1 = c1_dir * d1
    tgt1 = pos1 + (Quaternion(axis, math.radians(11)) @ SUN) * d1

    # Stage-2 end: whole lit Earth, centred, over India.
    d2 = R / math.sin(SAFE * 0.93)
    pos2 = n(*INDIA) * d2
    tgt2 = Vector((0, 0, 0))

    if f <= STAGES["1-sun"][1]:
        t = stage_t(f, "1-sun")
        # Slow push-in across the wide shot.
        return pos1 * lerp(1.0, 0.92, smooth(t)), tgt1 * lerp(1.0, 0.92, smooth(t))
    if f <= STAGES["2-earth"][1]:
        t = smooth(stage_t(f, "2-earth"))
        a = pos1 * 0.92
        # Swing around the Earth along a great circle (spherical interpolation of direction),
        # pulling in from 9.2 R to the full-disc distance.
        ua, ub = a.normalized(), pos2.normalized()
        ang = ua.angle(ub)
        axis = ua.cross(ub).normalized()
        u = Quaternion(axis, ang * t) @ ua
        dist = math.exp(lerp(math.log(a.length), math.log(d2), t))
        return u * dist, (tgt1 * 0.92).lerp(tgt2, t)

    # Stages 3–5: descend over the surface, looking straight down, north up.
    alt = {"3-india": 1700 / math.tan(SAFE), "4-bengal": 360 / math.tan(SAFE), "5-kolkata": 15.5 / math.tan(SAFE)}
    start_alt = {"3-india": (d2 - R) / KM, "4-bengal": alt["3-india"], "5-kolkata": alt["4-bengal"]}
    start_ll = {"3-india": INDIA, "4-bengal": INDIA, "5-kolkata": WB}
    end_ll = {"3-india": INDIA, "4-bengal": WB, "5-kolkata": KOL}
    for name in ("3-india", "4-bengal", "5-kolkata"):
        if f <= STAGES[name][1] or name == "5-kolkata":
            t = smooth(stage_t(f, name))
            # Log-altitude so the zoom feels constant-speed; position leads the descent a little.
            h = math.exp(lerp(math.log(start_alt[name]), math.log(alt[name]), t))
            tp = smooth(min(1.0, stage_t(f, name) * 1.25))
            lon = lerp(start_ll[name][0], end_ll[name][0], tp)
            lat = lerp(start_ll[name][1], end_ll[name][1], tp)
            pos, ground = surface_cam((lon, lat), h)
            if name == "3-india":
                # Hand over from looking at the Earth's centre to looking at India.
                ground = Vector((0, 0, 0)).lerp(ground, smooth(stage_t(f, name) * 1.6))
            return pos, ground


def fades(f):
    """Keyframed material/visibility values per frame (0..1)."""
    s3, s4, s5 = (stage_t(f, k) for k in ("3-india", "4-bengal", "5-kolkata"))
    return {
        "hl_india": smooth(s3 * 1.5 - 0.3) * lerp(1, 0.15, smooth(s4 * 1.4)) * (1 - smooth(s5 * 1.5)),
        "rd_india": smooth(s3 * 1.6 - 0.5) * (1 - smooth(s4 * 2.0)),
        "chakra": smooth(s3 * 1.8 - 0.7) * (1 - smooth(s4 * 2.2)),
        "hl_wb": smooth(s4 * 1.6 - 0.3) * (1 - smooth(s5 * 1.4)),
        "rd_wb": smooth(s4 * 1.6 - 0.5) * (1 - smooth(s5 * 2.0)),
        "hl_kol": smooth(s5 * 1.6 - 0.4),
        "rd_kol": smooth(s5 * 1.6 - 0.6),
        "landsat_wb": smooth(s4 * 2.5 - 0.2),
        "landsat_kol": smooth(s5 * 2.5 - 0.2),
        "clouds": 1 - 0.85 * smooth(s4 * 1.5),
        "atmo": 1 - 0.8 * smooth(s5 * 1.2),
    }


# ---- scene --------------------------------------------------------------------------------

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = 64
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 2
    sc.cycles.volume_bounces = 1
    sc.render.resolution_x = sc.render.resolution_y = 1920
    sc.render.fps = FPS
    sc.frame_start, sc.frame_end = STAGES["1-sun"][0], STAGES["5-kolkata"][1]
    sc.view_settings.view_transform = "AgX"
    sc.render.film_transparent = False
    w = bpy.data.worlds.new("Space")
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.0
    sc.world = w
    return sc


def img(name, data=False):
    im = bpy.data.images.load(str(TEX / name), check_existing=True)
    if data:
        im.colorspace_settings.name = "Non-Color"
        im.alpha_mode = "CHANNEL_PACKED"
    return im


class G:
    """Tiny node-graph helper."""

    def __init__(self, mat):
        mat.use_nodes = True
        self.nt = mat.node_tree
        self.nt.nodes.clear()
        self.x = 0

    def node(self, kind, **inputs):
        nd = self.nt.nodes.new(kind)
        nd.location = (self.x, 0)
        self.x += 40
        for k, v in inputs.items():
            if isinstance(v, bpy.types.NodeSocket):
                self.nt.links.new(v, nd.inputs[k])
            elif k.startswith("_"):
                setattr(nd, k[1:], v)
            else:
                nd.inputs[k].default_value = v
        return nd

    def math(self, op, a, b=0.0, clamp=False):
        nd = self.node("ShaderNodeMath", _operation=op, _use_clamp=clamp)
        for i, v in enumerate((a, b)):
            if isinstance(v, bpy.types.NodeSocket):
                self.nt.links.new(v, nd.inputs[i])
            else:
                nd.inputs[i].default_value = v
        return nd.outputs[0]

    def mix(self, fac, a, b, blend="MIX"):
        nd = self.node("ShaderNodeMix", _data_type="RGBA", _blend_type=blend)
        for sock, v in ((nd.inputs[0], fac), (nd.inputs[6], a), (nd.inputs[7], b)):
            if isinstance(v, bpy.types.NodeSocket):
                self.nt.links.new(v, sock)
            else:
                sock.default_value = v if not isinstance(v, (int, float)) else v
        return nd.outputs[2]

    def value(self, name, v=0.0):
        nd = self.node("ShaderNodeValue")
        nd.name = nd.label = name
        nd.outputs[0].default_value = v
        return nd.outputs[0]

    def link(self, a, b):
        self.nt.links.new(a, b)


def lonlat_nodes(g):
    """Object-space position → (lon°, lat°) sockets."""
    tc = g.node("ShaderNodeTexCoord")
    nrm = g.node("ShaderNodeVectorMath", _operation="NORMALIZE")
    g.link(tc.outputs["Object"], nrm.inputs[0])
    sep = g.node("ShaderNodeSeparateXYZ")
    g.link(nrm.outputs[0], sep.inputs[0])
    lon = g.math("MULTIPLY", g.math("ARCTAN2", sep.outputs[1], sep.outputs[0]), 180 / math.pi)
    lat = g.math("MULTIPLY", g.math("ARCSINE", sep.outputs[2]), 180 / math.pi)
    return lon, lat


def box_uv(g, lon, lat, box, feather=0.0):
    """UV for a plate-carrée inset and a 0..1 mask (feathered at the edges)."""
    w, s, e, nn = box
    u = g.math("DIVIDE", g.math("SUBTRACT", lon, w), e - w)
    v = g.math("DIVIDE", g.math("SUBTRACT", lat, s), nn - s)
    cmb = g.node("ShaderNodeCombineXYZ", X=u, Y=v)
    if feather <= 0:
        return cmb.outputs[0], None
    edge = lambda x: g.math("MINIMUM", g.math("DIVIDE", x, feather, True), g.math("DIVIDE", g.math("SUBTRACT", 1.0, x), feather, True))
    m = g.math("MINIMUM", edge(u), edge(v))
    return cmb.outputs[0], g.math("MAXIMUM", m, 0.0, True)


def tex(g, image, vec, interp="Linear", ext="CLIP"):
    nd = g.node("ShaderNodeTexImage", _image=image, _interpolation=interp, _extension=ext)
    g.link(vec, nd.inputs["Vector"])
    return nd


def earth_material():
    mat = bpy.data.materials.new("Earth")
    g = G(mat)
    lon, lat = lonlat_nodes(g)
    gu = g.math("ADD", g.math("DIVIDE", lon, 360.0), 0.5)
    gv = g.math("ADD", g.math("DIVIDE", lat, 180.0), 0.5)
    guv = g.node("ShaderNodeCombineXYZ", X=gu, Y=gv).outputs[0]

    day = tex(g, img("day_8k.jpg"), guv, ext="REPEAT").outputs["Color"]
    meta_box = lambda nm: tuple(json.loads((TEX / f"{nm}.json").read_text())["bbox"])

    uv, m = box_uv(g, lon, lat, meta_box("india_day"), 0.04)
    day = g.mix(m, day, tex(g, img("india_day.jpg"), uv).outputs["Color"])
    water = tex(g, img("water_8k.png", True), guv, ext="REPEAT").outputs["Color"]
    water = g.node("ShaderNodeSeparateColor", Color=water).outputs[0]
    land = g.math("SUBTRACT", 1.0, water)
    for nm, key in (("landsat_wb", "landsat_wb"), ("landsat_kolkata", "landsat_kol")):
        if (TEX / f"{nm}_m.png").exists():
            nm += "_m"  # colour-matched to the Blue Marble (prep_textures.py match)
        if (TEX / f"{nm}.png").exists():
            uv, m = box_uv(g, lon, lat, meta_box(nm), 0.06)
            # Land only: Landsat's sea renders turquoise; the sea keeps the Blue Marble look.
            k = g.math("MULTIPLY", g.math("MULTIPLY", m, g.value(key)), land)
            day = g.mix(k, day, tex(g, img(f"{nm}.png"), uv).outputs["Color"])

    night = tex(g, img("night_8k.jpg"), guv, ext="REPEAT").outputs["Color"]
    elev = tex(g, img("elev_8k.png", True), guv, ext="REPEAT").outputs["Color"]

    # Highlights: India / West Bengal / Kolkata masks (R fill, G boundary, B roads).
    fill_s = border_s = road_s = 0.0
    for nm, hl, rd in (("ovl_india", "hl_india", "rd_india"), ("ovl_wb", "hl_wb", "rd_wb"), ("ovl_kolkata", "hl_kol", "rd_kol")):
        uv, _ = box_uv(g, lon, lat, meta_box(nm))
        sep = g.node("ShaderNodeSeparateColor", Color=tex(g, img(f"{nm}.png", True), uv).outputs["Color"])
        hv, rv = g.value(hl), g.value(rd)
        fill_s = g.math("MAXIMUM", fill_s, g.math("MULTIPLY", sep.outputs[0], hv))
        border_s = g.math("MAXIMUM", border_s, g.math("MULTIPLY", sep.outputs[1], hv))
        road_s = g.math("MAXIMUM", road_s, g.math("MULTIPLY", sep.outputs[2], rv))
    road_core = g.node("ShaderNodeMapRange", Value=road_s, **{"From Min": 0.8, "From Max": 0.95}).outputs[0]
    road_halo = g.math("MULTIPLY", g.math("SUBTRACT", road_s, road_core, True), 1.6)
    border_core = g.node("ShaderNodeMapRange", Value=border_s, **{"From Min": 0.8, "From Max": 0.95}).outputs[0]

    orange = (1.0, 0.55, 0.08, 1.0)
    # Translucent tint: multiply the ground by orange (keeps its texture), then lift it a little.
    tinted = g.mix(0.22, g.mix(1.0, day, (1.0, 0.50, 0.06, 1.0), "MULTIPLY"), orange)
    base = g.mix(g.math("MULTIPLY", fill_s, 0.8), day, tinted)
    base = g.mix(road_core, base, (0.0, 0.0, 0.0, 1.0))                 # black roads

    # Day/night from the sun direction (world-space normal).
    geo = g.node("ShaderNodeNewGeometry")
    sun = g.node("ShaderNodeCombineXYZ", X=SUN.x, Y=SUN.y, Z=SUN.z)
    dot = g.node("ShaderNodeVectorMath", _operation="DOT_PRODUCT")
    g.link(geo.outputs["Normal"], dot.inputs[0]); g.link(sun.outputs[0], dot.inputs[1])
    dark = g.node("ShaderNodeMapRange", Value=dot.outputs["Value"], **{"From Min": 0.05, "From Max": -0.12}).outputs[0]

    em = night  # city lights, night side only
    em_strength = g.math("MULTIPLY", dark, 2.2)
    glow = g.math("ADD", g.math("MULTIPLY", fill_s, 0.10), g.math("ADD", g.math("MULTIPLY", border_s, 1.6), g.math("MULTIPLY", road_halo, 0.55)))
    gold = (1.0, 0.52, 0.10, 1.0)

    bsdf = g.node("ShaderNodeBsdfPrincipled")
    g.link(base, bsdf.inputs["Base Color"])
    g.link(g.math("ADD", g.math("MULTIPLY", water, -0.45), 0.85), bsdf.inputs["Roughness"])
    g.link(g.math("ADD", g.math("MULTIPLY", water, -0.08), 0.18), bsdf.inputs["Specular IOR Level"])
    bump = g.node("ShaderNodeBump", Strength=0.25, Distance=0.002)
    g.link(g.node("ShaderNodeSeparateColor", Color=elev).outputs[0], bump.inputs["Height"])
    g.link(bump.outputs[0], bsdf.inputs["Normal"])

    e1 = g.node("ShaderNodeEmission")
    g.link(em, e1.inputs["Color"]); g.link(em_strength, e1.inputs["Strength"])
    e2 = g.node("ShaderNodeEmission", Color=gold)
    g.link(glow, e2.inputs["Strength"])
    add1 = g.node("ShaderNodeAddShader"); g.link(bsdf.outputs[0], add1.inputs[0]); g.link(e1.outputs[0], add1.inputs[1])
    add2 = g.node("ShaderNodeAddShader"); g.link(add1.outputs[0], add2.inputs[0]); g.link(e2.outputs[0], add2.inputs[1])
    out = g.node("ShaderNodeOutputMaterial")
    g.link(add2.outputs[0], out.inputs["Surface"])
    return mat


def cloud_material():
    mat = bpy.data.materials.new("Clouds")
    g = G(mat)
    lon, lat = lonlat_nodes(g)
    guv = g.node("ShaderNodeCombineXYZ", X=g.math("ADD", g.math("DIVIDE", lon, 360.0), 0.5),
                 Y=g.math("ADD", g.math("DIVIDE", lat, 180.0), 0.5)).outputs[0]
    c = g.node("ShaderNodeSeparateColor", Color=tex(g, img("clouds_8k.png", True), guv, ext="REPEAT").outputs["Color"]).outputs[0]
    # Keep the defined clouds, drop the thin haze (a clearer Earth than one raw day of weather).
    c = g.node("ShaderNodeMapRange", Value=c, **{"From Min": 0.35, "From Max": 0.95, "_interpolation_type": "SMOOTHSTEP"}).outputs[0]
    a = g.math("MULTIPLY", c, g.value("clouds", 1.0))
    bsdf = g.node("ShaderNodeBsdfDiffuse", Color=(0.95, 0.95, 0.96, 1))
    tr = g.node("ShaderNodeBsdfTransparent")
    mix = g.node("ShaderNodeMixShader")
    g.link(a, mix.inputs[0]); g.link(tr.outputs[0], mix.inputs[1]); g.link(bsdf.outputs[0], mix.inputs[2])
    g.link(mix.outputs[0], g.node("ShaderNodeOutputMaterial").inputs["Surface"])
    return mat


def atmo_material():
    """Analytic atmosphere on a shell (no volume: noise-free and cheap).

    For each camera ray it finds the ray's closest approach to the Earth's centre (impact
    parameter b). Above the limb the glow falls off exponentially with the tangent height;
    across the disc a thinner haze builds toward the limb. Sunlit side blue, twilight band warm.
    Back faces are fully transparent, so from inside the shell it contributes nothing.
    """
    mat = bpy.data.materials.new("Atmosphere")
    mat.blend_method = "BLEND" if hasattr(mat, "blend_method") else None
    g = G(mat)
    geo = g.node("ShaderNodeNewGeometry")
    cr = g.node("ShaderNodeVectorMath", _operation="CROSS_PRODUCT")
    g.link(geo.outputs["Position"], cr.inputs[0]); g.link(geo.outputs["Incoming"], cr.inputs[1])
    b = g.node("ShaderNodeVectorMath", _operation="LENGTH")
    g.link(cr.outputs[0], b.inputs[0])
    h = g.math("SUBTRACT", b.outputs["Value"], R)                 # tangent height (units)
    above = g.math("EXPONENT", g.math("DIVIDE", g.math("MAXIMUM", h, 0.0), -12 * KM))
    disc = g.math("EXPONENT", g.math("DIVIDE", g.math("MINIMUM", h, 0.0), 0.16 * R))
    disc = g.math("MULTIPLY", disc, g.math("LESS_THAN", h, 0.0))
    glow = g.math("ADD", g.math("MULTIPLY", above, g.math("GREATER_THAN", h, -0.0001)), g.math("MULTIPLY", disc, 0.22))

    # Sunlight at the hit point: lit side → blue, terminator → warm, night → none.
    nrm = g.node("ShaderNodeVectorMath", _operation="NORMALIZE")
    g.link(geo.outputs["Position"], nrm.inputs[0])
    sun = g.node("ShaderNodeCombineXYZ", X=SUN.x, Y=SUN.y, Z=SUN.z)
    dot = g.node("ShaderNodeVectorMath", _operation="DOT_PRODUCT")
    g.link(nrm.outputs[0], dot.inputs[0]); g.link(sun.outputs[0], dot.inputs[1])
    d = dot.outputs["Value"]
    lit = g.node("ShaderNodeMapRange", Value=d, **{"From Min": -0.28, "From Max": 0.25, "_interpolation_type": "SMOOTHSTEP"}).outputs[0]
    warm = g.node("ShaderNodeMapRange", Value=d, **{"From Min": -0.16, "From Max": 0.10, "_interpolation_type": "SMOOTHSTEP"}).outputs[0]
    col = g.mix(warm, (1.0, 0.55, 0.30, 1.0), (0.30, 0.55, 1.0, 1.0))

    strength = g.math("MULTIPLY", g.math("MULTIPLY", glow, lit), g.math("MULTIPLY", g.value("atmo", 1.0), 1.6))
    strength = g.math("MULTIPLY", strength, g.math("SUBTRACT", 1.0, geo.outputs["Backfacing"]))
    em = g.node("ShaderNodeEmission")
    g.link(col, em.inputs["Color"]); g.link(strength, em.inputs["Strength"])
    add = g.node("ShaderNodeAddShader")
    g.link(g.node("ShaderNodeBsdfTransparent").outputs[0], add.inputs[0]); g.link(em.outputs[0], add.inputs[1])
    g.link(add.outputs[0], g.node("ShaderNodeOutputMaterial").inputs["Surface"])
    return mat


def sphere(name, radius, mat, subdiv=7):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=subdiv, radius=radius)
    ob = bpy.context.object
    ob.name = name
    bpy.ops.object.shade_smooth()
    ob.data.materials.append(mat)
    return ob


def tangent_matrix(lonlat, alt):
    p = n(*lonlat)
    east = Vector((0, 0, 1)).cross(p).normalized()
    north = p.cross(east)
    m = Matrix((east, north, p)).transposed().to_4x4()
    m.translation = p * (R + alt)
    return m


def no_shadow(ob):
    """An overlay, not a real object: it must not darken the ground (the doubled chakra)."""
    for vis in ("shadow", "diffuse", "glossy", "transmission"):
        setattr(ob, "visible_" + vis, False)


def chakra():
    """Ashoka Chakra (24 spokes), black, floating above India's centre, with the ring text."""
    import bmesh
    mat = bpy.data.materials.new("Chakra")
    g = G(mat)
    bsdf = g.node("ShaderNodeBsdfPrincipled", **{"Base Color": (0.01, 0.01, 0.012, 1), "Roughness": 0.45})
    tr = g.node("ShaderNodeBsdfTransparent")
    mix = g.node("ShaderNodeMixShader")
    g.link(g.value("chakra", 0.0), mix.inputs[0]); g.link(tr.outputs[0], mix.inputs[1]); g.link(bsdf.outputs[0], mix.inputs[2])
    g.link(mix.outputs[0], g.node("ShaderNodeOutputMaterial").inputs["Surface"])

    rad = 0.30  # 300 km
    bm = bmesh.new()

    def ring(r0, r1, segs=192):
        vs0 = [bm.verts.new((r0 * math.cos(2 * math.pi * i / segs), r0 * math.sin(2 * math.pi * i / segs), 0)) for i in range(segs)]
        vs1 = [bm.verts.new((r1 * math.cos(2 * math.pi * i / segs), r1 * math.sin(2 * math.pi * i / segs), 0)) for i in range(segs)]
        for i in range(segs):
            j = (i + 1) % segs
            bm.faces.new((vs0[i], vs0[j], vs1[j], vs1[i]))

    def quad(pts):
        bm.faces.new([bm.verts.new((x, y, 0)) for x, y in pts])

    ring(rad * 0.88, rad)           # rim
    bm.faces.new([bm.verts.new((rad * 0.16 * math.cos(2 * math.pi * i / 64), rad * 0.16 * math.sin(2 * math.pi * i / 64), 0)) for i in range(64)])  # hub
    for i in range(24):
        a = 2 * math.pi * i / 24
        c, s = math.cos(a), math.sin(a)
        px, py = -s, c
        r0, r1, w0, w1 = rad * 0.15, rad * 0.89, rad * 0.035, rad * 0.012
        quad([(c * r0 + px * w0, s * r0 + py * w0), (c * r1 + px * w1, s * r1 + py * w1),
              (c * r1 - px * w1, s * r1 - py * w1), (c * r0 - px * w0, s * r0 - py * w0)])
        # small half-moon studs on the rim between spokes
        b = a + math.pi / 24
        cb, sb = math.cos(b), math.sin(b)
        # semicircle bulging inward from the rim's inner edge
        pts = [(cb * rad * 0.885 + rad * 0.05 * math.cos(b + math.pi / 2 + k * math.pi / 6),
                sb * rad * 0.885 + rad * 0.05 * math.sin(b + math.pi / 2 + k * math.pi / 6)) for k in range(7)]
        bm.faces.new([bm.verts.new((x, y, 0)) for x, y in pts])
    me = bpy.data.meshes.new("Chakra")
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bm.to_mesh(me)
    ob = bpy.data.objects.new("Chakra", me)
    bpy.context.collection.objects.link(ob)
    sol = ob.modifiers.new("thick", "SOLIDIFY"); sol.thickness = 0.004
    ob.data.materials.append(mat)
    rig = bpy.data.objects.new("ChakraRig", None)  # moved per frame by bake()
    bpy.context.collection.objects.link(rig)
    ob.parent = rig
    no_shadow(ob)

    # Ring text: the four services, one letter object each, laid clockwise round the wheel
    # with every letter's top pointing outward (reads upright across the top of the ring).
    words = "MARKETING  ·  WEBSITE & CRM  ·  OPTIMISATION  ·  AI  ·  "
    font = bpy.data.fonts.load(str(FONTS / "anton-400.ttf"))
    ring_r, size = rad * 1.34, 0.075
    letters = []
    for ch in words:
        cu = bpy.data.curves.new("L", "FONT")
        cu.body, cu.font, cu.size, cu.extrude = ch, font, size, 0.004
        cu.align_x, cu.align_y = "CENTER", "BOTTOM"
        o = bpy.data.objects.new("Ring_" + ch, cu)
        bpy.context.collection.objects.link(o)
        o.data.materials.append(mat)
        letters.append(o)
    bpy.context.view_layer.update()
    adv = [max(o.dimensions.x, size * 0.32) + size * 0.10 for o in letters]
    scale = 2 * math.pi * ring_r / sum(adv)  # stretch spacing to close the circle exactly
    acc = 0.0
    for o, w in zip(letters, adv):
        ang = math.pi / 2 - (acc + w / 2) * scale / ring_r  # start at the top, run clockwise
        acc += w
        o.matrix_basis = Matrix.Translation((ring_r * math.cos(ang), ring_r * math.sin(ang), 0)) @ Matrix.Rotation(ang - math.pi / 2, 4, "Z")
        o.parent = rig
        no_shadow(o)
    return rig


def chakra_matrix(pos, fwd):
    """Where the camera's centre ray meets the chakra shell; India's centre if it misses."""
    r = R + CHAKRA_ALT
    b = pos.dot(fwd)
    disc = b * b - (pos.dot(pos) - r * r)
    if disc < 0:
        return tangent_matrix(INDIA, CHAKRA_ALT)
    hit = pos + fwd * (-b - math.sqrt(disc))
    return tangent_matrix((math.degrees(math.atan2(hit.y, hit.x)), math.degrees(math.asin(hit.z / r))), CHAKRA_ALT)


def sun_disc():
    mat = bpy.data.materials.new("SunDisc")
    g = G(mat)
    e = g.node("ShaderNodeEmission", Color=(1.0, 0.93, 0.80, 1), Strength=60.0)
    g.link(e.outputs[0], g.node("ShaderNodeOutputMaterial").inputs["Surface"])
    d = 3000.0
    ob = sphere("SunDisc", d * math.tan(math.radians(0.9)), mat, 3)
    ob.location = SUN * d
    for vis in ("shadow", "diffuse", "glossy", "transmission", "volume_scatter"):
        setattr(ob, "visible_" + vis, False)  # seen by the camera only; the sun lamp lights
    bpy.ops.object.light_add(type="SUN")
    L = bpy.context.object
    L.data.energy = 4.5
    L.data.angle = math.radians(0.53)
    L.data.color = (1.0, 0.97, 0.92)
    L.rotation_euler = SUN.to_track_quat("Z", "Y").to_euler()


def compositor(sc):
    tree = bpy.data.node_groups.new("Film", "CompositorNodeTree")
    sc.compositing_node_group = tree
    gi = tree.nodes.new("CompositorNodeRLayers")
    go = tree.nodes.new("NodeGroupOutput")
    tree.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    gl = tree.nodes.new("CompositorNodeGlare")
    gl.inputs["Type"].default_value = "Bloom"
    gl.inputs["Threshold"].default_value = 1.2
    gl.inputs["Strength"].default_value = 0.55
    gl.inputs["Size"].default_value = 0.6
    tree.links.new(gi.outputs[0], gl.inputs["Image"])
    tree.links.new(gl.outputs[0], go.inputs[0])


def bake(sc, earth, cam, rig, mats):
    values = {}
    for m in mats:
        for nd in m.node_tree.nodes:
            if nd.bl_idname == "ShaderNodeValue":
                values.setdefault(nd.name, []).append(nd.outputs[0])
    for f in range(sc.frame_start, sc.frame_end + 1):
        earth.rotation_euler = (0, 0, earth_angle(f))
        earth.keyframe_insert("rotation_euler", index=2, frame=f)
        pos, tgt = cam_state(f)
        cam.location = pos
        fwd = (tgt - pos).normalized()
        # North up: the projection of +Z (Earth's axis) onto the image plane.
        up = Vector((0, 0, 1))
        if abs(fwd.dot(up)) > 0.999:
            up = Vector((0, 1, 0))
        right = fwd.cross(up).normalized()
        up = right.cross(fwd)
        cam.matrix_world = Matrix((right, up, -fwd)).transposed().to_4x4() @ Matrix.Identity(4)
        cam.location = pos
        cam.keyframe_insert("location", frame=f)
        cam.keyframe_insert("rotation_euler", frame=f)
        # Clip planes follow altitude so close shots keep depth precision.
        alt = pos.length - R
        cam.data.clip_start = max(alt * 0.05, 0.0005)
        cam.data.clip_end = 20000
        cam.data.keyframe_insert("clip_start", frame=f)
        rig.matrix_world = chakra_matrix(pos, fwd)
        rig.keyframe_insert("location", frame=f)
        rig.keyframe_insert("rotation_euler", frame=f)
        # Faded out = not rendered at all: a fully transparent wheel still left a dark ring in
        # the close Kolkata shots, where it now sits (it follows the frame centre).
        off = fades(f)["chakra"] < 1e-4
        for ob in rig.children:
            ob.hide_render = off
            ob.keyframe_insert("hide_render", frame=f)
        for k, v in fades(f).items():
            for sock in values.get(k, []):
                sock.default_value = v
                sock.keyframe_insert("default_value", frame=f)
    # Linear interpolation: the curves are already eased per frame.
    for ob in bpy.data.objects:
        for ad in (ob.animation_data, getattr(ob.data, "animation_data", None)):
            if ad and ad.action:
                set_linear(ad.action)
    for m in mats:
        if m.node_tree.animation_data and m.node_tree.animation_data.action:
            set_linear(m.node_tree.animation_data.action)


def set_linear(action):
    curves = getattr(action, "fcurves", None)
    if curves is None:  # Blender 5 layered actions
        curves = [fc for layer in action.layers for strip in layer.strips for bag in strip.channelbags for fc in bag.fcurves]
    for fc in curves:
        for kp in fc.keyframe_points:
            kp.interpolation = "LINEAR"


def main():
    sc = reset()
    earth_m, cloud_m, atmo_m = earth_material(), cloud_material(), atmo_material()
    earth = sphere("Earth", R, earth_m)
    clouds = sphere("Clouds", R + 7 * KM, cloud_m, 6)
    clouds.parent = earth
    atmo = sphere("Atmosphere", R + 90 * KM, atmo_m, 6)
    for vis in ("shadow", "diffuse", "glossy", "transmission", "volume_scatter"):
        setattr(atmo, "visible_" + vis, False)  # camera-only glow
    rig = chakra()
    sun_disc()
    cd = bpy.data.cameras.new("Cam")
    cd.lens, cd.sensor_width, cd.sensor_fit = LENS, SENSOR, "HORIZONTAL"
    cam = bpy.data.objects.new("Cam", cd)
    sc.collection.objects.link(cam)
    sc.camera = cam
    compositor(sc)
    bake(sc, earth, cam, rig, [earth_m, cloud_m, atmo_m, bpy.data.materials["Chakra"]])
    sc["stages"] = json.dumps(STAGES)
    (HERE / "data/stages.json").write_text(json.dumps(STAGES))
    out = HERE / "data/earth_film.blend"
    bpy.ops.wm.save_as_mainfile(filepath=str(out), compress=True)
    print("saved", out)


main()
