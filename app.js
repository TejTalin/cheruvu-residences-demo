import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {makeLife} from './life.js';
import * as SELL from './sell.js';
import {setWX,now as WXN,makeWX,makeShore} from './wx.js';
import {addHD} from './hd.js';
import {addReelTechniques} from './reel.js';
import {addRealism} from './realism.js';
import {makeWalk} from './walk.js';
import {buildExterior} from './ext.js';
import {makeLook,KEY} from './look.js';
import {makeCuller} from './cull.js';
const FLAT='04';
import {ownerView,seen,walked,lead,session} from './owner.js';
const $=i=>document.getElementById(i), NF=14, Z1=4, FF=3.15, base=n=>Z1+(n-1)*FF;

export const PROJECT={name:'Cheruvu Residences',whatsapp:'',phone:'',ownerView:true}; // ownerView:false, or ?owner=0 on a buyer's link, hides the builder's page
const phone=matchMedia('(max-width:760px)').matches||/Mobi|Android|iPhone/.test(navigator.userAgent);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;


const F={
 '01':{sft:3430,bed:3,out:'Sit-out faces west, balcony south',door:'East-facing door',box:[-25.3,-7.2,-8.9,20.7],look:[{n:'Sit-out',p:[-24.1,12.2],y:180},{n:'Balcony',p:[-15.6,19.6],y:62}]},
 '02':{sft:2595,bed:3,out:'Sit-out faces the lake side, east',door:'West-facing door',box:[-6.4,10.1,3.1,16.9],look:[{n:'Sit-out',p:[9.1,10.5],y:35}]},
 '03':{sft:2680,bed:3,out:'Sit-out faces west over open land',door:'East-facing door',box:[-25.3,-8.9,-15,-1],look:[{n:'Sit-out',p:[-24.1,-8.3],y:180}]},
 '04':{sft:4070,bed:4,out:'Sit-out faces the lake side, east; balcony south',door:'West-facing door',box:[6.4,25.4,-17.3,.7],look:[{n:'Sit-out',p:[24.5,-8.8],y:35},{n:'Balcony',p:[16.1,-.45],y:62}]}};
const K=.3048/9.63, W=(x,y)=>[-(y-1184)*K,(x-745)*K];           // plan px -> three x,z
const BX={'04':[197,383,767,983],'02':[843,867,1278,1387],'03':[271,1464,715,1984],'01':[842,1464,1400,1984]};
for(const f in BX){const[a,b,c,d]=BX[f],p=W(a,b),q=W(c,d);F[f].box=[Math.min(p[0],q[0]),Math.max(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[1],q[1])]}
Object.assign(F['01'],{rooms:2309,open:200,k:'South-east',m:'South-west',p:'North-east',sun:'Afternoon sun on the sit-out, midday winter sun on the balcony',lake:0});
Object.assign(F['02'],{rooms:1791,open:91,k:'South-east',m:'South-west',p:'North-east',sun:'Morning sun on the sit-out',lake:1});
Object.assign(F['03'],{rooms:1849,open:102,k:'East, near south-east',m:'South-west',p:'South-east',sun:'Afternoon sun on the sit-out',lake:0});
Object.assign(F['04'],{rooms:2655,open:211,k:'South-east',m:'South-west',p:'South-east',sun:'Morning sun on the sit-out, midday winter sun on the balcony',lake:1});
const no=(n,f)=>`${n}${f}`, status=(n,f)=>{const x=Math.sin(n*12.9898+ +f*78.233+8)*43758.5453,h=x-Math.floor(x);return h<.36?'Sold':h<.46?'Held':'Available'};
const AM=[
 {n:'Lake terrace',s:'Pergola, seating and dining on the roof',p:[16,base(15)+2,-7],c:[46,base(15)+17,20]},
 {n:'Main gate',s:'Two lanes, guard cabin, booms and a walk-in gate',p:[36,6.6,23.3],c:[60,8,33]},
 {n:'Name wall',s:'Lit after dark, facing the road',p:[37.4,3.2,9.9],c:[57,4.5,3]},
 {n:'Visitor parking',s:'Six marked bays inside the gate',p:[23.8,1.6,14],c:[35,11,29]},
 {n:'Garden court',s:'Lawn, fountain and seats beside the lobby',p:[16.5,2,12],c:[31,10,1]},
 {n:'Drop-off',s:'Paved arrival court at the lobby',p:[17,2,-1],c:[31.5,4.2,-6]},
 {n:'Fitness room',s:'Glazed room at stilt level',p:[6.5,2.2,10],c:[27,6,17]},
 {n:'Community room',s:'Glazed room at stilt level',p:[21.5,2.2,-11.5],c:[42,8,-24]},
 {n:'Resident parking',s:'30 marked bays under the tower; the rest need a basement',p:[-14,1.6,9],c:[-27.5,2.4,20]},
 {n:'Two-wheelers and EV',s:'Covered bays with chargers',p:[-11.2,3.2,-20.6],c:[3,3.6,-25]},
 {n:'Children’s play',s:'Swings, slide and soft ground',p:[-18,1.6,1],c:[-31,4.6,.6]},
 {n:'Roof garden and yoga deck',s:'On the 902 and 901 wings',p:[0,base(15)+2,10],c:[-34,base(15)+24,34]}];
const DIST=[['Lake road','75 m'],['Tellapur lake','90 m'],['Aliens Space Station','450 m'],['Tellapur village centre','700 m'],['Tellapur railway station','1.3 km'],['Outer Ring Road','3.3 km'],['Nallagandla','3.3 km'],['Lingampalli station','4.5 km']];
const PL=[
 {n:'Tellapur lake',s:'about 90 m',p:[240,4,100]},{n:'Lake road',s:'about 75 m',p:[44,3,60]},
 {n:'Tellapur village',s:'about 350 m',p:[500,18,-150]},{n:'Aliens Space Station',s:'about 450 m',p:[500,92,300]},{n:'Lakeside park',s:'illustrative',p:[-6,4,70]},{n:'Shops and cafés',s:'illustrative',p:[70,14,-70]}];


const R=new T.WebGLRenderer({canvas:$('gl'),antialias:true,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio,phone?1.35:2)); R.shadowMap.enabled=true; R.shadowMap.type=T.PCFSoftShadowMap; R.shadowMap.autoUpdate=false; R.toneMapping=T.ACESFilmicToneMapping;
const S=new T.Scene(), cam=new T.PerspectiveCamera(38,1,.15,6000), C=new OrbitControls(cam,R.domElement);
C.enableDamping=true; C.dampingFactor=.05; C.rotateSpeed=.55; C.maxPolarAngle=1.53; C.minDistance=5; C.maxDistance=900; C.screenSpacePanning=false; C.zoomSpeed=.8;
const sun=new T.DirectionalLight(0xffffff,3); sun.castShadow=true; sun.shadow.mapSize.setScalar(phone?1536:4096); Object.assign(sun.shadow.camera,{left:-78,right:78,top:78,bottom:-78,near:10,far:460}); sun.shadow.bias=-.0004; sun.shadow.normalBias=.12; S.add(sun,sun.target); sun.target.position.set(0,20,0);
const hemi=new T.HemisphereLight(0xd6e4f0,0x9a958c,.5); S.add(hemi); S.fog=new T.Fog(0xcfdde4,350,2600);


const U={zen:{value:new T.Color()},hor:{value:new T.Color()},glow:{value:new T.Color()},sd:{value:new T.Vector3(0,1,0)},n:{value:0}};
const skyM=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,toneMapped:false,uniforms:U,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`varying vec3 d;uniform vec3 zen,hor,glow,sd;uniform float n;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float v(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*v(p);p=p*2.03+7.1;a*=.5;}return s;}
void main(){vec3 q=normalize(d);float y=max(q.y,0.);vec3 c=mix(hor,zen,pow(y,.48));float m=max(dot(q,sd),0.);c+=glow*(pow(m,7.)*.28+pow(m,90.)*.5)*(1.-.6*n);c+=vec3(1.,.93,.8)*smoothstep(.99965,.9999,m)*4.*(1.-n);
if(q.y>.02){vec2 p=q.xz/(q.y+.12);float k=smoothstep(.52,.86,fb(p*1.1+3.));c=mix(c,mix(hor*1.12,vec3(1.),.45*(1.-n)),k*.55*smoothstep(.02,.25,q.y)*(1.-.75*n));c+=vec3(.9)*n*step(.9985,h(floor(q.xz/(q.y+.3)*260.)))*smoothstep(.1,.4,q.y);}
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`});
const sky=new T.Mesh(new T.SphereGeometry(5000,32,20),skyM); S.add(sky);
const eS=new T.Scene(), eSky=new T.Mesh(new T.SphereGeometry(100,32,20),skyM), eG=new T.Mesh(new T.CircleGeometry(100,32),new T.MeshBasicMaterial({color:0x8d857a})); eG.rotation.x=-Math.PI/2; eG.position.y=-3; eS.add(eSky,eG);
const pm=new T.PMREMGenerator(R); let envT;


const TL=new T.TextureLoader(), tex=(n,srgb=1)=>{const t=TL.load('tex/'+n+'.jpg',()=>dirty=3); t.wrapS=t.wrapT=T.RepeatWrapping; t.anisotropy=8; if(srgb)t.colorSpace=T.SRGBColorSpace; return t};
const uN={value:0}, uT={value:0};
const mt=(map,r=.8,o={})=>new T.MeshStandardMaterial({map:map&&tex(map),roughness:r,...o}), cl=(c,r=.7,m=0,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o});
const M={marble:mt('marble',.16),tile:mt('tile',.4),wood:mt('marble',.36),deck:mt('tile',.5) /* no wooden flooring inside */,veneer:mt('veneer',.5),bath:mt('bath',.5),stone:mt('stone',.45),fabric:mt('fabric',.95),concrete:mt('concrete',.9),plaster:mt('plaster',.9),plaster2:mt('plaster2',.9),clad:mt('clad',.7),grass:mt('grass',1,{color:'#d8e6c8'}),asphalt:mt('asphalt',.88,{color:'#cfd2d4'}),paver:mt('paver',.85),ctxfac:mt('ctxfac',.9),
 wallin:cl('#f1efe8',.9),cap:cl('#4a4846',.8),ceil:cl('#f6f6f3',.9),frame:cl('#26272a',.45,.5),white:cl('#f0f0ee',.4),linen:cl('#efebe1',.95),throw:cl('#806b5c',.95),teal:cl('#40666b',.9),mustard:cl('#c29445',.9),sofaB:cl('#707578',.95),steel:cl('#c3c5c7',.3,.9),black:cl('#101012',.3),screen:cl('#0c0e12',.12),counter:cl('#2b2b2e',.25),brass:cl('#b88f54',.35,.9),leaf:cl('#4b6a2f',.8),pot:cl('#cbc7bd',.7),rug:cl('#bdb3a3',1),rugB:cl('#80878a',1),curtain:cl('#e3dac9',.95),mirror:cl('#d9e0e3',.05,1),door:cl('#6b4a33',.5),leather:cl('#8c5c3d',.6),
 line:cl('#edede6',.8),carA:cl('#dcdee0',.25,.4),carB:cl('#1f2126',.2,.5),carC:cl('#7a1c1c',.25,.4),carD:cl('#33455c',.25,.4),tyre:cl('#121212',.85),tail:cl('#b51414',.4),head:cl('#ffffff',.2),bark:cl('#524030',1),tl1:cl('#52702b',.9,0,{side:T.DoubleSide}),tl2:cl('#6c8638',.9,0,{side:T.DoubleSide}),hedge:cl('#35501f',1),roofc:cl('#b3aba0',.95),solar:cl('#101828',.2,.4),playA:cl('#cc5c38',.8),playB:cl('#33809a',.8),epoxy:cl('#9a9c9c',.45),soil:cl('#73614d',1),
 lamp:cl('#ffe1ad',.8,0,{emissive:'#ffd79a',emissiveIntensity:.7}),warm:cl('#ffd9a0',.8,0,{emissive:'#ffc67a',emissiveIntensity:.3}),
 accent:cl('#b9bfaa',.9),trim:cl('#f3f0e8',.55),cane:cl('#c9a673',.8),sofaT:cl('#a59a88',.95),art:cl('#8f7a5f',.9),
 glass:cl('#9fc4cc',.04,.18,{transparent:true,opacity:.30,depthWrite:false,envMapIntensity:1.9}),rail:cl('#cfe6e5',.05,.1,{transparent:true,opacity:.28,depthWrite:false,envMapIntensity:1.4}),tglass:cl('#8fb0b0',.1,0,{transparent:true,opacity:.45})};
M.grassflat=M.grass; M.deck.color.set('#ffe6c8'); M.plaster.color.set('#fff4e2'); M.plaster2.color.set('#d9d0c2'); M.concrete.color.set('#ebdfcb'); M.paver.color.set('#f0e6d8'); M.stone.color.set('#efe6d8'); M.epoxy.color.set('#a59e92'); M.line.color.set('#e9e4d8'); M.leaf.side=T.DoubleSide;

for(const k of['ctxA','ctxB','ctxC','ctxD'])M[k]=mt(k,.9);
const VS='#include <project_vertex>\nvec4 w4=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nw4=instanceMatrix*w4;\n#endif\nvW=(modelMatrix*w4).xyz;';
const lit=(m,code)=>{const k=m.clone();k.onBeforeCompile=s=>{s.uniforms.uN=uN;s.uniforms.uT=uT;s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <project_vertex>',VS);s.fragmentShader='varying vec3 vW;uniform float uN,uT;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',code)};k.customProgramCacheKey=()=>code;return k};

export const PAL={
 wallin:['#efe8d9','#ecdcc6','#dfdcd6','#f0e6d2','#e6e8df'], accent:['#aab79c','#cf9f82','#9fb2c1','#84987c','#c3b08f'], curtain:['#ddd3bb','#e5cfb6','#c5ced4','#efe5cf','#cfd3c0'],
 teal:['#5f7558','#b2613f','#41607b','#2f5c49','#7b6247'], mustard:['#c29b4e','#dcbb8a','#cdc6b6','#d3a95c','#a9b48f'], sofaB:['#76806f','#b8a58e','#606b75','#94866c','#8b8f8a'], sofaT:['#d2c8b2','#c4ad93','#78838c','#ab9b7c','#a3a89a'],
 fabric:['#fff8ea','#f2dcc4','#ccd2d6','#eddfc2','#e9e6dc'], leather:['#8f5f3f','#b27b55','#6d584b','#b98f5c','#7d6a55'], rug:['#d0c7b3','#dfcdb6','#b7bdc1','#dbcaa6','#c9c9b9'], rugB:['#8f9a84','#c79f85','#8c9aa6','#9aa588','#a69a82'], throw:['#8c7c65','#a8664a','#5b718a','#39614f','#7a6e5c'], art:['#7f9470','#bf7650','#56758f','#3d6a55','#a08457']};
const VEN=[[1,1,1],[2.35,2.05,1.65],[.72,.69,.68],[1.75,1.45,1.1],[1.3,1.15,1]], FI={'04':0,'02':1,'03':2,'01':3};
const vec=h=>{const c=new T.Color(h);return`vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`};
const FID='float ffl=vW.z>1.5?(vW.x>-7.5?1.:3.):(vW.x>0.?0.:vW.x<-7.5?2.:4.);', FLR='float fln=floor((vW.y-4.)/3.15);ffl=mod(ffl+(fln-8.)*3.+20.*5.,5.);';
const hue=(k,floors=1,mul=0)=>{const a=PAL[k].map(vec);return`{${FID}${floors?FLR:''}vec3 fc=ffl<.5?${a[0]}:ffl<1.5?${a[1]}:ffl<2.5?${a[2]}:ffl<3.5?${a[3]}:${a[4]};diffuseColor.rgb${mul?'*=':'='}fc;}`};
const ROOM='vec3 ce=floor(vec3(vW.x/4.3+40.,(vW.y-4.)/3.15,vW.z/4.3+40.));float hh=fract(sin(dot(ce,vec3(12.99,78.2,37.7)))*43758.5);hh=fract(hh+floor(uT*.035+hh*9.)*.317);diffuseColor.rgb*=1.-.35*uN*.5;totalEmissiveRadiance+=mix(vec3(1.,.42,.12),vec3(1.,.58,.27),fract(hh*13.))*uN*step(.42,hh)*(.16+.30*fract(hh*7.));';
const CTX='vec3 ce=floor(vec3(vW.x/3.5+90.,vW.y/3.5,vW.z/3.5+90.));float hh=fract(sin(dot(ce,vec3(12.99,78.2,37.7)))*43758.5);hh=fract(hh+floor(uT*.035+hh*9.)*.317);totalEmissiveRadiance+=mix(vec3(1.,.42,.12),vec3(1.,.62,.32),fract(hh*13.))*uN*step(.62,hh)*step(diffuseColor.r,.25)*(.18+.3*fract(hh*7.));';

const CURT='vec3 cc=floor(vec3(vW.x/2.3+40.,(vW.y-4.)/3.15,vW.z/2.3+40.));float hc=fract(sin(dot(cc,vec3(41.3,17.9,29.7)))*24634.6);float dr=step(.74,hc);float fo=.86+.14*sin((vW.x+vW.z)*38.+sin(vW.y*1.3)*.6);vec3 g0=diffuseColor.rgb;'+hue('curtain')+'diffuseColor.rgb=mix(g0,diffuseColor.rgb*fo,dr);diffuseColor.a=mix(diffuseColor.a,.90,dr);vec3 ce=floor(vec3(vW.x/4.3+40.,(vW.y-4.)/3.15,vW.z/4.3+40.));float hh=fract(sin(dot(ce,vec3(12.99,78.2,37.7)))*43758.5);hh=fract(hh+floor(uT*.035+hh*9.)*.317);totalEmissiveRadiance+=dr*fo*vec3(1.,.50,.18)*uN*step(.34,hh)*(.48+.55*fract(hh*7.));';
const GLOW='vec3 ce=floor(vec3(vW.x/4.3+40.,(vW.y-4.)/3.15,vW.z/4.3+40.));float hh=fract(sin(dot(ce,vec3(12.99,78.2,37.7)))*43758.5);hh=fract(hh+floor(uT*.035+hh*9.)*.317);totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.62,.32)*uN*step(.42,hh)*.75+diffuseColor.rgb*.16;';
const LAMPS='vec3 ce=floor(vec3(vW.x/4.3+40.,(vW.y-4.)/3.15,vW.z/4.3+40.));float hh=fract(sin(dot(ce,vec3(12.99,78.2,37.7)))*43758.5);hh=fract(hh+floor(uT*.035+hh*9.)*.317);totalEmissiveRadiance+=vec3(1.,.66,.3)*uN*step(.42,hh)*1.1;';
const TM={...M,glass:lit(M.glass,CURT),wallin:lit(M.wallin,hue('wallin')+ROOM),ceil:lit(M.ceil,ROOM),curtain:lit(M.curtain,hue('curtain')+ROOM),marble:lit(M.marble,ROOM),veneer:lit(M.veneer,GLOW),linen:lit(M.linen,GLOW),rug:lit(M.rug,hue('rug')+GLOW),lamp:lit(cl('#f2e6cf',.9),LAMPS)};
// the tower has its own plain copy of every room wall, floor and ceiling, level with the walk's. While someone walks inside, that copy sinks 4 cm so it cannot show over the room's own surface
const SINK={value:0};for(const k of['tile','pot'])TM[k]=lit(M[k],'#include <emissivemap_fragment>');for(const m of[TM.wallin,TM.ceil,TM.marble,TM.tile,TM.pot]){const o=m.onBeforeCompile,k=m.customProgramCacheKey;m.onBeforeCompile=function(q,r){o.call(this,q,r);q.uniforms.uSink=SINK;q.vertexShader='uniform float uSink;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed-=normal*uSink;')};m.customProgramCacheKey=function(){return k.call(this)+'sink'}}
for(const k of['sofaT','teal','mustard','leather','art'])TM[k]=lit(M[k],hue(k)+GLOW);
TM.art=lit(M.art,hue('art')+'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.50,.45,.37),.78);'+GLOW); // framed prints seen from outside: quiet paper tones, not coloured stickers
TM.glass.opacity=.17;TM.glass.envMapIntensity=1.65;
TM.ceil.polygonOffset=true;TM.ceil.polygonOffsetFactor=2;TM.ceil.polygonOffsetUnits=800; // the slab above must never show through a walked room's ceiling
for(const k of['ctxfac','ctxA','ctxB','ctxC','ctxD'])M[k]=lit(M[k],CTX);
for(const k of['tl1','tl2','hedge']){const m=M[k+'S']=M[k].clone();m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat ph=instanceMatrix[3].x*.31+instanceMatrix[3].z*.23;float sw=max(position.y-.3,0.);transformed.x+=sw*(.022*sin(uT*1.3+ph)+.008*sin(uT*4.1+ph*3.+position.z*30.));transformed.z+=sw*.016*sin(uT*1.05+ph*1.7);\n#endif')};m.customProgramCacheKey=()=>'sway'}

{const n=256,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),I=x.createImageData(n,n),h=new Float32Array(n*n),t=6.28318/n;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){let s=0;for(let k=1;k<15;k++){const a=Math.round(Math.sin(k*4.7)*k*1.4),b=Math.round(Math.cos(k*2.9)*k*1.4);s+=Math.sin((a*i+b*j)*t+k*1.9)/(k+2)}h[j*n+i]=s}
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const o=(j*n+i)*4,dx=h[j*n+(i+1)%n]-h[j*n+i],dy=h[((j+1)%n)*n+i]-h[j*n+i];I.data[o]=128+dx*170;I.data[o+1]=128+dy*170;I.data[o+2]=255;I.data[o+3]=255}
 x.putImageData(I,0,0);var wN=new T.CanvasTexture(c);wN.wrapS=wN.wrapT=T.RepeatWrapping;wN.repeat.setScalar(.09)}
M.water=cl('#3d5a5a',.09,.15,{normalMap:wN,normalScale:new T.Vector2(.2,.2),envMapIntensity:1.25});


let dirty=3; const GL=new GLTFLoader(), first=['typical','stilt','roof','site','context'], later=['cut','furn','extra'], got={}; let done=0;
export async function unpack(b64){const t=atob(b64),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);if(typeof DecompressionStream!=='undefined')return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();const f=await import('https://cdn.jsdelivr.net/npm/fflate@0.8.2/+esm');return f.gunzipSync(u).buffer}
const load=async(n,bar)=>{const r=await fetch('model/'+n+'.json'); if(!r.ok)throw Error(n+' '+r.status); const g=await GL.parseAsync(await unpack((await r.json()).data),''); done++; if(bar)$('prog').firstChild.style.width=done/(first.length+1)*100+'%'; return got[n]=g.scene};
const each=(o,f)=>{const a=[];o.updateMatrixWorld(true);o.traverse(m=>m.isMesh&&a.push(m));a.forEach(f)};
// quantised files keep a scale on the node: write it into the points so instancing stays simple
const flat=m=>{const g=m.geometry.clone(),p=g.attributes.position,a=new Float32Array(p.count*3),v=new T.Vector3();for(let i=0;i<p.count;i++)v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld).toArray(a,i*3);g.setAttribute('position',new T.BufferAttribute(a,3));return g};
const tierOf=m=>+(m.material.name.match(/\.9([012])$/)?.[1]??0);
const mname=m=>m.material.name.replace(/\.\d+$/,'');
let trees,rooms,ext=null; const view=makeLook({R,S,cam,phone,M,TM,U,uN,uT,sun,hemi,sky});
const tower=new T.Group(), roofG=new T.Group(), cutG=new T.Group(), inst=[]; S.add(tower,roofG,cutG); cutG.visible=false;
const iM=new T.InstancedBufferAttribute(new Float32Array(NF*16),16);
// balcony plants on the tower: the old spikes round each pot are dropped and broad, drooping leaves grow there instead
const POTS=[[24.98,-10.78],[24.96,-6.8],[17.79,0],[14.46,0],[22.16,-10.82],[9.7,9.08],[9.7,11.98],[7.34,8.99],[-24.94,-9.91],[-24.94,-6.68],[-22.5,-9.97],[-24.96,10.4],[-24.95,13.96],[-14.75,20.07],[-17.91,20.07],[-22.03,10.32],[6.8,-13.89],[3.61,-11.24],[-6.05,-11.24],[-6.77,11.93]];
const leafy=g=>{const p=g.attributes.position,ix=g.index,P=[],N=[],far=i=>POTS.every(q=>Math.hypot(p.getX(i)-q[0],p.getZ(i)-q[1])>.95),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),n=new T.Vector3();
 const tri=(x,y,z)=>{n.subVectors(y,x).cross(b.clone().subVectors(z,x)).normalize();if(n.y<0)n.negate();n.y+=.6;n.normalize();for(const v of[x,y,z]){P.push(v.x,v.y,v.z);N.push(n.x,n.y,n.z)}};
 const ct=ix?ix.count:p.count;for(let i=0;i<ct;i+=3){const t=[0,1,2].map(k=>ix?ix.getX(i+k):i+k);if(t.every(far))tri(...t.map(k=>new T.Vector3().fromBufferAttribute(p,k)))}
 POTS.forEach((q,pi)=>{const r=k=>{const s=Math.sin(pi*91.7+k*47.3)*43758.5;return s-Math.floor(s)};for(let l=0;l<22;l++){const an=l*2.4+r(l)*.7,t=l/21,rise=.16+.62*t*(.8+.3*r(l+30)),out=.30-.20*t+.08*r(l+60),len=.25+.10*r(l+90),w=len*(.34+.08*r(l+120)),d=new T.Vector3(Math.cos(an),0,Math.sin(an)),sd=new T.Vector3(-d.z,0,d.x),o=new T.Vector3(q[0],.38,q[1]),tip=o.clone().addScaledVector(d,out*.55).setY(.42+rise);
  tri(o.clone().addScaledVector(sd,.006),o.clone().addScaledVector(sd,-.006),tip);
  const at=(u,side)=>{const wd=w*Math.sin(Math.PI*Math.pow(u,.72))*side;return tip.clone().addScaledVector(d,len*u*(1-.18*u)).add(new T.Vector3(0,len*(.22*u-.62*u*u)+Math.abs(wd)*.35,0)).addScaledVector(sd,wd)};
  for(const e of[1,-1]){let m0=at(0,0),e0=m0;for(const u of[.3,.65,1]){const m1=at(u,0),e1=u===1?m1:at(u,e);if(e0!==m0)tri(m0,e0,m1);if(u<1)tri(e0,e1,m1);m0=m1;e0=e1}}}});
 const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setAttribute('normal',new T.Float32BufferAttribute(N,3));o.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));return o};
const put=(o,g)=>each(o,m=>{const k=mname(m);m.material=M[k]||M.white;m.castShadow=!['glass','grass','water','paver','asphalt','line','epoxy'].includes(k)&&(o!==got.context||!phone);m.receiveShadow=true;if(M[k]?.transparent)m.renderOrder=2}) || g.add(o);
// ground-floor lobby: working lift fronts on the four shafts, a reception desk, and a floor that is not lit by the blue sky
function lobby(){
 const fl=M.marble.clone();fl.envMapIntensity=.22;fl.color.set('#efe3cf');fl.emissive.set('#8a7a62');fl.emissiveIntensity=.34;each(got.stilt,m=>{if(m.material===M.marble)m.material=fl});
 const g=new T.Group(),bx=(w,h,d,x,y,z,m)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.receiveShadow=true;g.add(o);return o};
 const st=new T.MeshStandardMaterial({color:'#b9b4aa',roughness:.38,metalness:.55,envMapIntensity:.5,emissive:'#5a5348',emissiveIntensity:.35}),dk=new T.MeshStandardMaterial({color:'#24211e',roughness:.6}),br=new T.MeshStandardMaterial({color:'#b08a4e',roughness:.35,metalness:.6,emissive:'#4a3515',emissiveIntensity:.5}),wd=new T.MeshStandardMaterial({color:'#8a6242',roughness:.6,emissive:'#3a2616',emissiveIntensity:.45}),tp=new T.MeshStandardMaterial({color:'#ece5d8',roughness:.25,emissive:'#6a6252',emissiveIntensity:.35});
 const txt=(t,w,h,px,col)=>{const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const q=c.getContext('2d');q.fillStyle=col;q.font=px+'px Marcellus,Georgia,serif';q.textAlign='center';q.textBaseline='middle';q.fillText(t,256,c.height/2);const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:m,transparent:true}))};
 ['G','4','9','G'].forEach((f,i)=>{const x=[2.165,-.275,-2.725,-5.115][i],z=-14.27;bx(.43,2.06,.03,x-.222,1.05,z,st);bx(.43,2.06,.03,x+.222,1.05,z,st);bx(.06,2.2,.07,x-.48,1.1,z+.01,br);bx(.06,2.2,.07,x+.48,1.1,z+.01,br);bx(1.02,.07,.07,x,2.17,z+.01,br);bx(.30,.14,.03,x,2.36,z+.01,dk);const t=txt(f,.2,.12,190,'#ffd08a');t.position.set(x,2.36,z+.03);g.add(t);bx(1,.02,.12,x,.045,z+.05,st)});
 for(const x of[.95,-1.5,-3.92]){bx(.11,.24,.02,x,1.15,-13.085,st);bx(.04,.04,.01,x,1.19,-13.07,br);bx(.04,.04,.01,x,1.10,-13.07,br)}
 bx(.62,1.02,2.0,2.75,.54,-7.02,wd);bx(.74,.05,2.14,2.75,1.08,-7.02,tp);bx(.03,.5,.34,2.62,1.36,-6.7,dk);
 const nm=txt('CHERUVU RESIDENCES',1.9,.3,44,'#f0cf96');nm.position.set(1.375,1.95,-7.02);nm.rotation.y=Math.PI/2;g.add(nm);S.add(g)}
async function boot(){
 ready().catch(e=>console.error('homes preload',e)); // homes load in parallel with the hero tower
 let flora;[trees,rooms,flora]=await Promise.all([fetch('trees.json').then(r=>r.json()),fetch('rooms.json').then(r=>r.json()),fetch('model/flora.json').then(r=>r.json())]);
 await Promise.all(first.map(n=>load(n,1)));
 each(got.typical,m=>{const k=mname(m),i=new T.InstancedMesh(k==='leaf'?leafy(flat(m)):flat(m),TM[k],NF);i.instanceMatrix=iM;i.frustumCulled=false;i.castShadow=!['glass','rail','ceil'].includes(k);i.receiveShadow=true;if(['glass','rail'].includes(k))i.renderOrder=2;tower.add(i);inst.push(i)});

 put(got.stilt,S); put(got.site,S); put(got.context,S); put(got.roof,roofG);
 lobby();
 ext=await buildExterior({S,R,cam,TL,GL,M,TM,tex,mt,cl,lit,CTX,uT,uN,U,sun,phone,trees,flora,got,each,mname,flat,put,unpack,redraw(n=3){dirty=n}});
 const plants=await fetch('plants.json').then(r=>r.json());
 life=await makeLife({plants,S,M,GL,uN,phone,W,base,cutG});
 walk=makeWalk({S,M,GL,R,TL,rooms,base,phone,got,ui:{dirty(){dirty=3},time:()=>Math.max(WXN.d,U.n.value>0?1:T.MathUtils.smoothstep(uN.value,0,1.9)),say(t){$('ts').textContent=t}}});
 try{addHD({S,M,TM,uN,phone,sun,hemi,R})}catch(e){console.error('hd',e)}
 try{window.__reel=addReelTechniques({S,M,TM,U,uN,uT,phone,cam})}catch(e){console.error('reel techniques',e)}
 try{window.__realism=addRealism({S,M,TM,GL,uN,uT,phone,trees,redraw(n=3){dirty=n}})}catch(e){console.error('realism',e)}
 for(let n=1;n<=NF;n++)for(const f in F){const b=F[f].box,m=new T.Mesh(glowBox(b[1]-b[0]+.7,FF-.05,b[3]-b[2]+.7),HB);m.position.set((b[0]+b[1])/2,base(n)+FF/2-.08,(b[2]+b[3])/2);m.userData={n,f};m.visible=false;S.add(m);boxes.push(m)}
 rain=makeWX({S,F,core:(()=>{const a=W(225,1080),b=W(690,1380);return[Math.min(a[0],b[0]),Math.max(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[1],b[1])]})(),base,NF,phone});makeShore({S,phone,uT}).then(()=>dirty=3).catch(e=>console.error('shore',e));await SELL.init({S,F,rooms,NF,base,INR,status,go,dirty:()=>dirty=3,price:(n,f)=>lakh(sums(n,f).base0),hot:()=>['mar','jun'].includes(SELL.getDay())||(SELL.getDay()==='now'&&[2,3,4,5].includes(new Date().getMonth())),core:(()=>{const a=W(225,1080),b=W(690,1380);return[Math.min(a[0],b[0]),Math.max(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[1],b[1])]})(),reset:()=>{stopWalk();tab='rooms';SELL.fitClear();SELL.setDay('now');weather('clear');setFurn(2);setSlider(.72);go('tower')}}); if(new URLSearchParams(location.search).has('sales'))SELL.sales(true); floorUI(); setOpen(0); setTime(+$('time').value/100); route()||go('tower',{},1); // straight to interactive tower, no slideshow
 if(window.requestIdleCallback)requestIdleCallback(()=>pack().catch(()=>{}),{timeout:4000});else setTimeout(()=>pack().catch(()=>{}),1500);
 view.compile(); $('load').style.opacity=0; setTimeout(()=>$('load').remove(),800); requestAnimationFrame(tick);
}
const glowBox=(x,y,z)=>{const g=new T.BoxGeometry(x,y,z),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([x/2,y/2,z/2],i*3);g.setAttribute('hs',new T.BufferAttribute(a,3));return g};
let rain=null;function weather(k){setWX(k);setTime(curT);const e=$('wx');if(e)e.value=k;dirty=3}
let life=null,walk=null,walkN=0,walkF=null,emptyLM=null;const LM=[],LMm=[],SH=[],boxes=[],
 GV='attribute vec3 hs;varying vec3 vp,vn,vh;void main(){vp=position;vn=normal;vh=hs;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 GF='uniform vec3 c;uniform float k,f,g,ln,ho;varying vec3 vp,vn,vh;void main(){vec3 e=vh-abs(vp),a=abs(vn);vec2 q=a.x>.5?e.zy:a.y>.5?e.xz:e.xy;float d=min(q.x,q.y),w=max(.035,fwidth(d)*.8),l=1.-smoothstep(w*.7,w*1.8,d),q0=exp(-d*2.2)*.42+exp(-d*.6)*.16;float al=clamp(l*ln+q0*g+f,0.,1.)*k*(a.y>.5?.55:1.);gl_FragColor=vec4(mix(c,vec3(1.,.72,.36),l*.5*ho)*(1.+l*.35*ho),al);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',
 glow=(c,k,f=.05,g=1,ln=.95,ho=1)=>new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{c:{value:new T.Color(c)},k:{value:k},f:{value:f},g:{value:g},ln:{value:ln},ho:{value:ho}},vertexShader:GV,fragmentShader:GF}),
 HB=glow('#ff9d3c',1,.04),HF=glow('#ff9d3c',1,.10);


let playing=false, shAt=0, curT=0, envTO, envAt=0;
// slider: 0 is just after sunrise, .87 is sunset, 1 is two hours into the night
const hourOf=t=>{const[a,b]=SELL.rise();return t<=.87?a+.15+t/.87*(b-a-.15):b+(t-.87)/.13*1.9},sliderOf=h=>{const[a,b]=SELL.rise();return h<=b?Math.max(0,(h-a-.15)/(b-a-.15)*.87):Math.min(1,.87+(h-b)/1.9*.13)};
function setTime(t){
 let i=0;while(i<KEY.length-2&&t>KEY[i+1][0])i++; const a=KEY[i],b=KEY[i+1],k=T.MathUtils.clamp((t-a[0])/(b[0]-a[0]),0,1),mx=(x,y)=>x+(y-x)*k, c=(j)=>new T.Color(a[j]).lerp(new T.Color(b[j]),k);
 U.zen.value.copy(c(1));U.hor.value.copy(c(2));U.glow.value.copy(c(3));const n=mx(a[4],b[4]);U.n.value=n>.6?(n-.6)/.4:0;uN.value=T.MathUtils.smoothstep(n,.15,.8)*1.9;
 const hr=hourOf(t),q0=SELL.dir(hr),el=Math.max(q0.el,.07),fl=Math.hypot(q0.x,q0.z)||1,d=new T.Vector3(q0.x/fl*Math.cos(el),Math.sin(el),q0.z/fl*Math.cos(el)); U.sd.value.copy(d); // the real sun over Tellapur on the chosen date
 if(t>.9)d.set(.5,.75,.45).normalize(); sun.position.copy(d).multiplyScalar(230).add(sun.target.position); sun.intensity=a[5]+(b[5]-a[5])*k; sun.color.copy(c(6)); hemi.intensity=mx(a[7],b[7])*1.1;
 S.fog.color.copy(c(2)); R.toneMappingExposure=1.1-.15*U.n.value; const dk=1-.42*T.MathUtils.smoothstep(n,.2,1); LMm.forEach(m=>{m.lightMapIntensity=6.2832*1.1*dk;}); LMt.set('#ffffff').lerp(new T.Color('#ffcf9a'),T.MathUtils.smoothstep(n,.2,1)*.8); LMm.forEach(m=>{m.userData.c??=m.color.clone();m.color.copy(m.userData.c).multiply(LMt)});
 M.warm.emissiveIntensity=.3+1.4*uN.value;M.lamp.emissiveIntensity=.7+1*uN.value;M.head.emissive.set('#fff');M.head.emissiveIntensity=.0;
 view.time(n,t);ext&&ext.time(n,t); if(walk&&walk.st.on)walk.light(Math.max(WXN.d,T.MathUtils.smoothstep(n,.2,1))); document.body.classList.toggle('night',n>.62); $('tl').textContent=SELL.clock(hr); curT=t;SELL.sunFloor(mode,sel.f,sel.n,hr,tab==='sun'&&t<.9);
 if(!playing||performance.now()-shAt>240){shAt=performance.now();R.shadowMap.needsUpdate=true} clearTimeout(envTO); const mk=()=>{const e=pm.fromScene(eS,0,.1,200).texture;envT&&envT.dispose();S.environment=envT=e;dirty=3}; if(!envT||performance.now()-envAt>900){envAt=performance.now();mk()}else envTO=setTimeout(mk,160); dirty=3;
}
const LMt=new T.Color();

let homes=null; const ready=()=>homes||(homes=(async()=>{await Promise.all(later.map(n=>load(n)));
 for(const[n,f]of[['cut','lm_shell'],['furn','lm_furn']]){const l=TL.load('tex/'+f+'.jpg',()=>dirty=3);l.colorSpace=T.SRGBColorSpace;l.flipY=false;l.channel=1;LM.push(l);each(got[n],m=>{m.userData.tier=tierOf(m);const k=mname(m),b=M[k]||M.white;const x=new T.MeshBasicMaterial({map:b.map,color:b.map?0xffffff:b.color,lightMap:l,lightMapIntensity:6.2832,side:b.side});m.material=x;{const pk=PAL[k]?hue(k,0,k==='fabric'?1:0):k==='veneer'||k==='door'?`{${FID}diffuseColor.rgb*=ffl<.5?vec3(1.):ffl<1.5?vec3(2.2,1.95,1.6):ffl<2.5?vec3(.74,.71,.7):ffl<3.5?vec3(1.7,1.42,1.1):vec3(1.2);}`:'';if(pk){x.onBeforeCompile=s=>{s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');s.fragmentShader='varying vec3 vW;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+pk)};x.customProgramCacheKey=()=>'dh'+k}}LMm.push(x);if(n==='cut')SH.push(x)});cutG.add(got[n])}
 each(got.extra,m=>{m.userData.tier=tierOf(m)});put(got.extra,cutG); each(got.extra,m=>{m.castShadow=false;const q=m.name||m.parent?.name||'';if(/^(0[1-4]|core)/.test(q)&&!/^core.*steel/.test(q))extraF.push(m)});
 setTime(curT);dirty=3;homes.ok=true})());

let sel={n:0,f:null,r:null}, mode='tower', openV=0;
const mA=new T.Matrix4();
const scrim=new T.Mesh(new T.CircleGeometry(150,64).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{o:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float o;void main(){float r=length(u)*2.;gl_FragColor=vec4(.055,.125,.12,o*(1.-smoothstep(.25,1.,r)*.55)*(1.-smoothstep(.9,1.,r)));}'}));scrim.visible=false;scrim.renderOrder=6;S.add(scrim);
function setOpen(e){openV=e;scrim.visible=!!sel.n&&e>.02;scrim.position.y=base(sel.n||1)-.19;scrim.material.uniforms.o.value=e*.70;const n=sel.n;let c=0;for(let i=1;i<=NF;i++){const up=n&&i>=n?1:0;let y=base(i),k=1;if(up){if(i===n&&e>0){k=0}else y+=e*e*(26+(i-n)*5);if(e>.985)k=0}mA.makeScale(k,k,k).setPosition(0,y,0);mA.toArray(iM.array,(i-1)*16)}
 iM.needsUpdate=true; inst.forEach(m=>m.instanceMatrix=iM); roofG.position.y=base(NF+1)+(n?e*e*(26+(NF+1-n)*5):0); roofG.visible=!(n&&e>.985); cutG.visible=!!n&&e>0; cutG.position.y=base(n||1); R.shadowMap.needsUpdate=true; dirty=3}


let tw=null; const ease=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2, V=(...a)=>new T.Vector3(...a);
const asp=()=>innerWidth/innerHeight, fit=k=>Math.max(1,k/asp()), INR=n=>Math.round(n).toLocaleString('en-IN');
function fly(p,t,ms=1300,fn,fov=38){ if(calm)ms=1; tw={a:cam.position.clone(),b:p,c:C.target.clone(),d:t,s:performance.now(),ms,fn,f0:cam.fov,f1:fov}; C.enabled=false }
function off(){ const pn=$('panel').classList.contains('on'),w=innerWidth,h=innerHeight; if(mode==='look'||touring)cam.clearViewOffset(); else if(w>760)cam.setViewOffset(w,h,pn?-150:20,mode==='tower'?-12:0,w,h); else cam.setViewOffset(w,h,0,pn?h*.17:10,w,h)}
let touring=false, tab='rooms', filt='all', hstat=false;
function go(m,s={},now){
 if((m==='floor'||m==='flat')&&!homes?.ok){prog(.3);$('wt').textContent='Furnishing the homes';ready().then(()=>{$('wl').classList.remove('on');$('wt').textContent='Opening the flat';go(m,s,now)}).catch(()=>$('wl').classList.remove('on'));return}
 if(m!=='look'&&LK.walk){stopWalk();LK.ret=null;cam.fov=38} // any route out of a walk really leaves it
 const prev={...sel,mode}; mode=m; document.body.dataset.mode=m;document.body.classList.toggle('touring',!!touring); const n=s.n||0, open=m==='floor'||m==='flat'; Object.assign(sel,{n:open?n:0,f:s.f||null,r:s.r??null});
 const lk=m==='look'; $('look').style.display=lk&&!touring?'block':'none'; for(const i of['brand','floors','bar','compass'])$(i).style.visibility=lk||touring?'hidden':'';$('ask').style.display=touring||lk||m==='flat'?'none':'';$('ownb').style.display=touring||lk||m==='flat'?'none':''; $('clock').style.visibility=touring?'hidden':''; $('tools').classList.toggle('on',m==='flat'&&!touring); if(m!=='flat')measure(false); tipOff();
 const ms=now?1:1400, k=m==='tower'||m==='homes'?fit(.78):fit(1.25);
 if(!sel.n&&prev.n&&!lk){sel.n=prev.n;anim(1,0,900,()=>{sel.n=0;setOpen(0)})}
 else if(sel.n&&sel.n!==prev.n){setOpen(0);anim(0,1,1000)}
 life&&life.setFloor(sel.n);
 panel();
 if(m==='tower')fly(V(-116*k,40+6*(k-1),36*k),V(0,24,0),ms);
 if(m==='homes')fly(V(-104*k,46,70*k),V(0,25,0),ms);
 if(m==='area')fly(V(-150*k,150*k,-150*k),V(140,0,60),ms+500);
 if(m==='amen'){amS=s.a??null;const a=s.a!=null&&AM[s.a];a?fly(V(...a.c).sub(V(...a.p)).multiplyScalar(asp()<1?1.45:1).add(V(...a.p)),V(...a.p),ms):fly(V(70*k,48,62*k),V(0,14,0),ms)}
 if(m==='floor'){const y=base(n);fly(V(-22*k,y+92*k,.4),V(-3,y,0),ms)}
 if(m==='flat'){const y=base(n),b=F[s.f].box,x=(b[0]+b[1])/2,z=(b[2]+b[3])/2;if(s.r!=null){const q=rooms[s.r];fly(V(q.x-6.5*fit(1),y+10*fit(1),q.z+.2),V(q.x,y+.3,q.z),900)}else if(prev.mode!=='flat'||prev.f!==s.f||prev.r!=null||prev.n!==n)fly(V(x-13*fit(1.1),y+30*fit(1.15),z+.2),V(x-.5,y,z),ms)}
 document.querySelectorAll('#floors button').forEach(b=>b.setAttribute('aria-pressed',open&&+b.textContent===n)); $('fsel').value=open?n:'';
 for(const[i,q]of[['bT','tower'],['bH','homes'],['bA','area'],['bP','amen']])$(i).setAttribute('aria-pressed',m===q);
 if(m==='flat')seen(n,s.f);else if(m!=='look')seen(); paint(); pins(); off(); dirty=3;
 try{if(m!=='look')history.replaceState(null,'',m==='flat'?'#flat-'+no(n,s.f):'#'+(m==='floor'?'floor-'+n:m))}catch{}}
function route(){const h=location.hash.slice(1),a=h.match(/^flat-(\d{1,2})(0[1-4])(?:-t(\d{1,3}))?(?:-f([012]))?(?:-(hazy|cloudy|rain|after))?$/),b=h.match(/^floor-(\d{1,2})$/);if(a&&+a[1]>0&&+a[1]<=NF){go('flat',{n:+a[1],f:a[2]});if(a[3]!=null)setSlider(Math.min(1,+a[3]/100));if(a[4]!=null)setFurn(a[4]);if(a[5])weather(a[5]);return true}if(b&&+b[1]>0&&+b[1]<=NF){go('floor',{n:+b[1]});return true}if(h==='tower'){go('tower',{},1);return true}if(['homes','area','amen'].includes(h)){go(h);return true}if(h==='bedroom'){setTimeout(()=>startWalk(9,'04').then(()=>jumpRoom('master')),60);return true}}
let an=null; const anim=(a,b,ms,fn)=>{an={a,b,s:performance.now(),ms:calm?1:ms,fn}};


const LK={yaw:0,pit:0,ret:null,walk:false};
const fade=f=>{$('fade').style.opacity=1;setTimeout(()=>Promise.resolve(f()).finally(()=>setTimeout(()=>$('fade').style.opacity=0,120)),calm?0:340)};
function enter(){stopWalk();tw=an=null;go('look',{},1);tw=an=null;sel.n=0;setOpen(0);C.enabled=false}

// close, sharp shadows while walking; the whole site again outside
function shadeBox(c,r){const k=sun.shadow.camera;sun.target.position.set(...c);k.left=k.bottom=-r;k.right=k.top=r;k.updateProjectionMatrix();sun.target.updateMatrixWorld();setTime(curT)}
function stopWalk(){if(!walk)return;shadeBox([0,20,0],78);walk.leave();LK.walk=false;walkN=0;walkF=null;window.__realism?.setWalkFlat(null);setOpen(openV);$('hud').classList.remove('on')}
const prog=k=>{$('wl').classList.add('on');$('wb').style.width=Math.round(8+k*92)+'%'};
function startWalk(n,f,quiet){if(!walk){prog(.05);return new Promise(ok=>{const t=setInterval(()=>{if(walk){clearInterval(t);startWalk(n,f,quiet).then(ok)}},200)})}prog(0);return walk.get(f,prog).then(()=>new Promise(ok=>fade(async()=>{const ret={n,f};enter();LK.ret=ret;walkN=n;walkF=f;{const b=F[f].box;shadeBox([(b[0]+b[1])/2,base(n)+1,(b[2]+b[3])/2],20)}window.__realism?.setWalkFlat(F[f].box,base(n),base(n)+FF,(rooms||[]).filter(r=>r.f===f&&/Sit-out|Balcony/.test(r.n)).flatMap(r=>r.r.map(q=>[Math.min(q[0],q[2]),Math.max(q[0],q[2]),-Math.max(q[1],q[3]),-Math.min(q[1],q[3])])));setOpen(0);cam.fov=phone?74:66;cam.clearViewOffset();cam.position.set(0,base(n)+1.6,0);await walk.enter(n,f,prog);LK.walk=true;setTime(curT);$('wl').classList.remove('on');$('look').style.display=quiet?'none':'block';if(!quiet){lookUI('Flat '+no(n,f),phone?'Left joystick walks. Drag to look. Tap the floor to go there.':'W A S D or arrow keys walk. Q and E turn. Drag to look. Click the floor to go there.')}$('hud').classList.toggle('on',true);$('joy').style.visibility=quiet?'hidden':'visible';miniBase(f);dirty=3;R.domElement.focus({preventScroll:true});ok()}))).catch(e=>{console.error(e);$('wt').textContent='Walk could not load. Tap Walk inside again.';setTimeout(()=>$('wl').classList.remove('on'),1800)})}
let mb=null,ms=1,mx=0,mz=0;
function miniBase(f){const c=$('mini'),b=F[f].box,p=12;c.width=c.height=300;ms=(300-2*p)/Math.max(b[1]-b[0],b[3]-b[2]);mx=150-(b[2]+b[3])/2*ms;mz=150+(b[0]+b[1])/2*ms;mb=document.createElement('canvas');mb.width=mb.height=300;const x=mb.getContext('2d');for(const r of rooms){if(r.f!==f)continue;x.fillStyle=/Sit-out|Balcony/.test(r.n)?'#4f7f73':'#5b6469';for(const q of r.r){const X=[-q[1],-q[3]].map(v=>v*ms+mx),Y=[q[0],q[2]].map(v=>mz-v*ms);x.fillRect(Math.min(...X)+1,Math.min(...Y)+1,Math.abs(X[1]-X[0])-1,Math.abs(Y[1]-Y[0])-1)}}}
function mini(){const c=$('mini').getContext('2d');c.clearRect(0,0,300,300);c.drawImage(mb,0,0);const X=walk.st.z*ms+mx,Y=mz-walk.st.x*ms,a=Math.atan2(-Math.cos(walk.st.yaw),Math.sin(walk.st.yaw));c.fillStyle='#d9a56670';c.beginPath();c.moveTo(X,Y);c.arc(X,Y,44,a-.55,a+.55);c.fill();c.fillStyle='#d9a566';c.beginPath();c.arc(X,Y,9,0,7);c.fill();const r=walk.room();$('rn').textContent=r?r.n:'Corridor';$('rs').textContent=r?r.s:''}
$('mini').onclick=e=>{if(touring)return;const b=$('mini').getBoundingClientRect(),X=(e.clientX-b.left)/b.width*300,Y=(e.clientY-b.top)/b.height*300,p=walk.toPx((mz-Y)/ms,(X-mx)/ms);if(!walk.goTo(...p)){$('rn').textContent='Tap inside the flat';$('rs').textContent=''}};
{const J=$('joy'),k=$('knob');let id=null;const mv=e=>{if(!walk)return;e.preventDefault();const b=J.getBoundingClientRect(),r=b.width/2;let x=(e.clientX-b.left-r)/r,y=(e.clientY-b.top-r)/r;const l=Math.max(1,Math.hypot(x,y));x/=l;y/=l;walk.joy.x=Math.abs(x)<.12?0:x;walk.joy.y=Math.abs(y)<.12?0:y;k.style.transform=`translate(${x*34}px,${y*34}px)`};J.onpointerdown=e=>{id=e.pointerId;try{J.setPointerCapture(id)}catch{}mv(e)};J.onpointermove=e=>e.pointerId===id&&mv(e);J.onpointerup=J.onpointercancel=()=>{id=null;if(walk)walk.joy.x=walk.joy.y=0;k.style.transform=''}}
// Balcony and sit-out views use the real walk, so the finished flat is there when you turn round.
function look(n,f,i,quiet){const l=F[f].look[i];return startWalk(n,f,quiet).then(()=>{if(!LK.walk||walkF!==f)return;let best=null,bd=9;for(let x=l.p[0]-2;x<=l.p[0]+2;x+=.1)for(let z=l.p[1]-2;z<=l.p[1]+2;z+=.1){const d=Math.hypot(x-l.p[0],z-l.p[1]);if(d<bd&&walk.can(x,z)){bd=d;best=[x,z]}}if(!best){jumpRoom('balcony');return}Object.assign(walk.st,{x:best[0],z:best[1],yaw:l.y*Math.PI/180,pit:-.1,path:null});mini();dirty=3})}
const ROOMJ=[['living','Living room',/Living/],['dining','Dining',/Dining/],['master','Master bedroom',/Master Bedroom/],['bed2','Bedroom 2',/Bedroom 2/],['bed3','Bedroom 3',/Bedroom 3/],['bed4','Bedroom 4',/Bedroom 4/],['kitchen','Kitchen',/^Kitchen/],['pooja','Pooja',/Pooja/],['sitout','Sit-out',/Sit-out/],['balcony','Balcony',/Balcony/],['bathroom','Bathroom',/Toilet 1|Toilet/]];
function roomFor(f,k){const j=ROOMJ.find(a=>a[0]===k);return j&&rooms.find(r=>r.f===f&&j[2].test(r.n))}
function jumpRoom(k){const f=LK.ret?.f;if(!f||!walk)return;const r=roomFor(f,k);if(!r)return;const b=F[f].box,cx=(b[0]+b[1])/2,cz=(b[2]+b[3])/2;let dx=cx-r.x,dz=cz-r.z;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const q=r.r[0],x0=Math.min(q[0],q[2])+.35,x1=Math.max(q[0],q[2])-.35,z0=-Math.max(q[1],q[3])+.35,z1=-Math.min(q[1],q[3])-.35,pj=/Pooja/.test(r.n),bt=f==='03'&&/Toilet/.test(r.n),L=pj?{x:x1+.25,z:r.z}:bt?{x:r.x,z:z1+.4}:r,tx=pj?x0:bt?r.x:T.MathUtils.clamp(r.x+dx*1.35,x0,x1),tz=pj?r.z:bt?z0+.1:T.MathUtils.clamp(r.z+dz*1.35,z0,z1); // the mandir stands on the east wall in every flat
 let best=[tx,tz],score=1e9;for(let x=x0;x<=x1;x+=.18)for(let z=z0;z<=z1;z+=.18){if(!walk.can(x,z))continue;const yaw=Math.atan2(L.z-z,L.x-x),clear=[.35,.7,1.05].filter(d=>walk.can(x+Math.cos(yaw)*d,z+Math.sin(yaw)*d)).length,v=Math.hypot(x-tx,z-tz)-clear*.55;if(v<score){score=v;best=[x,z]}}if(!walk.goTo(...walk.toPx(best[0],best[1]),walk.toPx(L.x,L.z))&&!walk.goTo(...walk.toPx(r.x,r.z))){$('rn').textContent='Tap inside the flat';$('rs').textContent='No clear walking route to that room from here.'}dirty=3;mini();R.domElement.focus({preventScroll:true})}
function placeLook(k){const P={parking:{p:W(884,1731),y:1.68,w:90},lobby:{p:W(470,1420),y:1.68,w:-75},terrace:{p:W(455,752),y:base(15)+1.8,w:9}}[k];fade(()=>{enter();LK.ret=null;cam.fov=phone?74:64;cam.position.set(P.p[0],P.y,P.p[1]);LK.yaw=P.w;LK.pit=-6;pins()})}
function lookUI(a,b){const d=LK.ret?.f,chips=d?ROOMJ.filter(j=>roomFor(d,j[0])):[];
 $('look').innerHTML=`<button id="ltw">Tower</button><button id="lb">← ${d?'Back to the flat':'Back'}</button><h2>${a}</h2><p>${b}</p>${chips.length?`<div class="chips">${chips.map(j=>`<button data-room="${j[0]}">${j[1]}</button>`).join('')}</div>`:''}${d&&LK.ret?.n?`<div class="fstep" role="group" aria-label="Floor"><button data-fs="-1" aria-label="One floor down" ${LK.ret.n<2?'disabled':''}>−</button><span>Floor ${LK.ret.n}</span><button data-fs="1" aria-label="One floor up" ${LK.ret.n>=NF?'disabled':''}>+</button></div>`:''}${d?`<div class="seg" role="group" aria-label="Furnishing">${[[2,'Furnished'],[1,'Semi'],[0,'Empty']].map(q=>`<button data-fm="${q[0]}" aria-pressed="${furnished===q[0]}">${q[1]}</button>`).join('')}</div>`:''}`;
 $('look').querySelectorAll('[data-fs]').forEach(e=>e.onclick=()=>{const{x,z,yaw,pit}=walk.st,n=LK.ret.n+ +e.dataset.fs;if(n<1||n>NF)return;startWalk(n,LK.ret.f).then(()=>{Object.assign(walk.st,{x,z,yaw,pit,path:null});dirty=3})});$('lb').onclick=leave;$('ltw').onclick=()=>go('tower');$('look').querySelectorAll('[data-room]').forEach(e=>e.onclick=()=>{if(LK.walk)jumpRoom(e.dataset.room);else startWalk(LK.ret.n,d).then(()=>jumpRoom(e.dataset.room))})}
function leave(){fade(()=>{stopWalk();const r=LK.ret;LK.ret=null;cam.fov=38;if(r?.f){const b=F[r.f].box,y=base(r.n);cam.position.set(b[0]-20,y+40,b[2]);go('flat',r)}else{cam.position.set(-90,60,40);go('amen')}})}


const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const cost={rate:8500,rise:40,park:6,gst:5,reg:7.5,own:20,int:8.5,yrs:20};
const lakh=n=>n>=1e7?`₹${(n/1e7).toFixed(2)} crore`:`₹${(n/1e5).toFixed(1)} lakh`;
function sums(n,f){const c=cost,base0=F[f].sft*(c.rate+c.rise*(n-1))+c.park*1e5,g=base0*c.gst/100,r=base0*c.reg/100,tot=base0+g+r,loan=base0*(1-c.own/100),i=c.int/1200,m=c.yrs*12,e=i?loan*i*(1+i)**m/((1+i)**m-1):loan/m;return{base0,g,r,tot,loan,cash:tot-loan,e}}
function costOut(n,f){const s=sums(n,f);return`<dl class="kv"><div><dt>Flat and parking</dt><dd>${lakh(s.base0)}</dd></div><div><dt>GST</dt><dd>${lakh(s.g)}</dd></div><div><dt>Registration</dt><dd>${lakh(s.r)}</dd></div><div class="tot"><dt>Total to own it</dt><dd>${lakh(s.tot)}</dd></div><div><dt>Cash you need</dt><dd>${lakh(s.cash)}</dd></div><div class="tot"><dt>EMI</dt><dd>₹${INR(s.e)}</dd></div></dl>`}
function tabBody(n,f){const q=F[f];
 if(tab==='area'){const o=q.sft-q.rooms-q.open;return`<p style="margin-top:12px"><b>${q.sft.toLocaleString('en-IN')} sq ft is not all inside your door.</b></p><div class="bar2"><i style="width:${q.rooms/q.sft*100}%"></i><u style="width:${q.open/q.sft*100}%"></u></div><dl class="kv"><div><dt>Inside the rooms</dt><dd>${INR(q.rooms)} sq ft (${Math.round(q.rooms/q.sft*100)}%)</dd></div><div><dt>Sit-out and balcony</dt><dd>${INR(q.open)} sq ft</dd></div><div><dt>Walls, lobbies, lifts, stairs</dt><dd>${INR(o)} sq ft</dd></div></dl><p class="fine">Measured from the plan, floor area between walls${f==='04'?', maid’s room not counted':''}. The RERA carpet area must come from the architect.</p>`}
 if(tab==='cost')return`<div id="co">${costOut(n,f)}</div><p style="margin-top:14px;font-weight:600">Change the numbers</p>${[['rate','Rate, ₹ per sq ft'],['rise','Extra per floor, ₹ per sq ft'],['park','Parking, ₹ lakh'],['gst','GST, %'],['reg','Registration, %'],['own','Down payment, %'],['int','Loan interest, %'],['yrs','Loan, years']].map(a=>`<label class="f">${a[1]}<input id="c_${a[0]}" data-c="${a[0]}" type="number" inputmode="decimal" min="0" value="${cost[a[0]]}"></label>`).join('')}<p class="fine">Prices are samples to edit. GST applies while under construction. Published guides put registration at 6% to 7.5%, so confirm it before signing.</p>`;
 if(tab==='facing')return SELL.facing(f);if(tab==='sun')return SELL.sunTab(f,n);if(tab==='fit')return SELL.fitTab();
 return`<ul class="rows" style="margin-top:4px">${rooms.map((r,i)=>[r,i]).filter(([r])=>r.f===f).map(([r,i])=>`<li><button data-r="${i}" aria-pressed="${sel.r===i}"><span>${esc(r.n)}</span><small>${esc(r.s)}</small></button></li>`).join('')}</ul>`}
const match=(n,f)=>filt==='all'||(filt==='av'&&status(n,f)==='Available')||(filt==='lake'&&F[f].lake)||(filt==='4'&&F[f].bed===4)||(filt==='3'&&F[f].bed===3);
function panel(){const p=$('panel');let h='';const{n,f}=sel;
 if(mode==='homes'){let av=0;for(let i=1;i<=NF;i++)for(const k in F)if(status(i,k)==='Available')av++;h=`<h2>${av} of 56 available</h2><p>Tap a flat to open it.</p><div class="chips">${[['all','All'],['av','Available'],['lake','Lake side'],['3','3 bed'],['4','4 bed']].map(a=>`<button data-fl="${a[0]}" aria-pressed="${filt===a[0]}">${a[1]}</button>`).join('')}</div><div class="key"><span><i></i>Available</span><span><i class="Held"></i>Held</span><span><i class="Sold"></i>Sold</span></div><div class="grid">${Array.from({length:NF},(_,i)=>NF-i).map(i=>`<span>${i}</span>${['01','02','03','04'].map(k=>`<button class="${status(i,k)} ${match(i,k)?'':'no'}" data-h="${i}|${k}" aria-label="Flat ${no(i,k)}, ${status(i,k)}">${no(i,k)}</button>`).join('')}`).join('')}</div><div class="act"><button data-cmp="1">Compare the four types</button></div><p class="fine">Sample availability.</p>`}
 if(mode==='amen')h=`<h2>The building</h2><p>One tower, not a gated township.</p><div class="act"><button data-gw="1">Guided walk, gate to flat 904</button></div><ul class="rows">${AM.map((a,i)=>`<li><button data-a="${i}"><span>${a.n}</span><small>View</small></button></li>`).join('')}</ul><h2 style="font-size:22px;margin-top:18px">Ask before you book</h2><p class="fine">The developer fills these in. Buyers will ask for every one.</p><dl class="kv">${['RERA registration number','Approved building plan','Title and land papers','Handover date','Undivided share of land','Parking slot number','Power backup','Water source','Monthly maintenance'].map(a=>`<div><dt>${a}</dt><dd>To be added</dd></div>`).join('')}</dl>`;
 if(mode==='area')h=`<h2>Around the tower</h2><p>The lake, lake road, village and Aliens towers come from the real map. The streets, homes, shops and park beside the tower are illustrative: today that land is open.</p><dl class="kv">${DIST.map(a=>`<div><dt>${a[0]}</dt><dd>${a[1]}</dd></div>`).join('')}</dl><p class="fine">Approximate straight-line distances. Driving is longer.</p>`;
 if(mode==='floor')h=`<button id="back">← Whole tower</button><h2>Floor ${n}</h2><p>Four homes, four lifts and a service lift.</p><ul class="rows">${['04','02','03','01'].map(k=>`<li><button data-f="${k}"><span><b>${no(n,k)}</b>, ${F[k].bed} bed</span><small>${F[k].sft.toLocaleString('en-IN')} sq ft, ${status(n,k).toLowerCase()}</small></button></li>`).join('')}</ul><div class="act"><button data-c2="1">Compare two flats</button><button data-cmp="1">Compare all four</button></div>`;
 if(mode==='flat'){const q=F[f],st=status(n,f);
  h=`<button id="back">← Floor ${n}</button><div style="display:flex;justify-content:space-between;align-items:center"><h2>Flat ${no(n,f)}</h2><span class="tag ${st}">${st}</span></div><div class="big"><div><b>${q.sft.toLocaleString('en-IN')}</b>sq ft</div><div><b>${q.bed}</b>bedrooms</div><div><b>${n}</b>floor</div></div>
  <div class="act"><button data-walk="1" class="pri" style="flex-basis:100%">Walk inside</button>${ROOMJ.filter(j=>j[0]!=='sitout'&&j[0]!=='balcony'&&roomFor(f,j[0])).map(j=>`<button data-room="${j[0]}">${j[1]}</button>`).join('')}${q.look.map((l,i)=>`<button data-l="${i}">${l.n.replace('-','\u2011')} view</button>`).join('')}<button data-c2="1">Compare</button><button id="share">Share with family</button><button class="pri" id="enq">Ask or book a visit</button></div>
  ${st!=='Available'?`<p class="fine">This home is ${st.toLowerCase()}. Similar available homes:</p><div class="chips">${[n-1,n+1,n+2].filter(x=>x>=1&&x<=NF&&status(x,f)==='Available').map(x=>`<button data-h="${x}|${f}">Flat ${no(x,f)}</button>`).join('')||'<span>Ask for waitlist</span>'}</div>`:''}
  ${SELL.facts(f,n)}<div class="tabs">${[['rooms','Rooms'],['area','Area'],['sun','Sun'],['facing','Facing'],['fit','Will it fit'],['cost','Cost']].map(a=>`<button data-t="${a[0]}" aria-pressed="${tab===a[0]}">${a[1]}</button>`).join('')}</div>${tabBody(n,f)}`}
 if(touring)h=''; const y=p.scrollTop,keep=p.dataset.k===mode+f; p.innerHTML=h; p.dataset.k=mode+f; p.classList.toggle('on',!!h); p.scrollTop=keep?y:0;
 $('back')&&($('back').onclick=()=>mode==='flat'?go('floor',{n}):go('tower')); $('enq')&&($('enq').onclick=enquire); $('share')&&($('share').onclick=async()=>{const u=location.href.split('#')[0]+'#flat-'+no(sel.n,sel.f)+'-t'+Math.round(curT*100)+'-f'+furnished+(WXN.k==='clear'?'':'-'+WXN.k);try{await navigator.share({title:'Flat '+no(sel.n,sel.f),url:u})}catch{try{await navigator.clipboard.writeText(u);$('share').textContent='Link copied'}catch{}}})}
$('panel').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,{n,f}=sel;if(d.a)go('amen',{a:+d.a});if(d.f)go('flat',{n,f:d.f});if(d.h){const[a,c]=d.h.split('|');go('flat',{n:+a,f:c})}if(d.fl){filt=d.fl;panel();paint();dirty=2}if(d.r)go('flat',{n,f,r:sel.r===+d.r?null:+d.r});if(d.l)look(n,f,+d.l);if(d.room)startWalk(n,f).then(()=>jumpRoom(d.room));if(d.walk)startWalk(n,f);if(d.c2)SELL.compare(no(n,f),no(n,f==='04'?'02':'04'));if(d.day){SELL.setDay(d.day);panel();setTime(curT)}if(d.hr){stopDay();setSlider(sliderOf(+d.hr))}if(d.it||d.fit)SELL.fitClick(d,panel);if(d.t){SELL.fitArm(d.t==='fit');setTimeout(()=>setTime(curT),0);tab=d.t;panel();const p=$('panel'),t=p.querySelector('.tabs');if(innerWidth<=760)p.scrollTop=t.offsetTop-6}if(d.cmp)compare();if(d.gw)tour(0)};
$('panel').oninput=e=>{if(/^f[LW]$/.test(e.target.id))return SELL.fitInput();const k=e.target.dataset.c;if(!k)return;cost[k]=Math.max(0,+e.target.value||0);$('co').innerHTML=costOut(sel.n,sel.f)};
function compare(){const c=['04','01','03','02'],row=(t,g)=>`<tr><td class="name">${t}</td>${c.map(k=>`<td>${g(F[k])}</td>`).join('')}</tr>`;$('cmp').innerHTML=`<h2 tabindex="-1" autofocus>Four homes, side by side</h2><div class="scroll"><table class="cmpt"><thead><tr><th class="name"></th>${c.map(k=>`<th>Type ${k}</th>`).join('')}</tr></thead><tbody>${row('Bedrooms',q=>q.bed)}${row('Quoted area',q=>INR(q.sft)+' sq ft')}${row('Inside the rooms',q=>`${INR(q.rooms)} sq ft (${Math.round(q.rooms/q.sft*100)}%)`)}${row('Sit-out and balcony',q=>INR(q.open)+' sq ft')}${row('Sit-out looks',q=>q.lake?'East, lake side':'West, open land')}${row('Sunlight',q=>q.sun)}${row('Kitchen',q=>q.k)}${row('Master bedroom',q=>q.m)}${row('Pooja',q=>q.p)}</tbody></table></div><div class="act"><button id="cx">Close</button></div>`;$('cx').onclick=()=>$('cmp').close();$('cmp').showModal()}
const waURL=t=>`https://wa.me/${PROJECT.whatsapp}?text=${encodeURIComponent(t)}`;
const about=()=>{const{n,f}=mode==='look'&&LK.ret?.f?LK.ret:sel;if(!f)return{k:'the project',t:`Hi, I just explored ${PROJECT.name}. Please share availability, prices and the RERA number.`};const q=F[f],s=sums(n,f);const br=new URLSearchParams(location.search).get('broker');return{k:'flat '+no(n,f),t:`Hi, I am interested in flat ${no(n,f)} at ${PROJECT.name}: floor ${n}, ${q.bed} bedrooms, ${INR(q.sft)} sq ft, ${status(n,f)}. Please share the final price, carpet area, RERA number and payment plan.${br?' Shared by '+br+'.':''}`}};
function enquire(){const a=about(),d=new Date();$('dlg').innerHTML=`<h2 tabindex="-1" autofocus>Ask about ${a.k}</h2><p style="margin:6px 0 0">Pick a visit time if you like. WhatsApp opens with the message ready.</p><div class="chips" id="vd">${Array.from({length:5},(_,i)=>{const x=new Date(d);x.setDate(d.getDate()+i+1);return`<button aria-pressed="false">${x.toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'})}</button>`}).join('')}</div><div class="chips" id="vt">${['11 am','2 pm','4 pm','6 pm, see the sunset'].map(x=>`<button aria-pressed="false">${x}</button>`).join('')}</div><textarea id="msg" aria-label="Message"></textarea><div class="act"><a id="wa" class="pri" target="_blank" rel="noopener">Open WhatsApp</a>${PROJECT.phone?`<a target="_blank" rel="noopener" href="tel:${PROJECT.phone}">Call ${PROJECT.phone}</a>`:''}<button id="dc">Copy</button><button id="dx">Close</button></div>${PROJECT.whatsapp?'':'<p class="fine">Demo: no sales number is set, so WhatsApp asks whom to send it to. The builder’s number goes here.</p>'}`;
 const on=i=>$(i).querySelector('[aria-pressed=true]')?.textContent,up=()=>{const v=on('vd'),t=on('vt');$('msg').value=a.t+(v||t?` I would like to visit${v?' on '+v:''}${t?' at '+t:''}.`:'');link()},link=()=>$('wa').href=waURL($('msg').value);
 for(const i of['vd','vt'])$(i).onclick=e=>{const b=e.target.closest('button');if(!b)return;const p=b.getAttribute('aria-pressed')==='true';$(i).querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed',!p);up()};
 $('msg').oninput=link;$('dx').onclick=()=>$('dlg').close();$('dc').onclick=async()=>{try{await navigator.clipboard.writeText($('msg').value);$('dc').textContent='Copied'}catch{$('msg').select()}};up();$('wa').addEventListener('click',()=>{lead('Enquiry: '+a.k,$('msg').value);$('dlg').innerHTML='<h2>Sent to WhatsApp</h2><p style="margin:8px 0 0">Press send there to finish. The builder sees which flat you were looking at, so nobody has to ask.</p><div class="act"><button id="ow2" class="pri">See the owner view</button><button id="dx">Keep exploring</button></div>';$('dx').onclick=()=>$('dlg').close();$('ow2').onclick=()=>{$('dlg').close();demo.owner()}});$('dlg').showModal()}
$('ask').onclick=enquire;$('ownb').onclick=()=>demo.owner();if(!PROJECT.ownerView||new URLSearchParams(location.search).get('owner')==='0')document.documentElement.classList.add('noown');
function floorUI(){for(let n=NF;n>=1;n--){const b=document.createElement('button');b.textContent=n;b.setAttribute('aria-label','Floor '+n);b.onclick=()=>go('floor',{n});b.onmouseenter=()=>hover(n);b.onmouseleave=()=>hover();$('floors').append(b)}
 $('fsel').innerHTML='<option value="">Pick a floor</option>'+Array.from({length:NF},(_,i)=>`<option value="${NF-i}">Floor ${NF-i}</option>`).join('');$('fsel').onchange=e=>e.target.value?go('floor',{n:+e.target.value}):go('tower')}
$('bW').onclick=()=>startWalk(sel.n||9,sel.f||'04');$('bT').onclick=()=>go('tower');$('bH').onclick=()=>go('homes');$('bA').onclick=()=>go('area');$('bP').onclick=()=>go('amen');if($('bG'))$('bG').onclick=()=>go('tower');

const setSlider=t=>{$('time').value=t*100;setTime(t)};
$('time').oninput=e=>{stopDay();setTime(e.target.value/100)}; const stopDay=()=>{playing=false;$('play').textContent='▶'};
$('play').onclick=()=>{playing=!playing;$('play').textContent=playing?'❚❚':'▶';if(playing&&curT>.99)setSlider(0)};
$('tl').onclick=()=>{stopDay();const s=[.1,.45,.72,.86,1];setSlider(s.find(x=>x>curT+.02)??s[0])};

let furnished=2, meas=null; const mg=new T.Group(); S.add(mg);
// 2 fully furnished, 1 semi-furnished, 0 empty. Doors, toilets and the kitchen platform always stay.
function setFurn(v){v=v===true?2:v===false?0:+v;furnished=v;document.querySelectorAll('[data-fm]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.fm===v));const show=m=>{const t=m.userData.tier;if(t!=null)m.visible=t<=v};if(got.furn)each(got.furn,show);extraF.forEach(show);walk?.furnish(v);const full=v===2;if(!full&&!emptyLM&&LM[0]){emptyLM=TL.load('tex/lm_empty.jpg',()=>{SH.forEach(m=>{if(furnished<2)m.lightMap=emptyLM});dirty=3});emptyLM.colorSpace=T.SRGBColorSpace;emptyLM.flipY=false;emptyLM.channel=1}else SH.forEach(m=>{m.lightMap=full?LM[0]:emptyLM});dirty=3}
const extraF=[];
addEventListener('click',e=>{const b=e.target.closest?.('[data-fm]');if(b)setFurn(b.dataset.fm)});
function measure(v){if(!v&&!meas)return;meas=v?[]:null;$('tM').setAttribute('aria-pressed',!!v);$('tMsg').textContent=v?'Tap two points':'';mg.clear();P=P.filter(q=>!q.ms||q.e.remove());R.domElement.style.cursor=v?'crosshair':'';dirty=3}
$('tM').onclick=()=>measure(!meas);
function measAt(p){if(meas.length===2){meas=[];mg.clear();P=P.filter(q=>!q.ms||q.e.remove())}meas.push(p);const y=base(sel.n)+1.7,mt=new T.MeshBasicMaterial({color:'#e0561f',depthTest:false}),d=new T.Mesh(new T.SphereGeometry(.09,12,8),mt);d.position.set(p.x,y,p.z);d.renderOrder=9;mg.add(d);if(meas.length===2){const[a,b]=meas,l=Math.hypot(a.x-b.x,a.z-b.z),t=new T.Mesh(new T.BoxGeometry(l,.04,.05),mt);t.position.set((a.x+b.x)/2,y,(a.z+b.z)/2);t.rotation.y=-Math.atan2(b.z-a.z,b.x-a.x);t.renderOrder=9;mg.add(t);const inch=Math.round(l*39.3701),s=`${Math.floor(inch/12)}'${inch%12}"`;$('tMsg').textContent=s;const e=document.createElement('div');e.className='pin dot';e.textContent=`${s} (${l.toFixed(2)} m)`;$('pins').append(e);P.unshift({e,p:V((a.x+b.x)/2,y+.3,(a.z+b.z)/2),pr:999,ms:1})}else $('tMsg').textContent='Tap the second point';dirty=3}

const SM={Available:glow('#37c596',.9,.05,.42,.55,0),Held:glow('#eeb23a',.9,.06,.42,.55,0),Sold:glow('#3d4349',.9,.16,0,.10,0)};
function paint(){const on=mode==='homes';HB.uniforms.k.value=HF.uniforms.k.value=1;HF.uniforms.f.value=mode==='flat'?0:.10;HF.uniforms.g.value=mode==='flat'?.22:1;boxes.forEach(b=>{const{n,f}=b.userData,me=mode==='flat'&&sel.r==null&&n===sel.n&&f===sel.f,fl=mode==='floor'&&n===sel.n;b.visible=me||fl||(on&&match(n,f));b.material=on||fl?SM[status(n,f)]:me?HF:HB;low(b,me||fl)})}
// on an opened floor the frame sits at the height of the cut walls
function low(b,v){const y=v?.60:1;if(b.scale.y===y)return;b.scale.y=y;b.position.y=base(b.userData.n)+(FF/2)*y-.08*y}


let P=[], liftPins=[];
let amS=null;
function pins(){$('pins').innerHTML='';P=[];liftPins=[];const add=(p,h,c,fn,pr=0)=>{const e=document.createElement(fn?'button':'div');e.className='pin '+c;e.innerHTML=h;if(fn)e.onclick=fn;$('pins').append(e);const o={e,p,pr};P.push(o);return o};const{n,f}=sel;
 if(touring&&mode!=='look')return;
 if(mode==='look')return;
 if(mode==='floor'){for(const k in F){const b=F[k].box;add(V((b[0]+b[1])/2,base(n)+2,(b[2]+b[3])/2),`${no(n,k)}<small>${F[k].sft.toLocaleString('en-IN')} sq ft</small>`,'flat',()=>go('flat',{n,f:k}),9)}
  for(const[a,x,y]of[['Stairs',520,1228],['Service lift',560,1347],['8 ft passage',500,1425]]){const q=W(x,y);add(V(q[0],base(n)+1.7,q[1]),a,'place',null,1)}const q=W(300,1230);liftPins=[add(V(q[0],base(n)+1.8,q[1]),'Lifts','place',null,8)]}
 if(mode==='flat')rooms.forEach((r,i)=>{if(r.f!==f)return;const a=r.r.reduce((s,q)=>Math.max(s,Math.abs((q[2]-q[0])*(q[3]-q[1]))),0),big=/Living|Dining|Bedroom|Kitchen|Sit-out|Drawing|Multi|Balcony|Pooja/.test(r.n);add(V(r.x,base(n)+1,r.z),`${esc(r.n)}<small>${esc(r.s)}</small>`,'room',()=>meas?measAt(V(r.x,0,r.z)):tab==='fit'?SELL.fitAt(V(r.x,0,r.z),f,n):go('flat',{n,f,r:sel.r===i?null:i}),(big?100:0)+a)});
 if(mode==='amen')AM.forEach((a,i)=>(amS==null||amS===i)&&add(V(...a.p),esc(a.n),'dot',()=>go('amen',{a:i}),9));
 if(mode==='area'){PL.forEach(a=>add(V(...a.p),`${a.n}<small>${a.s}</small>`,'place',null,9));add(V(0,56,0),'Cheruvu Residences','dot',()=>go('tower'),10)}
 P.sort((a,b)=>b.pr-a.pr)}
const TB=[];for(const f in F){const b=F[f].box;TB.push(new T.Box3(V(b[0]+1.5,4,b[2]+1.5),V(b[1]-1.5,48,b[3]-1.5)))}TB.push(new T.Box3(V(-7,4,-16),V(3.4,53,0)));
const rr=new T.Ray(),hp=V(); function behind(p){rr.origin.copy(cam.position);rr.direction.copy(p).sub(cam.position);const d=rr.direction.length();rr.direction.normalize();return TB.some(b=>rr.intersectBox(b,hp)&&hp.distanceTo(cam.position)<d-3)}
const vv=V();
function layPins(){const used=[],w=innerWidth,h=innerHeight,pr=$('panel').getBoundingClientRect(),on=$('panel').classList.contains('on'),lk=mode==='look';if(tw&&performance.now()-tw.s<tw.ms*.75){P.forEach(q=>q.e.style.display='none');return}
 for(const id of['tools','zoom','scale']){const e=$(id),r=e?.getBoundingClientRect();if(r&&r.width>2)used.push([r.left,r.top,r.right,r.bottom])} // labels never sit on the controls
 for(const q of P){vv.copy(q.p);if(q.rel)vv.add(cam.position);vv.project(cam);if(meas&&!q.ms){q.e.style.display='none';continue}const x=(vv.x+1)/2*w,y=(1-vv.y)/2*h;q.e.style.display='block';const W2=q.e.offsetWidth/2,H=q.e.offsetHeight,b=[x-W2,y-H/2,x+W2,y+H/2];
  let ok=vv.z<1&&!((mode==='amen'||mode==='area')&&q.pr<10&&behind(q.p))&&b[0]>4&&b[2]<w-4&&b[1]>(w>760?4:lk?170:118)&&b[3]<h-(lk?8:70)&&!(on&&b[0]<pr.right&&b[2]>pr.left&&b[1]<pr.bottom&&b[3]>pr.top)&&!(w>760&&b[2]>w-80&&mode!=='area'&&!lk);if(ok&&w>760&&b[1]<70&&!lk&&(b[2]>w-340||b[0]<330))ok=false;if(ok)for(const u of used)if(b[0]<u[2]+4&&b[2]>u[0]-4&&b[1]<u[3]+4&&b[3]>u[1]-4){ok=false;break}
  if(ok){used.push(b);q.e.style.transform=`translate(${Math.round(b[0])}px,${Math.round(b[1])}px)`}else q.e.style.display='none'}}


let step=0,tS=0,tHold=false,tEnd=0,tourToken=0;
const cut=(p,t,ms,p2,t2)=>fade(()=>{stopWalk();LK.ret=null;an=null;sel.n=0;setOpen(0);go('tower',{},1);tw=null;const fv=asp()<1?66:42;cam.fov=fv;cam.position.set(...p);C.target.set(...t);if(p2)fly(V(...p2),V(...t2),ms,null,fv)});
const TOUR=[
 ['Along the lake road','The tower stands across the park from the water.',8,()=>{setSlider(.3);cut([120,13,66],[10,20,0],8200,[66,8,46],[8,16,4])}],
 ['Through the gate','One controlled entry. A resident’s car is let in while you watch.',7,()=>cut([57,2.6,41],[36,5,18],7200,[47,3,25],[16,6,6])],
 ['Parking under the building','Covered bays, lit and marked, steps from the lobby.',7,()=>placeLook('parking')],
 ['The entrance lobby','Seating, a desk and four passenger lifts.',6,()=>placeLook('lobby')],
 ['Up to the ninth floor','',6,()=>ride(9)],
 ['From the lift to flat 904','Four homes to a floor, so few people pass your door.',44,()=>{const tk=tourToken;startWalk(9,'04',1).then(()=>walk.get('core')).then(()=>{if(!touring||tk!==tourToken)return;const a=walk.toW(362,1310),b=walk.toW(362,1000);Object.assign(walk.st,{x:a[0],z:a[1],yaw:Math.atan2(b[1]-a[1],b[0]-a[0]),pit:-.04});const P=[[362,1180],[362,1010],[371,975,371,900,0,'Through the front door.'],[371,905],[371,835,330,880,1.2],[372,790],[420,765],[455,700,540,700,.8,'35 feet of living and dining, end to end.'],[470,600],[505,545,560,470,.2,'An open kitchen, with its own utility behind.'],[575,480,600,415,1.6],[515,500],[430,490,465,300,.2,'And out to the lake.'],[448,462],[468,425,470,200,6]];walk.path(P);walk.st.path.slow=1.25;tS=performance.now()})}],
 ['The living room at night','Lights on, city settling.',7,()=>{const tk=tourToken;setSlider(1);startWalk(9,'04',1).then(()=>{if(!touring||tk!==tourToken)return;const a=walk.toW(462,800),b=walk.toW(468,480);Object.assign(walk.st,{x:a[0],z:a[1],yaw:Math.atan2(b[1]-a[1],b[0]-a[0]),pit:-.05});walk.path([[455,720],[462,640,468,430,4]]);walk.st.path.slow=.8;tS=performance.now()})}],
 ['The roof terrace','Pergola, seating and a table over the lake.',7,()=>{setSlider(.6);placeLook('terrace')}],
 ['Cheruvu Residences, after dark','56 homes. Pick a floor, or open the availability board.',9,()=>{setSlider(.95);cut([-128,30,58],[0,24,0],9000,[-96,38,78],[0,24,0])}]];

const homeK=()=>fit(.78), homePos=()=>{const k=homeK();return[-116*k,40+6*(k-1),36*k]};
let packed=false;
const settleLoads=()=>new Promise(ok=>{let n=0;const f=()=>{n=pending<=0?n+1:0;n>2?ok():setTimeout(f,60)};f()});
let pending=0;{const m=T.DefaultLoadingManager,a=m.itemStart,b=m.itemEnd;m.itemStart=u=>{pending++;a.call(m,u)};m.itemEnd=u=>{pending--;b.call(m,u)}}
let packing=null;const pack=()=>packing||(packing=(async()=>{await ready();const g=await walk.get(FLAT);walk.light(.5);walk.light(0);await settleLoads();try{R.compile(g.parent||g,cam,S)}catch{}packed=true})().catch(e=>{packing=null;console.error(e)}));
function ride(n){$('lift').classList.add('on');$('lt').textContent='Floor '+n;const t0=performance.now(),d=4300;const f=()=>{const k=Math.min(1,(performance.now()-t0)/d);$('lf').textContent=Math.round(n*ease(k))||'G';if(k<1&&touring)setTimeout(f,90);else $('ld').textContent='●'};$('ld').textContent='▲';f()}
function tour(i){const L=TOUR;tourToken++;if(!touring){touring=true;tHold=false;stopDay();$('tP').textContent='Pause';$('tour').classList.add('on')}
 if(i>=L.length)return endTour(); step=i;const s=L[i];$('tt').textContent=s[0];$('ts').textContent=s[1];$('tN').textContent=i===L.length-1?'Finish':'Next';$('lift').classList.remove('on');s[3]();tS=performance.now();tEnd=s[2]*1000+500}
function endTour(){if(!touring)return;tourToken++;touring=false;$('tour').classList.remove('on');$('lift').classList.remove('on');if(mode==='look')fade(()=>{stopWalk();LK.ret=null;cam.fov=38;cam.position.set(-110,44,40);go('homes')});else go('homes')}
$('tP').onclick=()=>{tHold=!tHold;$('tP').textContent=tHold?'Play':'Pause';if(!tHold)tS=performance.now()-tEnd*.4};$('tN').onclick=()=>tour(step+1);$('tX').onclick=endTour;


const ray=new T.Raycaster(), mp=new T.Vector2(); let hv=null, dn=null;
function hover(n,f){const k=n?n+'|'+(f||''):null;if(k===hv)return;hv=k;if(mode==='homes'||mode==='flat')return;boxes.forEach(b=>{const u=b.userData,on=!!n&&u.n===n,fl=mode==='floor'&&u.n===sel.n;b.visible=fl||(on&&mode==='tower');b.material=on&&u.f===f?HF:fl?SM[status(u.n,u.f)]:HB;low(b,mode==='floor')});dirty=2}
const tipOff=()=>{$('tip').style.display='none';hover();if(mode==='floor')paint()};
const pick=e=>{mp.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(mp,cam);return ray.intersectObjects(mode==='homes'?boxes.filter(b=>b.visible):mode==='floor'?boxes.filter(b=>b.userData.n===sel.n):boxes)[0]?.object.userData};
R.domElement.addEventListener('pointermove',e=>{if(mode==='look'){if(dn){const k=cam.fov/innerHeight;const ax=(e.clientX-dn.x)*k*.85,ay=(e.clientY-dn.y)*k*.7;if(LK.walk){walk.st.yaw-=ax/57.3;walk.st.pit=Math.max(-1.2,Math.min(1.2,walk.st.pit+ay/57.3));if(Math.hypot(e.clientX-dn.x0,e.clientY-dn.y0)>8&&!touring)walk.st.path=null}else{LK.yaw-=ax;LK.pit=Math.max(-55,Math.min(55,LK.pit+ay))}dn.x=e.clientX;dn.y=e.clientY;dirty=2}return}
 if(touring||!['tower','homes','floor'].includes(mode)||e.pointerType!=='mouse'||e.buttons||tw)return;const u=pick(e);R.domElement.style.cursor=u?'pointer':'';if(!u)return tipOff();hover(u.n,u.f);const t=$('tip');t.innerHTML=`<b>Flat ${no(u.n,u.f)}</b>${F[u.f].bed} bed, ${F[u.f].sft.toLocaleString('en-IN')} sq ft<br>${status(u.n,u.f)}. ${mode==='tower'?'Click to open floor '+u.n:'Click to open it'}`;t.style.display='block';t.style.left=Math.min(e.clientX+16,innerWidth-250)+'px';t.style.top=Math.min(e.clientY+14,innerHeight-110)+'px'});
R.domElement.addEventListener('pointerdown',e=>{dn={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY};R.domElement.focus({preventScroll:true});try{R.domElement.setPointerCapture(e.pointerId)}catch{}});addEventListener('pointercancel',()=>dn=null);
addEventListener('pointerup',e=>{const d=dn;dn=null;if(!d||touring||e.target!==R.domElement||Math.hypot(e.clientX-d.x0,e.clientY-d.y0)>6||tw)return;if(LK.walk){mp.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(mp,cam);const p=ray.ray.intersectPlane(new T.Plane(V(0,1,0),-base(walk.n)),V());if(p&&p.distanceTo(cam.position)<16)walk.goTo(...walk.toPx(p.x,p.z));return}if(mode==='tower'||mode==='homes'){const u=pick(e);u&&(mode==='homes'?go('flat',{n:u.n,f:u.f}):go('floor',{n:u.n}))}
 else if(mode==='floor'||mode==='flat'){mp.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(mp,cam);const p=ray.ray.intersectPlane(new T.Plane(V(0,1,0),-base(sel.n)),V());if(!p)return;if(meas)return measAt(p);if(tab==='fit'&&mode==='flat')return SELL.fitAt(p,sel.f,sel.n);const k=Object.keys(F).find(k=>{const b=F[k].box;return p.x>b[0]&&p.x<b[1]&&p.z>b[2]&&p.z<b[3]});if(k&&k!==sel.f)go('flat',{n:sel.n,f:k});else if(k&&mode==='flat'&&sel.r==null)go('floor',{n:sel.n});else if(k){const i=rooms.findIndex(r=>r.f===k&&r.r.some(q=>p.x>=Math.min(q[0],q[2])&&p.x<=Math.max(q[0],q[2])&&-p.z>=Math.min(q[1],q[3])&&-p.z<=Math.max(q[1],q[3])));if(i>=0)go('flat',{n:sel.n,f:k,r:i===sel.r?null:i})}}});
R.domElement.addEventListener('wheel',e=>{if(mode==='look'){cam.fov=Math.max(35,Math.min(90,cam.fov+e.deltaY*.03));dirty=2}},{passive:true});
const keyName=e=>e.code?.startsWith('Key')?e.code.slice(3).toLowerCase():e.code?.startsWith('Arrow')?e.code.toLowerCase():e.key.toLowerCase();
addEventListener('keydown',e=>{if(e.target.matches?.('textarea,select,[contenteditable]'))return;if(e.key==='Escape'&&!document.querySelector('dialog[open]')){if(touring)endTour();else if(mode==='look')leave();else if(meas)measure(false);else if(mode==='flat')go('floor',{n:sel.n});else go('tower')}if(LK.walk){const k=keyName(e);if(/^(w|a|s|d|q|e|shift|arrow.*)$/.test(k)&&!touring){walk.key[k]=1;e.preventDefault()}}else if(mode==='look'){const s={ArrowLeft:[-5,0],ArrowRight:[5,0],ArrowUp:[0,4],ArrowDown:[0,-4]}[e.key];if(s){LK.yaw+=s[0];LK.pit+=s[1];dirty=2}}});
addEventListener('keyup',e=>{if(walk)walk.key[keyName(e)]=0});addEventListener('blur',()=>{if(walk)for(const k in walk.key)walk.key[k]=0});
C.addEventListener('change',()=>{dirty=Math.max(dirty,2)});


function size(){R.setSize(innerWidth,innerHeight,false);view.size(innerWidth,innerHeight,R.getPixelRatio());cam.aspect=asp();off();cam.updateProjectionMatrix();dirty=3} addEventListener('resize',size); size();
let cull=null,last=0,lt=0,slow=0,lq=0,ld=0;
function frame(t){
 const dt=Math.min(.2,(t-lt)/1000||0);
 if(an){const k=Math.min(1,(t-an.s)/an.ms),e=an.a+(an.b-an.a)*ease(Math.max(0,k));setOpen(e);if(k===1){const f=an.fn;an=null;f&&f()}}
 if(tw){const k=Math.min(1,(t-tw.s)/tw.ms),e=touring?Math.max(0,k):ease(Math.max(0,k));cam.position.lerpVectors(tw.a,tw.b,e);C.target.lerpVectors(tw.c,tw.d,e);cam.fov=tw.f0+(tw.f1-tw.f0)*e;if(k===1){const f=tw.fn;tw=null;C.enabled=mode!=='look';f&&f()}dirty=2}
 if(touring){if(!tHold){const k=(t-tS)/tEnd;$('tb').style.width=Math.min(1,Math.max(0,k))*100+'%';if(k>=1)tour(step+1)}}
 if(playing&&t-ld>70){const d=(t-ld)/1000;ld=t;let v=curT+Math.min(.2,d)*.045;if(v>1){v=1;stopDay()}$('time').value=v*100;setTime(v)}else if(!playing)ld=t;
 if(LK.walk){walk.step(dt,cam);if(t-mT>70){mT=t;mini()}}else if(mode!=='look'){if(C.enabled){const lim=mode==='tower'||mode==='homes'?20:mode==='area'?70:mode==='amen'?9:6;C.minDistance+=(lim-C.minDistance)*.2;C.maxDistance=mode==='area'?620:mode==='tower'||mode==='homes'?420:340;C.target.x=T.MathUtils.clamp(C.target.x,-60,mode==='area'?240:70);C.target.z=T.MathUtils.clamp(C.target.z,-60,90);C.target.y=T.MathUtils.clamp(C.target.y,1,58);C.update();if(cam.position.y<1.7)cam.position.y=1.7;if(!sel.n&&cam.position.y<47&&mode!=='look'){const p=cam.position,x0=-28,x1=26.5,z0=-18.5,z1=22;if(p.y>4&&p.x>x0&&p.x<x1&&p.z>z0&&p.z<z1){const d=[p.x-x0,x1-p.x,p.z-z0,z1-p.z],i=d.indexOf(Math.min(...d));if(i===0)p.x=x0;else if(i===1)p.x=x1;else if(i===2)p.z=z0;else p.z=z1}}}else cam.lookAt(C.target)}else{const y=T.MathUtils.degToRad(LK.yaw),p=T.MathUtils.degToRad(LK.pit);cam.lookAt(cam.position.x+Math.cos(y)*Math.cos(p),cam.position.y+Math.sin(p),cam.position.z+Math.sin(y)*Math.cos(p))}
 if(t-last>(calm?1e9:phone?30:0))dirty=Math.max(dirty,1);
 if(dirty>0){if(t-last<200){slow=slow*.95+(t-last)*.05;if(slow>42&&lq<0&&t>9000){lq++;slow=20;R.setPixelRatio(Math.max(.8,R.getPixelRatio()*.75))}}
  last=t;lt=t;dirty--;{{const ft=t;uT.value=ft/1000;wN.offset.set(t*.000012,t*.000018);life&&life.update(calm?0:ft/1000,calm?0:dt);ext&&ext.step(ft/1000,dt);rain&&rain.step(ft/1000)}if(liftPins[0]&&t-lq0>220){lq0=t;liftPins[0].e.innerHTML='Lifts are at floors<small>'+life.lifts.map(l=>Math.round(l.fl)+(l.dir>0?'▲':l.dir<0?'▼':'')).join('  ')+'</small>'}}
  sky.position.copy(cam.position);const dist=cam.position.distanceTo(C.target);cam.near=mode==='look'?.06:Math.max(.3,dist*.02);cam.updateProjectionMatrix();
  SINK.value=LK.walk?.04:0;
  if(LK.walk)(cull??=makeCuller(S,phone)).step(cam,R.shadowMap.needsUpdate);else cull?.all();
  view.render(LK.walk?'walk':mode);
  cam.updateMatrixWorld();layPins();
  const d=cam.getWorldDirection(vv);$('needle').setAttribute('transform',`rotate(${T.MathUtils.radToDeg(-Math.atan2(d.x,-d.z))})`)}}
let lq0=0,mT=0;
// keep it smooth on an ordinary phone: drop resolution in small steps when frames run long, raise it again when there is room
let pr=Math.min(devicePixelRatio,phone?1.6:2),fA=16,fL=0,fN=0;const prMax=pr;
const tick=t=>{requestAnimationFrame(tick);const d=t-fL;fL=t;if(d<200)fA+=(d-fA)*.05;if(++fN%45===0&&!document.hidden){const n=fA>36?Math.max(.75,pr*.85):fA<19?Math.min(prMax,pr*1.08):pr;if(Math.abs(n-pr)>.03){pr=n;R.setPixelRatio(pr);dirty=3}}frame(t)};
// zoom 0 far .. 1 near, on the same limits as pinch and scroll
let zT=0,zR=0;
function zoomAt(v,live){const a=Math.max(C.minDistance,6),b=C.maxDistance>890?420:C.maxDistance,o=cam.position.clone().sub(C.target),d=o.length();if(v==null)return T.MathUtils.clamp(1-Math.log(d/a)/Math.log(b/a),0,1);tw=null;const to=a*Math.pow(b/a,1-v);if(live||calm){cam.position.copy(C.target).addScaledVector(o,to/d);dirty=3;return v}zT=to;if(!zR){const s=()=>{const q=cam.position.clone().sub(C.target),l=q.length(),n=l+(zT-l)*.22;cam.position.copy(C.target).addScaledVector(q,(Math.abs(n-zT)<.05?zT:n)/l);dirty=3;zR=Math.abs(n-zT)<.05||tw||mode==='look'?0:requestAnimationFrame(s)};zR=requestAnimationFrame(s)}return v}
const pxPerM=()=>innerHeight/(2*Math.tan(cam.fov*Math.PI/360)*cam.position.distanceTo(C.target));
window.demo={redraw:()=>{dirty=3},cull:()=>cull,furn:v=>setFurn(v),weather,wx:()=>WXN.k,sell:SELL,sales:v=>SELL.sales(v),hour:()=>hourOf(curT),zoom:zoomAt,pxPerM,filmAt:null,camera:()=>[cam.position.x,cam.position.y,cam.position.z,C.target.x,C.target.y,C.target.z,cam.fov],frame:t=>frame(t),ready:pack,owner:()=>ownerView($('own'),{NF,F,status,go}),enquire,info:()=>{R.info.autoReset=true;R.render(S,cam);return{tris:R.info.render.triangles,calls:R.info.render.calls,tex:R.info.memory.textures}},shootAt(p,t,f=45){tw=null;cam.clearViewOffset();cam.fov=f;cam.updateProjectionMatrix();C.enabled=false;cam.position.set(...p);C.target.set(...t);cam.lookAt(...t);document.body.classList.add('bare')},setOpen:e=>setOpen(e),sel,startWalk,walk:()=>walk,go,look,jumpRoom,tour,endTour,setSlider,setFurn,measure,measAt,compare,V,set tab(v){tab=v;panel()},set filt(v){filt=v;panel();paint()},life:()=>life,reel:()=>window.__reel?.counts,realism:()=>window.__realism?.counts,settle(ms=0){const n=performance.now()+ms;tw&&(tw.s=-1e9);an&&(an.s=-1e9);frame(n);frame(n+16);dirty=3;frame(n+32)}};
boot().catch(e=>{console.error(e);$('lp').textContent='The 3D model could not load ('+e.message+'). Check the connection and reload.'});
