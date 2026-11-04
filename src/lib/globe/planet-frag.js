// Fragment shader for the home hero's planet: one full-screen pass (paired with the engine's
// `shaders.postVert`) that ray-casts an analytic sphere per pixel and writes HDR radiance.
//
//   - procedural continents (value-noise fbm on the unit sphere, so no seams or poles)
//   - ocean specular glint from the sun
//   - night-side city lights in gold (bright enough to feed the bloom pass)
//   - a gold/champagne Rayleigh-style rim, integrated by marching the atmosphere shell
//   - Art Deco palette only: midnight oceans, emerald land, gold light — no violet
//   - soft terminator and a thin, slowly drifting cloud layer
//
// The ground outside the planet is pure black: the canvas is composited with
// `mix-blend-mode: screen`, so black adds nothing and the planet reads as emitted light.
export const planetFrag = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 outColor;

uniform vec2  u_res;      // target size in pixels
uniform mat3  u_toPlanet; // world -> planet frame (spin, axial tilt, pointer parallax)
uniform vec3  u_sun;      // direction TO the sun, world space, normalised
uniform float u_cloud;    // cloud drift phase (radians)
uniform float u_ldr;      // 1.0 when the target cannot hold HDR values

const float R_PLANET = 1.0;
const float R_ATMOS  = 1.085;
const float H_SCALE  = 0.022;            // atmosphere scale height (in planet radii)
const vec3  GOLD      = vec3(0.788, 0.635, 0.153); // --colors-palette-gold      #C9A227
const vec3  CHAMPAGNE = vec3(0.910, 0.847, 0.651); // --colors-palette-champagne #E8D8A6
const vec3  EMERALD   = vec3(0.043, 0.369, 0.318); // --colors-palette-emerald   #0B5E51
const vec3  MIDNIGHT  = vec3(0.055, 0.102, 0.141); // --colors-palette-midnight  #0E1A24
const vec3  CREAM     = vec3(0.953, 0.929, 0.875); // --colors-palette-cream     #F3EDDF

// ---- noise ---------------------------------------------------------------------------
float hash(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.71, 0.113, 0.419));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float noise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i + vec3(0, 0, 0)), hash(i + vec3(1, 0, 0)), f.x),
                 mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x),
                 mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float fbm(vec3 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 6; i++) {
    s += a * noise(p);
    p = p * 2.03 + vec3(1.7, 9.2, 3.1);
    a *= 0.5;
  }
  return s;
}

// ---- geometry ------------------------------------------------------------------------
vec2 sphere(vec3 ro, vec3 rd, float r) {
  float b = dot(ro, rd);
  float c = dot(ro, ro) - r * r;
  float h = b * b - c;
  if (h < 0.0) return vec2(-1.0);
  h = sqrt(h);
  return vec2(-b - h, -b + h);
}

// Continental height in the planet frame; > 0 is land.
float height(vec3 q) {
  vec3 w = q * 1.6 + 0.35 * vec3(fbm(q * 2.1 + 4.0), fbm(q * 2.1 + 9.0), fbm(q * 2.1 + 13.0));
  return fbm(w * 1.9) - 0.53;
}

// ---- atmosphere ----------------------------------------------------------------------
// Single-scatter march through the shell between t0 and t1. Returns scattered light (rgb)
// and the transmittance towards the camera (a).
vec4 atmosphere(vec3 ro, vec3 rd, float t0, float t1) {
  const int STEPS = 16;
  float dt = (t1 - t0) / float(STEPS);
  float depth = 0.0;
  vec3 light = vec3(0.0);
  float mu = dot(rd, u_sun);
  float phase = 0.75 * (1.0 + mu * mu);           // Rayleigh phase
  for (int i = 0; i < STEPS; i++) {
    vec3 p = ro + rd * (t0 + dt * (float(i) + 0.5));
    float r = length(p);
    float dens = exp(-(r - R_PLANET) / H_SCALE);
    depth += dens * dt;
    // How much sun reaches this sample: soft across the terminator so the rim wraps
    // a little way into the night side instead of ending on a line.
    float sunlit = smoothstep(-0.22, 0.30, dot(p / r, u_sun));
    light += dens * dt * sunlit * exp(-depth * 2.2);
  }
  // Gilded rim: a gold core warming out to champagne (scaled for gold's higher luminance).
  vec3 tint = mix(GOLD, CHAMPAGNE, 0.35);
  vec3 col = light * phase * tint * 2.2;
  return vec4(col, exp(-depth * 2.6));
}

void main() {
  vec2 p = v_uv * 2.0 - 1.0;
  p.x *= u_res.x / u_res.y;

  vec3 ro = vec3(0.0, 0.0, 3.35);
  vec3 rd = normalize(vec3(p, -2.15));

  vec3 col = vec3(0.0);
  vec2 ta = sphere(ro, rd, R_ATMOS);

  if (ta.y > 0.0) {
    vec2 tp = sphere(ro, rd, R_PLANET);
    float tEnd = ta.y;
    float trans = 1.0;

    if (tp.x > 0.0) {
      tEnd = tp.x;
      vec3 n = normalize(ro + rd * tp.x);  // world-space normal (unit sphere)
      vec3 q = u_toPlanet * n;             // planet-frame position

      float ndl = dot(n, u_sun);
      float day = smoothstep(-0.12, 0.22, ndl);        // soft terminator
      float night = 1.0 - smoothstep(-0.30, 0.04, ndl);
      float view = max(dot(n, -rd), 0.0);

      float h = height(q);
      float land = smoothstep(0.0, 0.025, h);
      float lat = abs(q.y);

      // surface albedo — deep, desaturated, so the light does the work
      vec3 ocean = mix(MIDNIGHT * 0.18, MIDNIGHT * 0.55, smoothstep(-0.18, 0.0, h));
      vec3 ground = mix(EMERALD * 0.16, mix(EMERALD, CHAMPAGNE, 0.25) * 0.30, smoothstep(0.02, 0.22, h));
      ground = mix(ground, EMERALD * 0.20, 0.5 * smoothstep(0.35, 0.0, lat) * (1.0 - smoothstep(0.04, 0.14, h)));
      float ice = smoothstep(0.80, 0.90, lat + 0.06 * fbm(q * 8.0));
      vec3 albedo = mix(mix(ocean, ground, land), CHAMPAGNE * 0.62, ice);

      vec3 sunCol = mix(CREAM, CHAMPAGNE, 0.3) * 1.9;
      vec3 c = albedo * sunCol * max(ndl, 0.0) * day;

      // ocean glint (Blinn-Phong, broadened towards the limb)
      vec3 hv = normalize(u_sun - rd);
      float glint = pow(max(dot(n, hv), 0.0), 90.0) * 2.2 + pow(max(dot(n, hv), 0.0), 12.0) * 0.06;
      c += mix(CREAM, CHAMPAGNE, 0.5) * glint * (1.0 - land) * (1.0 - ice) * day;

      // clouds: a thin drifting layer, lit by day, faintly gold at night
      float ca = u_cloud;
      vec3 cq = vec3(q.x * cos(ca) - q.z * sin(ca), q.y, q.x * sin(ca) + q.z * cos(ca));
      float cloud = smoothstep(0.56, 0.78, fbm(cq * 3.2 + vec3(0.0, 2.0, 0.0)));
      c = mix(c, CREAM * 0.85 * 1.5 * max(ndl, 0.0) * day, cloud * 0.5);
      c += GOLD * cloud * 0.012 * night;

      // night-side city lights: clustered on low, temperate land, threaded along "roads"
      float clusters = smoothstep(0.50, 0.78, fbm(q * 9.0 + 3.0));
      float sparks = pow(noise(q * 120.0), 5.0) * 4.0 + pow(noise(q * 46.0), 3.0) * 0.8;
      float habitable = land * (1.0 - ice) * smoothstep(0.30, 0.04, h) * smoothstep(0.78, 0.45, lat);
      float cities = clusters * sparks * habitable * (1.0 - cloud * 0.7);
      vec3 cityCol = mix(GOLD, CHAMPAGNE, 0.30); // gold, lifted a touch so it stays gold (not orange) through ACES
      c += cityCol * cities * night * mix(1.2, 2.6, 1.0 - u_ldr);

      // the atmosphere itself scatters a little over the disc
      c += CHAMPAGNE * 0.022 * pow(1.0 - view, 3.0) * day;

      vec4 atm = atmosphere(ro, rd, max(ta.x, 0.0), tEnd);
      trans = atm.a;
      col = c * trans + atm.rgb;
    } else {
      vec4 atm = atmosphere(ro, rd, max(ta.x, 0.0), tEnd);
      col = atm.rgb;
    }
  }

  // LDR fallback: keep the brightest light below clipping so it still rolls off softly.
  col = mix(col, col / (1.0 + col), u_ldr * 0.5);
  outColor = vec4(max(col, 0.0), 1.0);
}`;
