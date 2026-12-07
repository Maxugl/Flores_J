// bouquet.js
// El ramo: reparte las rosas en anillos, dibuja tallos en abanico y agrega hojas.

function buildRoseBouquet() {
  const root = [0.0, -2.9, -0.6];              // punto donde se unen los tallos (mano)
  const pivot = root;                          // la cúpula nace en el mismo punto
  const R = 3.6;                               // largo de los tallos hasta las flores
  const a0 = norm([0.0, 0.92, 0.40]);          // el ramo se inclina hacia quien lo mira
  const cap = frame([0, 0, 0], a0);
  const dirOf = (phi, th) => cap.dir([Math.sin(phi) * Math.cos(th), Math.sin(phi) * Math.sin(th), Math.cos(phi)]);

  const variants = ['crimson', 'blush', 'coral'];
  const blooms = [];
  // [cantidad, ángulo polar phi, giro inicial, tamaño L, pétalos]
  const rings = [
    [1, 0.00, 0.0, 0.96, 25],
    [6, 0.32, 0.3, 0.86, 22],
    [11, 0.62, 0.1, 0.80, 20]
  ];
  let vi = 0;
  for (const [n, phi, off, L, petals] of rings) {
    for (let k = 0; k < n; k++) {
      const th = off + (k / n) * TAU + rnd(-0.05, 0.05);
      const ph = phi + (n > 1 ? rnd(-0.025, 0.025) : 0);
      const d = dirOf(ph, th);
      const Rk = R * (1 + (n > 1 ? rnd(-0.03, 0.03) : 0));
      const c = [pivot[0] + d[0] * Rk, pivot[1] + d[1] * Rk, pivot[2] + d[2] * Rk];
      blooms.push({ c, a: d, L: L * rnd(0.95, 1.05), petals, variant: variants[vi++ % 3], dens: 0.5 });
    }
  }

  // follaje: hojas que asoman entre y detrás de las rosas, pegadas a los tallos
  const nLeaves = 12;
  for (let k = 0; k < nLeaves; k++) {
    const th = (k / nLeaves) * TAU + rnd(-0.1, 0.1);
    const dpos = dirOf(0.74, th);
    const o = [pivot[0] + dpos[0] * R * 0.84, pivot[1] + dpos[1] * R * 0.84, pivot[2] + dpos[2] * R * 0.84];
    const dax = dirOf(1.05, th);
    addLeaf(o, dax, th, 1.30, 0.24, [0.10, 0.26, 0.08], [0.32, 0.52, 0.18], 2800);
  }

  // tallos rectos que se abren en abanico desde la mano
  for (const b of blooms) {
    const ax = norm(b.a);
    const start = [b.c[0] - ax[0] * 0.04, b.c[1] - ax[1] * 0.04, b.c[2] - ax[2] * 0.04];
    const ctrl = [
      root[0] + (start[0] - root[0]) * 0.45,
      root[1] + (start[1] - root[1]) * 0.45,
      root[2] + (start[2] - root[2]) * 0.45
    ];
    addStem(start, ctrl, root, 0.024, 2200, [0.12, 0.26, 0.09], [0.26, 0.46, 0.15]);
  }

  for (const b of blooms) addRose(b.c, b.a, b.L, b);

  // hojas sobre los tallos
  addLeaf([-0.06, -1.95, -0.40], [-0.55, 0.75, 0.40], 3.1, 0.80, 0.26);
  addLeaf([0.08, -1.90, -0.40], [0.55, 0.75, 0.40], 0.1, 0.80, 0.26);
  addLeaf([0.00, -2.30, -0.45], [0.02, 0.85, 0.50], 1.5, 0.66, 0.25);

  addConnections(5200, [1.0, 0.92, 0.93]);
}

