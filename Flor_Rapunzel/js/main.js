// main.js
// Bucle de dibujo: actualiza animación y cámara y dibuja puntos y líneas en cada cuadro.

function frameLoop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!paused) t += dt;
  bloom.progress = Math.min(1.0, bloom.progress + dt / 1.4);

  mouse.x += (mouse.tx - mouse.x) * 0.06;
  mouse.y += (mouse.ty - mouse.y) * 0.06;
  zoom.cur += (zoom.target - zoom.cur) * 0.08;

  const ay = Math.sin(t * 0.23) * 0.10 + mouse.x * 0.32;
  const ax = Math.sin(t * 0.17 + 1.0) * 0.04 + mouse.y * 0.18;
  const cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
  const Rm = [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy];

  const asp = cv.width / cv.height;
  const baseF = Math.min(META.camW / META.spanY, (META.camW * asp) / META.spanX);

  gl.depthMask(true);
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);

  gl.uniformMatrix3fv(U.uR, false, Rm);
  gl.uniform1f(U.uT, t);
  gl.uniform1f(U.uAsp, asp);
  gl.uniform1f(U.uCamW, META.camW);
  gl.uniform1f(U.uCamY, META.camY);
  gl.uniform1f(U.uF, baseF * zoom.cur);
  gl.uniform1f(U.uPs, Math.max(1.45, (Math.min(cv.height, cv.width * 1.2) / 900) * 2.25 * Math.sqrt(zoom.cur)));
  gl.uniform1f(U.uHair, 1.0 + 0.45 * Math.sin(t * 0.55));
  gl.uniform1f(U.uBloom, bloom.progress);
  gl.uniform1f(U.uDir, 1.0);

  gl.disable(gl.BLEND);
  gl.depthMask(true);
  gl.uniform1f(U.uAlpha, 1.0);
  gl.uniform1f(U.uBias, 0.0);
  bindBuf(B.pts);
  gl.drawArrays(gl.POINTS, 0, B.pts.n);

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.depthMask(false);

  if (B.conn.n > 0) { gl.uniform1f(U.uAlpha, 0.2); bindBuf(B.conn); gl.drawArrays(gl.LINES, 0, B.conn.n); }
  if (B.hair.n > 0) { gl.uniform1f(U.uAlpha, 0.72); gl.uniform1f(U.uBias, 0.004); bindBuf(B.hair); gl.drawArrays(gl.LINES, 0, B.hair.n); }

  // Suspiro: el brillo sube, se expande y se disuelve (aditivo, con profundidad)
  if (B.halo.n > 0) {
    const x = (t % SIGH.period) / SIGH.period;
    const env = smooth(0.0, 0.38, x) * (1.0 - smooth(0.38, 0.97, x)) * bloom.progress;
    if (env > 0.002) {
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      gl.uniform1f(U.uSoft, 1.0);
      gl.uniform1f(U.uPsMul, 21.0);
      gl.uniform1f(U.uExp, 0.72 + 0.50 * smooth(0.0, 1.0, x));
      gl.uniform3f(U.uHC, SIGH.center[0], SIGH.center[1], SIGH.center[2]);
      gl.uniform1f(U.uAlpha, 0.15 * env);
      gl.uniform1f(U.uBias, 0.0);
      bindBuf(B.halo);
      gl.drawArrays(gl.POINTS, 0, B.halo.n);
      gl.uniform1f(U.uSoft, 0.0);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    }
  }

  requestAnimationFrame(frameLoop);
}
requestAnimationFrame(frameLoop);
