// Reel techniques pass: named graphics methods, applied as a light layer over
// the restored Cheruvu scene. No interaction, routing, floor, flat or walk
// behaviour lives here.
import * as T from 'three';

const hash=(x,z,s=0)=>{const v=Math.sin(x*127.1+z*311.7+s*74.7)*43758.5453;return v-Math.floor(v)};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

function wrapMaterial(m,key,uniforms,vertexHead,fragmentHead,inject){
  if(!m||m.userData[key])return;m.userData[key]=true;
  const prev=m.onBeforeCompile,prevKey=m.customProgramCacheKey?.bind(m);
  m.onBeforeCompile=(s,r)=>{
    if(prev)prev(s,r);
    Object.assign(s.uniforms,uniforms);
    if(vertexHead&&!s.vertexShader.includes(vertexHead))s.vertexShader=vertexHead+'\n'+s.vertexShader;
    if(fragmentHead&&!s.fragmentShader.includes(fragmentHead))s.fragmentShader=fragmentHead+'\n'+s.fragmentShader;
    inject(s);
  };
  m.customProgramCacheKey=()=> (prevKey?prevKey():'base')+'|'+key;
  m.needsUpdate=true;
}

export function addReelTechniques({S,M,TM,U,uN,uT,phone,cam}){
  const group=new T.Group();group.name='reel-techniques';S.add(group);
  const uSun={value:new T.Vector3(0,1,0)},uRay={value:1},uShaft={value:0};

  // 1. Texture splatting: world-space masks blend grass, dry soil, worn
  // asphalt and pale dust over the existing photographic maps. This breaks
  // the repeated lawn/road tile without adding geometry or draw calls.
  const splatHead='varying vec3 vReelW;';
  const splatVertex='#include <project_vertex>\n{vec4 rw=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nrw=instanceMatrix*rw;\n#endif\nvReelW=(modelMatrix*rw).xyz;}';
  const splatFrag=`varying vec3 vReelW;
float reelHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float reelNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(reelHash(i),reelHash(i+vec2(1,0)),f.x),mix(reelHash(i+vec2(0,1)),reelHash(i+vec2(1,1)),f.x),f.y);}
float reelFbm(vec2 p){return reelNoise(p)*.55+reelNoise(p*2.13+7.1)*.30+reelNoise(p*4.31+13.7)*.15;}`;
  const splat=(m,kind)=>{
    wrapMaterial(m,'reelSplat'+kind,{},splatHead,splatFrag,s=>{
      if(!s.vertexShader.includes('vReelW'))s.vertexShader=s.vertexShader.replace('#include <project_vertex>',splatVertex);
      const code=kind==='grass'
        ?`{float a=reelFbm(vReelW.xz*.055),b=reelFbm(vReelW.xz*.42+19.);vec3 dry=vec3(.34,.31,.16),deep=vec3(.10,.22,.07),dust=vec3(.43,.36,.24);diffuseColor.rgb=mix(diffuseColor.rgb,deep,smoothstep(.58,.82,b)*.28);diffuseColor.rgb=mix(diffuseColor.rgb,dry,smoothstep(.62,.88,a)*.34);diffuseColor.rgb=mix(diffuseColor.rgb,dust,smoothstep(.76,.94,reelFbm(vReelW.xz*.11+31.))*.22);}`
        :kind==='asphalt'
        ?`{float a=reelFbm(vReelW.xz*.09+4.),b=reelFbm(vReelW.xz*.75+9.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.15,.14),smoothstep(.55,.85,a)*.30);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.48,.42,.34),smoothstep(.68,.92,b)*.18);diffuseColor.rgb*= .92+.16*reelNoise(vReelW.xz*2.7);}`
        :`{float a=reelFbm(vReelW.xz*.13+8.),b=reelFbm(vReelW.xz*.9+2.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.34,.25),smoothstep(.60,.88,a)*.24);diffuseColor.rgb*= .94+.12*b;}`;
      s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+code);
    });
  };
  splat(M.grass,'grass');splat(M.asphalt,'asphalt');splat(M.paver,'paver');splat(M.soil,'soil');

  // 2. Interior mapping: tower glass gets a view-dependent room cell behind
  // the pane. The back wall, side wall, ceiling, floor, curtain edge and a
  // dark furniture silhouette shift with the eye, instead of a flat tint.
  if(TM?.glass){
    wrapMaterial(TM.glass,'reelInterior',{uReelN:uN},splatHead,splatFrag+'uniform float uReelN;',s=>{
      if(!s.vertexShader.includes('vReelW'))s.vertexShader=s.vertexShader.replace('#include <project_vertex>',splatVertex);
      const code=`{
        vec3 V=normalize(cameraPosition-vReelW);
        float side=abs(V.x)>abs(V.z)?sign(V.x):sign(V.z);
        vec2 cell=vec2(abs(V.x)>abs(V.z)?vReelW.z:vReelW.x,vReelW.y);
        vec2 room=vec2(fract(cell.x/3.15),fract((cell.y-4.)/3.15));
        float seed=reelHash(floor(vec2(cell.x/3.15,(cell.y-4.)/3.15))+side*17.);
        vec2 par=vec2((abs(V.x)>abs(V.z)?V.z:V.x),V.y)*.16;
        vec2 back=room+par;
        float wall=smoothstep(.03,.10,back.x)*smoothstep(.97,.90,back.x)*smoothstep(.05,.16,back.y)*smoothstep(.96,.86,back.y);
        float ceil=smoothstep(.78,.98,room.y),floorBand=smoothstep(.22,.02,room.y);
        float curtain=smoothstep(.16,.03,abs(room.x-(seed<.5?.12:.88)));
        float sofa=smoothstep(.18,.24,back.y)*smoothstep(.48,.40,back.y)*smoothstep(.18,.30,back.x)*smoothstep(.82,.68,back.x)*step(.25,seed);
        float art=smoothstep(.38,.43,back.x)*smoothstep(.66,.60,back.x)*smoothstep(.52,.58,back.y)*smoothstep(.82,.76,back.y)*step(.55,seed);
        vec3 roomCol=mix(vec3(.55,.48,.38),vec3(.82,.72,.56),seed);
        roomCol=mix(roomCol,vec3(.92,.88,.78),ceil*.55);
        roomCol=mix(roomCol,vec3(.34,.25,.18),floorBand*.65);
        roomCol=mix(roomCol,vec3(.88,.80,.66),curtain*.55);
        roomCol=mix(roomCol,vec3(.20,.18,.16),sofa*.72);
        roomCol=mix(roomCol,vec3(.36,.42,.38),art*.65);
        float lit=step(.30,seed);
        float camD=distance(cameraPosition,vReelW);
        float nearFade=smoothstep(2.2,15.,camD);
        float strength=wall*nearFade*(.16+.34*min(uReelN,1.)*lit+.08*(1.-min(uReelN,1.)));
        outgoingLight=mix(outgoingLight,roomCol*(.62+1.35*min(uReelN,1.)*lit),clamp(strength,0.,.46));
        diffuseColor.a=mix(.03,max(diffuseColor.a,wall*(.13+.20*min(uReelN,1.)*lit)+curtain*.05),nearFade);
      }`;
      s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',code+'\n#include <opaque_fragment>');
    });
    TM.glass.envMapIntensity=2.05;TM.glass.roughness=.025;TM.glass.opacity=.11;
  }

  // 3. Image-based lighting emphasis: the PMREM sky environment already
  // feeds the scene. Give reflective architectural materials a stronger,
  // differentiated response and rough materials a restrained one.
  for(const [m,i,r] of [[M.glass,2.8,.025],[M.rail,2.1,.035],[M.marble,1.9,.055],[M.mirror,2.4,.025],[M.steel,1.9,.18],[M.brass,1.8,.24],[M.water,1.45,.045],[TM?.marble,1.75,.06]]){
    if(m){m.envMapIntensity=i;if(r!=null)m.roughness=r}
  }
  if(S.environmentIntensity!==undefined)S.environmentIntensity=1.08;

  // Removed on 1 January 2027: haze rings, a random block city with cone trees, and light-shaft sheets.
  // They drew flat grey slabs on the skyline and upright bars at dawn. The mapped city in ext.js fills that ground.
  return {group,counts:{}};
}
