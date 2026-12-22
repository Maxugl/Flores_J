// lily.js
// Lirio dorado: pétalos amarillos con vellosidad, estambres, pistilo lila y botón.

function addLilyPetal(fr, o, mode, nPts, nHair) {
  const C = {
    gold: [1.0, 0.93, 0.50], lemon: [1.0, 0.98, 0.72], pale: [1.0, 1.0, 0.90], deep: [0.55, 0.36, 0.02],
    nectar: [0.90, 0.84, 0.98], backGold: [0.88, 0.70, 0.14], backGreen: [0.62, 0.72, 0.26],
    wiltY: [0.88, 0.76, 0.26], wiltP: [0.74, 0.60, 0.30]
  };
  const S = petalSurface(o);
  const spots = [];
  for (let i = 0; i < (mode === 'lily' ? 90 : 40); i++) {
    spots.push([0.07 + 0.62 * Math.pow(rand(), 1.25), rnd(-0.8, 0.8), rnd(0.004, 0.011) * o.L]);
  }
  for (let i = 0; i < nPts; i++) {
    const u = Math.pow(rand(), 0.85), v = rnd(-1, 1), av = Math.abs(v);
    const P = S.pos(u, v), e = 0.004;
    const Pu = S.pos(u + e, v), Pv = S.pos(u, v + e);
    let nl = norm(cross([Pu[0] - P[0], Pu[1] - P[1], Pu[2] - P[2]], [Pv[0] - P[0], Pv[1] - P[1], Pv[2] - P[2]]));
    const ni = S.inner(u);
    if (nl[0] * ni[0] + nl[1] * ni[1] + nl[2] * ni[2] < 0) nl = [-nl[0], -nl[1], -nl[2]];
    let n = fr.dir(nl);
    const W = fr.pt(P);
    const front = n[2] > 0;
    if (!front) n = [-n[0], -n[1], -n[2]];
    let c;
    if (mode === 'wilt') {
      c = mix3(C.wiltY, C.wiltP, smooth(0.25, 0.9, av) * 0.8 + 0.15 * Math.sin(u * 9 + v * 3));
      c = mix3(c, C.pale, smooth(0.86, 1, av) * 0.8);
    } else if (front) {
      c = mix3(C.gold, C.lemon, smooth(0.25, 0.85, av) * 0.9 + 0.1 * u);
      if (av < 0.12 && u > 0.25) c = mix3(c, C.deep, 0.25 * (1 - av / 0.12));
      c = mix3(c, C.pale, Math.max(smooth(0.8, 1.0, av), smooth(0.86, 1, u) * 0.6));
      const nect = (1 - smooth(0.12, 0.5, u)) * (1 - smooth(0.08, 0.3 + 0.2 * (1 - u), av));
      c = mix3(c, C.nectar, nect);
    } else {
      c = mix3(C.backGold, C.backGreen, (1 - smooth(0.0, 0.35, av)) * 0.75);
      c = mix3(c, C.pale, smooth(0.8, 1, av) * 0.7);
    }
    if (front || mode === 'wilt') {
      const w = S.width(u);
      for (let s = 0; s < spots.length; s++) {
        const sp = spots[s], du = (u - sp[0]) * o.L, dv = (v - sp[1]) * w;
        if (du * du * 0.5 + dv * dv < sp[2] * sp[2]) { c = mix3(c, C.deep, mode === 'lily' ? 0.8 : 0.5); break; }
      }
    }
    const diff = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
    let sh = (0.50 + 0.85 * diff) * (0.55 + 0.45 * smooth(0, 0.3, u)) * (0.84 + 0.3 * rand());
    if (rand() < 0.04) sh *= 1.5;
    c = [Math.min(1, c[0] * sh), Math.min(1, c[1] * sh), Math.min(1, c[2] * sh)];
    put(PTS, W, c, [0, 0, 0], rand(), 0);
    if (i % 15 === 0) surfSamples.push(W);
  }
  for (let i = 0; i < nHair; i++) {
    const u = 0.06 + 0.94 * Math.pow(rand(), 0.8), v = rand() < 0.5 ? -1 : 1;
    const P = S.pos(u, v), Q = S.pos(Math.min(1.02, u + 0.03 * rnd(-1, 2)), v * 1.3);
    let d = norm([Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]]);
    d = norm([d[0] + rnd(-0.45, 0.45), d[1] + rnd(-0.45, 0.45), d[2] + rnd(-0.45, 0.45)]);
    const len = o.L * rnd(0.025, 0.072) * (rand() < 0.08 ? 2.1 : 1);
    const W = fr.pt(P), V = fr.dir(d).map(x => x * len);
    const base = mode === 'wilt' ? [0.95, 0.88, 0.6] : [1.0, 0.92, 0.5];
    const seed = rand();
    put(HAIR, W, base, V, seed, 0);
    put(HAIR, W, [1, 1, 0.85], V, seed, 1);
  }
}

function addLily(center, axis, L, opts = {}) {
  const fr = frame(center, axis), base = rnd(0, TAU), droop = !!opts.wilt;
  const n = opts.n || 11500;
  for (let k = 0; k < 2; k++) for (let i = 0; i < 3; i++) {
    const az = base + (i * TAU) / 3 + (k ? TAU / 6 : 0) + rnd(-0.12, 0.12);
    const o = {
      L: L * rnd(0.9, 1.06), W: L * (k ? rnd(0.2, 0.235) : rnd(0.15, 0.18)), az,
      phi0: droop ? rnd(0.05, 0.25) : rnd(0.7, 0.9),
      a1: droop ? rnd(0.3, 0.7) : rnd(0.9, 1.25),
      a2: droop ? rnd(0.2, 1.2) : rnd(1.2, 2.3),
      tw: rnd(-1.0, 1.0), bend: rnd(-0.18, 0.18), k: rnd(0.22, 0.4),
      ruf: rnd(0.16, 0.3), fr: rnd(16, 26), ph: rnd(0, TAU)
    };
    addLilyPetal(fr, o, droop ? 'wilt' : 'lily', k ? n : (n * 0.8) | 0, droop ? 320 : 540);
  }
  if (!droop) {
    const sb = rnd(0, TAU);
    for (let i = 0; i < 7; i++) {
      const pist = i === 6, a = pist ? rnd(0, TAU) : sb + (i * TAU) / 6 + rnd(-0.25, 0.25);
      const len = L * (pist ? 0.78 : rnd(0.55, 0.68)), spread = pist ? 0.12 : rnd(0.28, 0.42);
      const ca = Math.cos(a), sa = Math.sin(a);
      const at = t => { const r = spread * len * t * t, z = len * t * (1 - 0.15 * t); return [ca * r, sa * r, z]; };
      for (let k = 0; k < 420; k++) {
        const t = rand(), p = at(t), j = 0.007 * L;
        const c = pist ? [0.80, 0.85, 0.50] : mix3([0.80, 0.86, 0.36], [0.97, 0.80, 0.2], t);
        const sh = rnd(0.7, 1.15);
        put(PTS, fr.pt([p[0] + rnd(-j, j), p[1] + rnd(-j, j), p[2] + rnd(-j, j)]), c.map(x => Math.min(1, x * sh)), [0, 0, 0], rand(), 0);
      }
      const tip = at(1), t0 = at(0.96), ax = norm([tip[0] - t0[0], tip[1] - t0[1], tip[2] - t0[2]]);
      const side = norm(cross(ax, [ca, sa, 0.3]));
      for (let k = 0; k < (pist ? 140 : 340); k++) {
        const s = rnd(-1, 1), th = rnd(0, TAU), rr = (pist ? 0.022 : 0.02) * L * Math.sqrt(1 - s * s);
        const along = pist ? ax : side, o2 = cross(along, pist ? side : ax), hl = (pist ? 0.02 : 0.075) * L;
        const p = [0, 1, 2].map(q => tip[q] + along[q] * s * hl + (o2[q] * Math.cos(th) + (pist ? side[q] : ax[q]) * Math.sin(th)) * rr);
        const c = pist ? [0.74, 0.55, 0.92] : mix3([0.80, 0.55, 0.08], [1.0, 0.82, 0.25], rand());
        put(PTS, fr.pt(p), c, [0, 0, 0], rand(), 0);
      }
    }
  }
}

function addLilyBud(center, axis, L) {
  const fr = frame(center, axis);
  for (let i = 0; i < 7200; i++) {
    const s = rand(), th = rnd(0, TAU), rib = Math.cos(3 * th);
    const rad = 0.17 * L * Math.pow(Math.sin(Math.PI * Math.pow(s, 0.72)), 0.8) * (1 + 0.1 * rib);
    const p = fr.pt([rad * Math.cos(th), rad * Math.sin(th), s * L]);
    let n = fr.dir(norm([Math.cos(th), Math.sin(th), 0.25 - s * 0.5]));
    if (n[2] < 0) n = n.map(x => -x);
    let c = mix3([0.28, 0.46, 0.14], [0.88, 0.84, 0.3], smooth(0.05, 0.55, s));
    if (rib < -0.75) c = mix3(c, [0.3, 0.4, 0.1], 0.6);
    const sh = (0.3 + 0.8 * Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2])) * rnd(0.85, 1.15);
    put(PTS, p, c.map(x => Math.min(1, x * sh)), [0, 0, 0], rand(), 0);
    if (i % 15 === 0) surfSamples.push(p);
    if (i % 24 === 0) {
      const d = fr.dir(norm([Math.cos(th) + rnd(-0.4, 0.4), Math.sin(th) + rnd(-0.4, 0.4), rnd(-0.3, 0.5)])).map(x => x * L * rnd(0.02, 0.05));
      const seed = rand();
      put(HAIR, p, [0.9, 0.88, 0.5], d, seed, 0);
      put(HAIR, p, [1, 1, 0.85], d, seed, 1);
    }
  }
}
