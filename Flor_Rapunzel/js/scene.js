// scene.js
// Cámara, estado de la animación de apertura y construcción de la escena.

const META = { camW: 9.0, camY: -0.20, spanY: 5.3, spanX: 4.3 };
const bloom = { progress: 0 };

// El "suspiro": un brillo que aparece, se expande y se desvanece, y vuelve a empezar.
const SIGH = { period: 8.0, center: [-0.05, 1.55, -0.30] };

function buildAll() {
  seedRng(20261110);
  clearBuffers();
  buildGoldenGarden();
  uploadBuf(B.pts, PTS); uploadBuf(B.hair, HAIR); uploadBuf(B.fil, FIL); uploadBuf(B.conn, CONN); uploadBuf(B.halo, HALO);
}
buildAll();
