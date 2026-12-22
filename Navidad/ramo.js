(async()=>{
const C=113,RW=105,CW=7,CH=10,N=240,FPS=12,MSG=RAMO_MENSAJE;
const rc=document.getElementById('ramo'),x=rc.getContext('2d');
rc.width=C*CW;rc.height=RW*CH;
const raw=Uint8Array.from(atob(RAMO_DATOS),c=>c.charCodeAt(0));
const D=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
const col=v=>`rgb(${(v>>5)*36},${(v>>2&7)*36},${(v&3)*85})`;
let on=false,start=0;
// el ramo empieza cuando llegas a él con el scroll
new IntersectionObserver(([e])=>{if(e.isIntersecting&&!on){on=true;start=performance.now();}else if(!e.isIntersecting)on=false;},{threshold:.5}).observe(rc);
function loop(now){
 const t=Math.max(0,(now-start)/1000)%(N/FPS);
 if(on){const f=Math.floor(t*FPS),n=C*RW;
  x.fillStyle='rgba(0,0,0,.6)';x.fillRect(0,0,rc.width,rc.height);
  x.font='11px Consolas,Menlo,monospace';x.textAlign='center';x.textBaseline='middle';
  for(let i=0;i<n;i++){const k=D[f*n+i];if(!k)continue;x.fillStyle=col(D[N*n+f*n+i]);x.fillText(String.fromCharCode(k+32),(i%C+.5)*CW,(Math.floor(i/C)+.5)*CH);}
  const m=MSG[f];if(m){x.font=m[0]+'px Consolas,Menlo,monospace';for(const[l,px,c]of m[2]){x.fillStyle=`rgb(${c})`;x.fillText(l,px,m[1]);}}}
 requestAnimationFrame(loop);}
requestAnimationFrame(loop);
})();
