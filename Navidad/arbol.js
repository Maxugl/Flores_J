const cv=document.getElementById('c'),g=cv.getContext('2d'),cap=document.getElementById('cap');
const TAU=Math.PI*2,R=Math.random,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=v=>{v=cl(v);return v*v*(3-2*v)};
let W,H,fs,cw,chh,cols,rows,C,K,Z,S,CY,YC,ca,sa,ct,st,stars=[],snow=[];
function size(){const d=devicePixelRatio||1;W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0);
fs=Math.max(8,Math.floor(W/72));g.font=fs+'px ui-monospace,Menlo,Consolas,monospace';cw=g.measureText('M').width;chh=fs*1.2;
cols=Math.floor(W/cw);rows=Math.floor(H/chh);C=new Array(cols*rows).fill('');K=new Array(cols*rows).fill('');Z=new Float32Array(cols*rows);
stars=[];for(let i=0;i<cols*rows/22;i++)stars.push({c:R()*cols|0,r:R()*rows|0,p:R()*6});
snow=[];for(let i=0;i<70;i++)snow.push({x:R(),y:R(),v:.04+R()*.08,p:R()*6});}
addEventListener('resize',size);size();

function P(x,y,z,ch,c,br=1){y-=YC;const X=x*ca+z*sa,Zr=-x*sa+z*ca,Y2=y*ct-Zr*st,Z2=Zr*ct+y*st,p=30/(30-Z2);
const col=Math.floor((W/2+X*S*p)/cw),row=Math.floor((CY-Y2*S*p)/chh);if(col<0||row<0||col>=cols||row>=rows)return;
const i=row*cols+col;if(Z2<=Z[i])return;Z[i]=Z2;C[i]=ch;const f=Math.max(.35,.78+Z2*.08)*br;K[i]=`rgb(${c[0]*f|0},${c[1]*f|0},${c[2]*f|0})`;}
function BG(col,row,ch,c){if(col<0||row<0||col>=cols||row>=rows)return;const i=row*cols+col;if(Z[i]>-5e8)return;Z[i]=-5e8;C[i]=ch;K[i]=c;}

// ---------- ÁRBOL ----------
const GR=[[40,170,70],[30,140,60],[70,200,90],[20,110,50]],GOLD=[255,205,70];
const rad=h=>4.3*(1-h)*(.5+.5*(1-((h*6)%1)));
const FO=[];{const NL=22;for(let l=0;l<NL;l++){const h=(l+.5)/NL+(R()-.5)*.015,nb=Math.round(5+11*(1-h)),L=Math.max(.35,rad(h)*1.05);for(let b=0;b<nb;b++){const a=(b+R()*.6)/nb*TAU+l*.7,c_=Math.cos(a),s_=Math.sin(a),nn=Math.hypot(c_,.8,s_);for(let j=1;j<=11;j++){const s=j/11,r=s*L,y=h*10+.8-.6*s*s*(1.25-h);for(let q=-1;q<=1;q++){const sp=q*(.05+.13*s)*(1+(1-h)*.6);FO.push({x:c_*r-s_*sp,y:y-Math.abs(q)*.05,z:s_*r+c_*sp,h,nx:c_/nn,ny:(.8-.9*s)/nn,nz:s_/nn,k:FO.length,sn:s>.55&&R()<.35*(1-h*.3),tip:s>.82&&q==0,c:GR[FO.length%4]});}}}}}
const OC=[[255,50,60],[255,200,60],[80,150,255],[255,120,200],[240,240,255]];
const OR=[];for(let i=0;i<64;i++){const h=.06+R()*.78,r=rad(h),a=R()*TAU;OR.push({x:Math.cos(a)*r,y:h*10+.8,z:Math.sin(a)*r,c:OC[i%5],t:7+i*.05,p:R()*6});}
{const tp=FO.filter(p=>p.tip);OR.length=0;for(let i=0;i<110;i++){const p=tp[(R()*tp.length)|0];OR.push({x:p.x,y:p.y-.2,z:p.z,c:OC[i%5],t:7+i*.05,p:R()*6});}}
const LI=[];for(let k=0;k<4;k++)for(let i=0;i<90;i++){const s=i/90,h=s*.9,r=rad(h)+.12,a=s*TAU*3.6+k*1.57;LI.push({x:Math.cos(a)*r,y:h*10+.8,z:Math.sin(a)*r,t:5.5+s*2.5,p:i+k*9,ch:'@=~'[i%3]});}
const FY=[];for(let i=0;i<170;i++){const f=FO[(R()*FO.length)|0];FY.push({x:f.x,y:f.y,z:f.z,t:8.5+R()*3,p:R()*9});}
const ST=[];for(let k=0;k<10;k++){const a=Math.PI/2+k*TAU/10,r=k%2?.45:1;for(let s=0;s<=1;s+=.2)ST.push([Math.cos(a)*r*s,Math.sin(a)*r*s]);}
function box(s,c,rc){const o=[],n=7;for(let ax=0;ax<3;ax++)for(const sg of[-1,1])for(let i=0;i<n;i++)for(let j=0;j<n;j++){const u=i/(n-1)-.5,v=j/(n-1)-.5,p=[0,0,0];p[ax]=sg*.5;p[(ax+1)%3]=u;p[(ax+2)%3]=v;const rib=Math.abs(u)<.09||Math.abs(v)<.09;o.push({x:p[0]*s,y:(p[1]+.5)*s,z:p[2]*s,ch:rib?'=':'#',c:rib?rc:c});}
for(let k=0;k<18;k++){const a=k/18*TAU;o.push({x:Math.cos(a)*.3*s,y:s*(1.1+Math.sin(a)*.1),z:0,ch:'@',c:rc});o.push({x:0,y:s*(1.1+Math.sin(a)*.1),z:Math.cos(a)*.3*s,ch:'@',c:rc});}return o;}
const GF=[[-3.4,1.6,1.1,[220,40,50],[255,215,80]],[3.1,1.9,1.4,[50,120,235],[255,255,255]],[.9,3.9,1,[40,170,90],[255,90,120]],[-1.7,-3.4,1.3,[170,60,220],[255,215,80]],[2.8,-3,.9,[255,150,40],[60,200,120]],[-4.7,-.9,.8,[240,70,150],[255,255,255]]]
.map((a,i)=>({x:a[0]*1.1,z:a[1]*1.1,pts:box(a[2]*1.3,a[3],a[4]),t:10.5+i*.75}));
function dropY(dt){if(dt<0)return null;const tf=Math.sqrt(2*16/30);if(dt<tf)return 16-15*dt*dt;let d=dt-tf,v=Math.sqrt(2*30*16)*.28;for(let b=0;b<4;b++){const T=2*v/30;if(d<T)return v*d-15*d*d;d-=T;v*=.45;}return 0;}

function tree(t){
 const th=ease(t/.9)*1.2;for(let y=0;y<=th;y+=.09)for(let k=0;k<7;k++){const a=k/7*TAU+y*3,r=.5+(1-y/1.2)*.15;P(Math.cos(a)*r,y,Math.sin(a)*r,k%2?'|':'#',[150,95,50]);}
 const gr=ease((t-.8)/5.5);village(t);
 for(const p of FO){if(p.h>gr)continue;const g2=ease((gr-p.h)*5),Nx=p.nx*ca+p.nz*sa,Nz=-p.nx*sa+p.nz*ca,vy=p.ny*ct-Nz*st,vz=Nz*ct+p.ny*st,s=cl(.2-.3*Nx+.45*vy+.65*vz+.2),sw=p.sn&&s>.4;
  P(p.x*g2,p.y,p.z*g2,sw?'*%'[p.k&1]:s>.62?'W@&%'[p.k%4]:s>.34?'x*v#+'[p.k%5]:'^:.v'[p.k%4],sw?[240,245,255]:(gr<1&&gr-p.h<.05)?[255,255,255]:p.c,.45+.8*s);}
 for(const l of LI){if(t<l.t)continue;P(l.x,l.y,l.z,l.ch,Math.abs(l.y-((t*.6)%1.6)*11)<.6&&t>9?[255,255,255]:[255,205,70],.9+.5*Math.sin(t*3+l.p));}
 for(const l of FY){if(t<l.t)continue;const on=Math.sin(t*3+l.p)>-.3;P(l.x,l.y,l.z,on?'@':'o',on?[255,235,170]:[140,120,70],on?1.7:.8);}
 for(const o of OR){if(t<o.t)continue;const f=.85+.35*Math.sin(t*2+o.p);const fl=t<o.t+.7,cc=fl?[255,255,255]:o.c;P(o.x,o.y,o.z,'O',cc,f*1.3);P(o.x,o.y+.18,o.z,'o',cc,f*1.1);if(fl)for(let k=0;k<4;k++){const a=k*1.57+t*6,r=.35+(t-o.t)*1.2;P(o.x+Math.cos(a)*r,o.y+Math.sin(a)*r*.6,o.z,'*',[255,240,180],1.4);}if(Math.sin(t*2.3+o.p*3)>.75)P(o.x+.12,o.y+.15,o.z+.12,'+',[255,255,255],1.8);}
 if(t>9.3){const pop=ease((t-9.3)/.8),Y=11.7,fl=Math.max(0,1-(t-9.3)/1.2);
  for(const q of ST){const lx=q[0]*pop*1.05;P(lx*ca,Y+q[1]*pop*1.05,lx*sa,'@',fl>0?[255,255,255]:GOLD,1.4);}
  if(t>9.6)for(let k=0;k<8;k++){if(Math.sin(t*3+k*2)<-.5)continue;const a=k*TAU/8+.1*Math.sin(t*.7),ch='-/|\\'[Math.round((a*180/Math.PI%180)/45)%4|0],len=(2.4+.6*Math.sin(t*3+k))*(k%2?.6:1);
   for(let s=1.2;s<len;s+=.4){const lx=Math.cos(a)*s;P(lx*ca,Y+Math.sin(a)*s,lx*sa,Math.abs(Math.sin(a))<.01?'-':ch,GOLD,1.2-s/len*.7);}}}
 for(const f of GF){const y0=dropY(t-f.t);if(y0===null)continue;for(const p of f.pts)P(f.x+p.x,y0+p.y,f.z+p.z,p.ch,p.c);}
}

// ---------- PUEBLO NAVIDEÑO ----------
const WC=[[205,75,65],[235,205,150],[95,135,195],[205,155,85],[150,200,165],[215,125,155]],RC=[[125,45,45],[95,62,52],[62,82,112]],SNW=[245,248,255];
function mkHouse(i){const w=1.9+R()*.6,d=1.4,h=1.3+R()*.5,rh=.9,wc=WC[i%6],rc=RC[i%3],o=[];
 const add=(x,y,z,ch,c,win)=>o.push({x,y,z,ch,c,win});
 for(const sg of[-1,1])for(let a=0;a<=6;a++)for(let j=0;j<=5;j++){const u=a/6-.5,v=j/5,ch='#%'[(a+j)%2],win=sg>0&&Math.abs(Math.abs(u)-.27)<.1&&v>.45&&v<.8,dr=sg>0&&Math.abs(u)<.09&&v<.5;
  add(u*w,v*h,sg*d/2,win?'O':ch,win?[255,215,110]:dr?[110,70,40]:wc,win);add(sg*w/2,v*h,u*d,ch,wc);}
 for(const sg of[-1,1])for(let a=0;a<=8;a++)for(let j=0;j<=4;j++){const u=a/8-.5,s=j/4,x=u*(w+.3),z=sg*(d/2+.12)*(1-s),y=h+rh*s;add(x,y,z,'^',rc);if(s>.2&&(a+j)%2==0)add(x,y+.06,z,'*',SNW);}
 for(let q=0;q<5;q++)add(w*.3,h+.5+q*.15,-.15,'#',[130,70,60]);add(w*.3,h+1.25,-.15,'*',SNW);
 return{pts:o,w,h};}
const VIL=Array.from({length:8},(_,i)=>{const a=i*TAU/8+.2;return{a,o:mkHouse(i),t0:7.5+i*.45,cx:Math.cos(a)*6.8,cz:Math.sin(a)*6.8};});
const TR=Array.from({length:8},(_,i)=>{const a=(i+.5)*TAU/8+.2,rr=i%2?7.2:6.3,bx=Math.cos(a)*rr,bz=Math.sin(a)*rr,pts=[];for(let y=0;y<=1.8;y+=.14){const n=Math.round(3+10*(1-y/2)),r=.55*(1-y/2);for(let k=0;k<n;k++){const b=k/n*TAU;pts.push({x:bx+Math.cos(b)*r,y,z:bz+Math.sin(b)*r,ch:'^v*'[k%3],c:GR[k%4],sn:y>.5&&k%3==0});}}return{pts,t0:8+i*.4,bx,bz};});
function village(t){
 for(const v of VIL){if(t<v.t0)continue;const k=ease((t-v.t0)/.8),c2=Math.cos(v.a),s2=Math.sin(v.a),fl=t-v.t0<.5;
  for(const p of v.o.pts){const lx=p.x*k,ly=p.y*k,lz=p.z*k;P(v.cx-s2*lx+c2*lz,ly+.1,v.cz+c2*lx+s2*lz,p.ch,fl?[255,255,255]:p.win?(Math.sin(t*5+v.a*9)>-.6?[255,215,110]:[190,140,70]):p.c,p.win?1.5:1);}
  if(k>.99){const lx=v.o.w*.3,lz=-.15;for(let q=0;q<7;q++){const s=(t*.5+q*.3)%2;P(v.cx-s2*lx+c2*lz+Math.sin(s*3+q)*.15*s,v.o.h+1.3+s*1.3,v.cz+c2*lx+s2*lz,s<.8?'o':s<1.4?'~':'.',[190,195,205],1-s*.4);}}}
 for(const tr of TR){if(t<tr.t0)continue;const k=ease((t-tr.t0)/.8);for(const p of tr.pts)P(tr.bx+(p.x-tr.bx)*k,p.y*k,tr.bz+(p.z-tr.bz)*k,p.ch,t-tr.t0<.5?[255,255,255]:p.sn?SNW:p.c);}
}
// ---------- LOOP ----------
let t0=performance.now(),last=t0;
cv.addEventListener('click',()=>{t0=performance.now();});   // toca el lienzo para reiniciar la animacion
function frame(now){
 const t=(now-t0)/1000,dt=Math.min(.1,(now-last)/1000);last=now;
 const rot=t*.45+.3;ca=Math.cos(rot);sa=Math.sin(rot);ct=Math.cos(.3);st=Math.sin(.3);
 CY=H*.47;YC=6.2;S=Math.min(W*.085,H*.05)*.76;
 Z.fill(-1e9);C.fill('');
 for(const s of stars){const v=.5+.5*Math.sin(t*1.5+s.p),q=[[190,200,255],[255,150,190],[170,205,255],[255,214,150]][(s.p*7|0)%4];BG(s.c,s.r,v>.8?'+':'.',`rgba(${q},${.25+.5*v})`);if(v>.96){const o=`rgba(${q},.5)`;BG(s.c+1,s.r,'-',o);BG(s.c-1,s.r,'-',o);BG(s.c,s.r+1,'|',o);BG(s.c,s.r-1,'|',o);}}
 for(const p of snow){p.y=(p.y+dt*p.v)%1;BG(Math.floor((p.x+Math.sin(t*.7+p.p)*.02)*cols),Math.floor(p.y*rows),p.v>.09?'*':'.','rgba(255,255,255,.7)');}
 tree(t);
 for(let r=Math.floor(rows*.83);r<rows;r++)for(let c=0;c<cols;c++)if((r+c)%3==0)BG(c,r,r%2?'-':'.','rgba(150,160,200,.22)');
 const txt=cap.textContent.toUpperCase().split('').join(' '),n=Math.min(txt.length,Math.max(0,Math.floor((t-12)*10)));
 for(let i=0;i<n;i++)if(txt[i]!==' ')BG(Math.floor((cols-txt.length)/2)+i,rows-6,txt[i],['rgb(255,90,90)','rgb(255,210,90)','rgb(110,220,120)'][((i>>1)+Math.floor(t*1.5))%3]);
 g.fillStyle='#05070d';g.fillRect(0,0,W,H);g.textBaseline='top';
 for(let i=0;i<C.length;i++){if(!C[i])continue;g.fillStyle=K[i];g.fillText(C[i],(i%cols)*cw,Math.floor(i/cols)*chh);}
 cap.style.opacity=t>2?.7:0;hud.textContent='luces '+(LI.filter(l=>t>=l.t).length+FY.filter(l=>t>=l.t).length)+'   '+((rot*180/Math.PI)%360|0)+'\u00b0';
 requestAnimationFrame(frame);}
requestAnimationFrame(frame);
