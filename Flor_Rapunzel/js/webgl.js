// webgl.js
// Compila los shaders, crea el programa y los buffers, y los conecta a la GPU.

function compileShader(type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(s));
  }
  return s;
}

const prog = gl.createProgram();
gl.attachShader(prog, compileShader(gl.VERTEX_SHADER, VS));
gl.attachShader(prog, compileShader(gl.FRAGMENT_SHADER, FS));
gl.linkProgram(prog);
if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
gl.useProgram(prog);

const loc = {};
for (const n of ['aPos', 'aCol', 'aVec', 'aSF']) loc[n] = gl.getAttribLocation(prog, n);
const U = {};
for (const n of ['uR', 'uT', 'uF', 'uAsp', 'uPs', 'uAlpha', 'uBias', 'uHair', 'uCamW', 'uCamY', 'uBloom', 'uDir', 'uSoft', 'uPsMul', 'uExp', 'uHC']) {
  U[n] = gl.getUniformLocation(prog, n);
}

const B = {
  pts:  { b: gl.createBuffer(), n: 0 },
  hair: { b: gl.createBuffer(), n: 0 },
  fil:  { b: gl.createBuffer(), n: 0 },
  conn: { b: gl.createBuffer(), n: 0 },
  halo: { b: gl.createBuffer(), n: 0 }
};

function uploadBuf(slot, arr) {
  gl.bindBuffer(gl.ARRAY_BUFFER, slot.b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW);
  slot.n = arr.length / 11;
}

function bindBuf(o) {
  gl.bindBuffer(gl.ARRAY_BUFFER, o.b);
  const S = 44;
  gl.enableVertexAttribArray(loc.aPos); gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, S, 0);
  gl.enableVertexAttribArray(loc.aCol); gl.vertexAttribPointer(loc.aCol, 3, gl.FLOAT, false, S, 12);
  gl.enableVertexAttribArray(loc.aVec); gl.vertexAttribPointer(loc.aVec, 3, gl.FLOAT, false, S, 24);
  gl.enableVertexAttribArray(loc.aSF);  gl.vertexAttribPointer(loc.aSF,  2, gl.FLOAT, false, S, 36);
}
