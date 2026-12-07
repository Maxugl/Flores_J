// rose.js
// La rosa: espiral de pétalos con ángulo áureo, sépalos, estambres y vellosidad.

function addRose(center, axis, L, opts = {}) {
  const fr = frame(center, axis);
  const nPetals = opts.petals || 22;
  const dens = opts.dens || 1;
  const variant = opts.variant || 'crimson';
  const baseAz = rnd(0, TAU);
  const goldenAngle = 2.3999632;

  const pal = variant === 'blush'
    ? { heart: [0.76, 0.16, 0.30], mid: [0.96, 0.56, 0.66], rim: [1.00, 0.88, 0.90], dark: [0.46, 0.06, 0.16] }
    : variant === 'coral'
    ? { heart: [0.72, 0.08, 0.14], mid: [0.95, 0.28, 0.32], rim: [1.00, 0.64, 0.58], dark: [0.38, 0.02, 0.06] }
    : { heart: [0.44, 0.01, 0.08], mid: [0.84, 0.05, 0.18], rim: [0.98, 0.36, 0.48], dark: [0.24, 0.00, 0.04] };

  for (let i = 0; i < 1100 * dens; i++) {
    const s = rand(), th = rnd(0, TAU);
    const rad = (0.04 + 0.11 * Math.sin(Math.PI * Math.pow(s, 0.7))) * L;
    const p = fr.pt([rad * Math.cos(th), rad * Math.sin(th), (s - 1.0) * 0.16 * L]);
    const c = mix3([0.14, 0.30, 0.10], [0.32, 0.52, 0.18], rand());
    put(PTS, p, c, [0, 0, 0], rand(), 0);
  }

  for (let s = 0; s < 5; s++) {
    const saz = baseAz + (s * TAU) / 5;
    addLeaf(fr.pt([0, 0, -0.02 * L]), fr.dir([0, 0, -1]), saz, L * 0.46, 0.22, [0.14, 0.32, 0.10], [0.34, 0.54, 0.20], 750);
  }

  for (let k = 0; k < 520 * dens; k++) {
    const th = rnd(0, TAU), r = 0.085 * L * Math.sqrt(rand()), z = (0.06 + 0.14 * rand()) * L;
    const p = fr.pt([r * Math.cos(th), r * Math.sin(th), z]);
    const c = rand() < 0.6 ? [0.98, 0.82, 0.22] : [0.82, 0.44, 0.10];
    put(PTS, p, c, [0, 0, 0], rand(), 0);
  }

  for (let idx = 0; idx < nPetals; idx++) {
    const t = idx / (nPetals - 1);
    const az = baseAz + idx * goldenAngle;
    const pL = L * (0.48 + 0.54 * Math.pow(t, 0.72));
    const pW = pL * (0.64 + 0.28 * t);
    const o = {
      L: pL,
      W: pW,
      az,
      r0: 0.03 + 0.14 * t,
      wp1: 0.52,
      wp2: 0.48,
      phi0: 0.18 + 0.92 * Math.pow(t, 1.15),
      a1: 0.25 + 0.45 * t,
      a2: -0.15 + 1.05 * Math.pow(t, 1.5),
      tw: rnd(-0.22, 0.22),
      bend: rnd(-0.08, 0.08),
      k: 0.42 - 0.14 * t,
      ruf: 0.06 + 0.08 * t,
      fr: rnd(9, 14),
      ph: rnd(0, TAU),
      keel: 0.02
    };

    const S = petalSurface(o);
    const nPts = ((2400 + 1800 * t) * dens) | 0;
    for (let i = 0; i < nPts; i++) {
      const u = Math.pow(rand(), 0.85), v = rnd(-1, 1), av = Math.abs(v);
      const P = S.pos(u, v), e = 0.004;
      const Pu = S.pos(u + e, v), Pv = S.pos(u, v + e);
      let nl = norm(cross([Pu[0] - P[0], Pu[1] - P[1], Pu[2] - P[2]], [Pv[0] - P[0], Pv[1] - P[1], Pv[2] - P[2]]));
      const ni = S.inner(u);
      if (nl[0] * ni[0] + nl[1] * ni[1] + nl[2] * ni[2] < 0) nl = [-nl[0], -nl[1], -nl[2]];
      let n = fr.dir(nl);
      const W = fr.pt(P);
      if (n[2] < 0) n = [-n[0], -n[1], -n[2]];

      let c = mix3(pal.heart, pal.mid, smooth(0.10, 0.72, u) * (0.45 + 0.55 * t));
      c = mix3(c, pal.dark, (1.0 - t) * (1.0 - smooth(0.35, 0.95, u)) * 0.65);
      const rimMask = Math.max(smooth(0.76, 1.0, u), smooth(0.78, 1.0, av) * 0.75);
      c = mix3(c, pal.rim, rimMask * (0.45 + 0.45 * t));

      const diff = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
      let sh = (0.38 + 0.80 * diff) * (0.52 + 0.48 * smooth(0.0, 0.40, u)) * (0.86 + 0.28 * rand());
      if (rimMask > 0.45 && rand() < 0.07) sh *= 1.45;
      put(PTS, W, [Math.min(1, c[0] * sh), Math.min(1, c[1] * sh), Math.min(1, c[2] * sh)], [0, 0, 0], rand(), 0);
      if (i % 18 === 0) surfSamples.push(W);
    }

    const nHair = ((95 + 85 * t) * dens) | 0;
    for (let i = 0; i < nHair; i++) {
      const u = 0.25 + 0.75 * Math.pow(rand(), 0.75), v = rnd(-1, 1);
      if (u < 0.82 && Math.abs(v) < 0.85) continue;
      const P = S.pos(u, v), Q = S.pos(Math.min(1.02, u + 0.03), v * 1.15);
      let d = norm([Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]]);
      d = norm([d[0] + rnd(-0.4, 0.4), d[1] + rnd(-0.4, 0.4), d[2] + rnd(-0.4, 0.4)]);
      const W = fr.pt(P), V = fr.dir(d).map(x => x * pL * rnd(0.025, 0.065));
      const seed = rand();
      put(HAIR, W, pal.rim, V, seed, 0);
      put(HAIR, W, [1.0, 0.92, 0.94], V, seed, 1);
    }
  }
}

