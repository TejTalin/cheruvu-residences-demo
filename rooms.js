// Room surfaces and detailed furniture for the walk. Owned by the interior work stream.
import * as T from 'three';
import {PAL} from './app.js';
// evening light maps, same UVs as the day set. The lighting stream can blend them; rooms.js already does so for flat 04 (see NIGHT)
export const VL=new Set(['04']);                    // flats whose furniture carries its light in the mesh (day and evening), not in a picture
export function nightMaps(f){return VL.has(f)?{shell:'tex/wshell_'+f+'_n.jpg'}:{wshell:1,wfurn:1}}
export const NIGHT={value:0};                       // 0 day .. 1 evening, shared by every material of the hero room
const INT=6.2832*.8, H='tex/h/', cache={};
const tx=(X,p,srgb,rep)=>cache[p]??=(()=>{const t=X.TL.load(p,()=>X.redraw&&X.redraw());t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=X.phone?4:8;t.flipY=false;if(srgb)t.colorSpace=T.SRGBColorSpace;return t})();
const lmap=(X,p)=>{const t=tx(X,p,1);t.flipY=false;t.channel=1;t.generateMipmaps=false;t.minFilter=T.LinearFilter;t.wrapS=t.wrapT=T.ClampToEdgeWrapping;return t};
const EV='vec4 evL(vec4 a){return vec4(a.rgb*vec3(1.17,1.25,1.38)/(1.+1.6*max(a.r,max(a.g,a.b))),a.a);}\n'; // evening: walls under a lamp stay below white
const LMX='vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );', LMN='vec4 lightMapTexel = mix(texture2D( lightMap, vLightMapUv ),evL(texture2D( lmN, vLightMapUv )),uNt);';
// weave and grain catch the light even though the light itself is baked, and reflections fade where the room is dark
const DET=`{vec3 Ld=normalize((viewMatrix*vec4(.62,.60,.18,0.)).xyz);irradiance*=clamp(1.+DK*(dot(normal,Ld)-dot(nonPerturbedNormal,Ld)),.35,1.7);}
`, OCC=`
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
radiance*=clamp(dot(irradiance,vec3(.3,.6,.1))*.75,.06,1.);
#endif
`;
// a slab floor that never repeats: every 1.2 x 2.4 m slab samples its own part of the marble, with a hairline joint
const SLAB=`vec2 sq=vMapUv*vec2(2.,1.),si=floor(sq),sf=sq-si;vec2 sr=fract(sin(vec2(dot(si,vec2(12.99,78.23)),dot(si,vec2(39.35,11.14))))*43758.5453);
vec2 suv=vMapUv*vec2(sr.x>.5?1.:-1.,sr.y>.5?1.:-1.)+sr*7.3;vec2 gx=dFdx(vMapUv)*vec2(sr.x>.5?1.:-1.,sr.y>.5?1.:-1.),gy=dFdy(vMapUv)*vec2(sr.x>.5?1.:-1.,sr.y>.5?1.:-1.);
vec2 jd=min(sf,1.-sf)*vec2(1.2,2.4);float jw=max(length(vec2(length(dFdx(vMapUv)),length(dFdy(vMapUv))))*1.7,.0009);float jn=(1.-smoothstep(0.,jw,min(jd.x,jd.y)))*min(1.,.0018/jw);
vec4 sampledDiffuseColor=textureGrad(map,suv,gx,gy);diffuseColor*=sampledDiffuseColor;diffuseColor.rgb*=(.965+.035*sr.x)*(1.-.45*jn);`;
const LV='attribute vec3 _day,_eve;varying vec3 vDy,vEv;\n',LF='varying vec3 vDy,vEv;vec3 litV(){vec3 a=mix(vDy*vDy,evL(vec4(vEv*vEv,1.)).rgb,uNt);return a;}\n';
export function patch(m,X,o={}){                   // o: n night map, det detail strength, slab, lit vertex light
 const uN={value:o.n||null};if(o.n)m.userData.nU=uN;
 m.onBeforeCompile=s=>{
  s.uniforms.uNt=NIGHT;s.uniforms.lmN=uN;let f=s.fragmentShader;if(o.lit)s.vertexShader=LV+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvDy=_day;vEv=_eve;');
  if(m.isMeshStandardMaterial){
   let L=X.lm;if(o.n)L=L.replace(LMX,LMN);
   if(o.lit)L='irradiance+=litV()*'+INT.toFixed(3)+';\n'+L;
   const i=L.indexOf('#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )');L=L.slice(0,i)+(o.det?DET.replace('DK',o.det.toFixed(2)):'')+L.slice(i)+OCC;
   f=f.replace('#include <lights_fragment_begin>',X.lf).replace('#include <lights_fragment_maps>',L);
   if(o.slab)f=f.replace('#include <map_fragment>',SLAB).replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness+.35*jn+.05*(1.-sampledDiffuseColor.g);');
   if(o.cloth)f=f.replace('#include <lights_fragment_begin>','').replace('#include <opaque_fragment>','outgoingLight*=1.+'+o.cloth.toFixed(2)+'*pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);\n#include <opaque_fragment>');
  }else if(o.lit)f=f.replace('reflectedLight.indirectDiffuse += vec3( 1.0 );','reflectedLight.indirectDiffuse += litV()*'+(INT/3.14159).toFixed(3)+';');else if(o.n)f=f.replace('texture2D( lightMap, vLightMapUv )','mix(texture2D( lightMap, vLightMapUv ),evL(texture2D( lmN, vLightMapUv )),uNt)');
  s.fragmentShader=EV+'uniform float uNt;uniform sampler2D lmN;'+(o.lit?LF:'')+'\n'+f};
 m.customProgramCacheKey=()=>'room'+[!!o.n,o.det||0,!!o.slab,!!o.lit,o.cloth||0].join();
 m.needsUpdate=true;return m}
// adjust one baked-light material: m = MeshStandardMaterial already carrying lightMap, k = surface name, f = flat ('04','02','03','01','core')
export function roomSurface(m,k,f,X){
 m.userData.k=k;if(f!=='04')return;
 if(k==='marble'){m.map=tx(X,H+'marble_d.jpg',1);m.color.set('#f1ece4');m.roughness=.085;m.envMapIntensity=1}
 if(k==='door'||k==='veneer'){m.map=tx(X,H+'walnut_d.jpg',1);m.color.set(k==='door'?'#e9dccb':'#ffffff');m.normalMap=tx(X,H+'walnut_n.jpg');m.roughnessMap=tx(X,H+'walnut_r.jpg');m.roughness=1;m.envMapIntensity=.6}
}
// files shared between recoloured cloths
const SH={sofa:['sofa','sofa'],sand:['sofa','sofa'],curtain:['sofa','sofa'],teal:['rust','rust'],throw:['chair','chair'],duvet:['sofa','sofa'],sageb:['sofa','sofa'],taupe:['chair','chair'],oak:['walnut','walnut']};
// cloths that reuse another cloth's picture with a tint
const TINT={duvet:['sofa','#fffdf8',1.16],sageb:['sofa','#b9c2ae',.82],taupe:['chair','#e2d3c4',.86]};
const HS={sofa:[.95,.28,.22],sand:[.95,.28,.2],curtain:[.95,.2,.2],teal:[.95,.3,.25],rust:[.95,.3,.25],throw:[.95,.36,.25],chair:[.95,.32,.2],rug:[1,.45,.2],walnut:[1,.16,0],oak:[1,.16,0],duvet:[.95,.2,.15],sageb:[.95,.28,.22],taupe:[.95,.3,.2]};   // roughness, detail, cloth rim
const PT={"modern_arm_chair_01_legs": "dnr", "modern_arm_chair_01_pillow": "dnr", "potted_plant_04": "dr", "tea_set_01": "dr", "round_spectacles": "dr", "round_spectacles_glass": "", "brass_pot_01": "dr", "ceramic_vase_01": "dr", "modern_wooden_cabinet": "dnr", "ceramic_vase_03": "dr", "standing_picture_frame_02_artwork": "dr", "standing_picture_frame_02": "dr", "standing_picture_frame_02_glass": "", "carved_wooden_elephant": "dr", "brass_vase_02": "dr", "wall_clock": "dr", "wall_clock_glass": "", "brass_diya_lantern": "dr", "brass_diya_lantern_glass": "", "brass_diya_lantern_flame": "", "wooden_bowl_01": "dr", "lemon": "dr", "pachira_aquatica_01_bark": "dnr", "pachira_aquatica_01_leaves": "dnr", "potted_plant_02_pot": "dnr", "potted_plant_02_leaves": "dnr", "ceiling_fan": "dnr", "planter_box_01": "dr", "wooden_cutting_board": "dr", "ganesh": "dn"};
const hex=c=>'#'+c.getHexString();
// one quiet palette per flat type, so each home reads as its own design
const STY={'01':{wall:'#efe7da',floor:'#f2ece2',wood:'#f3e2c8',oak:1},'02':{wall:'#e9e8e3',floor:'#eeeae4'},'03':{wall:'#eee3d4',floor:'#f1e9dc'}};
// add extra models to the flat's group g. push lightmapped materials to X.mats (day/night) and shiny ones to X.refl (room reflection)
export async function addRoom(f,g,X){
 if(f==='core')return; const own=f==='04',nm=nightMaps(f), mine=[], N={}, S1=new Set();
 const ns=own?lmap(X,nm.shell):null,L2=own?['whero','whero2','whero3']:['whero'];
 // shell and old furniture: swap flat paint for real plaster, add evening light to everything
 const wall=PAL.wallin[0].slice(1);
 if(!own){const sw=new Map(),pal=STY[f]||{};g.traverse(o=>{if(!o.isMesh)return;const m=o.material;if(sw.has(m)){o.material=sw.get(m);return}if(!m.lightMap||S1.has(m))return;const k=m.userData.k,w=k==='wallin',c=/^(ceil|plaster|plaster2)$/.test(k||'');
   if(m.isMeshBasicMaterial&&(w||c)){const q=new T.MeshStandardMaterial({color:w?(pal.wall||m.color):'#eeebe4',roughness:w?.88:.92,lightMap:m.lightMap,envMapIntensity:w?.35:.15,side:m.side});q.userData.k=k;if(w){q.normalMap=tx(X,H+'wall_n.jpg');q.normalScale.set(.55,.55)}patch(q,X,{det:w?.5:0});const i=X.mats.indexOf(m);i>=0?X.mats.splice(i,1,q):X.mats.push(q);X.refl.push(q);sw.set(m,q);S1.add(q);o.material=q;return}
   if(m.isMeshStandardMaterial){if(k==='marble'&&pal.floor)m.color.set(pal.floor);if((k==='veneer'||k==='door'||k==='wood')&&pal.wood){m.map=tx(X,H+(pal.oak?'oak':'walnut')+'_d.jpg',1);m.color.set(pal.wood);m.normalMap=tx(X,H+'walnut_n.jpg');m.envMapIntensity=.55}patch(m,X,{slab:k==='marble',det:k==='door'||k==='veneer'?.5:0})}S1.add(m)})}
 else g.traverse(o=>{if(!o.isMesh||S1.has(o.material))return;const m=o.material;if(m.userData.lit){S1.add(m);if(m.isMeshBasicMaterial&&!m.map){const h=m.color.getHexString();if(h===wall)m.color.set('#ebe6dc');else if(/ceil|plaster/.test(m.userData.k))m.color.set('#eeebe4')}return}if(!m.lightMap)return;const k=m.userData.k,sh=1,n=ns;
  if(m.isMeshBasicMaterial&&(m.color.getHexString()===wall||sh)){const w=m.color.getHexString()===wall,q=new T.MeshStandardMaterial({color:w?'#ebe6dc':m.color,map:m.map,roughness:w?.88:.92,lightMap:m.lightMap,envMapIntensity:w?.35:.15,side:m.side});if(w){q.normalMap=tx(X,H+'wall_n.jpg');q.normalScale.set(.55,.55)}else q.color.set('#eeebe4');patch(q,X,{n,det:w?.5:0});o.material=q;X.refl.push(q);mine.push(q);const i=X.mats.indexOf(m);i>=0&&X.mats.splice(i,1);S1.add(q);return}
  patch(m,X,{n,slab:k==='marble',det:k==='door'||k==='veneer'?.5:0});mine.push(m);S1.add(m);const i=X.mats.indexOf(m);i>=0&&X.mats.splice(i,1)});
  const mk=(n,src,lit)=>{const key=n;if(N[key])return N[key];const p=n.slice(2),o={color:'#fff',metalness:0,roughness:.8,envMapIntensity:.7};let m,x={};
  if(n[0]==='H'&&HS[p]){const[r,d,c]=HS[p],a=SH[p]||[p,p],q=TINT[p];m=new T.MeshStandardMaterial({...o,map:tx(X,H+(q?q[0]:p)+'_d.jpg',1),normalMap:tx(X,H+a[0]+'_n.jpg'),roughnessMap:tx(X,H+a[1]+'_r.jpg'),roughness:r});if(q)m.color.set(q[1]).multiplyScalar(q[2]);if(c)m.envMapIntensity=.25;else m.envMapIntensity=.55;x={det:d,cloth:c}}
  else if(n[0]==='P'&&PT[p]){const t=PT[p];m=new T.MeshStandardMaterial({...o,map:tx(X,H+n+'_d.jpg',1),roughness:.65});if(t.includes('n')){m.normalMap=tx(X,H+n+'_n.jpg');x.det=.28}if(t.includes('r')){m.roughnessMap=tx(X,H+n+'_r.jpg');m.roughness=1;if(/brass|clock/.test(n)){m.metalnessMap=m.roughnessMap;m.metalness=1;m.envMapIntensity=1}}if(/leaves|plant/.test(n))m.side=T.DoubleSide}
  else if(/glass/.test(n)){m=new T.MeshStandardMaterial({color:'#dfe8e8',roughness:.05,transparent:true,opacity:.12,depthWrite:false})}
  else if(/flame/.test(n))m=new T.MeshBasicMaterial({color:'#ffc27a'});
  else{m=src.clone();if(m.emissive)m.emissive.set(0);const t={H_art0:'art0',H_art1:'art1',H_art2:'art2',H_art3:'art3',H_news:'news',H_stone:'marble',H_splash:'splash'}[n];if(t){m.map=tx(X,H+t+'_d.jpg',1);m.color.set('#fff');if(t==='splash'){m.normalMap=tx(X,H+'splash_n.jpg');m.normalScale.set(.5,.5)}}m.envMapIntensity=m.metalness>.5?1.05:.8}
  if(m.isMeshStandardMaterial){if(lit&&!m.transparent)x.lit=1;patch(m,X,x);X.refl.push(m)}
  N[key]=m;mine.push(m);return m};
 const glow=[],piv=new T.Group();let rot=null;
 for(const file of L2){
 const j=await fetch('model/'+file+'_'+f+'.json').then(r=>{if(!r.ok)throw Error(file);return r.json()}).catch(e=>{if(own&&file==='whero')throw e;return null});if(!j)continue;
 const R=(await X.GL.parseAsync(await X.unpack(j.data),'')).scene;
 R.updateMatrixWorld(true);R.traverse(o=>{if(!o.isMesh)return;o.userData.tier=/ceiling_fan/.test(o.material.name)?0:+(o.material.name.match(/\.9([012])$/)?.[1]??0);const n=o.material.name.replace(/\.\d+$/,'');o.castShadow=o.receiveShadow=false;
  if(n==='H_shade'||n==='H_globe'){const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{c:{value:new T.Color()},n:NIGHT},vertexShader:SHEER.vertexShader,fragmentShader:LAMPF});m.userData.d=new T.Color(n==='H_shade'?'#cfc2aa':'#cbc5ba');m.userData.e=new T.Color(n==='H_shade'?'#ffdcae':'#fff0d8').multiplyScalar(n==='H_shade'?1.05:1.5);glow.push(m);o.material=m;return}
  if(n==='H_sheer'){o.material=SHEER;o.renderOrder=3;return}
  const lit=!!o.geometry.attributes._day;o.material=mk(n,o.material,lit);if(lit&&/fan/i.test(o.name+n))rot=o;if(o.material.transparent)o.renderOrder=3});
 g.add(R)}
 if(rot){const b=new T.Box3().setFromObject(rot),c=b.getCenter(new T.Vector3());piv.position.set(c.x,0,c.z);g.add(piv);piv.attach(rot);rot.onBeforeRender=()=>{piv.rotation.y=-performance.now()*.0055%6.2832}}
 // one entry in the day/night list drives the whole room
 const set=n=>{NIGHT.value=n;for(const m of mine)m.lightMapIntensity=INT;for(const m of glow)m.uniforms.c.value.copy(m.userData.d).lerp(m.userData.e,n);SHEER.uniforms.c.value.set('#f4f1ea').lerp(new T.Color('#6d5f50'),n)};
 X.mats.push({userData:{},color:new T.Color(),set lightMapIntensity(k){set(T.MathUtils.clamp((.80-k/6.2832)/.24,0,1))}});set(0)}
// thin sheer panels: denser where the folds turn away from the eye
const SHEER=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{c:{value:new T.Color('#f4f1ea')}},vertexShader:'varying vec3 vn,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vn=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}',fragmentShader:'uniform vec3 c;varying vec3 vn,v;void main(){float a=abs(dot(normalize(vn),normalize(v)));gl_FragColor=vec4(c*(.80+.2*a),mix(.86,.34,a));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});

// lamp glass and shades: round in daylight, glowing from within in the evening
const LAMPF=`uniform vec3 c;uniform float n;varying vec3 vn,v;void main(){float a=abs(dot(normalize(vn),normalize(v)));gl_FragColor=vec4(c*mix(.62+.38*a,.82+.24*a*a,n),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
