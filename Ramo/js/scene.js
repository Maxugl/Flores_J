// scene.js
// Cámara, estado de la animación de apertura y construcción de la escena.

const META = { camW: 9.0, camY: 0.55, spanY: 4.3, spanX: 4.8 };
const bloom = { progress: 0 };

function buildAll() {
  seedRng(20261110);
  clearBuffers();
  buildRoseBouquet();
  uploadBuf(B.pts, PTS); uploadBuf(B.hair, HAIR); uploadBuf(B.fil, FIL); uploadBuf(B.conn, CONN);
}
buildAll();

