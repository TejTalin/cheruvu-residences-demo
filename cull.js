// Indoors, draw only the trees, plants, buildings and people-sized things outside that the eye can see.
// Every copy keeps its place: the visible ones are packed to the front of the list. Anything that moves by itself is left alone.
import * as T from 'three';
export function makeCuller(S,phone){
 const L=new Map(),F=new T.Frustum(),M=new T.Matrix4(),O=new T.Matrix4(),v=new T.Vector3(),c=new T.Vector3(),d=new T.Vector3(),lp=new T.Vector3(1e9,0,0),ld=new T.Vector3(),seen=new Map();
 const tiny=phone?.0011:.0006,insts=m=>[m.instanceMatrix,m.instanceColor,...Object.values(m.geometry.attributes).filter(a=>a.isInstancedBufferAttribute)].filter(Boolean);
 let t0=0,full=true;
 // a list is taken over only after it has stayed still for a second
 function scan(){const now=performance.now(),all=[];if(now-t0<1000)return;t0=now;S.traverse(m=>{if(m.isInstancedMesh&&m.count>24&&!L.has(m)&&!m.userData.noCull)all.push(m)});const n=new Map();S.traverse(m=>{if(m.isInstancedMesh)for(const a of insts(m))n.set(a,(n.get(a)||0)+1)});
  for(const m of all){const A=insts(m),ver=A.map(a=>a.version).join();if(A.some(a=>n.get(a)>1)){m.userData.noCull=1;continue}const was=seen.get(m);seen.set(m,ver);if(was===undefined)continue;if(was!==ver){m.userData.noCull=1;continue}
   m.updateWorldMatrix(true,false);m.geometry.boundingSphere||m.geometry.computeBoundingSphere();const b=m.geometry.boundingSphere,N=m.count,P=new Float32Array(N*4);for(let i=0;i<N;i++){M.fromArray(m.instanceMatrix.array,i*16);O.multiplyMatrices(m.matrixWorld,M);v.copy(b.center).applyMatrix4(O);P[i*4]=v.x;P[i*4+1]=v.y;P[i*4+2]=v.z;P[i*4+3]=b.radius*O.getMaxScaleOnAxis()}
   L.set(m,{N,P,A:A.map(a=>({a,src:a.array.slice(0,N*a.itemSize),ver:a.version}))});lp.x=1e9}}
 const push=(q,n)=>{for(const k of q.A){k.a.clearUpdateRanges();k.a.addUpdateRange(0,n*k.a.itemSize);k.a.needsUpdate=true;k.ver=k.a.version}};
 // someone else has written to the list since: hand it back and never touch it again
 const mine=(m,q)=>{if(q.A.every(k=>k.a.version===k.ver))return true;L.delete(m);m.userData.noCull=1;m.count=q.N;return false};
 function all(){if(full)return;full=true;lp.x=1e9;for(const[m,q]of L){if(!mine(m,q))continue;if(m.count!==q.N){for(const k of q.A)k.a.array.set(k.src);m.count=q.N;push(q,q.N)}}}
 function step(cam,shadow){scan();if(shadow){all();return}cam.updateMatrixWorld();c.setFromMatrixPosition(cam.matrixWorld);cam.getWorldDirection(d);if(c.distanceToSquared(lp)<.12&&d.dot(ld)>.9992)return;lp.copy(c);ld.copy(d);full=false;
  F.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));const pl=F.planes;
  for(const[m,q]of L){if(!mine(m,q))continue;const{N,P}=q;let n=0;for(let i=0;i<N;i++){const x=P[i*4],y=P[i*4+1],z=P[i*4+2],r=P[i*4+3],D=Math.hypot(x-c.x,y-c.y,z-c.z);if(r<D*tiny)continue;const g=-(r+1+D*.07);let ok=true;for(let j=0;j<4;j++){const p=pl[j],w=p.normal;if(w.x*x+w.y*y+w.z*z+p.constant<g){ok=false;break}}if(!ok)continue;for(const k of q.A){const s=k.a.itemSize,A=k.a.array,B=k.src,a=n*s,b=i*s;for(let e=0;e<s;e++)A[a+e]=B[b+e]}n++}
   m.count=n;push(q,n)}}
 return{step,all,get lists(){return L.size}}}
