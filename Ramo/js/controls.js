// controls.js
// Tamaño de ventana, ratón, toque, zoom y teclado.

let W, H, DPR;
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  cv.width = W * DPR; cv.height = H * DPR;
  gl.viewport(0, 0, cv.width, cv.height);
}
addEventListener('resize', resize);
resize();

const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
const zoom = { cur: 1.0, target: 1.0 };
let isDragging = false, lastX = 0, lastY = 0, pinchDist = 0;

cv.addEventListener('pointerdown', e => { isDragging = true; lastX = e.clientX; lastY = e.clientY; });
addEventListener('pointerup', () => { isDragging = false; });
addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse' && !isDragging) {
    mouse.tx = (e.clientX / W) * 2 - 1;
    mouse.ty = (e.clientY / H) * 2 - 1;
  } else if (isDragging) {
    const dx = (e.clientX - lastX) / Math.max(W, 1);
    const dy = (e.clientY - lastY) / Math.max(H, 1);
    lastX = e.clientX; lastY = e.clientY;
    mouse.tx = clamp(mouse.tx + dx * 2.4, -1.4, 1.4);
    mouse.ty = clamp(mouse.ty + dy * 2.4, -1.4, 1.4);
  }
});
cv.addEventListener('touchstart', e => {
  if (e.touches.length === 2) pinchDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
}, { passive: true });
cv.addEventListener('touchmove', e => {
  if (e.touches.length === 2) {
    const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
    if (pinchDist > 0) zoom.target = clamp(zoom.target * (d / pinchDist), 0.55, 2.10);
    pinchDist = d;
  }
}, { passive: true });
addEventListener('wheel', e => {
  e.preventDefault();
  zoom.target = clamp(zoom.target * Math.exp(-e.deltaY * 0.0012), 0.55, 2.10);
}, { passive: false });

let paused = false, t = 0, last = performance.now();
addEventListener('keydown', e => {
  if (e.key === ' ') { paused = !paused; e.preventDefault(); }
  else if (e.key === 'r' || e.key === 'R') { bloom.progress = 0; }
});

