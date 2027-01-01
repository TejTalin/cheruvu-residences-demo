// Everything that moves: traffic on the mapped roads, one resident's car, people, birds, street lights, the gate and the lifts.
import {autoRide,busRide,scooterRide,carGlass,shadeMat} from './ride.js';
import * as T from 'three';
import {unpack} from './app.js';
import {HZ} from './look.js';
const s=1.4236, I=(x,y)=>[(x-768)*s,(y-392)*s], hash=i=>{const v=Math.sin(i*127.1+3.7)*43758.5;return v-Math.floor(v)};
// road centre lines, read off the OpenStreetMap image
const ROADS={
 lake:{w:1.9,p:[[-20,656],[45,615],[110,595],[165,563],[255,582],[300,598],[440,625],[475,626],[508,647],[548,640],[625,567],[708,505],[775,456],[875,383],[920,355],[965,318],[998,285],[1040,297],[1037,360],[1030,441],[1110,458],[1215,489],[1300,513],[1370,541],[1519,573]]},
 north:{w:2.1,p:[[950,44],[942,120],[944,175],[965,235],[998,285],[1040,297],[1105,293],[1215,290],[1270,305],[1245,380],[1215,489],[1212,580],[1190,680],[1160,793]]},
 main:{w:4,p:[[1336,44],[1338,200],[1337,330],[1322,430],[1308,513],[1215,489],[1213,580],[1188,690],[1160,793]]},
 front:{w:1.9,at:[[52,46],[52,0],[52,-49],[52,-142],[52,-232]]},
 cross:{w:1.75,at:[[-248,-49],[-152,-49],[-53,-49],[52,-49],[120,-49],[176,-49]]},
 west:{w:1.75,at:[[-53,118],[-53,60],[-53,-49],[-53,-142],[-53,-232]]}};
class Path{constructor(pts,closed){this.c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(p[0],0,p[1])),!!closed,'catmullrom',.18);this.L=this.c.getLength();const n=this.n=900;this.a=this.c.getSpacedPoints(n);this.closed=closed}
 at(d,o){const n=this.n,k=Math.min(n-1e-3,Math.max(0,d/this.L*n)),i=Math.floor(k),f=k-i,a=this.a[i],b=this.a[i+1];const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1;o.x=a.x+dx*f;o.z=a.z+dz*f;o.r=Math.atan2(-dz,dx);o.nx=-dz/l;o.nz=dx/l;return o}}
const glow=(c0,c1)=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,c0);g.addColorStop(.35,c1);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)};
// ground level of the tower: entrance canopy, lobby, club rooms, parking
const LOB=[[3.8,-6,3.2,.50,2.5],[-1.5,-8,3.2,.32,3],[9,-4.6,3.2,.25,1.5],[6.7,10,3.2,.45,2],[21.5,-11.4,3.2,.45,2],[-14,8,3.4,.17,4],[-14,-8,3.4,.17,4],[12,12,3.4,.17,3]];
export async function makeLife({plants,S,M,GL,uN,phone,W,base,cutG}){
 const j=await fetch('model/life.json').then(r=>r.json()), part={};
 for(const k in j.parts){part[k]=(await GL.parseAsync(await unpack(j.parts[k]),'')).scene;part[k].updateMatrixWorld(true)}
 part.auto=autoRide();part.bus=busRide();part.bike=scooterRide();part.car.add(carGlass());for(const k in part)part[k].updateMatrixWorld?.(true);
 const X={body:phone?new T.MeshStandardMaterial({roughness:.34,metalness:.1}):new T.MeshPhysicalMaterial({roughness:.5,metalness:.15,clearcoat:1,clearcoatRoughness:.06}),screen:new T.MeshStandardMaterial({color:'#1d2528',roughness:.07,metalness:.35,envMapIntensity:1.5}),autoY:new T.MeshStandardMaterial({color:'#e8b41c',roughness:.5}),skin:new T.MeshStandardMaterial({side:T.DoubleSide,color:'#7a523a',roughness:.9}),hair:new T.MeshStandardMaterial({side:T.DoubleSide,color:'#14100f',roughness:.9}),cloth:new T.MeshStandardMaterial({side:T.DoubleSide,roughness:1}),denim:new T.MeshStandardMaterial({side:T.DoubleSide,color:'#2c3444',roughness:1})};
 const kinds={};
 const kind=(k,n,cols)=>{part.car2=part.car;const im=new T.InstancedBufferAttribute(new Float32Array(n*16),16);im.setUsage(T.DynamicDrawUsage);const ms=[];part[k].traverse(m=>{if(!m.isMesh)return;const nm=m.material.name.replace(/\.\d+$/,''),i=new T.InstancedMesh(m.geometry.clone().applyMatrix4(m.matrixWorld),X[nm]||M[nm]||M.white,n);i.instanceMatrix=im;i.userData.kind=k;i.frustumCulled=false;if(nm==='body'||nm==='cloth'){const c=new T.Color();for(let q=0;q<n;q++){const L=(k==='bike'||k==='auto')&&nm==='cloth'?['#c9c4b8','#4a6377','#7d6a55','#39414c','#8a4b3c','#b9b3a4']:cols;i.setColorAt(q,c.set(L[Math.floor(hash(q+n)*L.length)]))}}S.add(i);ms.push(i)});return kinds[k]={im,ms,n,i:0}};
 const q=phone?.55:1, nc=Math.round(96*q)+1, na=Math.round(20*q), nb=Math.round(34*q), nu=4, np=phone?26:60;
 kind('car',nc,['#c4c6c8','#c4c6c8','#c9ccd0','#8d9298','#25272b','#7f1f1f','#2c4766','#c4c6c8','#5b5148']);kind('auto',na,['#fff']);kind('bike',nb,['#6e2420','#22252b','#2a5db0','#d9d9d6','#4a5d3a']);kind('bus',nu,['#c8442f','#e6e2d6','#2f7a55']);kind('person',np,['#a9674a','#4a6377','#d8ccb2','#6b4d62','#55705d','#b39a5c','#dcd9d1','#7f3f45','#39414c','#8d8a80']);kind('woman',np,['#8d3f4a','#2f6b6a','#c08a3e','#6b4a7a','#a9674a','#4a6377','#d8ccb2','#6b4d62','#55705d','#b39a5c','#dcd9d1','#7f3f45','#39414c','#8d8a80']);
 const P={};for(const k in ROADS)P[k]=new Path(ROADS[k].at||ROADS[k].p.map(p=>I(...p)));
 // traffic: keeps left
 const V=[],keys=['lake','lake','lake','north','main','main','front','front','cross','cross','west'];
 const fill=(k,n,vmin,vmax,h0)=>{for(let i=0;i<n;i++){const a=h0+i*7.3,r=keys[Math.floor(hash(a)*keys.length)],p=P[r];V.push({k,i,p,w:ROADS[r].w+(k==='bike'?.9:k==='auto'?.5:0),d:hash(a+1)*p.L,dir:hash(a+2)<.5?1:-1,v:vmin+(vmax-vmin)*hash(a+3)})}};
 fill('car',nc-1,8,14,11);fill('auto',na,6.5,9.5,900);fill('bike',nb,8,13,1700);fill('bus',nu,7,8.5,2600);V.filter(v=>v.k==='bus').forEach(v=>{v.p=P.main;v.w=4});
 // one queue per lane, spread out at the start, so nobody drives through anybody
 const lenM={car:4.6,auto:3,bike:2.1,bus:11},lanes=new Map();V.forEach(v=>{const k=Object.values(P).indexOf(v.p)+'|'+v.dir;lanes.has(k)||lanes.set(k,[]);lanes.get(k).push(v);v.s=v.v;v.wt=0});
 for(const q of lanes.values()){q.sort((a,b)=>a.d-b.d);const g=q[0].p.L/q.length;q.forEach((v,i)=>{v.d=(i+.15+.5*hash(i*3.3+q.length))*g})}
 const drive=dt=>{for(const q of lanes.values()){q.sort((a,b)=>(a.d-b.d)*a.dir);q.forEach((v,i)=>{const f=q[(i+1)%q.length],L=v.p.L,gap=q.length<2?99:(((f.d-v.d)*v.dir%L+L)%L)-(lenM[v.k]+lenM[f.k])/2-1.2;v.t=Math.max(0,Math.min(v.v,gap*.9))})}
  // at a crossing the later car waits for the earlier one, for a few seconds at most
  for(let i=1;i<V.length;i++){const a=V[i];if(a.x==null)continue;let st=false;for(let j=0;j<i&&!st;j++){const b=V[j];if(b.p===a.p||b.x==null)continue;const dx=b.x-a.x,dz=b.z-a.z,D=(lenM[a.k]+lenM[b.k])/2+2.5;if(dx*dx+dz*dz<D*D&&dx*a.fx+dz*a.fz>0)st=true}
   if(st&&a.wt<5){a.t=0;a.wt+=dt}else if(!st)a.wt=Math.max(0,a.wt-dt*.5)}
  for(const v of V){v.s+=Math.max(-9*dt,Math.min(2.6*dt,v.t-v.s));v.s=Math.max(0,Math.min(v.s,v.t+.6));v.d+=v.s*v.dir*dt}};
 // parked at the kerb
 const pks=[];for(const[x,z0,z1,r]of[[56.5,-120,-66,1.571],[56.5,-36,-20,1.571],[-48.8,-36,30,1.571],[-57.2,-130,-64,-1.571]])for(let z=z0;z<z1;z+=6.4)if(hash(z*3.1+x)<.62)pks.push([x,z,r]);for(const[z,x0,x1]of[[-44.8,-40,-14],[-53.2,68,120],[-53.2,-140,-66]])for(let x=x0;x<x1;x+=6.6)if(hash(x*2.3+z)<.62)pks.push([x,z,0]);const PC=['#c4c6c8','#c9ccd0','#8d9298','#25272b','#7f1f1f','#2c4766','#5b5148'];const PK=[...plants.c.map(c=>[c[0],-c[1],c[2]+Math.PI,.03,{carA:'#c2c5c8',carB:'#24262b',carC:'#7a1f1f',carD:'#3a4d66'}[c[3]]]),...pks.filter((_,i)=>!phone||i%3===0).slice(0,60)];kind('car2',PK.length,PC);kinds.car2.ms.forEach(m=>{if(m.instanceColor)PK.forEach((p,i)=>p[4]&&m.setColorAt(i,new T.Color(p[4])))});
 // resident's car: lake road, gate, round the building, back out
 const home=new Path([[150,-17],[120,5],[92,25],[70,41],[56,50],[50.5,46],[49.3,38],[48.4,32],[45,27.4],[37,26.3],[24,25.8],[0,25.5],[-25,25],[-29.3,18],[-29.3,-20],[-25,-25],[0,-25.3],[25,-25.2],[29.4,-20],[29.4,8],[31,17],[37,20.7],[45,21],[51.5,23.4],[54.6,31],[54.6,37],[52,49],[44,58],[24,73],[0,90],[-30,112]]);
 const hc={d:0};
 // people: lake edge, court, drive
 const walks=[new Path([[708,505],[775,456],[875,383],[920,355],[965,318]].map(p=>{const q=I(...p);return[q[0]+4.8,q[1]+6.6]})),new Path([[45.2,8],[45.2,-60],[45.2,-170]]),new Path([[59,30],[59,-40],[59,-190]]),new Path([[-44,40],[-12,40],[44,38.5]]),new Path([[-20,39],[-6,84],[44,44]]),new Path([[8,1],[24,1],[25.5,4.5],[9,4.2]],1),new Path([[-31.4,-24],[-31.4,24],[-26,27.4],[24,27.4]]),new Path([[24,-27.3],[-24,-27.3]]),new Path([[11.3,20.5],[11.3,5]])];
 const PP=Array.from({length:np},(_,i)=>{const p=walks[i%walks.length];return{p,d:hash(i+50)*p.L,dir:hash(i+60)<.5?1:-1,v:(i%5===4?1.9:1.05)+.35*hash(i+70),h:(i%5===4?.68:.94)+.1*hash(i+80),o:(hash(i+90)-.5)*1.1}});
 // birds
 const bg=new T.BufferGeometry();bg.setAttribute('position',new T.BufferAttribute(new Float32Array([.28,0,0,-.22,0,.07,-.05,0,.75,.28,0,0,-.05,0,-.75,-.22,0,-.07]),3));bg.computeVertexNormals();
 const uT={value:0}, bm=new T.MeshBasicMaterial({color:'#b9b6ae',side:T.DoubleSide});bm.onBeforeCompile=h=>{h.uniforms.uT=uT;h.vertexShader='uniform float uT;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.y+=abs(position.z)*.75*sin(uT*8.+instanceMatrix[3].x*.6+float(gl_InstanceID));')};
 const nB=phone?16:30,birds=new T.InstancedMesh(bg,bm,nB);birds.frustumCulled=false;S.add(birds);
 // blob shadows
 const sh=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),shadeMat(),V.length+1+np);sh.frustumCulled=false;sh.renderOrder=1;S.add(sh);
 // street lights
 const lp=[];for(const[k,st]of[['lake',40],['main',46],['north',64],['front',30],['cross',34],['west',38]]){const p=P[k],o={};for(let d=20,i=0;d<p.L-10;d+=st,i++){p.at(d,o);const sd=i%2?1:-1,r=ROADS[k].w+3.4;if(k==='front'&&o.z>4&&o.z<36&&o.x+o.nx*r*sd<50)continue;lp.push([o.x+o.nx*r*sd,o.z+o.nz*r*sd,o.nx*-sd,o.nz*-sd])}}
 const NP=lp.length;for(const e of[[36,23.3],[40.5,9.9],[30,8],[16,12],[24,1],[9,-1],[29.5,-14],[-29,-12],[-29,12],[-12,26],[14,26],[-12,-25],[14,-25],[-17,0]])lp.push([...e,0,0]);
 const pole=new T.InstancedMesh(new T.CylinderGeometry(.07,.11,8,6).translate(0,4,0),M.frame,lp.length),arm=new T.InstancedMesh(new T.BoxGeometry(2.2,.08,.12).translate(1,8,0),M.frame,lp.length);
 const m=new T.Matrix4(),e=new T.Euler(),Q=new T.Quaternion(),v3=new T.Vector3(),one=new T.Vector3(1,1,1),lpos=[];
 lp.forEach((l,i)=>{m.compose(v3.set(l[0],0,l[1]),Q.setFromEuler(e.set(0,Math.atan2(-l[3],l[2]),0)),one);if(i>=NP)m.makeScale(0,0,0);pole.setMatrixAt(i,m);arm.setMatrixAt(i,m);HZ.add(l[0]+l[2]*2,l[1]+l[3]*2,i%7===3?[.85,.88,1]:i%3?[1,.66,.34]:[1,.76,.48],i<NP?8:4.2,i<NP?1.75:.85);if(i<NP)lpos.push(l[0]+l[2]*2,7.9,l[1]+l[3]*2)});for(const x of[pole,arm]){x.frustumCulled=false;S.add(x)}
 
 const px={value:1},lA={value:0};
 const lights=(n)=>{const g=new T.BufferGeometry(),f=(k,s)=>{const a=new T.BufferAttribute(new Float32Array(n*s),s);g.setAttribute(k,a);return a},o={p:f('position',3),c:f('aC',3),d:f('aD',3),s:f('aS',2)};
  const p=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{px,lA},
   vertexShader:'attribute vec3 aC,aD;attribute vec2 aS;uniform float px;varying vec3 vK;varying float vR;void main(){vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;vec3 v=cameraPosition-position;float D=length(v);float k=dot(aD,aD)<.1?1.:smoothstep(-.05,.75,dot(aD,v/D));float w=aS.x*projectionMatrix[1][1]*px*.5/max(-q.z,.1),m=max(w,px/760.*7.);k*=max(.30,min(1.,w/m*1.2))*exp(-D/1500.);vK=aC*k;vR=aS.y;gl_PointSize=min(m,px*.16);}',
   fragmentShader:'varying vec3 vK;varying float vR;uniform float lA;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float c=exp(-d*d*70.),h=exp(-d*d*9.)*(1.-d*d);gl_FragColor=vec4(vK*(mix(vec3(1.),vK/max(vK.r,.01),.35)*c*7.+h*vR)*lA,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));p.frustumCulled=false;p.renderOrder=3;S.add(p);return Object.assign(o,{m:p})};
 const nL=lpos.length/3,LP=lights(nL);for(let i=0;i<nL;i++){const c=i%7===3?[.85,.90,1]:i%3?[1,.70,.40]:[1,.80,.55];LP.p.setXYZ(i,lpos[i*3],lpos[i*3+1],lpos[i*3+2]);LP.c.setXYZ(i,...c);LP.s.setXY(i,3.4,.20)}
 const nV=V.length+1,VL=lights(nV*4);for(let i=0;i<nV;i++)for(let k=0;k<4;k++){VL.c.setXYZ(i*4+k,...(k<2?[1,.90,.74]:[1,.10,.05]));VL.s.setXY(i*4+k,k<2?1.5:.95,k<2?.16:.10)}
 // what the headlights do to the road
 const bt=(()=>{const c=document.createElement('canvas');c.width=128;c.height=64;const x=c.getContext('2d');for(const y of[24,40]){const g=x.createRadialGradient(30,y,2,40,y,46);g.addColorStop(0,'rgba(255,238,205,.60)');g.addColorStop(.4,'rgba(255,230,190,.22)');g.addColorStop(1,'rgba(255,225,180,0)');x.fillStyle=g;x.save();x.translate(0,y);x.scale(1.35,.42);x.translate(0,-y);x.fillRect(0,-60,128,190);x.restore()}const f=x.createLinearGradient(0,0,128,0);f.addColorStop(0,'rgba(0,0,0,1)');f.addColorStop(.10,'rgba(0,0,0,0)');f.addColorStop(.6,'rgba(0,0,0,0)');f.addColorStop(1,'rgba(0,0,0,1)');x.globalCompositeOperation='destination-out';x.fillStyle=f;x.fillRect(0,0,128,64);return new T.CanvasTexture(c)})();
 const BM=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2).translate(.5,0,0),new T.MeshBasicMaterial({map:bt,transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending,opacity:0,polygonOffset:true,polygonOffsetFactor:-3}),nV);BM.frustumCulled=false;BM.renderOrder=2;S.add(BM);
 // low bollards along the drive and the park walk, each with its own small pool of light
 {const b=[];for(let x=-30;x<=31;x+=6.1)b.push([x,28.4],[x,-28.4]);for(let z=-23;z<=24;z+=5.9)b.push([-32.4,z]);for(let z=-23;z<=11;z+=5.7)b.push([32.9,z]);for(let k=0;k<=9;k++){const t=k/9;b.push([-20+14*t+1.6,39+45*t],[-6+50*t,84-40*t-1.7])}
  const P0=new T.InstancedMesh(new T.CylinderGeometry(.055,.065,.72,8).translate(0,.36,0),M.frame,b.length),P1=new T.InstancedMesh(new T.CylinderGeometry(.06,.06,.12,8).translate(0,.76,0),M.warm,b.length);b.forEach((q,i)=>{m.makeTranslation(q[0],0,q[1]);P0.setMatrixAt(i,m);P1.setMatrixAt(i,m);HZ.add(q[0],q[1],[1,.70,.40],1.5,.75)});for(const x of[P0,P1])S.add(x)}
 // play court between the wings: rope dome, spring riders, balance logs, a string of small bulbs overhead
 {const pm=(c,r=.7)=>new T.MeshStandardMaterial({color:c,roughness:r}),rope=pm('#7d3f2c'),wood=pm('#8a6a48',.85),stl=M.steel,g=new T.Group(),ad=(geo,mt,x,y,z,q)=>{const k=new T.Mesh(geo,mt);k.position.set(x,y,z);if(q)k.quaternion.copy(q);k.castShadow=!phone;k.receiveShadow=true;g.add(k);return k};
  const ic=new T.IcosahedronGeometry(1.35,1),ed=new T.EdgesGeometry(ic,1).attributes.position,a=new T.Vector3(),b=new T.Vector3(),up=new T.Vector3(0,1,0),E=[];for(let i=0;i<ed.count;i+=2){a.fromBufferAttribute(ed,i);b.fromBufferAttribute(ed,i+1);if(a.y<-.05||b.y<-.05)continue;E.push([a.clone(),b.clone()])}
  const I=new T.InstancedMesh(new T.CylinderGeometry(.022,.022,1,6),rope,E.length);E.forEach(([p,q],i)=>{const d=q.clone().sub(p);m.compose(p.clone().add(q).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(up,d.clone().normalize()),new T.Vector3(1,d.length(),1));I.setMatrixAt(i,m)});I.position.set(-18.4,.03,1.1);I.castShadow=!phone;g.add(I);
  for(const[x,z,c]of[[-11.6,2.1,'#b8893c'],[-12.6,.2,'#5d7f82']]){ad(new T.CylinderGeometry(.10,.13,.34,10),stl,x,.19,z);const s=ad(new T.CapsuleGeometry(.15,.52,4,10),pm(c),x,.52,z);s.rotation.z=Math.PI/2;ad(new T.CapsuleGeometry(.10,.20,4,8),pm(c),x+.36,.74,z).rotation.z=-.5;ad(new T.CylinderGeometry(.015,.015,.34,6),stl,x+.18,.74,z).rotation.x=Math.PI/2}
  for(let i=0;i<4;i++)ad(new T.CylinderGeometry(.14,.14,.22+.1*(i%3),12),wood,-20.4+i*.42,.12+.05*(i%3),2.7);
  // pendants over the lobby seats and the drop-off
  for(const[x,z]of[[-6.5,-11.5],[-4,-11.5],[-1.5,-11.5],[1,-11.5],[-6.5,-5],[-4,-5],[-1.5,-5],[1,-5]]){ad(new T.SphereGeometry(.15,12,8),M.lamp,x,2.55,z).castShadow=false;ad(new T.CylinderGeometry(.008,.008,1.2,4),M.frame,x,3.25,z)}
  S.add(g);
  const F=[];for(const[x0,z0,x1,z1]of[[-26,-2.6,-10,3.4],[-26,3.4,-10,-2.6]])for(let i=0;i<=11;i++){const t=i/11;F.push([x0+(x1-x0)*t,3.55-1.5*t*(1-t)*1.2,z0+(z1-z0)*t])}
  const FL=lights(F.length);F.forEach((f,i)=>{FL.p.setXYZ(i,...f);FL.c.setXYZ(i,1,.68,.34);FL.s.setXY(i,.62,.10)});X.fl=FL.m;HZ.add(-18,.5,[1,.70,.40],3.4,.42,4)}
 // gate, name wall, entrance and lobby
 for(const[x,z,h,k,r]of[[37,20.5,4.6,.62,1],[37,26.5,4.6,.62,1],[42.5,23.4,4.6,.5,2],[39.6,9.9,2.0,1.3,3],[39.4,6.6,1.6,.8,1],[39.4,13,1.6,.8,1],[37,15.9,2.6,.7,.5]])HZ.add(x,z,[1,.72,.42],h,k,r);
 for(const[x,z,h,k,r]of LOB)HZ.add(x,z,[1,.76,.48],h,k,r);
 HZ.lk=lpos;HZ.bake();
 // gate barrier: two arms across the entry
 const arms=[-1,1].map(d=>{const g=new T.Group(),b=new T.Mesh(new T.BoxGeometry(.09,.13,4.0).translate(0,0,2.0),new T.MeshStandardMaterial({color:'#d8492f',roughness:.6}));g.add(b);for(let i=0;i<4;i++){const w=new T.Mesh(new T.BoxGeometry(.1,.14,.5),M.white);w.position.z=.5+i*1.0;g.add(w)}g.position.set(36,1.05,d<0?18.45:28.25);if(d>0)g.rotation.y=Math.PI;S.add(g);return{g,d}});let open=0;
 // lifts, seen from above when a floor is open
 const lifts=[1080.6,1157.6,1235,1310.6].map((y,i)=>{const[a,z]=W(225,y),[b,z2]=W(289,y+69.5),g=new T.Group(),w=Math.abs(b-a)-.16,d=Math.abs(z2-z)-.12,add=(sx,sy,sz,x,yy,zz,mt)=>{const k=new T.Mesh(new T.BoxGeometry(sx,sy,sz),mt);k.position.set(x,yy,zz);g.add(k);return k};
  const st=new T.MeshStandardMaterial({color:'#c9ccce',roughness:.35,metalness:.7}),fl=new T.MeshStandardMaterial({color:'#efe3cf',emissive:'#ffd9a0',emissiveIntensity:.35,roughness:.5});
  add(w,.05,d,0,.03,0,fl);add(.04,1.5,d,-w/2,.78,0,st);add(.04,1.5,d,w/2,.78,0,st);add(w,1.5,.04,0,.78,-d/2,st);add(w,.03,.05,0,.95,-d/2+.06,M.brass);g.position.set((a+b)/2,0,(z+z2)/2);cutG.add(g);
  return{g,fl:[3,9,1,12][i],to:[7,9,11,4][i],wait:i*1.3}});
 const o={};let floorSel=0;
 function put(k,i,x,y,z,r,h=1){m.compose(v3.set(x,y,z),Q.setFromEuler(e.set(0,r,0)),new T.Vector3(h,h,h));m.toArray(kinds[k].im.array,i*16)}
 function light(i,x,z,r,l,y,w){const c=Math.cos(r),n=-Math.sin(r);for(let k=0;k<4;k++){const f=k<2?1:-1,s=(k%2?1:-1)*w,q=i*4+k;VL.p.setXYZ(q,x+c*l*f-n*s,y+(k<2?0:.08),z+n*l*f+c*s);VL.d.setXYZ(q,c*f,0,n*f)}m.compose(v3.set(x+c*l,.16,z+n*l),Q.setFromEuler(e.set(0,r,0)),new T.Vector3(w>.1?13:8,1,w>.1?5.4:2.6));BM.setMatrixAt(i,m)}
 const len={car:2.2,auto:1.4,bike:.9,bus:5.4};let si=0;const shade=(x,z,r,a,b)=>{m.compose(v3.set(x,.10,z),Q.setFromEuler(e.set(0,r,0)),new T.Vector3(a,1,b));sh.setMatrixAt(si++,m)};
 PK.forEach((p,i)=>put('car2',i,p[0],p[3]??.12,p[1],p[2]+(p[3]==null&&i%2?Math.PI:0)));
 return{uT,lifts,V,PK,lenM,P,ROADS,setFloor(n){floorSel=n},home:hc,homePath:home,update(t,dt){
  uT.value=t;si=0;drive(Math.min(dt,.1));
  V.forEach((v,i)=>{if(v.d>v.p.L)v.d=0;if(v.d<0)v.d=v.p.L;v.p.at(v.d,o);const a=-v.dir*v.w,x=o.x+o.nx*a,z=o.z+o.nz*a,r=o.r+(v.dir<0?Math.PI:0);v.x=x;v.z=z;v.fx=Math.cos(r);v.fz=-Math.sin(r);put(v.k,v.i,x,.05,z,r);shade(x,z,r,len[v.k]*2.5,v.k==='bus'?4:v.k==='bike'?1.3:2.9);light(i,x,z,r,len[v.k],v.k==='bus'?1:v.k==='bike'?.86:.68,v.k==='bus'?.9:v.k==='bike'?.04:v.k==='auto'?.35:.62)});
  hc.d+=dt*(hc.d>70&&hc.d<330?4.6:7);if(hc.d>home.L)hc.d=0;home.at(hc.d,o);put('car',nc-1,o.x,.06,o.z,o.r);shade(o.x,o.z,o.r,5.4,2.9);light(V.length,o.x,o.z,o.r,2.2,.68,.62);
  arms.forEach(a=>{const g=Math.hypot(o.x-38,o.z-(a.d<0?20.7:26.3))<(a.d<0?9:8)&&(a.d<0?o.z<23.4:o.z>=23.4)?1:0;a.o=(a.o||0)+(g-(a.o||0))*Math.min(1,dt*2.6);a.g.rotation.x=-a.o*1.35});
  PP.forEach((p,i)=>{p.d+=p.v*p.dir*dt;if(p.p.closed)p.d=(p.d+p.p.L)%p.p.L;else if(p.d>p.p.L||p.d<0)p.dir*=-1;p.p.at(p.d,o);const x=o.x+o.nx*p.o,z=o.z+o.nz*p.o,r=o.r+(p.dir<0?Math.PI:0);const K=i%5<2?'woman':'person';put(K,i,x,.02+Math.abs(Math.sin(t*p.v*4.2+i))*.025,z,r,p.h);const st=Math.sin(t*p.v*4.2+i)>0?1:-1;kinds[K].im.array[i*16+8]*=st;kinds[K].im.array[i*16+10]*=st;kinds[K].im.array[i*16+9]*=st;shade(x,z,r,.9,.8)});
  for(const k in kinds)kinds[k].im.needsUpdate=true;sh.instanceMatrix.needsUpdate=true;VL.p.needsUpdate=VL.d.needsUpdate=BM.instanceMatrix.needsUpdate=true;
  for(let i=0;i<nB;i++){const f=i%3,a=t*(.055+.012*f)+f*2.1+(i*.045),R=110+f*46+hash(i)*22,x=200+Math.cos(a)*R,z=70+Math.sin(a)*R*.62;m.compose(v3.set(x,26+f*13+hash(i+8)*9+Math.sin(t*.5+i)*2,z),Q.setFromEuler(e.set(0,-a-Math.PI/2,0)),new T.Vector3(.8,.8,.8));birds.setMatrixAt(i,m)}birds.instanceMatrix.needsUpdate=true;birds.visible=uN.value<1;
  const n=Math.min(1,uN.value/1.2);X.fl.visible=LP.m.visible=VL.m.visible=BM.visible=n>.02;lA.value=n;px.value=innerHeight*Math.min(devicePixelRatio,2);BM.material.opacity=n*.55;sh.material.opacity=.75-.45*n;X.body.envMapIntensity=1;
  lifts.forEach((l,i)=>{if(l.wait>0){l.wait-=dt;if(l.wait<=0){do l.to=1+Math.floor(Math.random()*14);while(l.to===Math.round(l.fl));if(Math.random()<.45&&floorSel)l.to=floorSel}}else{const d=l.to-l.fl;l.fl+=Math.sign(d)*Math.min(Math.abs(d),dt*.85);if(Math.abs(l.to-l.fl)<.001){l.fl=l.to;l.wait=1.8+Math.random()*2.6}}l.dir=l.wait>0?0:Math.sign(l.to-l.fl);const y=(l.fl-floorSel)*3.15;l.g.visible=y>-2&&y<2.4;l.g.position.y=y})
 }}}
