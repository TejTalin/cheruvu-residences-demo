// Auto-rickshaw and city bus, built here from curves so they hold up at street level. +x is forward, metres, wheels on y=0.
import * as T from 'three';
const V=(...a)=>new T.Vector3(...a);
function kit(){
 const P={},add=(m,g,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{g=g.index?g.toNonIndexed():g;g.applyMatrix4(new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),V(1,1,1)));(P[m]??=[]).push(g)};
 const slab=(pts,w,b=.04)=>{const s=new T.Shape();pts.forEach((p,i)=>i?(p.length>2?s.quadraticCurveTo(p[2],p[3],p[0],p[1]):s.lineTo(p[0],p[1])):s.moveTo(p[0],p[1]));s.closePath();const g=new T.ExtrudeGeometry(s,{depth:w-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:2,curveSegments:5});g.translate(0,0,-w/2+b);return g};
 const box=(w,h,d)=>new T.BoxGeometry(w,h,d),wheel=(x,z,r,w)=>{add('tyre',new T.CylinderGeometry(r,r,w,20),x,r,z,Math.PI/2);add('steel',new T.CylinderGeometry(r*.55,r*.55,w+.02,14),x,r,z,Math.PI/2)};
 const limb=(m,a,b,r)=>{const A=V(...a),B=V(...b),d=B.clone().sub(A),g=new T.CapsuleGeometry(r,d.length(),3,9).toNonIndexed(),q=new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize());g.applyMatrix4(new T.Matrix4().compose(A.add(B).multiplyScalar(.5),q,V(1,1,1)));(P[m]??=[]).push(g)};
 const quad=(m,p)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,1,2,0,2,3,2,1,0,3,2,0].flatMap(i=>p[i]),3));g.computeVertexNormals();(P[m]??=[]).push(g)};
 const done=()=>{const G=new T.Group();for(const m in P){let n=0;P[m].forEach(g=>n+=g.attributes.position.count);const p=new Float32Array(n*3),q=new Float32Array(n*3);let o=0;for(const g of P[m]){p.set(g.attributes.position.array,o);q.set(g.attributes.normal.array,o);o+=g.attributes.position.count*3}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(q,3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2));const e=new T.Mesh(g,new T.MeshStandardMaterial());e.material.name=m;G.add(e)}G.updateMatrixWorld(true);return G};
 return{add,slab,box,wheel,limb,quad,done}}
export function autoRide(){const{add,slab,box,wheel,done}=kit();
 add('autoY',slab([[-1.27,.36],[-1.31,1.04],[-.78,1.06],[-.64,.58,-.66,.62],[.40,.56],[.56,.98,.44,.94],[.93,1.0],[1.24,.66,1.2,.92],[1.22,.42],[1.02,.36]],1.22,.06));
 add('black',slab([[-1.30,1.03],[-1.25,1.56],[-1.02,1.75,-1.2,1.73],[.50,1.77],[.80,1.64,.74,1.75],[.72,1.60],[.42,1.69],[-.48,1.67],[-.74,1.46,-.72,1.64],[-.79,1.03]],1.24,.04));
 for(const z of[-.55,.55])add('black',box(.045,.68,.045),.84,1.30,z,0,0,.30);
 add('screen',box(.02,.60,1.04),.86,1.31,0,0,0,.30);add('black',box(.05,.05,1.12),.95,1.01,0,0,0,.3);
 add('black',slab([[-.78,.60],[-.84,1.12],[-.70,1.14],[-.62,.82],[-.22,.80],[-.20,.60]],1.06,.04));add('black',slab([[.12,.60],[.10,.84],[.42,.84],[.44,.60]],.52,.04));
 add('black',box(.03,.03,.62),.66,1.05,0);add('steel',box(.05,.10,.05),.74,.98,0);
 add('cloth',new T.CapsuleGeometry(.17,.30,3,10),.27,1.12,0,0,0,-.10);add('skin',new T.SphereGeometry(.115,12,10),.32,1.50,0);add('black',new T.SphereGeometry(.12,12,8,0,6.3,0,1.5),.30,1.52,0);for(const z of[-.2,.2])add('skin',new T.CapsuleGeometry(.04,.30,2,6),.46,1.13,z,0,0,1.15);
 add('head',new T.CylinderGeometry(.095,.095,.06,16),1.255,.80,0,0,0,Math.PI/2);for(const z of[-.42,.42]){add('head',new T.CylinderGeometry(.04,.04,.03,10),1.20,.76,z,0,0,Math.PI/2);add('tail',box(.03,.09,.07),-1.325,.80,z*1.1)}
 add('white',box(.015,.10,.34),-1.335,.56,0);add('black',box(.05,.07,1.1),-1.31,.40,0);
 add('autoY',new T.TorusGeometry(.27,.055,6,12,Math.PI),1.0,.24,0);wheel(1.0,0,.22,.11);wheel(-.86,.52,.22,.12);wheel(-.86,-.52,.22,.12);return done()}
export function busRide(){const{add,slab,box,wheel,done}=kit();
 add('body',slab([[-5.18,.46],[-5.22,2.72],[-4.95,3.02,-5.2,3.0],[4.85,3.02],[5.18,2.72,5.16,3.0],[5.24,1.25],[5.20,.46]],2.46,.09));
 for(const s of[-1,1]){for(let i=0;i<8;i++){if(s<0&&(i===7||i===0))continue;add('screen',box(1.02,.92,.03),-4.28+i*1.17,2.06,s*1.235)}add('white',box(10.1,.16,.03),0,1.36,s*1.235);add('black',box(10.0,.10,.03),0,.55,s*1.232);for(const x of[-3.1,3.35])add('black',new T.CylinderGeometry(.56,.56,.04,20),x,.52,s*1.225,Math.PI/2)}
 for(const x of[-4.28,3.91]){add('screen',box(.92,1.86,.035),x,1.58,-1.235);add('steel',box(.03,1.9,.045),x,1.58,-1.235)} // doors on the kerb side
 add('screen',box(.03,1.25,2.14),5.225,1.98,0,0,0,.045);add('screen',box(.03,.72,1.9),-5.225,2.16,0);add('head',box(.03,.24,1.5),5.215,2.80,0);
 for(const z of[-.92,.92]){add('head',new T.CylinderGeometry(.12,.12,.05,14),5.225,.92,z,0,0,Math.PI/2);add('tail',box(.03,.28,.14),-5.225,1.05,z);add('black',box(.07,.34,.18),5.34,2.22,z*1.42)}
 add('white',box(.02,.13,.5),5.24,.66,0);add('white',box(.02,.13,.5),-5.24,.72,0);add('black',box(.12,.22,2.36),5.2,.50,0);add('black',box(.12,.22,2.36),-5.18,.50,0);add('white',box(2.1,.18,1.5),-1.4,3.08,0);
 for(const x of[-3.1,3.35])for(const z of[-1.13,1.13])wheel(x,z,.48,.28);return done()}
export function scooterRide(){const{add,slab,box,wheel,limb,done}=kit();
 wheel(.64,0,.235,.10);wheel(-.60,0,.235,.11);
 add('body',slab([[.34,.30],[.30,.62],[.40,1.02],[.52,1.02,.48,1.06],[.60,.66,.60,.90],[.46,.30,.50,.42]],.40,.05));
 add('body',slab([[-.10,.30],[-.06,.70],[-.16,.78],[-.84,.84],[-.92,.68,-.94,.82],[-.62,.44],[-.34,.30]],.34,.06));
 add('black',box(.52,.06,.32),.13,.30,0);add('black',slab([[-.04,.77],[-.10,.86],[-.42,.88],[-.80,.95],[-.86,.86],[-.5,.80]],.30,.03));
 add('body',new T.TorusGeometry(.265,.05,6,10,2.4),.64,.235,0,0,0,.35);add('black',box(.07,.05,.34),-.36,.17,0);
 add('steel',new T.CylinderGeometry(.018,.018,.64,8),.36,1.05,0,Math.PI/2);for(const z of[-.28,.28]){add('black',new T.CylinderGeometry(.026,.026,.12,8),.35,1.05,z,Math.PI/2);add('steel',new T.CylinderGeometry(.008,.008,.2,5),.38,1.15,z*.8);add('black',new T.SphereGeometry(.06,10,6),.38,1.26,z*.86)}
 add('head',new T.SphereGeometry(.075,12,8),.52,.99,0);add('tail',box(.03,.07,.16),-.90,.74,0);add('white',box(.015,.10,.22),-.90,.56,0);
 for(const z of[-1,1]){limb('denim',[-.26,.93,z*.10],[.16,.90,z*.14],.078);limb('denim',[.17,.88,z*.14],[.14,.44,z*.13],.058);add('black',box(.25,.08,.09),.19,.37,z*.13);limb('cloth',[-.15,1.37,z*.19],[.02,1.15,z*.26],.056);limb('skin',[.03,1.14,z*.26],[.31,1.07,z*.27],.038)}
 limb('cloth',[-.27,.98,0],[-.20,1.30,0],.165);limb('skin',[-.17,1.44,0],[-.15,1.52,0],.06);add('skin',new T.SphereGeometry(.105,12,10),-.12,1.60,0);add('black',new T.SphereGeometry(.142,14,9,0,6.3,0,1.75),-.14,1.625,0,0,0,.12);return done()}
// side windows for the saloon, whose own model only had glass front and back
export function carGlass(){const{quad,done}=kit();for(const z of[-1,1])quad('screen',[[.98,.90,z*.775],[.26,1.43,z*.60],[-.98,1.43,z*.60],[-1.56,.93,z*.775]]);return done()}
// soft patch of shade on the road under each moving thing
export function shadeMat(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),d=x.createImageData(64,64);for(let i=0;i<4096;i++){const u=Math.abs((i%64)/31.5-1),v=Math.abs((i>>6)/31.5-1),s=t=>{t=Math.min(1,Math.max(0,(1-t)/.42));return t*t*(3-2*t)};d.data[i*4+3]=255*s(u)*s(v)}x.putImageData(d,0,0);return new T.MeshBasicMaterial({color:'#05070a',map:new T.CanvasTexture(c),transparent:true,opacity:.72,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})}
