// Free walking through a furnished, light-baked flat. Collisions come from the traced plan (walk.jpg).
import * as T from 'three';
import {unpack,PAL} from './app.js';
import * as RM from './rooms.js';
const {roomSurface,addRoom}=RM;
const VEN={'04':[1,1,1],'02':[2.35,2.05,1.65],'03':[.74,.71,.70],'01':[1.75,1.45,1.12],core:[1,1,1]},FI={'04':0,'02':1,'03':2,'01':3,core:0};
const K=.3048/9.63, toPx=(x,z)=>[z/K+745,1184-x/K], toW=(x,y)=>[-(y-1184)*K,(x-745)*K];
export const DOOR={'04':[371,940,373,800],'02':[1045,1368,1045,1200],'03':[445,1482,470,1600],'01':[1083,1484,1100,1620]}; // plan px: stand, look at
const ENTRY={'04':[353,951,390,960],'02':[1027,1380,1063,1388],'03':[427,1461,463,1471],'01':[1065,1461,1102,1471]};
export function makeWalk({S,M,GL,R,TL,rooms,base,phone,got,ui}){
 const G=new T.Group(); G.visible=false; S.add(G); let ver=0; ui={...ui,dirty:(d=>()=>{ver++;d()})(ui.dirty)};
 
 const dot1=v=>{const t=new T.DataTexture(new Uint8Array([v,v,v,255]),1,1);t.needsUpdate=true;return t},black=dot1(0),far1=dot1(255);
 const Q={uLB:{value:0},uLG:{value:1},bMin:{value:new T.Vector3()},bMax:{value:new T.Vector3()},bPos:{value:new T.Vector3()},bOn:{value:0},uM:{value:black},uMD:{value:far1},uMV:{value:new T.Matrix4()},uMI:{value:new T.Matrix4()},uMY:{value:0},uMK:{value:0},uMS:{value:new T.Vector3()}};
 const LMF='uniform sampler2D lightMapN;uniform float uLB,uLG,uLH;vec4 lmT(vec2 p){vec4 a=texture2D(lightMap,p);float b=uLB*uLH;if(b>0.)a=mix(a,texture2D(lightMapN,p)*uLG,b);return a;}\n';
 const BOX=`uniform vec3 bMin,bMax,bPos;uniform float bOn;varying vec3 vBW;vec3 boxP(vec3 r){vec3 p=vBW;if(bOn<.5||any(lessThan(p,bMin-.25))||any(greaterThan(p,bMax+.25)))return r;vec3 a=(bMax-p)/r,b=(bMin-p)/r,f=max(a,b);float t=max(.05,min(min(f.x,f.y),f.z));return p+r*t-bPos;}\n`;
 // one mirrored picture of the flat, blurred by how far the reflected thing stands from the floor
 const MIR=`uniform sampler2D uM,uMD;uniform mat4 uMV,uMI;uniform float uMY,uMK;uniform vec3 uMS;
 float mHit(vec2 p){float d=texture2D(uMD,p).r;if(d>.9999)return 14.;vec4 h=uMI*vec4(p*2.-1.,d*2.-1.,1.);return min(14.,distance(h.xyz/h.w,vBW));}
 vec3 mirror(vec3 rad,float ro){if(uMK<=0.||abs(vBW.y-uMY)>.05)return rad;vec4 c=uMV*vec4(vBW,1.);vec2 p=c.xy/c.w*.5+.5;
  p+=(vec2(sin(vBW.x*2.3+sin(vBW.z*1.7)),cos(vBW.z*2.1+sin(vBW.x*1.9)))*.0011);
  vec2 e=uMS.xy*5.;float L=(mHit(p)*2.+mHit(p+vec2(e.x,0.))+mHit(p-vec2(e.x,0.))+mHit(p+vec2(0.,e.y))+mHit(p-vec2(0.,e.y)))/6.,D=distance(cameraPosition,vBW);
  float w=(.006+ro*ro*.95)*L/(D+L)*uMS.z,l=max(0.,log2(max(w,1.))-.4);vec2 o=uMS.xy*w*.8;vec3 s=textureLod(uM,p,l).rgb*.28;
  s+=(textureLod(uM,p+o*vec2(.92,.38),l).rgb+textureLod(uM,p-o*vec2(.92,.38),l).rgb+textureLod(uM,p+o*vec2(-.38,.92),l).rgb+textureLod(uM,p-o*vec2(-.38,.92),l).rgb)*.18;return mix(rad,min(s,vec3(1.15)),uMK);}\n`;
 const night={}, wired=new WeakSet();
 function wire(m){if(wired.has(m))return;wired.add(m);const std=!!m.isMeshStandardMaterial,lmp=!!m.lightMap;if(!std&&!lmp)return;
  const ob=m.onBeforeCompile,ok=m.customProgramCacheKey?.()||'';const N=m.userData.N=lmp?(night[m.lightMap.uuid]??={value:black,has:{value:0}}):null;
  m.onBeforeCompile=(s,r)=>{ob&&ob.call(m,s,r);let f=s.fragmentShader;
   if(lmp){f=f.replace('#include <lights_fragment_maps>',T.ShaderChunk.lights_fragment_maps).replace('texture2D( lightMap, vLightMapUv )','lmT(vLightMapUv)').replace('#include <lightmap_pars_fragment>','#include <lightmap_pars_fragment>\n'+LMF);s.uniforms.lightMapN=N;s.uniforms.uLH=N.has;s.uniforms.uLB=Q.uLB;s.uniforms.uLG=Q.uLG}
   if(std){for(const k of['bMin','bMax','bPos','bOn','uM','uMD','uMV','uMI','uMY','uMK','uMS'])s.uniforms[k]=Q[k];
    s.vertexShader='varying vec3 vBW;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvBW=(modelMatrix*vec4(transformed,1.)).xyz;');
    f=f.replace('#include <envmap_physical_pars_fragment>',BOX+MIR+T.ShaderChunk.envmap_physical_pars_fragment.replace('reflectVec = inverseTransformDirection( reflectVec, viewMatrix );','reflectVec = inverseTransformDirection( reflectVec, viewMatrix ); reflectVec = boxP( reflectVec );'));
    if(!f.includes('radiance += getIBLRadiance'))f=f.replace('#include <lights_fragment_maps>',T.ShaderChunk.lights_fragment_maps);
    if(lmp)f=f.replace('radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );','radiance += mirror( getIBLRadiance( geometryViewDir, geometryNormal, material.roughness ), material.roughness );')}
   if(std&&lmp)f=f.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nif(uMK>0.&&abs(vBW.y-uMY)<.05){float gz=pow(1.-clamp(dot(geometryNormal,geometryViewDir),0.,1.),4.)*(1.-smoothstep(.08,.5,material.roughness));reflectedLight.indirectDiffuse*=1.-.62*gz;reflectedLight.indirectSpecular*=1.+.55*gz;}');
   s.fragmentShader=f};
  m.customProgramCacheKey=()=>ok+'|w'+(std?1:0)+(lmp?1:0);m.needsUpdate=true}
 // evening bakes: tex/<same name>_n.jpg, only fetched when rooms.js names them and the light first drops
 let nWant=false;const nQ=[];
 function askNight(f,day,name){const l=RM.nightMaps?.(f);if(!l)return;const has=Array.isArray(l)?l.includes(name)||l.includes(name+'_'+f):l[name];if(!has)return;const N=night[day.uuid]??={value:black,has:{value:0}};
  const url=typeof has==='string'&&/\./.test(has)?has:'tex/'+name+'_'+f+'_n.jpg';const go=()=>{if(N.ask)return;N.ask=1;TL.load(url,t=>{t.colorSpace=T.SRGBColorSpace;t.flipY=false;t.channel=1;t.anisotropy=4;N.value=t;N.has.value=1;light(lastN);ui.dirty()},undefined,()=>{})};if(has.isTexture){N.value=has;N.has.value=1}else nWant?go():nQ.push(go)} const parts={}, mats=[]; let mask=null, mw=0, mh=0, mo={x:0,y:0}, cur=null, n0=0;
 const st={x:0,z:0,yaw:0,pit:0,vx:0,vz:0,on:false,path:null,bob:0}, key={}, joy={x:0,y:0};
 const img=new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');mw=c.width=i.width;mh=c.height=i.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);const d=x.getImageData(0,0,mw,mh).data;mask=new Uint8Array(mw*mh);for(let k=0;k<mask.length;k++)mask[k]=d[k*4]>127?1:0;ok()};i.onerror=no;i.src='walk.png'});
 const moP=fetch('walk.json').then(r=>r.json()).then(d=>mo=d).catch(()=>{});
 const okPx=(x,y)=>{const a=Math.round(x-mo.x),b=Math.round(y-mo.y);return a>=0&&b>=0&&a<mw&&b<mh&&(mask[b*mw+a]===1||(fmode<2&&free?.[fmode]?.[b*mw+a]===1))};
 // furnishing: 2 fully furnished, 1 semi (wardrobes, pooja unit, kitchen cabinets, fans), 0 empty flat with doors, toilets and kitchen platform
 let fmode=2,free=null;const looseP=fetch('loose.json').then(r=>r.ok?r.json():{}).catch(()=>({}));
 async function clearFloor(){if(free)return;const L=await looseP;await Promise.all([img,moP]);const F=[new Uint8Array(mw*mh),new Uint8Array(mw*mh)];
  for(const f in L)for(const[t,x0,z0,x1,z1]of L[f]){const cx=(x0+x1)/2,cz=(z0+z1)/2;for(const r of rooms){if(r.f!==f)continue;for(const q of r.r){const a0=Math.min(q[0],q[2]),a1=Math.max(q[0],q[2]),b0=-Math.max(q[1],q[3]),b1=-Math.min(q[1],q[3]);if(cx<a0-.1||cx>a1+.1||cz<b0-.1||cz>b1+.1)continue;
   const X0=Math.max(x0-.32,a0+.27),X1=Math.min(x1+.32,a1-.27),Z0=Math.max(z0-.32,b0+.27),Z1=Math.min(z1+.32,b1-.27);if(X1<=X0||Z1<=Z0)continue;const p=toPx(X0,Z0),w=toPx(X1,Z1),i0=Math.round(Math.min(p[0],w[0])-mo.x),i1=Math.round(Math.max(p[0],w[0])-mo.x),j0=Math.round(Math.min(p[1],w[1])-mo.y),j1=Math.round(Math.max(p[1],w[1])-mo.y);
   for(let j=Math.max(0,j0);j<=Math.min(mh-1,j1);j++)for(let i=Math.max(0,i0);i<=Math.min(mw-1,i1);i++){F[0][j*mw+i]=1;if(t>1)F[1][j*mw+i]=1}}}}
  // wardrobes still block the way in a semi-furnished flat
  for(const f in L)for(const[t,x0,z0,x1,z1]of L[f]){if(t!==1)continue;const p=toPx(x0-.24,z0-.24),w=toPx(x1+.24,z1+.24);for(let j=Math.round(Math.min(p[1],w[1])-mo.y);j<=Math.max(p[1],w[1])-mo.y;j++)for(let i=Math.round(Math.min(p[0],w[0])-mo.x);i<=Math.max(p[0],w[0])-mo.x;i++)if(i>=0&&j>=0&&i<mw&&j<mh)F[1][j*mw+i]=0}
  free=F}
 const emp={};
 function dress(f){const q=parts[f];if(!q?.g)return;q.g.traverse(o=>{if(o.userData.tier!=null)o.visible=o.userData.tier<=fmode});
  // the floor must not keep the shadow of a sofa that is no longer there
  if(f==='core'||!q.shell)return;const day=q.shell.day,N=night[day.uuid];if(fmode<2){const e=emp[f]??={};const L=(k,u)=>e[k]??=(()=>{const t=TL.load(u,()=>{dress(f);ui.dirty()});t.colorSpace=T.SRGBColorSpace;t.flipY=false;t.channel=1;t.anisotropy=4;return t})();const a=L('d','tex/wshell_'+f+'_e.jpg'),b=L('n','tex/wshell_'+f+'_en.jpg');if(N){N.full??=N.value;if(b.image)N.value=b}if(a.image)q.shell.mats.forEach(m=>m.lightMap=a)}else{if(N?.full)N.value=N.full;q.shell.mats.forEach(m=>m.lightMap=day)}
  q.shell.mats.forEach(m=>{const u=m.userData.nU;if(!u)return;u.full??=u.value;const b=fmode<2?emp[f]?.n:null;u.value=b?.image?b:u.full});ver++;pAsk=performance.now()+120}
 async function furnish(v){fmode=v;if(v<2)await clearFloor();for(const f in parts)dress(f);if(st.on&&!can(st.x,st.z)){const p=toPx(st.x,st.z);let b=null,bd=1e9;for(let r=1;r<90;r+=2)for(let a=0;a<6.28;a+=.3){const x=p[0]+Math.cos(a)*r,y=p[1]+Math.sin(a)*r;if(okPx(x,y)&&inPart(x,y)&&r<bd){bd=r;b=toW(x,y)}}if(b){st.x=b[0];st.z=b[1]}}ui.dirty()}
 const inPart=(x,y)=>{for(const k in ENTRY){if(k===cur||parts[k]?.g)continue;const e=ENTRY[k],p=8;if(x>e[0]-p&&x<e[2]+p&&y>e[1]-p&&y<e[3]+p)return false}if(!parts.core?.g){const e=ENTRY[cur],p=6;if(x>e[0]-p&&x<e[2]+p&&y>e[1]-p&&y<e[3]+p)return false}return !(x>224&&x<290&&y>1078&&y<1384)};
 const can=(x,z)=>{const[a,b]=toPx(x,z);return okPx(a,b)&&inPart(a,b)};
 // gloss without double sunlight: baked light in, live lights out, reflections kept
 const lf=T.ShaderChunk.lights_fragment_begin.replace(/NUM_DIR_LIGHTS > 0/g,'0 > 1').replace(/NUM_HEMI_LIGHTS > 0/g,'0 > 1'), lm=T.ShaderChunk.lights_fragment_maps.replace(/iblIrradiance \+= getIBLIrradiance\( geometryNormal \);/,'');
 const amb='vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );';
 const WD={'02':'oak','03':'ash','01':'honey'},wc={},wood=n=>wc[n]??=(()=>{const t=TL.load('tex/'+n+'.jpg',()=>ui.dirty());t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t})();
 const cook=(src,tex,k,f,lit)=>{const tint=m=>{const p=PAL[k];if(p)m.color.set(p[FI[f]]);else if((k==='veneer'||k==='door')&&WD[f]){m.map=wood(WD[f]);m.color.set('#fff')}return m};const gl={marble:.10,tile:.26,wood:.36,deck:.5,veneer:.42,bath:.34,stone:.3,counter:.16,white:.42,door:.45,leather:.5}[k];
  if(gl==null){const m=new T.MeshBasicMaterial({map:src.map,color:src.map?0xffffff:src.color,lightMap:tex,side:src.side});tint(m);m.userData.k=k;if(lit){m.userData.lit=1;return RM.patch(m,{lf,lm},{lit:1})}mats.push(m);return m}
  const m=new T.MeshStandardMaterial({map:src.map,color:src.map?0xffffff:src.color,roughness:gl,metalness:0,lightMap:tex,envMapIntensity:k==='marble'||k==='counter'?.9:.6});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_begin>',lf).replace('#include <lights_fragment_maps>',lm)};m.customProgramCacheKey=()=>'walk';tint(m);roomSurface(m,k,f,{TL,phone,redraw:ui.dirty});refl.push(m);if(lit){m.userData.lit=1;return RM.patch(m,{lf,lm},{lit:1,det:0})}mats.push(m);return m};
 const refl=[]; const mir=new T.MeshStandardMaterial({color:'#e4eaea',roughness:.04,metalness:1});refl.push(mir);const leafM=new T.MeshStandardMaterial({color:'#5d7d3a',roughness:.75,side:T.DoubleSide,envMapIntensity:1.5});leafM.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_begin>',lf)};leafM.customProgramCacheKey=()=>'wleaf';refl.push(leafM);const stl=new T.MeshStandardMaterial({color:'#c9cbcb',roughness:.38,metalness:.85,envMapIntensity:1.1});refl.push(stl); const clear=new T.MeshStandardMaterial({color:'#dfeceb',roughness:.03,metalness:0,transparent:true,opacity:.09,depthWrite:false,envMapIntensity:.9});
 // small loose things take their light from the room probe, not from the sun outside
 const cW=new T.Color('#e9e4d8'),rl=new Map(),roomLit=s=>{if(!s.isMeshStandardMaterial||s.transparent)return s;if(!rl.has(s)){const m=s.clone();if(m.metalness>.5){m.roughness*=.6;m.envMapIntensity=1.25;m.color.lerp(cW,.38)}m.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <lights_fragment_begin>',lf)};m.customProgramCacheKey=()=>'wleaf';rl.set(s,m);refl.push(m)}return rl.get(s)};
 const name=m=>m.material.name.replace(/\.\d+$/,'');
 async function get(f,prog){ if(parts[f]?.p)return parts[f].p; const q=parts[f]={}; q.p=(async()=>{
   const g=new T.Group(); const files=['shell','furn','extra']; let d=0;
   const [ls,lu]=['wshell','wfurn'].map(k=>{if(k==='wfurn'&&RM.VL.has(f))return null;const t=TL.load('tex/'+k+'_'+f+'.jpg',()=>ui.dirty());t.colorSpace=T.SRGBColorSpace;t.flipY=false;t.channel=1;if(RM.VL.has(f)){t.generateMipmaps=false;t.minFilter=T.LinearFilter}else t.anisotropy=4;askNight(f,t,k);return t});
   await Promise.all(files.map(async k=>{const j=await fetch('model/w'+k+'_'+f+'.json').then(r=>{if(!r.ok)throw Error(k);return r.json()}),o=(await GL.parseAsync(await unpack(j.data),'')).scene;prog&&prog(++d/files.length);
     o.traverse(m=>{if(!m.isMesh)return;m.userData.tier=+(m.material.name.match(/\.9([012])$/)?.[1]??0);let c=name(m);
     // no wooden flooring inside: large flat wood/deck floor slabs become marble, furniture keeps wood
     if(c==='wood'||c==='deck'){o.updateMatrixWorld(true);const b=new T.Box3().setFromObject(m),v=b.getSize(new T.Vector3());if(v.y<.3&&v.x*v.z>3)c='marble'}
     const s=c==='door'?M.veneer:M[c]||M.white;if(k==='extra'){m.material=c==='glass'||c==='rail'?clear:c==='mirror'?mir:c==='leaf'?leafM:c==='steel'?stl:roomLit(s);if(m.material.transparent)m.renderOrder=2}else{const lit=!!m.geometry.attributes._day;m.material=cook(s,lit?null:k==='shell'?ls:lu,c,f,lit);}m.castShadow=m.receiveShadow=false});g.add(o)}));
   await addRoom(f,g,{GL,TL,unpack,phone,mats,refl,lf,lm,redraw:ui.dirty,night:(t,name)=>askNight(f,t,name)});mats.forEach(wire);refl.forEach(wire);
   fans(f,g); G.add(g); q.g=g; if(ls){const ms=new Set();g.traverse(o=>{if(o.isMesh&&o.material.lightMap===ls)ms.add(o.material)});q.shell={day:ls,mats:[...ms]}} if(fmode<2)await clearFloor(); dress(f); doors(); return g})(); q.p.catch(()=>{delete parts[f]}); return q.p}
 // ceiling fans, the first thing an Indian buyer looks up at
 const fanM=new T.MeshBasicMaterial({color:'#6d5747'}),fanH=new T.MeshBasicMaterial({color:'#b9a98f'});mats.push(fanM,fanH);
 const bl=new T.BoxGeometry(.52,.008,.115);bl.translate(.37,0,0);const rod=new T.CylinderGeometry(.013,.013,.24,8),hub=new T.CylinderGeometry(.085,.10,.075,24),cup=new T.CylinderGeometry(.055,.03,.05,16);const spin=[],fanG=[];
 function fans(f,g){for(const r of rooms){if(r.f!==f||(f==='04'&&/^Living/.test(r.n))||!/^(Living|Dining|Bedroom|Master|Drawing|Multi|Family)/.test(r.n))continue;const q=[...r.r].sort((a,b)=>Math.abs((b[0]-b[2])*(b[1]-b[3]))-Math.abs((a[0]-a[2])*(a[1]-a[3])))[0],w=Math.abs(q[0]-q[2]),d=Math.abs(q[1]-q[3]),cx=(q[0]+q[2])/2,cz=-(q[1]+q[3])/2,long=Math.max(w,d);for(const k of long>7?[-.25,.25]:[0]){const F=new T.Group(),R=new T.Group();F.userData.tier=1;F.position.set(cx+(w>=d?k*w:0),2.70,cz+(w>=d?0:k*d));const a=new T.Mesh(rod,fanH);a.position.y=.17;const c=new T.Mesh(cup,fanH);c.position.y=.27;F.add(a,c,R);fanG.push(F);R.add(new T.Mesh(hub,fanH));for(let i=0;i<3;i++){const b=new T.Mesh(bl,fanM);b.rotation.set(.16,0,0);const p=new T.Group();p.rotation.y=i*2.0944;p.add(b);R.add(p)}R.userData.v=5.2+spin.length%3;spin.push(R);g.add(F)}}}
 const dG=new T.Group(); G.add(dG);
 function doors(){dG.clear();for(const k in ENTRY){const own=k===cur;if(own?parts.core?.g:parts[k]?.g)continue;if(!own&&!parts.core?.g)continue;const e=ENTRY[k],a=toW(e[0],e[1]),b=toW(e[2],e[3]);const m=new T.Mesh(new T.BoxGeometry(Math.abs(b[0]-a[0])*.3,2.15,Math.abs(b[1]-a[1])),new T.MeshBasicMaterial({color:'#6b4a33'}));m.position.set((a[0]+b[0])/2,1.075,(a[1]+b[1])/2);dG.add(m)}
  if(parts.core?.g&&!parts['04']?.g){const a=toW(294,984),b=toW(402,984),m=new T.Mesh(new T.BoxGeometry(.05,3,Math.abs(b[1]-a[1])),new T.MeshBasicMaterial({color:'#5a3c29'}));m.position.set(a[0],1.5,(a[1]+b[1])/2);dG.add(m)}}
 
 const PS=phone?128:256,prt=new T.WebGLCubeRenderTarget(PS,{type:T.HalfFloatType}),cc=new T.CubeCamera(.1,900,prt),prev=[],nb={min:new T.Vector3(),max:new T.Vector3()};let envRT=null,pmg=null,face=-1,pRoom=null,pAsk=0,sky=null;S.traverse(o=>{if(o.isMesh&&o.material.uniforms?.zen)sky=o});
 const others=()=>{prev.length=0;for(const o of S.children)if(o!==G&&o!==sky&&!o.isLight&&!o.isCamera&&o.visible){prev.push(o);o.visible=false}},back=()=>{for(const o of prev)o.visible=true};
 const area=q=>Math.abs((q[0]-q[2])*(q[1]-q[3]));
 function place(r){const q=r?[...r.r].sort((a,b)=>area(b)-area(a))[0]:null,y=base(n0);if(!q){cc.position.set(st.x,y+1.5,st.z);return}
  const x0=Math.min(q[0],q[2]),x1=Math.max(q[0],q[2]),z0=Math.min(-q[1],-q[3]),z1=Math.max(-q[1],-q[3]);nb.min.set(x0-.06,y,z0-.06);nb.max.set(x1+.06,y+2.92,z1+.06);cc.position.set((x0+x1)/2,y+1.45,(z0+z1)/2)}
 function shoot(i){if(cc.coordinateSystem!==R.coordinateSystem){cc.coordinateSystem=R.coordinateSystem;cc.updateCoordinateSystem()}const c=R.getRenderTarget(),su=R.shadowMap.needsUpdate,uk=Q.uMK.value;R.shadowMap.needsUpdate=false;Q.uMK.value=0;others();if(sky){v2.copy(sky.position);sky.position.copy(cc.position)}cc.updateMatrixWorld(true);R.setRenderTarget(prt,i);R.render(S,cc.children[i]);if(sky)sky.position.copy(v2);back();Q.uMK.value=uk;R.setRenderTarget(c);R.shadowMap.needsUpdate=su}
 function bakeProbe(r){pmg??=new T.PMREMGenerator(R);const c=R.getRenderTarget(),e=pmg.fromCubemap(prt.texture,envRT);R.setRenderTarget(c);envRT=e;Q.bPos.value.copy(cc.position);if(r){Q.bMin.value.copy(nb.min);Q.bMax.value.copy(nb.max)}Q.bOn.value=r?1:0;refl.forEach(m=>{if(m.envMap!==e.texture){m.envMap=e.texture;m.needsUpdate=true}})}
 function reflect(){const r=room();pRoom=r||null;refl.forEach(wire);place(r);for(let i=0;i<6;i++)shoot(i);bakeProbe(r);face=-1}
 function probe(){if(face<0){const r=room()||null;if(r===pRoom&&!(pAsk&&performance.now()>pAsk))return;pAsk=0;pRoom=r;place(r);face=0}shoot(face++);if(face===6){face=-1;bakeProbe(pRoom);ver++}}
 
 const weak=phone&&((navigator.deviceMemory||4)<4||(navigator.hardwareConcurrency||4)<4),mc=new T.PerspectiveCamera(),v1=new T.Vector3(),v2=new T.Vector3(),pl=new T.Plane(),p4=new T.Vector4(),qq=new T.Vector4(),up=new T.Vector3(0,1,0),mk=new Float64Array(12);let mrt=null,ma=0,fr=0;
 function pre(cam){if(!st.on)return;probe();const on=!weak&&look.q>1;if(!on){Q.uMK.value=0;return}
  cam.updateMatrixWorld();const e=cam.matrixWorld.elements;let same=mk[0]===ver&&mk[1]===cam.fov&&mk[2]===cam.aspect;mk[0]=ver;mk[1]=cam.fov;mk[2]=cam.aspect;for(let i=0;i<7;i++){const v=e[8+i];if(Math.abs(mk[3+i]-v)>2e-5){same=false;mk[3+i]=v}}
  if(same&&mrt&&(phone||++fr%4))return;
  if(!mrt||Math.abs(ma-cam.aspect)>.01){ma=cam.aspect;mrt?.depthTexture.dispose();mrt?.dispose();const L=phone?640:1024,w=ma>1?L:Math.round(L*ma),h=ma>1?Math.round(L/ma):L;mrt=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:phone?0:4,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType)});Q.uMS.value.set(1/w,1/h,0)}
  const y=base(n0);v1.setFromMatrixPosition(cam.matrixWorld);cam.getWorldDirection(v2);mc.position.set(v1.x,2*y-v1.y,v1.z);mc.up.set(0,1,0);mc.lookAt(v1.x+v2.x,2*y-v1.y-v2.y,v1.z+v2.z);mc.updateMatrixWorld();mc.projectionMatrix.copy(cam.projectionMatrix);
  Q.uMS.value.z=mrt.height*.5*mc.projectionMatrix.elements[5];pl.setFromNormalAndCoplanarPoint(up,v2.set(0,y+.004,0)).applyMatrix4(mc.matrixWorldInverse);p4.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);const P=mc.projectionMatrix.elements;qq.set((Math.sign(p4.x)+P[8])/P[0],(Math.sign(p4.y)+P[9])/P[5],-1,(1+P[10])/P[14]);p4.multiplyScalar(2/p4.dot(qq));P[2]=p4.x;P[6]=p4.y;P[10]=p4.z+1;P[14]=p4.w;mc.projectionMatrixInverse.copy(mc.projectionMatrix).invert();
  Q.uMV.value.multiplyMatrices(mc.projectionMatrix,mc.matrixWorldInverse);Q.uMI.value.copy(Q.uMV.value).invert();Q.uMY.value=y;Q.uM.value=black;Q.uMD.value=far1;Q.uMK.value=0;
  const su=R.shadowMap.needsUpdate,c=R.getRenderTarget();R.shadowMap.needsUpdate=false;others();clear.visible=false;if(phone)fanG.forEach(o=>o.visible=false);if(sky){v2.copy(sky.position);sky.position.copy(mc.position)}R.setRenderTarget(mrt);R.render(S,mc);if(sky)sky.position.copy(v2);back();clear.visible=true;fanG.forEach(o=>o.visible=true);R.setRenderTarget(c);R.shadowMap.needsUpdate=su;Q.uM.value=mrt.texture;Q.uMD.value=mrt.depthTexture;Q.uMK.value=1}
 const look=S.userData.look??={q:3,expo:1};look.pre=pre;
 async function enter(n,f,prog){n0=n;cur=f;await Promise.all([img,moP,get(f,prog)]);for(const k in parts)if(parts[k].g)parts[k].g.visible=k===f||k==='core';G.position.y=base(n);G.visible=true;doors();const d=DOOR[f],p=toW(d[0],d[1]),q=toW(d[2],d[3]);fresh=2;Object.assign(st,{x:p[0],z:p[1],yaw:Math.atan2(q[1]-p[1],q[0]-p[0]),pit:-.05,vx:0,vz:0,on:true,path:null});light(ui.time());setTimeout(()=>{if(st.on)reflect()},80);get('core').then(()=>{light(ui.time());ui.dirty()}).catch(()=>{});return true}
 function leave(){st.on=false;G.visible=false;joy.x=joy.y=0;for(const k in key)key[k]=0;st.path=null}
 // n 0 day .. 1 evening. With an evening bake the shader crossfades; without one the day bake is dimmed and warmed.
 let lastN=0,fresh=0;const cA=new T.Color(),cB=new T.Color();
 function light(n){lastN=n;RM.NIGHT.value=n;if(n>.02&&!nWant){nWant=true;nQ.splice(0).forEach(f=>f())}Q.uLB.value=T.MathUtils.smoothstep(n,.05,.9);const k=6.2832*(.80-.24*n);cA.set('#ffffff').lerp(cB.set('#ffdcb4'),n*.75);
  mats.forEach(m=>{const h=m.userData.N?.has.value;m.lightMapIntensity=h?6.2832*.80:k;m.userData.c??=m.color.clone();m.color.copy(m.userData.c);if(!h)m.color.multiply(cA)});rl.forEach((m,s)=>{m.emissiveIntensity=s.emissiveIntensity});ver++;if(st.on)pAsk=performance.now()+350}
 const path=pts=>{st.path=pts.map(p=>({x:toW(p[0],p[1])[0],z:toW(p[0],p[1])[1],l:p[2]?toW(p[2],p[3]):null,h:p[4]||0,t:p[5]}));st.path.i=0;st.path.w=0};
 // find a way round furniture for tap-to-walk
 function route(px,py){const s=4,W=Math.ceil(mw/s),H=Math.ceil(mh/s),free=(a,b)=>a>=0&&b>=0&&a<W&&b<H&&okPx(a*s+mo.x,b*s+mo.y)&&inPart(a*s+mo.x,b*s+mo.y);const[sx,sy]=toPx(st.x,st.z);const A=near(Math.round((sx-mo.x)/s),Math.round((sy-mo.y)/s)),B=near(Math.round((px-mo.x)/s),Math.round((py-mo.y)/s));function near(a,b){for(let r=0;r<14;r++)for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)if(Math.max(Math.abs(i),Math.abs(j))===r&&free(a+i,b+j))return[a+i,b+j]}
  if(!A||!B)return null;const prev=new Int32Array(W*H).fill(-1),q=[A[1]*W+A[0]];prev[q[0]]=q[0];const e=B[1]*W+B[0];for(let h=0;h<q.length&&prev[e]<0;h++){const c=q[h],x=c%W,y=(c/W)|0;for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const u=x+i,v=y+j,k=v*W+u;if(free(u,v)&&prev[k]<0&&free(u,y)&&free(x,v)){prev[k]=c;q.push(k)}}}if(prev[e]<0)return null;let o=[],c=e;while(c!==prev[c]){o.push([(c%W)*s+mo.x,((c/W)|0)*s+mo.y]);c=prev[c]}o.reverse();
  const los=(a,b)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/3);for(let i=1;i<=n;i++){const x=a[0]+(b[0]-a[0])*i/n,y=a[1]+(b[1]-a[1])*i/n;if(!okPx(x,y)||!inPart(x,y))return false}return true};const out=[];let a=toPx(st.x,st.z),i=0;while(i<o.length){let j=o.length-1;while(j>i&&!los(a,o[j]))j--;out.push(o[j]);a=o[j];i=j+1}return out}
 function goTo(px,py,look){const r=route(px,py);if(!r||!r.length)return false;path(r.map((p,i)=>i===r.length-1&&look?[...p,look[0],look[1],.4]:p));return true}
 function room(){const[a,b]=toPx(st.x,st.z);const wx=st.x,wy=-st.z;return rooms.find(r=>r.r.some(q=>wx>=Math.min(q[0],q[2])-.1&&wx<=Math.max(q[0],q[2])+.1&&wy>=Math.min(q[1],q[3])-.1&&wy<=Math.max(q[1],q[3])+.1))}
 const turn=(a,b,k)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return a+d*k};
  // the eye settles: open air is stopped down, the lift lobby opened up. View angle: about 88 degrees across, 55 to 62 up on a desk screen
 let ex=1,lx=0,lz=0;function eye(dt,cam){const jump=Math.hypot(st.x-lx,st.z-lz)>1.2;lx=st.x;lz=st.z;const r=room(),t=!r?1.14:/Sit-out|Balcony/.test(r.n)?.74:/Toilet|Dress|Lobby|Powder|Utility/.test(r.n)?1.08:1;ex=jump||fresh?t:ex+(t-ex)*(1-Math.exp(-dt*1.7));look.expo=ex;if(fresh){fresh--;cam.fov=cam.aspect<1?70:T.MathUtils.clamp(2*Math.atan(Math.tan(.77)/cam.aspect)*57.3,55,62)}}
 function step(dt,cam){eye(dt,cam);for(const r of spin)r.rotation.y-=r.userData.v*dt;let f=(key.w||key.arrowup?1:0)-(key.s||key.arrowdown?1:0)-joy.y,s=(key.d||key.arrowright?1:0)-(key.a||key.arrowleft?1:0)+joy.x;const rt=(key.e?1:0)-(key.q?1:0);if(rt)st.yaw+=rt*dt*1.9;const L=Math.hypot(f,s);if(L>1){f/=L;s/=L}if(L>.05)st.path=null;
  const sp=(key.shift?3.6:2.25);let tx=(Math.cos(st.yaw)*f-Math.sin(st.yaw)*s)*sp,tz=(Math.sin(st.yaw)*f+Math.cos(st.yaw)*s)*sp;
  if(st.path){const P=st.path,p=P[P.i],dx=p.x-st.x,dz=p.z-st.z,d=Math.hypot(dx,dz),last=P.i===P.length-1;if(d<(last?.06:.28)){tx=tz=0;if(p.l){st.yaw=turn(st.yaw,Math.atan2(p.l[1]-st.z,p.l[0]-st.x),1-Math.exp(-dt*2.2))}P.w+=dt;if(P.w>=p.h){P.i++;P.w=0;if(P.i<P.length&&P[P.i].t)ui.say(P[P.i].t);if(P.i>=P.length)st.path=null}}else{const v=Math.min(P.slow||1.35,d*2.2+.25);tx=dx/d*v;tz=dz/d*v;const l=p.l&&d<1.6?p.l:null;st.yaw=turn(st.yaw,l?Math.atan2(l[1]-st.z,l[0]-st.x):Math.atan2(dz,dx),1-Math.exp(-dt*(P.slow?1.5:2.4)))}st.pit+=(-.05-st.pit)*Math.min(1,dt*1.5)}
  const a=1-Math.exp(-dt*10);st.vx+=(tx-st.vx)*a;st.vz+=(tz-st.vz)*a;const steps=Math.max(1,Math.ceil(Math.hypot(st.vx,st.vz)*dt/.08)),g=!!st.path;for(let i=0;i<steps;i++){const nx=st.x+st.vx*dt/steps,nz=st.z+st.vz*dt/steps,trapped=!can(st.x,st.z);if(g||trapped||can(nx,nz)){st.x=nx;st.z=nz}else if(can(nx,st.z)){st.x=nx;st.vz*=.35}else if(can(st.x,nz)){st.z=nz;st.vx*=.35}else{st.vx=st.vz=0;break}}
  const v=Math.hypot(st.vx,st.vz);st.bob+=v*dt*4.4;cam.position.set(st.x,base(n0)+1.58+Math.sin(st.bob)*.012*Math.min(1,v),st.z);cam.lookAt(st.x+Math.cos(st.yaw)*Math.cos(st.pit),cam.position.y+Math.sin(st.pit),st.z+Math.sin(st.yaw)*Math.cos(st.pit));return true}
 return{st,key,joy,enter,leave,step,light,goTo,path,room,toPx,toW,get,reflect,parts,can,furnish,furnished:()=>fmode,get cur(){return cur},get n(){return n0}}}
