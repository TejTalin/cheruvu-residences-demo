// Exterior realism layer. Interaction, routing, floor/flat selection, walk
// and minimap stay in app.js/walk.js. This module only improves materials,
// facade depth, organised ground props and opposite-flat visibility.
import * as T from 'three';

const hash=(a,b,c=0)=>{const v=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return v-Math.floor(v)};
const dummy=new T.Object3D(), col=new T.Color();

function wrap(m,key,uniforms,inject){
  if(!m||m.userData[key])return;m.userData[key]=true;
  const prev=m.onBeforeCompile,prevKey=m.customProgramCacheKey?.bind(m);
  m.onBeforeCompile=(s,r)=>{
    if(prev)prev(s,r);
    Object.assign(s.uniforms,uniforms);
    if(!s.vertexShader.includes('vPerfectW')){
      s.vertexShader='varying vec3 vPerfectW;varying vec3 vPerfectN;\n'+s.vertexShader.replace('#include <project_vertex>',
      `#include <project_vertex>
       {vec4 pw=vec4(transformed,1.);
       #ifdef USE_INSTANCING
       pw=instanceMatrix*pw;
       #endif
       vPerfectW=(modelMatrix*pw).xyz;vec3 pn=normal;\n       #ifdef USE_INSTANCING\n       pn=mat3(instanceMatrix)*pn;\n       #endif\n       vPerfectN=normalize(mat3(modelMatrix)*pn);}`);
    }
    if(!s.fragmentShader.includes('vPerfectW'))s.fragmentShader='varying vec3 vPerfectW;varying vec3 vPerfectN;\n'+s.fragmentShader;
    inject(s);
  };
  m.customProgramCacheKey=()=>(prevKey?prevKey():'base')+'|'+key;
  m.needsUpdate=true;
}

function instanced(group,geo,mat,list,place,shadow=true){
  if(!list.length)return null;
  const im=new T.InstancedMesh(geo,mat,list.length);
  list.forEach((item,i)=>{place(item,i);dummy.updateMatrix();im.setMatrixAt(i,dummy.matrix);if(mat.vertexColors)im.setColorAt(i,col)});
  im.castShadow=shadow;im.receiveShadow=true;im.frustumCulled=false;group.add(im);return im;
}

function canvasTexture(draw,w=256,h=256){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=T.RepeatWrapping;return t;
}

export function addRealism({S,M,TM,GL,uN,uT,phone,trees,redraw}){
  const group=new T.Group();group.name='exterior-realism';S.add(group);
  const counts={};

  // Opposite-flat fix: while walking one flat, hide only that flat's tower
  // shell by world-space box. The rest of the same floor stays visible, so
  // looking through a window shows the opposite facade, curtains and rooms
  // instead of the whole floor being scaled away.
  const uHide={value:new T.Vector4(0,0,0,0)}; // x0,x1,z0,z1
  const uHideY={value:new T.Vector2(-100,-100)};
  // Sit-out and balcony are outdoor rooms: their slab, rail, glass and
  // ceiling must stay rendered while walking, so keep zones exempt them
  // from the hide box. Lobby, corridor and core sit outside every flat
  // box, so they are never hidden.
  const uKeep={value:[new T.Vector4(0,0,0,0),new T.Vector4(0,0,0,0),new T.Vector4(0,0,0,0),new T.Vector4(0,0,0,0)]};
  const hideCode=`{bool inFlat=vPerfectW.x>uHide.x&&vPerfectW.x<uHide.y&&vPerfectW.z>uHide.z&&vPerfectW.z<uHide.w&&vPerfectW.y>uHideY.x&&vPerfectW.y<uHideY.y;bool keep=false;for(int i=0;i<4;i++){vec4 k=uKeep[i];if(k.y>k.x&&vPerfectW.x>k.x&&vPerfectW.x<k.y&&vPerfectW.z>k.z&&vPerfectW.z<k.w)keep=true;}if(inFlat&&!keep)discard;}`;
  const mats=new Set([...Object.values(M||{}),...Object.values(TM||{})].filter(m=>m&&m.isMeshStandardMaterial));
  for(const m of mats){
    wrap(m,'perfectHide',{uHide,uHideY,uKeep},s=>{
      s.fragmentShader=s.fragmentShader
        .replace('#include <map_fragment>','#include <map_fragment>\n'+hideCode)
        .replace('void main() {','uniform vec4 uHide;uniform vec2 uHideY;uniform vec4 uKeep[4];\nvoid main() {');
    });
  }
  const setWalkFlat=(box,y0,y1,keeps=[])=>{
    if(box){uHide.value.set(box[0]-.08,box[1]+.08,box[2]-.08,box[3]+.08);uHideY.value.set(y0-.08,y1+.08)}
    else{uHide.value.set(0,0,0,0);uHideY.value.set(-100,-100)}
    uKeep.value.forEach((k,i)=>{const q=keeps[i];if(q)k.set(q[0]-.18,q[1]+.18,q[2]-.18,q[3]+.18);else k.set(0,0,0,0)});
    redraw&&redraw(3);
  };

  // Facade material depth: panel grooves, slab shadow, rain streaks and
  // per-bay tonal variation on vertical exterior surfaces. Soft, not sharp.
  const facadeCode=`{
    vec3 pn=normalize(vPerfectN);
    float vert=1.-smoothstep(.35,.65,abs(pn.y));
    float towerBand=smoothstep(3.6,4.4,vPerfectW.y)*step(abs(vPerfectW.x),31.)*step(abs(vPerfectW.z),27.);
    float fy=fract((vPerfectW.y-4.)/3.15);
    float slab=(1.-smoothstep(.015,.075,min(fy,1.-fy)))*vert*towerBand;
    float bay=abs(pn.x)>.5?vPerfectW.z:vPerfectW.x;
    float groove=(1.-smoothstep(.008,.045,abs(fract(bay/3.15+.5)-.5)*3.15))*vert*towerBand;
    float tone=.92+.13*fract(sin(dot(floor(vec2(bay/3.15,(vPerfectW.y-4.)/3.15)),vec2(12.99,78.23)))*43758.5);
    float streak=smoothstep(.72,.96,fract(sin(floor(bay*2.7)*12.9)*43758.5))*smoothstep(.15,.9,fy)*vert*towerBand;
    diffuseColor.rgb*=mix(1.,tone,towerBand*.55);
    diffuseColor.rgb*=1.-slab*.10-groove*.05-streak*.05;
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.04,.98,.90),towerBand*.35);
  }`;
  for(const k of ['plaster','plaster2','clad','concrete','trim','cap','stone']){
    if(M[k])wrap(M[k],'perfectFacade',{},s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+facadeCode);
    });
    if(TM[k]&&TM[k]!==M[k])wrap(TM[k],'perfectFacade',{},s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+facadeCode);
    });
  }
  for(const [m,r,e] of [[M.plaster,.88,.42],[M.plaster2,.9,.38],[M.clad,.62,.75],[M.trim,.5,.7],[M.frame,.38,1.1],[M.rail,.035,2.0],[M.glass,.025,2.2],[TM.glass,.025,2.0]]){
    if(m){m.roughness=r;m.envMapIntensity=e}
  }
  if(TM.glass){TM.glass.opacity=.11;TM.glass.depthWrite=false}
  if(M.glass){M.glass.opacity=.20;M.glass.depthWrite=false}
  if(M.rail){M.rail.opacity=.20;M.rail.depthWrite=false}

  // No slab reveal geometry: full perimeter strips extended past the
  // tower footprint and read as a wireframe cage from tower, gate and
  // lake cameras. The softened facade shader above carries the slab
  // shadow line on the wall itself instead.
  counts.slabReveals=0;

  // AC outdoor units with grille texture, placed on balcony edges in a
  // deterministic lived-in pattern. Not every flat, not random clutter.
  const acTex=canvasTexture((g,w,h)=>{
    g.fillStyle='#e8e4da';g.fillRect(0,0,w,h);g.strokeStyle='#8b8d89';g.lineWidth=5;g.strokeRect(8,8,w-16,h-16);
    g.strokeStyle='#7d8380';g.lineWidth=3;
    for(let y=34;y<h-24;y+=18){g.beginPath();g.moveTo(24,y);g.lineTo(w-24,y);g.stroke()}
    g.strokeStyle='#9aa09c';g.lineWidth=3;g.beginPath();g.arc(w/2,h/2,42,0,7);g.stroke();g.beginPath();g.arc(w/2,h/2,18,0,7);g.stroke();
  });
  const acMat=new T.MeshStandardMaterial({map:acTex,emissive:'#8f8a80',emissiveMap:acTex,emissiveIntensity:.10,roughness:.62,envMapIntensity:.55});
  const acs=[];
  for(let f=2;f<=14;f++){
    const y=4+(f-1)*3.15+.62;
    for(const z of [-12,-4,5,14])if(hash(f,z,1)>.42)acs.push([25.95,y,z,Math.PI/2]);
    for(const z of [-10,0,10])if(hash(f,z,2)>.55)acs.push([-25.85,y,z,-Math.PI/2]);
    for(const x of [-17,-6,7,18])if(hash(f,x,3)>.58)acs.push([x,y,-17.9,Math.PI]);
    for(const x of [-15,0,15])if(hash(f,x,4)>.66)acs.push([x,y,21.1,0]);
  }
  instanced(group,new T.BoxGeometry(.82,.58,.26),acMat,acs,([x,y,z,r])=>{dummy.position.set(x,y,z);dummy.rotation.set(0,r,0);dummy.scale.set(1,1,1)},false);
  counts.acUnits=acs.length;

  // Balcony planters: terracotta troughs plus layered green crowns. Kept on
  // slab edges so they read as residents' plants, not decoration in air.
  const troughMat=new T.MeshStandardMaterial({color:'#9a5b3d',roughness:.9});
  const crownMat=new T.MeshStandardMaterial({roughness:.95,envMapIntensity:.55,emissive:'#2e4a22',emissiveIntensity:.3});
  const troughs=[],crowns=[];
  for(let f=2;f<=14;f++){
    const y=4+(f-1)*3.15+.28;
    for(const z of [-13,-5,4,13])if(hash(f,z,8)>.38){troughs.push([25.72,y,z,Math.PI/2]);crowns.push([25.78,y+.34,z,hash(f,z,9)])}
    for(const z of [-9,2,12])if(hash(f,z,10)>.48){troughs.push([-25.62,y,z,-Math.PI/2]);crowns.push([-25.68,y+.34,z,hash(f,z,11)])}
    for(const x of [-18,-7,6,17])if(hash(f,x,12)>.52){troughs.push([x,y,-17.55,0]);crowns.push([x,y+.34,-17.62,hash(f,x,13)])}
  }
  instanced(group,new T.BoxGeometry(1.25,.30,.34),troughMat,troughs,([x,y,z,r])=>{dummy.position.set(x,y,z);dummy.rotation.set(0,r,0);dummy.scale.set(1,1,1)},false);
  const crownGeo=new T.IcosahedronGeometry(.34,2);crownGeo.scale(1.2,.68,.75);
  instanced(group,crownGeo,crownMat,crowns,([x,y,z,r],i)=>{dummy.position.set(x,y,z);dummy.rotation.set(0,r*6.28,0);const s=.85+r*.45;dummy.scale.set(s,s,s);col.setHSL(.27+r*.05,.46,.34+r*.13)},false);
  counts.balconyPlanters=troughs.length;

  // Organised ground detail: driveway dashes, zebra crossing, kerb stones,
  // visitor parking lines and speed breaker. Coordinates follow gate,
  // visitor parking, garden court and lobby drop-off.
  const paintMat=new T.MeshStandardMaterial({color:'#cfc6b2',roughness:.9,transparent:true,opacity:.55,polygonOffset:true,polygonOffsetFactor:-2});
  // Ground paint in the site model is saturated yellow and reads toy
  // like at the gate. Desaturate line paint near ground level only.
  for(const k of ['line','mustard','cane','warm'])if(M[k])wrap(M[k],'perfectRoad',{},sh=>{
    sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{float gnd=1.-smoothstep(.25,.6,vPerfectW.y);float lum=dot(diffuseColor.rgb,vec3(.299,.587,.114));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(lum)*vec3(.94,.92,.88),gnd*.85);}');
  });
  const dashGeo=new T.BoxGeometry(1.7,.025,.16);
  const path=[[40,25],[34,21],[28,16],[23,9],[19,3],[17,-1]];
  const dashes=[];
  for(let i=0;i<path.length-1;i++){
    const [x1,z1]=path[i],[x2,z2]=path[i+1],len=Math.hypot(x2-x1,z2-z1),ang=Math.atan2(-(z2-z1),x2-x1);
    for(let d=1.2;d<len;d+=3.2)dashes.push([x1+(x2-x1)*d/len,.075,z1+(z2-z1)*d/len,ang]);
  }
  instanced(group,dashGeo,paintMat,dashes,([x,y,z,r])=>{dummy.position.set(x,y,z);dummy.rotation.set(0,r,0);dummy.scale.set(1,1,1)},false);
  const zebra=[];for(let i=0;i<6;i++)zebra.push([38.5,.08,18.4+i*.92,0]);
  instanced(group,new T.BoxGeometry(2.7,.025,.38),paintMat,zebra,([x,y,z,r])=>{dummy.position.set(x,y,z);dummy.rotation.set(0,r,0);dummy.scale.set(1,1,1)},false);
  const kerbs=[];
  for(let i=1;i<path.length-1;i++){ // no kerb lines across the gate apron: they converged on the cabin and read as sticks
    const [x1,z1]=path[i],[x2,z2]=path[i+1],len=Math.hypot(x2-x1,z2-z1),ang=Math.atan2(-(z2-z1),x2-x1),nx=-(z2-z1)/len,nz=(x2-x1)/len;
    for(let d=.6;d<len;d+=1.25)for(const side of [-3.4,3.4])kerbs.push([x1+(x2-x1)*d/len+nx*side,.14,z1+(z2-z1)*d/len+nz*side,ang,Math.floor(d/1.25)%2]);
  }
  const kerbMat=new T.MeshStandardMaterial({roughness:.9}); // instance colour only: vertexColors with no colour attribute rendered kerbs black
  instanced(group,new T.BoxGeometry(.92,.05,.15),kerbMat,kerbs,([x,y,z,r,k])=>{dummy.position.set(x,y,z);dummy.rotation.set(0,r,0);dummy.scale.set(1,1,1);col.set(k?'#7d7a72':'#8a867c')},false);
  const bayLines=[];
  for(let i=0;i<7;i++)bayLines.push([19.5+i*1.55,.08,16.8,Math.PI/2]);
  bayLines.push([24.15,.08,14.2,0],[24.15,.08,19.4,0]);
  instanced(group,new T.BoxGeometry(5.2,.025,.13),paintMat,bayLines,([x,y,z,r])=>{dummy.position.set(x,y,z);dummy.rotation.set(0,r,0);dummy.scale.set(1,1,1)},false);
  const breaker=[];for(let i=0;i<7;i++)breaker.push([31.5,.13,13.2+i*.72,.62,i%2]);
  instanced(group,new T.BoxGeometry(.58,.12,.52),kerbMat,breaker,([x,y,z,r,k])=>{dummy.position.set(x,y,z);dummy.rotation.set(0,r,0);dummy.scale.set(1,1,1);col.set(k?'#55524c':'#a79b82')},false);
  counts.roadMarkings=dashes.length+zebra.length+kerbs.length+bayLines.length+breaker.length;

  // Mulch rings under near trees, organised and quiet.
  const nearTrees=[...(trees?.near||[]),...(trees?.far||[])].filter(t=>Math.hypot(t[0],t[1])<105).slice(0,phone?26:44);
  const mulchMat=new T.MeshStandardMaterial({color:'#4b3826',roughness:1,polygonOffset:true,polygonOffsetFactor:-1});
  instanced(group,new T.CircleGeometry(1,24).rotateX(-Math.PI/2),mulchMat,nearTrees,t=>{
    dummy.position.set(t[0],.045,-t[1]);dummy.rotation.set(0,0,0);const s=1.15+hash(t[0],t[1])*.7;dummy.scale.set(s,1,s);
  },false);
  counts.treeMulch=nearTrees.length;

  // Cars: clearer paint, glassy response, warm lamps after dark.
  for(const k of ['carA','carB','carC','carD'])if(M[k]){M[k].roughness=.16;M[k].metalness=.62;M[k].envMapIntensity=2.25}
  if(M.tyre){M.tyre.roughness=.96;M.tyre.envMapIntensity=.25}
  if(M.head){M.head.emissive=new T.Color('#fff2cf');M.head.emissiveIntensity=0}
  if(M.tail){M.tail.emissive=new T.Color('#ff2a1e');M.tail.emissiveIntensity=0}

  // Only GLB reuse requested: potted plants and standing lamps from the flat
  // proof, optimised into props/plants-lamp.glb. No whole flat, no other
  // imported furniture or unrelated assets.
  const lampLights=[];
  // Organised in pairs only: hero Plant01 at gate and lobby, lighter
  // Plant02 pairs at driveway, garden court and visitor parking.
  const plantSpots=[
    ['Plant01',32.8,19.2,1.12,.4],['Plant01',36.4,25.6,1.12,2.4],
    ['Plant01',17.2,-5.4,1.02,2.2],['Plant01',21.0,-5.4,1.02,.7],
    ['Plant02',29.6,22.8,.9,1.1],['Plant02',27.8,19.8,.9,2.8],
    ['Plant02',13.8,3.8,.92,.2],['Plant02',21.4,2.6,.92,1.7],
    ['Plant02',20.8,10.6,.88,.8],['Plant02',26.8,12.4,.88,1.4]
  ];
  const lampSpots=[[35.2,27.8,.2],[29.2,18.6,1.2],[22.8,6.8,2.1],[18.8,-4.6,.6],[12.6,12.8,1.6],[20.4,15.4,2.7]];
  counts.plants=0;counts.standingLamps=0;
  if(GL){
    // GLB is split into parts for upload limits; reassemble then parse.
    (async()=>{const parts=await Promise.all(Array.from({length:20},(_,i)=>fetch('props/plants-lamp.part.'+String(i).padStart(2,'0')).then(r=>{if(!r.ok)throw Error('part '+i);return r.arrayBuffer()})));
      const buf=new Uint8Array(parts.reduce((a,b)=>a+b.byteLength,0));let off=0;for(const b of parts){buf.set(new Uint8Array(b),off);off+=b.byteLength}
      return GL.parseAsync(buf.buffer,'')})().then(g=>{
      const byName={};g.scene.traverse(o=>{if(o.name)byName[o.name]=o});
      const place=(name,x,z,s,r)=>{
        const src=byName[name];if(!src)return;
        // GLB nodes carry baked offsets (lamp +4m, Plant01 -2m), so
        // centre each clone on its own footprint before placing it.
        // Without this the lamps land metres from their spots, rotated
        // around the spot, and read as black diagonal sticks.
        const o=src.clone(true);
        const bb=new T.Box3().setFromObject(o),ctr=bb.getCenter(new T.Vector3());
        o.position.set(-ctr.x,-bb.min.y,-ctr.z);
        const holder=new T.Group();holder.add(o);
        holder.position.set(x,0,z);holder.rotation.y=r;holder.scale.setScalar(s);
        holder.traverse(m=>{if(m.isMesh){m.castShadow=!phone;m.receiveShadow=true;m.frustumCulled=true;
          if(name==='StandingLamp'&&m.material){m.material=m.material.clone();
            if(m.material.name==='LampBrass'){m.material.color.set('#8a6a3f');m.material.metalness=.35;m.material.roughness=.45}
            if(m.material.name==='LampShade'){m.material.color.set('#f0e2c4');m.material.emissive=new T.Color('#ffdfae');m.material.emissiveIntensity=.18}}}});
        group.add(holder);return holder;
      };
      const placed=[...plantSpots.map(p=>place(...p)),...lampSpots.map(([x,z,r])=>place('StandingLamp',x,z,1.0,r))].filter(Boolean);
      counts.plants=placed.length-lampSpots.filter(([x,z])=>byName.StandingLamp).length;counts.standingLamps=byName.StandingLamp?lampSpots.length:0;
      // fade in so the GLB props do not pop
      const fadeMats=new Set();placed.forEach(o=>o.traverse(m=>{if(m.isMesh&&m.material&&!m.material.userData.fadeClone){m.material=m.material.clone();m.material.userData.fadeClone=true;m.material.transparent=true;m.material.opacity=0;fadeMats.add(m.material)}}));
      let fadeT=0;const fadeTick=()=>{fadeT=Math.min(1,fadeT+.05);fadeMats.forEach(m=>m.opacity=fadeT);redraw&&redraw(2);if(fadeT<1)requestAnimationFrame(fadeTick)};requestAnimationFrame(fadeTick);
      for(const [x,z] of [[35.2,27.8],[18.8,-4.6],[12.6,12.8]]){
        const L=new T.PointLight(0xffc98a,0,12,1.9);L.position.set(x,1.95,z);group.add(L);lampLights.push(L);
      }
      redraw&&redraw(3);
    }).catch(e=>console.error('plants lamp props',e));
  }

  let last=-1;
  const tick=()=>{
    const n=Math.min(1,(uN.value||0)/1.9);
    if(Math.abs(n-last)>.01){
      last=n;
      lampLights.forEach(L=>L.intensity=n*13);
      if(M.head)M.head.emissiveIntensity=n*2.4;
      if(M.tail)M.tail.emissiveIntensity=n*1.7;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  return {group,counts,setWalkFlat};
}
