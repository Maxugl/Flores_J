// garden.js
// Escena: lirio dorado con botón, hojas, montículo de puntos verdes y polvo dorado.

function addMound(cx, cy, cz, rx, rz, h, n) {
  for (let i = 0; i < n; i++) {
    const r = Math.sqrt(rand()), th = rnd(0, TAU);
    const x = cx + rx * r * Math.cos(th), z = cz + rz * r * Math.sin(th);
    const y = cy + h * (1 - r * r) * (0.85 + 0.3 * rand()) + rnd(-0.03, 0.03);
    const lit = 0.55 + 0.6 * (1 - r) + 0.25 * rand();
    const c = mix3([0.30, 0.38, 0.06], [0.62, 0.66, 0.16], rand()).map(v => Math.min(1, v * lit));
    put(PTS, [x, y, z], c, [0, 0, 0], rand(), 0);
  }
}

function addGoldDust(n, box) {
  for (let i = 0; i < n; i++) {
    const p = [rnd(box[0], box[1]), rnd(box[2], box[3]), rnd(box[4], box[5])];
    const c = mix3([0.95, 0.80, 0.25], [1.0, 0.95, 0.6], rand()).map(v => v * rnd(0.5, 1.0));
    put(PTS, p, c, [0, 0, 0], rand(), 0);
  }
}

// Brillo del "suspiro": puntos suaves dorados, más densos cerca de la flor.
// Se dibujan aparte (buffer HALO) y main.js controla cuándo aparecen y desaparecen.
function addGlow(c, R, n) {
  for (let i = 0; i < n; i++) {
    const th = rnd(0, TAU), ph = Math.acos(rnd(-1, 1)), r = R * Math.pow(rand(), 1.15);
    const p = [c[0] + r * Math.sin(ph) * Math.cos(th), c[1] + r * Math.sin(ph) * Math.sin(th) * 0.9, c[2] + r * Math.cos(ph) * 0.5];
    const f = 1 - r / R;
    const col = mix3([1.0, 0.80, 0.32], [1.0, 0.97, 0.72], Math.sqrt(f));
    put(HALO, p, col, [0, 0, 0], rand(), 0);
  }
}

function buildGoldenGarden() {
  const root = [0.05, -1.95, -0.25];

  // flor principal (de frente) y botón a la derecha
  const flower = { c: [-0.05, 1.45, 0.20], a: [0.05, 0.30, 0.95], L: 2.05 };
  const bud = { c: [1.25, 0.45, -0.10], a: [0.42, 0.88, 0.12], L: 0.95 };

  // tallos
  addStem(flower.c, [0.10, -0.05, -0.10], root, 0.040, 4200, [0.20, 0.34, 0.10], [0.46, 0.56, 0.20]);
  addStem(bud.c, [0.70, -0.70, -0.20], root, 0.030, 3000, [0.20, 0.34, 0.10], [0.46, 0.56, 0.20]);

  // hojas grandes a los lados y dos pequeñas
  addLeaf([-0.02, -1.00, -0.20], [-0.75, 0.30, 0.50], 3.1, 1.65, 0.30);
  addLeaf([0.10, -0.95, -0.20], [0.78, 0.28, 0.50], 0.1, 1.55, 0.30);
  addLeaf([0.00, -0.55, -0.25], [-0.40, 0.80, 0.40], 2.8, 1.00, 0.26);
  addLeaf([0.12, -1.35, -0.15], [0.20, 0.55, 0.80], 1.4, 0.85, 0.26);

  // botón y flor
  addLilyBud(bud.c, bud.a, bud.L);
  addLily(flower.c, flower.a, flower.L, { n: 18000 });

  // montículo de puntos verdes y polvo dorado
  addMound(0.0, -2.20, -0.3, 3.2, 2.3, 0.80, 12000);
  addGlow(SIGH.center, 2.6, 1500);
  addGoldDust(450, [-2.6, 2.6, -1.4, 4.4, -1.2, 1.2]);

  addConnections(4200, [1.0, 0.95, 0.80]);
}
