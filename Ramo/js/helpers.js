// helpers.js
// Ayudas compartidas: tallos (curvas de Bézier), superficie paramétrica de pétalo, hojas y líneas de conexión.

function addStem(a, ctrl, b, rad, nPts = 3600, darkCol = [0.14, 0.30, 0.11], liteCol = [0.28, 0.50, 0.18]) {
  for (let i = 0; i < nPts; i++) {
    const t = rand(), m = 1 - t, th = rnd(0, TAU);
    const c = [0, 1, 2].map(q => m * m * a[q] + 2 * m * t * ctrl[q] + t * t * b[q]);
    const n = [Math.cos(th), 0, Math.sin(th)];
    const p = [c[0] + n[0] * rad, c[1], c[2] + n[2] * rad];
    const diff = Math.max(0, n[0] * LIGHT[0] + Math.abs(n[2]) * LIGHT[2]);
    const col = mix3(darkCol, liteCol, 0.25 + 0.75 * diff);
    const sh = rnd(0.82, 1.15);
    put(PTS, p, col.map(x => Math.min(1, x * sh)), [0, 0, 0], rand(), 0);
    if (i % 45 === 0) surfSamples.push(p);
  }
}

function addConnections(count = 5600, tint = [1.0, 0.94, 0.92]) {
  const bins = new Map(), bh = 0.022;
  surfSamples.forEach((p, i) => {
    const k = Math.floor(p[1] / bh);
    if (!bins.has(k)) bins.set(k, []);
    bins.get(k).push(i);
  });
  let made = 0, guard = 0;
  while (made < count && guard++ < 220000) {
    const a = surfSamples[(rand() * surfSamples.length) | 0];
    if (!a) break;
    const row = bins.get(Math.floor(a[1] / bh) + ((rand() * 3) | 0) - 1);
    if (!row) continue;
    const b = surfSamples[row[(rand() * row.length) | 0]];
    const dx = Math.abs(a[0] - b[0]);
    if (dx < 0.24 || dx > 1.48) continue;
    const z = Math.min(a[2], b[2]) - rnd(0.22, 0.54);
    const g = rnd(0.30, 0.88);
    const col = [g * tint[0], g * tint[1], g * tint[2]];
    put(CONN, [a[0], a[1], z], col, [0, 0, 0], rand(), 0);
    put(CONN, [b[0], b[1], z], col, [0, 0, 0], rand(), 0);
    made++;
  }
}

function petalSurface(o) {
  const N = 130, R = new Float32Array(N + 1), Zt = new Float32Array(N + 1), PH = new Float32Array(N + 1);
  let r = (o.r0 ?? 0.03) * o.L, z = 0;
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const ph = o.phi0 + o.a1 * u + o.a2 * u * u * u;
    R[i] = r; Zt[i] = z; PH[i] = ph;
    r += Math.sin(ph) * o.L / N;
    z += Math.cos(ph) * o.L / N;
  }
  const ca = Math.cos(o.az), sa = Math.sin(o.az);
  const p1 = o.wp1 ?? 0.78, p2 = o.wp2 ?? 0.72;
  const width = u => o.W * Math.pow(Math.sin(Math.PI * Math.pow(clamp(u, 0, 1), p1)), p2);

  function pos(u, v) {
    const uc = clamp(u, 0, 1), f = uc * N, i = Math.min(N - 1, f | 0), t = f - i;
    const rr = R[i] + (R[i + 1] - R[i]) * t, zz = Zt[i] + (Zt[i + 1] - Zt[i]) * t, ph = PH[i] + (PH[i + 1] - PH[i]) * t;
    const w = width(uc);
    const nr = -Math.cos(ph), nz = Math.sin(ph);
    const tw = o.tw * uc, ct = Math.cos(tw), st = Math.sin(tw);
    const off = w * (-o.k * v * v
      + o.ruf * Math.sin(uc * o.fr + o.ph + v * 1.3) * v * v * smooth(0.15, 0.6, uc)
      + o.ruf * 0.45 * Math.sin(uc * o.fr * 2.2 + o.ph * 2 - v * 2.0) * Math.abs(v) * v * v * uc
      - (o.keel ?? 0.10) * Math.exp(-(v * v) / 0.02));
    const sv = v * w;
    const sideAmt = sv * ct - off * st, nAmt = sv * st + off * ct;
    const rad = rr + nr * nAmt, zloc = zz + nz * nAmt, tang = sideAmt + o.bend * uc * uc * o.L;
    return [ca * rad - sa * tang, sa * rad + ca * tang, zloc];
  }
  function inner(u) {
    const i = Math.round(clamp(u, 0, 1) * N), ph = PH[i];
    return [-Math.cos(ph) * ca, -Math.cos(ph) * sa, Math.sin(ph)];
  }
  return { pos, width, inner };
}

function addLeaf(origin, axis, az, L, wRatio = 0.14, dCol = [0.10, 0.26, 0.08], lCol = [0.32, 0.52, 0.18], nPts = 5200) {
  const fr = frame(origin, axis);
  const o = {
    L, W: L * wRatio, az, phi0: rnd(0.85, 1.25), a1: rnd(0.25, 0.65), a2: rnd(0, 0.45),
    tw: rnd(-0.5, 0.5), bend: rnd(-0.12, 0.12), k: 0.45, ruf: 0.06, fr: 9, ph: rnd(0, TAU)
  };
  const S = petalSurface(o);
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
    let c = mix3(dCol, lCol, 0.25 + 0.55 * rand() * u);
    if (av < 0.07) c = mix3(c, lCol, 0.6);
    const diff = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
    const sh = (0.36 + 0.78 * diff) * (0.55 + 0.45 * smooth(0, 0.3, u)) * (0.85 + 0.30 * rand());
    put(PTS, W, [Math.min(1, c[0] * sh), Math.min(1, c[1] * sh), Math.min(1, c[2] * sh)], [0, 0, 0], rand(), 0);
    if (i % 18 === 0) surfSamples.push(W);
  }
  for (let i = 0; i < 140; i++) {
    const u = 0.08 + 0.92 * Math.pow(rand(), 0.8), v = rand() < 0.5 ? -1 : 1;
    const P = S.pos(u, v), Q = S.pos(Math.min(1.02, u + 0.03 * rnd(-1, 2)), v * 1.3);
    let d = norm([Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]]);
    d = norm([d[0] + rnd(-0.4, 0.4), d[1] + rnd(-0.4, 0.4), d[2] + rnd(-0.4, 0.4)]);
    const W = fr.pt(P), V = fr.dir(d).map(x => x * o.L * rnd(0.02, 0.048));
    const seed = rand();
    put(HAIR, W, [0.45, 0.62, 0.32], V, seed, 0);
    put(HAIR, W, [0.72, 0.84, 0.56], V, seed, 1);
  }
}

