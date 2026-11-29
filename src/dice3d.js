/* ---- 3D dice: tumbling d20 / d6 drawn on a canvas, landing on the rolled face ---- */
const DICE3D=(()=>{
 const PHI=(1+Math.sqrt(5))/2,nrm=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)},dotp=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const crossp=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 function ring(ids,V,n){const c=ids.reduce((a,i)=>a.map((x,k)=>x+V[i][k]/ids.length),[0,0,0]);const u=nrm(V[ids[0]].map((x,k)=>x-c[k])),w=crossp(n,u);
  return ids.slice().sort((a,b)=>{const pa=V[a].map((x,k)=>x-c[k]),pb=V[b].map((x,k)=>x-c[k]);return Math.atan2(dotp(pa,w),dotp(pa,u))-Math.atan2(dotp(pb,w),dotp(pb,u))})}
 function icosa(){const V=[];for(const a of[-1,1])for(const b of[-PHI,PHI]){V.push([0,a,b]);V.push([a,b,0]);V.push([b,0,a])}
  const r=Math.hypot(1,PHI),U=V.map(v=>v.map(x=>x/r)),F=[];
  for(let i=0;i<12;i++)for(let j=i+1;j<12;j++)for(let k=j+1;k<12;k++){const d=(p,q)=>Math.hypot(...V[p].map((x,m)=>x-V[q][m]));if([d(i,j),d(j,k),d(i,k)].every(x=>Math.abs(x-2)<1e-6))F.push([i,j,k])}
  const faces=F.map(f=>{const n=nrm(f.reduce((a,i)=>a.map((x,k)=>x+U[i][k]),[0,0,0]));return{v:ring(f,U,n),n}});
  const used=new Set();let k=1;faces.forEach((f,i)=>{if(used.has(i))return;const o=faces.findIndex(g=>dotp(g.n,f.n)<-0.99);f.val=k;faces[o].val=21-k;used.add(i);used.add(o);k++});
  return{V:U,faces,font:.34,shape:"d20"}}
 function cube(vals){const s=1/Math.sqrt(3),V=[];for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1])V.push([x*s,y*s,z*s]);
  const axes=[[1,0,0],[0,1,0],[0,0,1],[0,0,-1],[0,-1,0],[-1,0,0]];
  const faces=axes.map((n,i)=>({n,val:vals[i],v:ring(V.map((v,j)=>[v,j]).filter(([v])=>dotp(v,n)>0).map(([,j])=>j),V,n)}));
  return{V,faces,font:.62,shape:"d6"}}
 const SOL={20:icosa(),6:cube([1,2,3,4,5,6]),3:cube([1,2,3,3,2,1])};
 const mul=(A,B)=>A.map(r=>[0,1,2].map(j=>r[0]*B[0][j]+r[1]*B[1][j]+r[2]*B[2][j]));
 const app=(M,v)=>M.map(r=>r[0]*v[0]+r[1]*v[1]+r[2]*v[2]);
 function axisRot(a,t){const[x,y,z]=nrm(a),c=Math.cos(t),s=Math.sin(t),C=1-c;return[[c+x*x*C,x*y*C-z*s,x*z*C+y*s],[y*x*C+z*s,c+y*y*C,y*z*C-x*s],[z*x*C-y*s,z*y*C+x*s,c+z*z*C]]}
 function toFront(n){const z=[0,0,1],d=dotp(n,z);if(d>0.9999)return axisRot([0,0,1],0);if(d<-0.9999)return axisRot([1,0,0],Math.PI);return axisRot(crossp(n,z),Math.acos(d))}
 const LIGHT=nrm([-.35,.55,.85]);
 const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 function draw(ctx,d,R,cx,cy,size,alpha){const S=d.sol,P=S.V.map(v=>app(R,v));
  ctx.globalAlpha=alpha;const base=hex(d.col),ink=d.ink;
  const vis=S.faces.map(f=>({f,n:app(R,f.n),z:f.v.reduce((a,i)=>a+P[i][2],0)/f.v.length})).filter(o=>o.n[2]>0.02).sort((a,b)=>a.z-b.z);
  for(const o of vis){const sh=.42+.58*Math.max(0,dotp(o.n,LIGHT));ctx.beginPath();o.f.v.forEach((i,k)=>{const x=cx+P[i][0]*size,y=cy-P[i][1]*size;k?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.closePath();
   ctx.fillStyle=`rgb(${base.map(c=>Math.min(255,Math.round(c*sh+18*o.n[2]))).join(",")})`;ctx.fill();ctx.lineWidth=1.2;ctx.strokeStyle="rgba(0,0,0,.35)";ctx.stroke();
   if(o.n[2]>.38){const c=o.f.v.reduce((a,i)=>[a[0]+P[i][0]/o.f.v.length,a[1]+P[i][1]/o.f.v.length],[0,0]);const fs=size*S.font*Math.pow(o.n[2],.8);
    ctx.fillStyle=ink;ctx.globalAlpha=alpha*Math.min(1,(o.n[2]-.38)*2.4)*(d.landed&&o.f!==d.face?.5:1);ctx.font=`700 ${fs}px "Chakra Petch","Arial Narrow",sans-serif`;ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillText(String(o.f.val),cx+c[0]*size,cy-c[1]*size+fs*.06);if(S.shape==="d20"&&(o.f.val===6||o.f.val===9))ctx.fillRect(cx+c[0]*size-fs*.22,cy-c[1]*size+fs*.42,fs*.44,Math.max(1,fs*.07));ctx.globalAlpha=alpha}}
  ctx.globalAlpha=1}
 const ease=t=>1-Math.pow(1-t,3);
 const reduce=matchMedia("(prefers-reduced-motion: reduce)");
 /* dice: [{sides,value,col,ink,big,drop}] ; returns a Promise resolved when they land */
 function roll(canvas,dice){const dpr=Math.min(2,window.devicePixelRatio||1);
  const items=dice.map(d=>{const sides=d.sides===20?20:d.sides===3?3:6;const sol=SOL[sides];
   const cand=sol.faces.filter(f=>f.val===d.value),face=cand.length?cand[Math.floor(Math.random()*cand.length)]:sol.faces[0];
   const tilt=sides===20?.1:.42;const Rt=mul(mul(axisRot([1,0,0],-tilt),axisRot([0,1,0],tilt*.75)),mul(axisRot([0,0,1],(Math.random()-.5)*.9),toFront(face.n)));
   return Object.assign({},d,{face,sol,Rt,axis:nrm([Math.random()-.5,Math.random()-.5,Math.random()-.5]),spin:(reduce.matches?1.5:3+Math.random()*2.5)*Math.PI,size:d.big?30:19,delay:Math.random()*120})});
  const gap=10,W=Math.max(160,Math.min((canvas.parentElement.clientWidth||320)-28,340));let x=gap,y=0,rowH=0;const pos=[];
  items.forEach(it=>{const w=it.size*2+gap;if(x+w>W&&x>gap){x=gap;y+=rowH+gap;rowH=0}pos.push([x+it.size,y+it.size+6]);x+=w;rowH=Math.max(rowH,it.size*2+6)});
  const H=y+rowH+8;canvas.style.width=W+"px";canvas.style.height=H+"px";canvas.width=W*dpr;canvas.height=H*dpr;const ctx=canvas.getContext("2d");ctx.setTransform(dpr,0,0,dpr,0,0);
  const calm=reduce.matches,DUR=calm?650:950;
  return new Promise(res=>{const t0=performance.now();
   function frame(now){ctx.clearRect(0,0,W,H);let done=true;
    items.forEach((it,i)=>{const t=DUR?Math.min(1,Math.max(0,(now-t0-it.delay)/DUR)):1;if(t<1)done=false;const e=ease(t);
     const R=mul(it.Rt,axisRot(it.axis,it.spin*(1-e)));const bounce=calm?0:-Math.abs(Math.sin(t*Math.PI*2.2))*(1-t)*14;
     it.landed=t>=1;draw(ctx,it,R,pos[i][0],pos[i][1]+bounce,it.size,t>=1&&it.drop?.35:1)});
    if(!done)requestAnimationFrame(frame);else res()}
   requestAnimationFrame(frame)})}
 return{roll}})();


export { DICE3D };
