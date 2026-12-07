// GLSL for the scroll-driven 3D coffee spill in the hero.
// The liquid is a real signed-distance volume (spheres smoothly fused together),
// ray-marched with a perspective camera, so it has genuine depth, normals and
// lighting instead of being a flat overlay or a frame sequence.

export const coffeeSpillVertex = /* glsl */ `#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

export const coffeeSpillFragment = /* glsl */ `#version 300 es
precision highp float;

#define MAX_BALLS 40
#define STEPS 44

uniform vec2  uRes;              // drawing buffer size in device pixels
uniform vec2  uView;             // viewport size in CSS pixels
uniform float uFocal;            // focal length in CSS pixels
uniform int   uCount;            // live sphere count
uniform vec4  uBalls[MAX_BALLS]; // xyz world position (CSS px, y down), w radius
uniform vec4  uProps[MAX_BALLS]; // x cream amount, y vertical stretch, z ice, w spare
uniform float uOpacity;
uniform vec4  uScreenBounds;     // xy min / zw max of the liquid on screen
uniform vec3  uBoxMin;
uniform vec3  uBoxMax;

out vec4 fragColor;

float hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

float vnoise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  float a = mix(mix(hash13(i), hash13(i + vec3(1, 0, 0)), f.x),
                mix(hash13(i + vec3(0, 1, 0)), hash13(i + vec3(1, 1, 0)), f.x), f.y);
  float b = mix(mix(hash13(i + vec3(0, 0, 1)), hash13(i + vec3(1, 0, 1)), f.x),
                mix(hash13(i + vec3(0, 1, 1)), hash13(i + vec3(1, 1, 1)), f.x), f.y);
  return mix(a, b, f.z);
}

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

float mapScene(vec3 p, out float cream, out float ice) {
  float d = 1e6;
  float best = 1e6;
  cream = 0.0;
  ice = 0.0;
  for (int i = 0; i < MAX_BALLS; i++) {
    if (i >= uCount) break;
    vec4 b = uBalls[i];
    vec4 pr = uProps[i];
    vec3 radii = vec3(b.w, b.w * pr.y, b.w);
    vec3 rel = p - b.xyz;
    float k0 = length(rel / radii);
    float k1 = length(rel / (radii * radii));
    float di = k1 > 1e-5 ? k0 * (k0 - 1.0) / k1 : -b.w;
    if (di < best) {
      best = di;
      cream = pr.x;
      ice = pr.z;
    }
    d = smin(d, di, max(2.0, b.w * 0.9));
  }
  return d;
}

vec3 normalAt(vec3 p) {
  float c;
  float i;
  vec2 e = vec2(0.7, -0.7);
  return normalize(
    e.xyy * mapScene(p + e.xyy, c, i) +
    e.yyx * mapScene(p + e.yyx, c, i) +
    e.yxy * mapScene(p + e.yxy, c, i) +
    e.xxx * mapScene(p + e.xxx, c, i));
}

vec3 shade(vec3 p, vec3 n, vec3 rd, float cream, float ice) {
  vec3 v = -rd;
  float swirl = vnoise(p * 0.045);

  vec3 coffee = vec3(0.30, 0.145, 0.070);
  vec3 crema = vec3(0.46, 0.265, 0.130);
  vec3 milk = vec3(0.78, 0.68, 0.55);

  vec3 albedo = mix(coffee, crema, smoothstep(0.25, 0.78, swirl) * 0.7);
  albedo = mix(albedo, milk, clamp(cream, 0.0, 1.0) * smoothstep(0.32, 0.95, swirl) * 0.85);
  albedo = mix(albedo, vec3(0.86, 0.92, 0.96), ice);

  vec3 L1 = normalize(vec3(-0.55, -0.78, 0.62));
  vec3 L2 = normalize(vec3(0.82, 0.10, 0.42));
  vec3 h1 = normalize(L1 + v);
  vec3 h2 = normalize(L2 + v);

  float diff = max(dot(n, L1), 0.0);
  float ndv = max(dot(n, v), 0.0);
  float fres = pow(1.0 - ndv, 4.5);
  float nhl = max(dot(n, h1), 0.0);

  float spec = pow(nhl, mix(90.0, 300.0, ice)) * mix(2.6, 5.0, ice)
             + pow(nhl, 14.0) * 0.38;
  float spec2 = pow(max(dot(n, h2), 0.0), 40.0) * 0.6;

  vec3 col = albedo * mix(0.34 + 0.92 * diff, 0.62 + 0.55 * diff, ice);
  col += vec3(1.0, 0.97, 0.92) * spec;
  col += vec3(1.0, 0.86, 0.62) * spec2;
  col += vec3(0.62, 0.26, 0.07) * fres * mix(0.45, 0.0, ice);
  col += vec3(0.60, 0.78, 0.95) * fres * ice * 0.9;

  return col;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 css = vec2(uv.x, 1.0 - uv.y) * uView;
  if (css.x < uScreenBounds.x || css.x > uScreenBounds.z ||
      css.y < uScreenBounds.y || css.y > uScreenBounds.w) discard;

  vec2 sp = css - uView * 0.5;
  vec3 ro = vec3(0.0, 0.0, -uFocal);
  vec3 rd = normalize(vec3(sp, uFocal));

  vec3 inv = 1.0 / rd;
  vec3 t0 = (uBoxMin - ro) * inv;
  vec3 t1 = (uBoxMax - ro) * inv;
  vec3 tmin = min(t0, t1);
  vec3 tmax = max(t0, t1);
  float tNear = max(max(tmin.x, tmin.y), tmin.z);
  float tFar = min(min(tmax.x, tmax.y), tmax.z);
  tNear = max(tNear, 0.0);
  if (tFar <= tNear) discard;

  float t = tNear;
  float d = 1.0;
  float cream = 0.0;
  float ice = 0.0;
  bool hit = false;

  for (int i = 0; i < STEPS; i++) {
    vec3 pos = ro + rd * t;
    float c;
    float ic;
    d = mapScene(pos, c, ic);
    if (d < 0.35) {
      hit = true;
      cream = c;
      ice = ic;
      break;
    }
    t += max(d * 0.8, 0.7);
    if (t > tFar) break;
  }

  if (!hit) discard;

  vec3 pos = ro + rd * t;
  vec3 n = normalAt(pos);
  vec3 col = shade(pos, n, rd, cream, ice);
  fragColor = vec4(col, uOpacity);
}
`;
