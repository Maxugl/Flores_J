// shaders.js
// Shaders GLSL: vertex (animación, apertura, perspectiva) y fragment (color).

const VS = `
attribute vec3 aPos, aCol, aVec;
attribute vec2 aSF;
uniform mat3 uR;
uniform float uT, uF, uAsp, uPs, uAlpha, uBias, uHair, uCamW, uCamY, uBloom, uDir;
uniform float uSoft, uPsMul, uExp;
uniform vec3 uHC;
varying vec4 vC;
varying float vSoft;

vec3 flow(vec3 p, float t) {
  return vec3(
    sin(p.y * 1.9 + t * 0.55) + 0.6 * sin(p.z * 3.1 + p.x * 1.3 + t * 0.37),
    sin(p.x * 2.2 + t * 0.47 + 1.7) + 0.6 * sin(p.z * 2.7 - t * 0.41 + p.y * 0.9),
    sin(p.x * 2.9 + p.y * 1.1 + t * 0.43) + 0.6 * sin(p.y * 2.5 - t * 0.52)
  );
}

void main() {
  float s = aSF.x;
  float tip = aSF.y;
  vec3 p = aPos;

  // Staggered botanical bloom unfurl: stems rise first, petals & filaments spiral open
  float radial = length(p.xz);
  float heightNorm = clamp((p.y + 2.65) / 4.2, 0.0, 1.0);
  float stagger = clamp(heightNorm * 0.34 + radial * 0.20 + s * 0.16, 0.0, 0.68);
  float b = uSoft > 0.5 ? 1.0 : clamp((uBloom - stagger) / max(0.001, 1.0 - stagger), 0.0, 1.0);
  // Smooth ease-out-back overshoot so petals unfurl organically
  float inv = 1.0 - b;
  float unfurl = 1.0 - inv * inv * inv * (1.0 - 0.38 * sin(b * 3.14159265));

  vec3 budAnchor = vec3(0.0, -2.55, -0.20);
  vec3 rel = p - budAnchor;
  float twist = (1.0 - unfurl) * 1.35 * uDir;
  float ct = cos(twist), st = sin(twist);
  rel.xz = mat2(ct, -st, st, ct) * rel.xz;
  rel.xz *= mix(0.06, 1.0, unfurl);
  rel.y *= mix(0.14, 1.0, smoothstep(0.0, 0.85, unfurl));
  p = budAnchor + rel;
  if (uSoft > 0.5) p = uHC + (p - uHC) * uExp;   // el halo se expande al exhalar

  p += 0.042 * flow(p, uT);
  p += 0.011 * flow(p * 3.7 + 4.0, uT * 1.9);
  p += 0.0035 * vec3(
    sin(uT * 2.3 + s * 90.0),
    cos(uT * 2.9 + s * 70.0),
    sin(uT * 1.7 + s * 50.0)
  );

  vec3 hv = aVec * uHair * (0.7 + 0.5 * sin(uT * 1.4 + s * 40.0));
  hv += length(aVec) * 0.4 * vec3(
    sin(uT * 2.1 + s * 61.0),
    cos(uT * 1.7 + s * 47.0),
    sin(uT * 1.3 + s * 29.0)
  );
  p += tip * hv * unfurl;

  vec3 q = uR * p;
  float w = uCamW - q.z;
  gl_Position = vec4(q.x * uF / uAsp, (q.y + uCamY) * uF, (-q.z * 0.15 - uBias) * w, w);
  gl_PointSize = uPs * (0.35 + 0.65 * unfurl) * uCamW / w * (uSoft > 0.5 ? uPsMul * (0.55 + 1.1 * s) : 1.0);
  float fade = smoothstep(0.0, 0.35, b);
  vSoft = uSoft;
  vC = vec4(aCol * (0.45 + 0.55 * fade), uAlpha * fade * (1.0 - 0.45 * tip));
}
`;

const FS = `
precision mediump float;
varying vec4 vC;
varying float vSoft;
void main() {
  float a = vC.a;
  if (vSoft > 0.5) {                       // puntos suaves y redondos para el brillo
    float d = length(gl_PointCoord - 0.5) * 2.0;
    a *= pow(max(0.0, 1.0 - d), 2.0);
  }
  gl_FragColor = vec4(vC.rgb, a);
}
`;
