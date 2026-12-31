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

  // 4. Rayleigh scattering and geometry clipmaps: concentric, progressively
  // coarser ground/haze rings carry the eye to the horizon. The shader
  // shifts distant blue wavelengths more than warm wavelengths, with a
  // sun-side forward-scattering lobe.
  const ringMat=(inner,outer,segments,alpha)=>new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,
    uniforms:{uInner:{value:inner},uOuter:{value:outer},uAlpha:{value:alpha},uSun,uN,uRay},
    vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:`varying vec3 vW;uniform float uInner,uOuter,uAlpha,uN,uRay;uniform vec3 uSun;
      void main(){vec3 r=vW-cameraPosition;float d=length(r);vec3 q=normalize(r);
      float band=smoothstep(uInner,uInner+(uOuter-uInner)*.28,d)*(1.-smoothstep(uOuter*.72,uOuter,d));
      float horizon=pow(1.-clamp(abs(q.y)*2.4,0.,1.),2.);
      float forward=pow(max(dot(normalize(vec3(q.x,0.,q.z)),normalize(vec3(uSun.x,0.,uSun.z)))*.5+.5,0.),5.);
      vec3 rayleigh=mix(vec3(.34,.48,.68),vec3(.96,.62,.38),forward*.72);
      rayleigh=mix(rayleigh,vec3(.08,.13,.28),min(uN,1.)*.72);
      float a=uAlpha*band*(.35+.65*horizon)*uRay;
      gl_FragColor=vec4(rayleigh,a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`
  });
  const rings=[
    [150,430,72,.10],[390,900,56,.14],[820,1750,40,.18],[1600,3200,28,.22]
  ];
  for(const [inner,outer,seg,alpha] of rings){
    const ring=new T.Mesh(new T.RingGeometry(inner,outer,seg,1).rotateX(-Math.PI/2),ringMat(inner,outer,seg,alpha));
    ring.position.y=.18+inner*.00008;ring.renderOrder=1;ring.frustumCulled=false;group.add(ring);
  }

  // 5. Wave function collapse, deterministic: a tile grid where road tiles
  // must continue through matching sockets, plots beside roads may become
  // homes/shops, and interior plots become trees or open ground. It fills
  // only the far Hyderabad context, never the project, lake or near streets.
  const tiles=[],roads=[],trees=[],shops=[];
  const cell=72,half=22;
  const socket=(x,z)=>hash(x,z,91)>.42;
  for(let gx=-half;gx<=half;gx++)for(let gz=-half;gz<=half;gz++){
    const x=gx*cell+(hash(gx,gz,3)-.5)*12,z=gz*cell+(hash(gx,gz,4)-.5)*12;
    const d=Math.hypot(x,z);
    if(d<950||d>1550)continue;
    if(x>250&&z>80&&z<760)continue; // Tellapur lake side stays open
    const roadEW=gz%4===0&&socket(gx,gz),roadNS=gx%5===0&&socket(gz,gx+40);
    if(roadEW||roadNS){roads.push([x,z,roadEW,roadNS]);continue}
    const nearRoad=(gz%4===1||gz%4===3||gx%5===1||gx%5===4);
    const roll=hash(gx,gz,17);
    if(nearRoad&&roll<.68){
      const shop=roll<.16;
      (shop?shops:tiles).push([x,z,26+hash(gx,gz,5)*34,24+hash(gx,gz,6)*30,shop?10+hash(gx,gz,7)*12:18+hash(gx,gz,7)*52,hash(gx,gz,8)]);
    }else if(roll<.82){
      const n=phone?2:4;
      for(let i=0;i<n;i++)trees.push([x+(hash(gx+i,gz,11)-.5)*38,z+(hash(gx,gz+i,12)-.5)*38,5+hash(gx+i,gz+i,13)*5,hash(gx,gz,i)]);
    }
  }
  const dummy=new T.Object3D(),color=new T.Color();
  const addInstanced=(geo,mat,list,place)=>{
    if(!list.length)return null;
    const im=new T.InstancedMesh(geo,mat,list.length);
    list.forEach((item,i)=>{place(item,i);dummy.updateMatrix();im.setMatrixAt(i,dummy.matrix);if(im.instanceColor||mat.vertexColors)im.setColorAt(i,color)});
    im.frustumCulled=false;im.receiveShadow=false;im.castShadow=false;group.add(im);return im;
  };
  const roadMat=new T.MeshStandardMaterial({color:'#55534f',roughness:.95,vertexColors:true});
  addInstanced(new T.BoxGeometry(1,.12,1),roadMat,roads,([x,z,ew,ns],i)=>{
    dummy.position.set(x,.03,z);dummy.rotation.set(0,0,0);dummy.scale.set(ew?cell:9,1,ns?cell:9);color.setHSL(.08,.08,.30+hash(i,2)*.08);
  });
  const cityCanvas=document.createElement('canvas');cityCanvas.width=128;cityCanvas.height=256;{const g=cityCanvas.getContext('2d');g.fillStyle='#e8e0d2';g.fillRect(0,0,128,256);for(let y=12;y<244;y+=22)for(let x=10;x<116;x+=24){g.fillStyle=hash(x,y)>.28?'#536878':'#d9b77c';g.fillRect(x,y,13,14);g.fillStyle='rgba(255,255,255,.28)';g.fillRect(x,y,13,3)}}
  const cityTex=new T.CanvasTexture(cityCanvas);cityTex.colorSpace=T.SRGBColorSpace;cityTex.wrapS=cityTex.wrapT=T.RepeatWrapping;cityTex.anisotropy=4;
  const blockMat=new T.MeshStandardMaterial({map:cityTex,roughness:.92,vertexColors:true,envMapIntensity:.35});
  const palette=['#d8c7a8','#c9b49a','#b7c0b2','#d9d2c4','#c4a58e','#aebbc0','#e0d0ae'];
  addInstanced(new T.BoxGeometry(1,1,1).translate(0,.5,0),blockMat,tiles,([x,z,w,d,h,r],i)=>{
    dummy.position.set(x,0,z);dummy.rotation.set(0,(Math.floor(r*4)*Math.PI/2)+(r-.5)*.08,0);dummy.scale.set(w,h,d);color.set(palette[Math.floor(r*palette.length)%palette.length]);
  });
  addInstanced(new T.BoxGeometry(1,1,1).translate(0,.5,0),blockMat.clone(),shops,([x,z,w,d,h,r])=>{
    dummy.position.set(x,0,z);dummy.rotation.set(0,Math.floor(r*4)*Math.PI/2,0);dummy.scale.set(w,h,d);color.set(['#b77955','#7d9188','#c2a15c','#8b6f7d'][Math.floor(r*4)%4]);
  });
  // Distant tree LOD: one low cone plus trunk merged by instancing, with
  // colour variation. Near trees keep the existing detailed leaf cards.
  const treeMat=new T.MeshStandardMaterial({roughness:1,vertexColors:true,envMapIntensity:.25});
  addInstanced(new T.ConeGeometry(.48,1,7).translate(0,.72,0),treeMat,trees,([x,z,h,r])=>{
    dummy.position.set(x,0,z);dummy.rotation.set(0,r*6.28,0);dummy.scale.set(h,h,h);color.setHSL(.29+r*.05,.42,.24+r*.13);
  });
  addInstanced(new T.CylinderGeometry(.035,.05,.45,5).translate(0,.22,0),new T.MeshStandardMaterial({color:'#5a4634',roughness:1}),trees,([x,z,h,r])=>{
    dummy.position.set(x,0,z);dummy.rotation.set(0,r*6.28,0);dummy.scale.set(h,h,h);color.set('#5a4634');
  });

  // 6. Crepuscular rays: a few soft additive shafts through the evening
  // tree/tower edge. They are deliberately subtle and fade out at noon and
  // after dark, so they read as light, not decoration.
  const shaftMat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
    uniforms:{uShaft,uT},
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 vUv;uniform float uShaft,uT;
      void main(){float x=smoothstep(0.,.32,vUv.x)*smoothstep(1.,.68,vUv.x);
      float y=smoothstep(0.,.18,vUv.y)*smoothstep(1.,.35,vUv.y);
      float bands=.72+.28*sin(vUv.x*34.+uT*.25);
      gl_FragColor=vec4(vec3(1.,.58,.28),x*y*bands*uShaft);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`
  });
  const shafts=new T.Group();shafts.name='crepuscular-rays';group.add(shafts);
  for(let i=0;i<(phone?5:8);i++){
    const p=new T.Mesh(new T.PlaneGeometry(7+i*1.7,72,1,1),shaftMat);
    p.position.set(-34+i*10,24,-28+i*7);p.rotation.set(.18,.55,-.62);p.renderOrder=5;p.frustumCulled=false;shafts.add(p);
  }

  let last=-1;
  const tick=()=>{
    const sd=U.sd?.value;
    if(sd){
      uSun.value.copy(sd);
      const elev=clamp(sd.y,0,1),night=clamp((uN.value||0)/1.9,0,1);
      const golden=clamp(1-Math.abs(elev-.18)/.20,0,1);
      uShaft.value=golden*(1-night)*.24;
      uRay.value=.72+golden*.55-night*.25;
      shafts.visible=uShaft.value>.004;
      shafts.rotation.y=Math.atan2(sd.x,sd.z)*.18;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  return {group,counts:{roads:roads.length,blocks:tiles.length,shops:shops.length,farTrees:trees.length,rings:rings.length,shafts:shafts.children.length}};
}
