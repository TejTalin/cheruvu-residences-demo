// Weather and the lake edge. Weather only changes light, haze, sky and wet ground; the plan and the flats stay as they are.
import * as T from 'three';
import {HZ,WN} from './look.js';
// o cloud cover, h haze, w wet ground, r rain, d how far the room lamps come on by day
export const WX={clear:{n:'Clear',o:0,h:1,w:0,r:0,d:0},hazy:{n:'Hazy',o:.30,h:3.4,w:0,r:0,d:.04},cloudy:{n:'Cloudy',o:.86,h:1.5,w:0,r:0,d:.22},rain:{n:'Monsoon rain',o:1,h:3.6,w:1,r:1,d:.36},after:{n:'After rain',o:.16,h:.7,w:.85,r:0,d:0}};
export const now={k:'clear',...WX.clear};
export function setWX(k){if(!WX[k])return;Object.assign(now,WX[k],{k});WN.o=now.o;WN.h=now.h;HZ.wx.x=now.w;HZ.wx.y=now.r}
export function makeWX({S,F,core,base,NF,phone}){
 // rain: thin streaks in a box that travels with the camera, never inside the tower
 const N=phone?2600:7500,g=new T.InstancedBufferGeometry(),a=new Float32Array(N*4);for(let i=0;i<N*4;i++)a[i]=Math.random();
 g.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('o',new T.InstancedBufferAttribute(a,4));g.instanceCount=N;
 const bx=[...Object.values(F).map(f=>f.box),core].map(b=>new T.Vector4(...b)),u={t:{value:0},c:{value:new T.Color()},b:{value:bx},top:{value:base(NF)+3.25}};
 const m=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:`attribute vec4 o;uniform float t,top;uniform vec4 b[5];varying float a;
 void main(){vec3 B=vec3(34.,22.,34.),w=vec3(1.3,-9.2-2.*o.w,.5);vec3 p=mod(o.xyz*B+w*t-cameraPosition,B)-B*.5+cameraPosition;float d=length(p-cameraPosition);
 a=smoothstep(.5,2.2,d)*(1.-smoothstep(12.,17.,d))*(.55+.45*o.w);if(p.y<top)for(int i=0;i<5;i++)if(p.x>b[i].x-.3&&p.x<b[i].y+.3&&p.z>b[i].z-.3&&p.z<b[i].w+.3)a=0.;if(p.y<.1)a=0.;
 vec3 x=normalize(w),s=normalize(cross(x,cameraPosition-p));p+=x*position.y*(.22+.16*o.w)+s*position.x*(.0035+.0007*d);gl_Position=a<=0.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`uniform vec3 c;varying float a;void main(){gl_FragColor=vec4(c,a*.26);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 const R=new T.Mesh(g,m);R.frustumCulled=false;R.renderOrder=20;R.visible=false;S.add(R);
 return{step(t){R.visible=now.r>0;HZ.wx.z=t%600;if(R.visible){u.t.value=t%600;u.c.value.copy(S.fog.color).multiplyScalar(1.35)}}}}

// ---- the edge of the lake: stones, reeds, lily pads, egrets and a few fishing boats, all placed from the mapped shoreline
export async function makeShore({S,phone,uT}){
 const im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src='tex/x/site.jpg'}),c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);
 const D=x.getImageData(0,0,c.width,c.height).data,sx=c.width/1519,sy=c.height/793,s=1.4236,wd=(X,Z)=>{const i=Math.round((X/s+768)*sx),j=Math.round((Z/s+392)*sy);return i<0||j<0||i>=c.width||j>=c.height?-99:(D[(j*c.width+i)*4+1]/255-.5)*60};
 let q=4217;const rnd=()=>(q=(q*16807)%2147483647)/2147483647,M4=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),P=new T.Vector3(),V=new T.Vector3(),col=new T.Color();
 // candidates inside 620 m of the tower, denser close by
 const pick=(lo,hi,n,rad,ok=()=>true)=>{const o=[];for(let k=0;k<n*260&&o.length<n;k++){const a=rnd()*6.283,r=Math.sqrt(rnd())*rad,X=40+Math.cos(a)*r,Z=40+Math.sin(a)*r,w=wd(X,Z);if(w>lo&&w<hi&&ok(X,Z))o.push([X,Z,w])}return o};
 const put=(g,m,L,f)=>{const I=new T.InstancedMesh(g,m,L.length);L.forEach((p,i)=>{f(p,i);I.setMatrixAt(i,M4.compose(P,Q.setFromEuler(E),V));I.setColorAt(i,col)});I.frustumCulled=false;I.receiveShadow=true;S.add(I);return I};
 const geo=(p,i)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(i);g.computeVertexNormals();return g};
 // patchy, as plants grow: noise keeps some banks bare
 const patch=(X,Z)=>Math.sin(X*.045+1.7*Math.sin(Z*.021))*Math.sin(Z*.052+X*.013)>-.15;
 {const p=[],ix=[];for(let k=0;k<16;k++){const a=k*2.4,r=.1+.45*((k*.618)%1),h=.9+1.0*((k*.37)%1),bx=Math.cos(a)*r,bz=Math.sin(a)*r,t=a+1.3,wx=Math.cos(t)*.035,wz=Math.sin(t)*.035,l=.28*((k*.53)%1),n=p.length/3;p.push(bx-wx,-.3,bz-wz,bx+wx,-.3,bz+wz,bx+wx*.8+l*.3*Math.cos(a),h*.6,bz+wz*.8+l*.3*Math.sin(a),bx-wx*.8+l*.3*Math.cos(a),h*.6,bz-wz*.8+l*.3*Math.sin(a),bx+l*Math.cos(a),h,bz+l*Math.sin(a));ix.push(n,n+1,n+2,n,n+2,n+3,n+3,n+2,n+4)}
  const m=new T.MeshStandardMaterial({roughness:.85,side:T.DoubleSide});m.onBeforeCompile=o=>{o.uniforms.uT=uT;o.vertexShader='uniform float uT;\n'+o.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat k=max(position.y,0.);transformed.x+=k*k*.045*sin(uT*1.4+instanceMatrix[3].x*.4+instanceMatrix[3].z*.3);')};m.customProgramCacheKey=()=>'reed';
  const L=pick(-.5,4.2,phone?900:3200,620,patch);put(geo(p,ix),m,L,(a,i)=>{P.set(a[0],0,a[1]);E.set(0,rnd()*6.28,0);const k=.7+.8*rnd();V.set(k*1.2,k,k*1.2);col.setRGB(.13+.10*rnd(),.19+.09*rnd(),.055+.03*rnd())})}
 {const p=[0,0,0],ix=[];for(let k=0;k<=12;k++){const a=.25+k/12*5.78;p.push(Math.cos(a),0,Math.sin(a));if(k)ix.push(0,k+1,k)}const m=new T.MeshStandardMaterial({roughness:.45,side:T.DoubleSide});
  const L=[];for(const a of pick(2.5,13,phone?50:150,520,(X,Z)=>!patch(X+60,Z)))for(let k=0;k<(phone?9:16);k++){const r=Math.sqrt(rnd())*4.2,t=rnd()*6.28,X=a[0]+Math.cos(t)*r,Z=a[1]+Math.sin(t)*r;if(wd(X,Z)>1.5)L.push([X,Z])}
  const J=put(geo(p,ix),m,L,a=>{P.set(a[0],.085+rnd()*.012,a[1]);E.set(0,rnd()*6.28,0);const k=.22+.30*rnd();V.set(k,1,k);col.setRGB(.17+.10*rnd(),.33+.12*rnd(),.12)});J.renderOrder=3;
  const fl=L.filter((_,i)=>i%9===4);put(new T.ConeGeometry(.16,.2,7,1,true).rotateX(Math.PI),new T.MeshStandardMaterial({roughness:.6,side:T.DoubleSide}),fl,a=>{P.set(a[0],.22,a[1]);E.set(0,rnd()*6,0);V.setScalar(.8+.5*rnd());col.setRGB(.93,.62+.2*rnd(),.72)}).renderOrder=3}
 {const g=new T.IcosahedronGeometry(1,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=1+.22*Math.sin(p.getX(i)*9.1+p.getY(i)*5.3)*Math.sin(p.getZ(i)*7.7);p.setXYZ(i,p.getX(i)*k,p.getY(i)*k*.6,p.getZ(i)*k)}g.computeVertexNormals();
  put(g,new T.MeshStandardMaterial({roughness:.95}),pick(-1.4,.9,phone?700:2400,560),a=>{P.set(a[0],.02,a[1]);E.set(rnd(),rnd()*6,rnd());const k=.18+.42*rnd()*rnd();V.set(k*1.3,k,k);const t=.34+.18*rnd();col.setRGB(t*1.06,t,t*.9)})}
 // egrets standing in the shallows
 {const w=new T.MeshStandardMaterial({color:'#f3f1ea',roughness:.8}),d=new T.MeshStandardMaterial({color:'#3b372f',roughness:.8}),L=pick(.6,3.4,phone?8:22,330);
  const body=new T.SphereGeometry(.16,10,7).scale(1.55,.8,.75).translate(0,.52,0),neck=new T.TubeGeometry(new T.CatmullRomCurve3([[.17,.57,0],[.30,.68,0],[.24,.82,0],[.31,.95,0]].map(v=>new T.Vector3(...v))),8,.027,5),head=new T.SphereGeometry(.048,7,5).scale(1.4,1,1).translate(.34,.96,0),bill=new T.ConeGeometry(.014,.15,4).rotateZ(-Math.PI/2).translate(.46,.955,0),leg=new T.CylinderGeometry(.009,.009,.5,4).translate(0,.24,.05),leg2=leg.clone().translate(.03,0,-.1);
  for(const[g,m]of[[body,w],[neck,w],[head,w],[bill,d],[leg,d],[leg2,d]]){let k=91;put(g,m,L,(a,i)=>{k=(i*57)%100/100;P.set(a[0],0,a[1]);E.set(0,k*6.28,0);V.setScalar(.95+.2*k);col.set('#fff')})}}
 // flat wooden boats resting near the bank, two out on the water
 {const p=[],ix=[],n=10;for(let i=0;i<=n;i++){const t=i/n*2-1,w=.62*Math.pow(1-Math.pow(Math.abs(t),2.6),.6),z=t*2.5,h=.34+.22*t*t;p.push(-w,h,z,-w*.62,0,z,w*.62,0,z,w,h,z,w-.06,h,z,w*.55,.07,z,-w*.55,.07,z,-w+.06,h,z);if(i)for(let k=0;k<7;k++){const a=(i-1)*8+k,b=i*8+k;ix.push(a,a+1,b+1,a,b+1,b)}}
  const m=new T.MeshStandardMaterial({roughness:.8,side:T.DoubleSide}),L=[...pick(4,8,phone?3:7,330),...pick(22,29,2,300)];put(geo(p,ix),m,L,(a,i)=>{P.set(a[0],.02,a[1]);E.set(0,rnd()*6.28,0);V.set(1,1,1);col.set(['#6d4a30','#2f5d6b','#7c5a3a','#8a3f2c'][i%4])}).castShadow=true}
}
