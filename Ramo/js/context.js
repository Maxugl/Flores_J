// context.js
// Canvas, contexto WebGL y constante TAU (2π).

const TAU = Math.PI * 2;
const cv = document.getElementById('gl');
const gl = cv.getContext('webgl', { antialias: true, alpha: false, preserveDrawingBuffer: true });
