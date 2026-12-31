// Minecraft HD pass: shader/material/light layer only. No decoration boxes.
// Removes the v2 clutter layer by simply not adding it; strengthens contact
// shadow feel, practical warm lights, material response and film grade.
import * as T from 'three';

export function addHD({S,M,TM,uN,phone,sun,hemi,R}){
  // --- material response: differentiate surfaces like a shader pack ---
  const tune=(m,o)=>{if(m)Object.assign(m,o)};
  tune(M.marble,{roughness:.07,envMapIntensity:1.5});
  tune(M.glass,{roughness:.03,envMapIntensity:2.4});
  tune(M.rail,{roughness:.04,envMapIntensity:1.8});
  tune(M.steel,{roughness:.22,metalness:.95,envMapIntensity:1.6});
  tune(M.brass,{roughness:.28,metalness:.95,envMapIntensity:1.5});
  tune(M.mirror,{roughness:.03,metalness:1,envMapIntensity:2});
  tune(M.screen,{roughness:.08,envMapIntensity:1.4});
  tune(M.wood,{roughness:.42,envMapIntensity:.7});
  tune(M.veneer,{roughness:.38,envMapIntensity:.8});
  tune(M.fabric,{roughness:.98,envMapIntensity:.25});
  tune(M.leather,{roughness:.5,envMapIntensity:.9});
  tune(M.concrete,{roughness:.94,envMapIntensity:.35});
  tune(M.plaster,{roughness:.93,envMapIntensity:.35});
  tune(M.asphalt,{roughness:.82,envMapIntensity:.5}); // slight evening sheen, not wet plastic
  tune(M.grass,{roughness:1,envMapIntensity:.2});
  tune(M.leaf,{roughness:.85,envMapIntensity:.9});
  // dusk foliage must read green, not black blobs: lift leaf/hedge albedo
  for(const[k,c]of[['tl1','#6d8f3e'],['tl2','#84a34c'],['hedge','#4c6b34'],['leaf','#5d7f3a']])
    if(M[k]){M[k].color.set(c);M[k].envMapIntensity=.9}
  for(const k of['tl1S','tl2S','hedgeS'])if(M[k])M[k].envMapIntensity=.9;
  for(const k of['carA','carB','carC','carD'])tune(M[k],{roughness:.18,metalness:.55,envMapIntensity:1.7});
  if(TM){tune(TM.glass,{roughness:.03,envMapIntensity:2.2});tune(TM.marble,{roughness:.08,envMapIntensity:1.4})}
  // anisotropy on every textured material: grazing-angle clarity on floors/roads
  const maxA=R?Math.min(8,R.capabilities.getMaxAnisotropy()):8;
  for(const m of[...Object.values(M),...(TM?Object.values(TM):[])])
    for(const k of['map','normalMap','roughnessMap'])if(m&&m[k])m[k].anisotropy=maxA;

  // --- light: softer sun shadow edge, warm ground bounce ---
  if(sun){sun.shadow.radius=phone?3:5;sun.shadow.normalBias=.09}
  if(hemi){hemi.groundColor.set('#8a7a63');hemi.color.set('#cfe0ee')}

  // --- practical warm lights where people actually are: gate, lobby, 904 living ---
  const practicals=[];
  const addLight=(x,y,z,color,intensity,dist)=>{
    const L=new T.PointLight(color,intensity,dist,1.8);L.position.set(x,y,z);S.add(L);practicals.push(L);return L};
  addLight(36,5.5,23.3,0xffc98a,0,34);      // main gate / guard cabin
  addLight(17,5.2,-1,0xffd9a8,0,30);        // lobby drop-off
  addLight(16,32.2,-8,0xffd2a0,0,20);       // flat 904 living room warm practical
  addLight(24.5,31.6,-8.8,0xffc98a,0,14);   // 904 sit-out lantern warmth
  // scale with night amount each frame via a cheap rAF-free hook: piggyback on uN object
  let last=-1;
  const tick=()=>{const n=Math.min(1,(uN.value||0)/1.9);
    if(Math.abs(n-last)>.01){last=n;practicals.forEach((L,i)=>L.intensity=n*[260,220,90,55][i])}
    requestAnimationFrame(tick)};
  requestAnimationFrame(tick);

  // --- contact shadow discs: ground the tower, gate and lobby court ---
  const disc=(x,z,r,op)=>{
    const c=document.createElement('canvas');c.width=c.height=128;
    const g=c.getContext('2d'),gr=g.createRadialGradient(64,64,8,64,64,64);
    gr.addColorStop(0,'rgba(10,16,14,.55)');gr.addColorStop(.65,'rgba(10,16,14,.28)');gr.addColorStop(1,'rgba(10,16,14,0)');
    g.fillStyle=gr;g.fillRect(0,0,128,128);
    const t=new T.CanvasTexture(c);
    const m=new T.Mesh(new T.PlaneGeometry(r*2,r*2).rotateX(-Math.PI/2),
      new T.MeshBasicMaterial({map:t,transparent:true,opacity:op,depthWrite:false}));
    m.position.set(x,.07,z);m.renderOrder=1;S.add(m)};
  disc(0,2,42,.85);      // tower base
  disc(36,23,13,.7);     // gate
  disc(17,0,15,.65);     // arrival court

  // --- film grade overlay: vignette + fine grain, phone-safe, UI stays above ---
  if(typeof document!=='undefined'&&!document.getElementById('hdgrade')){
    const d=document.createElement('div');d.id='hdgrade';
    d.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:2;'+
      'background:radial-gradient(ellipse at 50% 46%,transparent 58%,rgba(8,12,16,.28) 100%);'+
      'mix-blend-mode:multiply';
    document.body.appendChild(d);
  }
  return {practicals};
}
