// Exterior: ground, neighbours, city, trees, planting. Owned by the exterior work stream.
import * as T from 'three';
import {HZ} from './look.js';


const VW='#include <project_vertex>\nvec4 w4=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nw4=instanceMatrix*w4;\n#endif\nvW=(modelMatrix*w4).xyz;';
function surfaces({T:_,TL,M,redraw,phone,uN,uT,U}){
 const t=(n,srgb=1,rep=1)=>{const x=TL.load('tex/x/'+n+'.jpg',()=>redraw(3));x.wrapS=x.wrapT=T.RepeatWrapping;x.anisotropy=phone?4:8;x.repeat.setScalar(rep);if(srgb)x.colorSpace=T.SRGBColorSpace;return x}, stain=t('stain',0);
 // code runs after the colour map is read; st1/st2 are slow and medium world-space noise
 const surf=(m,{color='#ffffff',...o},code)=>{const{em,...oo}=o;Object.assign(m,oo);m.color.set(color);const ns=o.ns??1;if(m.normalMap)m.normalScale.set(ns,ns);m.onBeforeCompile=s=>{s.uniforms.uSt={value:stain};s.uniforms.uN=uN;s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <project_vertex>',VW);
  s.fragmentShader='varying vec3 vW;uniform sampler2D uSt;uniform float uN;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{vec3 st1=texture2D(uSt,vW.xz/61.).rgb,st2=texture2D(uSt,vW.zx/13.7).rgb;'+code+'}').replace('#include <emissivemap_fragment>',o.em||'')};m.customProgramCacheKey=()=>'sf'+code+(o.em||'');m.needsUpdate=true;return m};
 const VAR='diffuseColor.rgb*=(.80+.40*st1.b)*(.88+.24*st2.b);';
 const DETILE='vec3 alt=texture2D(map,vMapUv.yx*.77+vec2(.31,.57)).rgb;diffuseColor.rgb=diffuse*mix(texture2D(map,vMapUv).rgb,alt,smoothstep(.42,.58,st1.b*.6+st2.b*.4));';
 surf(M.asphalt,{map:t('asph_d',1,8/4),normalMap:t('asph_n',0,8/4),ns:.8,roughness:.93,color:'#e6e2dc'},DETILE+VAR+'float du=smoothstep(.50,.80,st2.b*.55+st1.b*.45);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.185,.14),du*.38);');
 surf(M.paver,{map:t('ilk_d',1,3/1.8),normalMap:t('ilk_n',0,3/1.8),ns:.9,roughness:.88,color:'#fff4e8'},VAR+'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.26,.20,.15),smoothstep(.55,.85,st2.b)*.25);');
 surf(M.concrete,{map:t('conc_d',1,4/1.8),normalMap:t('conc_n',0,4/1.8),ns:.7,roughness:.92,color:'#f4ecdf'},VAR+'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.25,.20,.145),smoothstep(.52,.86,st2.b*.6+st1.b*.4)*.35);');
 surf(M.epoxy,{map:t('conc_d',1,.55),normalMap:t('conc_n',0,.55),ns:.4,roughness:.82,envMapIntensity:.45,color:'#e2dace'},VAR+'diffuseColor.rgb*=1.-.18*smoothstep(.55,.85,st2.b);');
 surf(M.grass,{map:t('lawn_d',1,6/2.4),normalMap:t('lawn_n',0,6/2.4),ns:.9,roughness:1,color:'#ffffff'},DETILE+VAR+'diffuseColor.rgb*=mix(vec3(1.),vec3(1.45,1.12,.95),smoothstep(.55,.8,st2.b)*.6);');
 surf(M.soil,{map:t('soil_d',1,.4),roughness:1,color:'#ffffff'},VAR);M.soil.map.repeat.setScalar(.42);
 surf(M.line,{roughness:.85,color:'#e4dfd0'},'float w=texture2D(uSt,vW.xz/1.9).r*.55+texture2D(uSt,vW.zx/7.1).b*.5;diffuseColor.rgb=mix(vec3(.15,.148,.142),diffuseColor.rgb*(.86+.2*st2.b),.12+.88*smoothstep(.36,.56,w));');
 // tower walls: fine plaster relief, faint runs under each ledge, dust at the foot
 const RUN='vec3 gN=normalize(cross(dFdx(vW),dFdy(vW)));if(abs(gN.y)<.5){float hx=abs(gN.x)>.5?vW.z:vW.x,ft=fract((vW.y-4.)/3.15);vec3 s3=texture2D(uSt,vec2(hx/7.3+floor((vW.y-4.)/3.15)*.37,vW.y/17.)).rgb;float run=smoothstep(.56,.98,s3.g*(.75+.4*s3.b))*(.10+.90*smoothstep(.5,1.,ft))*step(4.,vW.y);diffuseColor.rgb*=mix(vec3(1.),vec3(.82,.79,.75),run*RK);diffuseColor.rgb*=.955+.09*s3.b;if(vW.y<4.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.235,.16),(1.-smoothstep(.0,.75,vW.y+(s3.r-.5)*.5))*.42);}';
 // plaster panels: a shadow gap at every slab, a fine upright joint, each panel a hair lighter or darker than the next, a soft weathering drift
 const TW='if(vW.y>4.02&&vW.y<48.4&&abs(vW.x)<30.&&abs(vW.z)<25.){vec3 tN=normalize(cross(dFdx(vW),dFdy(vW)));if(abs(tN.y)<.5){float hx=abs(tN.x)>.5?vW.z:vW.x,fy=(vW.y-4.)/3.15,fl=floor(fy+.004),ft=fract(fy+.004)*3.15,px=fwidth(vW.y)+.004;float cv=hx/1.575,jx=abs(fract(cv)-.5)*1.575,jp=fwidth(hx)+.003;float pn=fract(sin(floor(cv)*12.99+fl*78.2)*43758.5);diffuseColor.rgb*=.945+.085*pn;float ln=clamp(.045/px,0.,1.),lj=clamp(.018/jp,0.,1.);diffuseColor.rgb*=1.-.62*ln*(1.-smoothstep(.045,.045+px,ft));diffuseColor.rgb*=1.-.20*ln*smoothstep(.30,.05,ft)*step(.045,ft);diffuseColor.rgb*=1.-.40*lj*smoothstep(.7785-jp,.7785,jx);diffuseColor.rgb*=.90+.17*texture2D(uSt,vec2(hx/19.,vW.y/31.)).b;}}';
 // warm uplights on the first slab: narrow at the lamp, opening and dying out by the sixth floor; a paler wash comes down from the parapet
 const WASH='if(vW.y>3.9&&vW.y<49.&&abs(vW.x)<30.&&abs(vW.z)<25.){vec3 eN=normalize(cross(dFdx(vW),dFdy(vW)));if(abs(eN.y)<.5){float hx=abs(eN.x)>.5?vW.z:vW.x,h=vW.y-3.9,u=(fract(hx/3.15)-.5)*3.15,wd=.30+h*.13;float bm=exp(-u*u/(wd*wd))*(.32/(.32+h*.11))*exp(-h/7.5)*smoothstep(0.,.5,h);float dn=exp(-(48.4-vW.y)/3.2)*step(vW.y,48.5);totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.60,.30)*uN*(bm*.62*WK+dn*.10+.018);}}';
 for(const[k,c]of[['plaster','#f3e6d2'],['plaster2','#c9beae']])surf(M[k],{map:t('plas_d',1,5/2),normalMap:t('plas_n',0,5/1.3),ns:.5,roughness:.92,color:c,em:WASH.replace('WK','1.')},RUN.replace('RK','.55')+TW);
 surf(M.clad,{map:M.clad.map,normalMap:t('clad_n',0),ns:1,roughness:.62,color:'#f1e8df',em:WASH.replace('WK','1.5')},RUN.replace('RK','.45')+'diffuseColor.rgb*=.86+.28*texture2D(uSt,vW.zx/3.1+vW.y/5.).b;');
 surf(M.roofc,{map:t('plas_d',1,1/2.4),roughness:.95,color:'#a89f92'},VAR+'diffuseColor.rgb*=1.-.35*smoothstep(.5,.8,st2.b);');
 return{t,stain,surf}}


const H=(a,b,c,d)=>{let h=(Math.imul(a,0x9E3779B1)^Math.imul(b+1,0x85EBCA77)^Math.imul(c+1,0xC2B2AE3D)^Math.imul(d+1,0x27D4EB2F))>>>0;h=(h^(h>>>15))>>>0;h=Math.imul(h,0x2C1B3C6D)>>>0;h=(h^(h>>>12))>>>0;h=Math.imul(h,0x297A2D39)>>>0;return(h^(h>>>15))>>>0};
// style = s + 4*g. s: 0 older flats, 1 newer flats, 2 offices, 3 unfinished. g (street level): 0 house, 1 shops, 2 stilt parking. Same rules in JS and GLSL.
const bay=(sd,st,fa,co,fl,nb,near)=>{const s=st&3,g=st>>2,c=H(sd,fa,co,7)%10,v=H(sd,fa*64+co,fl,9),fr=fa%2===0;let L;
 if(s===2)L=sd&1?12:13;else if(s===3)L=c<7?14:v%3===0?14:0;else{if(s===0)L=fr?(c<2?0:c<4?18:c<7?2:c<9?1:5):(c<3?0:c<5?4:c<7?5:c<9?1:15);else L=fr?(c<4?7:c<8?6:1):(c<4?6:c<6?5:c<8?1:4);if(L===0&&v%4===0)L=1;else if(L===2&&v%3===0)L=3}
 if(fl===0&&(s!==2||g===1)){if(g===1)L=fa===0?8+v%3:4;else if(g===2)L=19;else if(fa===0&&co===nb>>1)L=11}
 if(near&&(L===2||L===3||L===7))L=16+v%2;return L};
const GH=`precision highp sampler2DArray;uniform sampler2DArray uA,uK;uniform sampler2D uSt,uPl;uniform float uN,uT;varying vec3 vW;varying vec2 vF;flat varying vec4 vB;flat varying vec3 vE;
uint H(uint a,uint b,uint c,uint d){uint h=(a*0x9E3779B1u)^((b+1u)*0x85EBCA77u)^((c+1u)*0xC2B2AE3Du)^((d+1u)*0x27D4EB2Fu);h^=h>>15;h*=0x2C1B3C6Du;h^=h>>12;h*=0x297A2D39u;return h^(h>>15);}
int bay(uint sd,int st,uint fa,uint co,uint fl,int nb,bool near){int s=st&3,g=st>>2;uint c=H(sd,fa,co,7u)%10u,v=H(sd,fa*64u+co,fl,9u);bool fr=fa%2u==0u;int L;
 if(s==2)L=(sd&1u)==1u?12:13;else if(s==3)L=c<7u?14:v%3u==0u?14:0;else{if(s==0)L=fr?(c<2u?0:c<4u?18:c<7u?2:c<9u?1:5):(c<3u?0:c<5u?4:c<7u?5:c<9u?1:15);else L=fr?(c<4u?7:c<8u?6:1):(c<4u?6:c<6u?5:c<8u?1:4);if(L==0&&v%4u==0u)L=1;else if(L==2&&v%3u==0u)L=3;}
 if(fl==0u&&(s!=2||g==1)){if(g==1)L=fa==0u?8+int(v%3u):4;else if(g==2)L=19;else if(fa==0u&&int(co)==nb/2)L=11;}
 if(near&&(L==2||L==3||L==7))L=16+int(v%2u);return L;}
float gGl,gEm;vec3 gA;\n`;
const FA=`{uint sd=uint(vB.x+.5),fa=uint(vB.z+.5);int st=int(vB.y+.5),nb=int(vB.w+.5);vec3 w=vColor;gGl=0.;gEm=0.;gA=vec3(0.);vec3 gN=normalize(cross(dFdx(vW),dFdy(vW)));bool up=abs(gN.y)>.6;vec2 wc=up?vW.xz:vec2(abs(gN.x)>abs(gN.z)?vW.z:vW.x,vW.y);
 float age=.35+.65*float(H(sd,3u,5u,1u)%100u)/100.;vec3 s1=texture2D(uSt,vec2(wc.x/8.3+vB.x*.171,wc.y/21.)).rgb,s2=texture2D(uSt,wc/14.7+vB.x*.31).rgb;float pl=texture2D(uPl,wc/2.).g;vec3 a=vec3(.8),k=vec3(1.,0.,0.);float hi=1.;
 vec2 ce=min(floor(vF),vec2(vB.w-1.,vE.x-1.)),f=clamp(vF-ce,0.,1.);uint co=uint(max(ce.x,0.)),fl=uint(max(ce.y,0.));
 if(vE.z<.5){int L=bay(sd,st,fa,co,fl,nb,vE.y>.5);if((H(sd,fa*64u+co,3u,5u)&1u)==1u)f.x=1.-f.x;vec2 dx=dFdx(vF),dy=dFdy(vF);a=textureGrad(uA,vec3(f,float(L)),dx,dy).rgb;k=textureGrad(uK,vec3(f,float(L)),dx,dy).rgb;hi=vF.y/vE.x;
  if(fa%2u==0u&&H(sd,co,1u,21u)%5u==0u)w=mix(w,w*vec3(.56,.44,.36),.8);gGl=k.g;gA=a;
  uint q=H(sd*31u+fa,co,fl,77u+uint(uT*.03+float(H(sd,co,fl,8u)%9u)));bool shop=L==9||L==10;gEm=shop?1.7:(q%100u<(st%4==2?38u:58u)?.30+.95*pow(float(q/101u%16u)/15.,1.6):0.)*k.g;
  uint ah=H(sd,co,fa,33u)%6u;vec3 ac=ah==0u?vec3(.42,.10,.07):ah==1u?vec3(.08,.17,.30):ah==2u?vec3(.55,.36,.08):ah==3u?vec3(.10,.25,.17):ah==4u?vec3(.36,.36,.35):vec3(.62,.58,.50);if(L==6||L==18)ac=mix(w,ac,.35);if(L==13||L==8)ac=mix(vec3(.45,.47,.48),ac,L==8?.45:.15);a=mix(a,a*ac*1.25,k.b);
  if(L==12)a=mix(a,vec3(.30,.38,.42)*(.8+.4*float(q%7u)/7.),k.g);else a=mix(a,a*.75+vec3(.05,.06,.07),k.g);}
 float ru=up?0.:smoothstep(.58,.98,s1.g*(.72+.42*s2.b))*age*(.12+.60*smoothstep(.45,1.,hi)+.25*smoothstep(.55,1.,fract(vF.y)));vec3 dirt=mix(vec3(1.),vec3(.56,.53,.49),ru*.42)*(.84+.30*s2.b)*(.84+.20*pl);
 if(!up)dirt=mix(dirt,vec3(.44,.31,.21),(1.-smoothstep(.05,.9,vW.y+(s2.r-.5)*.6))*.55);if(up){w=mix(w,vec3(.40,.375,.34),.75);dirt*=mix(1.,.62,smoothstep(.45,.75,s2.b)*age);}
 vec3 wl=a/.8*w*dirt;if(vE.y<.5)wl*=mix(.52,1.06,float(H(sd,9u,1u,4u)%100u)/100.)*(1.-.24*min(uN,1.));diffuseColor.rgb=mix(a*mix(vec3(1.),dirt,.35),wl,k.r);}`;
function neighbours(X,city,Sf){
 const{S,TL,M,uN,uT,phone,redraw,lit}=X, sz=phone?256:512, N=20;
 const arr=srgb=>{const t=new T.DataArrayTexture(new Uint8Array(4*4*4*N).fill(srgb?200:0),4,4,N);t.format=T.RGBAFormat;t.type=T.UnsignedByteType;t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=phone?4:8;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t};
 const uA={value:arr(1)},uK={value:arr(0)};
 const slice=(url,u,srgb)=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=sz*4;c.height=sz*5;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,c.width,c.height);const d=new Uint8Array(sz*sz*4*N);for(let i=0;i<N;i++){const p=x.getImageData(i%4*sz,(i>>2)*sz,sz,sz).data;for(let r=0;r<sz;r++)d.set(p.subarray((sz-1-r)*sz*4,(sz-r)*sz*4),(i*sz+r)*sz*4)}const t=arr(srgb);t.image={data:d,width:sz,height:sz,depth:N};t.needsUpdate=true;u.value.dispose();u.value=t;redraw(4)};im.src=url};
 slice(phone?'tex/x/bays_s.jpg':'tex/x/bays.jpg',uA,1);slice(phone?'tex/x/bays_ms.jpg':'tex/x/bays_m.jpg',uK,0);const uPl={value:Sf.t('plas_d',0)};
 const mk=inst=>{const m=new T.MeshStandardMaterial({roughness:.93,vertexColors:!inst});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uA,uK,uSt:{value:Sf.stain},uPl,uN,uT});
  s.vertexShader='varying vec3 vW;varying vec2 vF;flat varying vec4 vB;flat varying vec3 vE;attribute vec4 aB;attribute vec3 aE;\n'+s.vertexShader.replace('#include <project_vertex>',VW+(inst?`
vec3 sc=vec3(instanceMatrix[0][0],instanceMatrix[1][1],instanceMatrix[2][2]);bool sx=abs(normal.x)>.5;float nb=max(1.,floor((sx?sc.z:sc.x)/3.2+.5));vF=uv*vec2(nb,aB.z);vB=vec4(aB.xy,sx?(normal.x>0.?1.:3.):(normal.z>0.?0.:2.),nb);vE=vec3(aB.z,0.,step(.5,normal.y));`:'\nvF=uv;vB=aB;vE=aE;'));
  if(inst)s.vertexShader=s.vertexShader.replace('attribute vec3 aE;','').replace('void main() {','void main() {\n');
  s.fragmentShader=GH+s.fragmentShader.replace('#include <map_fragment>',FA).replace('#include <color_fragment>','').replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.93,.10,gGl);').replace('#include <metalnessmap_fragment>','float metalnessFactor=gGl*.42;').replace('#include <emissivemap_fragment>','{float th=fract(vB.x*.37+floor(vF.x)*.61+floor(vF.y)*.23);vec3 tc=th<.52?mix(vec3(1.,.44,.15),vec3(1.,.58,.26),th*1.9):th<.80?vec3(1.,.70,.40):th<.93?vec3(.78,.92,1.):vec3(.32,.50,1.);totalEmissiveRadiance+=(gA*1.9+vec3(.16)*step(.2,gGl))*tc*gEm*uN*.60;}')};m.customProgramCacheKey=()=>'bays'+inst;return m};
 const TINT=['#e4d8bd','#dcc08a','#d9b39d','#bcc4a4','#e2dfd6','#b3aea4','#c3ced0','#dfc19e','#c2917a','#e0cf98','#d8d2c4','#cfa77c'].map(c=>new T.Color(c));
 // writers
 const P=[],Nn=[],U=[],B=[],E=[],Co=[],I=[]; const push=(q,n,uv,b,e,c)=>{const o=P.length/3;for(let i=0;i<4;i++){P.push(...q[i]);Nn.push(...n);U.push(...uv[i]);B.push(...b);E.push(...e);Co.push(c.r,c.g,c.b)}I.push(o,o+1,o+2,o,o+2,o+3)};
 const u0=[[0,0],[1,0],[1,1],[0,1]], v=new T.Vector3(), nm=new T.Matrix3();
 const FC=[[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1],[0,0,1]],[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1],[0,0,-1]],[[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1],[1,0,0]],[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1],[-1,0,0]],[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1],[0,1,0]],[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1],[0,-1,0]]];
 // box in a wall frame (x along the wall, y up, z out), centre and size
 const box=(fr,x,y,z,a,b,c,col,sd,skip='')=>{nm.setFromMatrix4(fr);FC.forEach((f,i)=>{if(skip.includes(i))return;const q=f.slice(0,4).map(p=>v.set(x+p[0]*a/2,y+p[1]*b/2,z+p[2]*c/2).applyMatrix4(fr).toArray());push(q,v.set(...f[4]).applyMatrix3(nm).toArray(),u0,[sd,0,0,1],[1,0,1],col)})};
 const Lay=()=>({p:[],n:[],u:[],c:[],i:[]}), rl=Lay(),ac=Lay(),sg=Lay(),kit=Lay(),sk={p:[],c:[],i:[]};
 const quad=(L,fr,q,n,uv,c)=>{const o=L.p.length/3;nm.setFromMatrix4(fr);for(let i=0;i<4;i++){L.p.push(...v.set(...q[i]).applyMatrix4(fr).toArray());L.n.push(...v.set(...n).applyMatrix3(nm).toArray());L.u.push(...uv[i]);if(c)L.c.push(c.r,c.g,c.b)}L.i.push(o,o+1,o+2,o,o+2,o+3)};
 const add=(g,fr,c)=>{const o=kit.p.length/3,p=g.attributes.position,n=g.attributes.normal;nm.getNormalMatrix(fr);for(let i=0;i<p.count;i++){kit.p.push(...v.fromBufferAttribute(p,i).applyMatrix4(fr).toArray());kit.n.push(...v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize().toArray());kit.c.push(c.r,c.g,c.b)}const ix=g.index;for(let i=0;i<ix.count;i++)kit.i.push(ix.getX(i)+o)};
 const tank=new T.LatheGeometry([[0,0],[.56,0],[.58,.06],[.58,.32],[.55,.36],[.58,.40],[.58,.68],[.55,.72],[.58,.76],[.57,1.02],[.40,1.22],[.17,1.28],[.17,1.36],[0,1.38]].map(p=>new T.Vector2(...p)),phone?8:12), cyl=new T.CylinderGeometry(1,1,1,8), bx=new T.BoxGeometry(1,1,1), dish=new T.SphereGeometry(.42,10,4,0,6.283,0,.9);
 const C=h=>new T.Color(h), BLK=C('#191a1c'),WHT=C('#dcdad3'),GRY=C('#8d8e8e'),SOL=C('#141c2c'),CON=C('#a39d92'),CHJ=C('#d9d4c8'),YEL=C('#d8b13a'),CLO=['#9c4038','#d8ccb4','#43597a','#c29a50','#5b7560','#86586c','#dedbd3','#4b4d55','#b37858','#8099a6'].map(C),m4=new T.Matrix4(),mt4=(x,y,z,a,b,c,ry=0,rx=0)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,0,'YXZ')),new T.Vector3(a,b,c));
 const NR=(phone?120:190)**2, RR=(phone?200:420)**2; let shadowEnd=0,cnt=0;
 const L=city.h.map((r,i)=>{let x=0,y=0;const n=r[0].length/2;for(let k=0;k<n;k++){x+=r[0][k*2]/n;y+=r[0][k*2+1]/n}return{r,i,x,y,d:x*x+y*y}}).sort((a,b)=>a.d-b.d);
 for(const{r,i,x:cx,y:cy,d}of L){
  const[pt,h0,kind]=r,sd=(i*37+11)%4093,q=H(sd,1,2,3)%100,near=d<NR,n=pt.length/2;let s,g;
  if(kind===1){s=q<55?0:q<82?1:2;g=1}else if(kind===2){s=q<40?0:1;g=0}else if(kind>=3){s=q<78?1:2;g=2}else{s=q<52?0:q<80?1:q<90?3:0;g=q%3===0?2:q%7===0?1:0;if(h0>14&&q>93)s=2}
  const st=s+4*g,nf=Math.max(1,Math.round(h0/3.1)),fh=h0/nf,tint=TINT[H(sd,5,5,5)%TINT.length].clone();if(s===3)tint.set('#a9a398');if(kind>=3)tint.lerp(C('#dedad0'),.55);const tr=tint.clone().lerp(CHJ,.55),acc=tint.clone().multiply(C('#c9b3a3'));
  const par=kind>=3?1.4:.95, pts=[];for(let k=0;k<n;k++)pts.push([pt[k*2],-pt[k*2+1]]);
  for(let k=0;k<n;k++){const a=pts[k],b=pts[(k+1)%n],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(len<.3)continue;const nx=-dz/len,nz=dx/len,nb=Math.max(1,Math.round(len/3.2)),nn=[nx,0,nz],w=len/nb;
   push([[a[0],0,a[1]],[b[0],0,b[1]],[b[0],h0,b[1]],[a[0],h0,a[1]]],nn,[[0,0],[nb,0],[nb,nf],[0,nf]],[sd,st,k,nb],[nf,near?1:0,0],tint);
   const fr=new T.Matrix4().set(dx/len,0,nx,a[0],0,1,0,0,dz/len,0,nz,a[1],0,0,0,1);
   if(d<RR||kind>=3){box(fr,len/2,h0+par/2,-.08,len+.02,par,.16,tint,sd,'5');box(fr,len/2,h0+par+.04,-.08,len+.12,.09,.28,tr,sd,'5');if(near)for(let f=1;f<=nf;f++)if(s!==2&&(sd&3)!==0)box(fr,len/2,f*fh-.02,.03,len+.1,.14,.10,tr,sd,f===nf?'':'')}
   if(d<RR){const o=sk.p.length/3,e=1.5;sk.p.push(a[0]-nx*.1,.135,a[1]-nz*.1,b[0]-nx*.1,.135,b[1]-nz*.1,b[0]+(nx+dx/len*.6)*e,.135,b[1]+(nz+dz/len*.6)*e,a[0]+(nx-dx/len*.6)*e,.135,a[1]+(nz-dz/len*.6)*e);sk.c.push(0,0,0,.62,0,0,0,.62,0,0,0,0,0,0,0,0);sk.i.push(o,o+2,o+1,o,o+3,o+2)}
   if(!near)continue;
   for(let f=0;f<nf;f++)for(let c=0;c<nb;c++){const l=bay(sd,st,k,c,f,nb,true),v2=H(sd,k*64+c,f,9),fl=H(sd,k*64+c,3,5)&1,x=(c+.5)*w,y=f*fh,hs=fh/3.1;
    if([0,1,5,18].includes(l)){const X0=l===1?(fl?x+w*.17:x-w*.17):x;box(fr,X0,y+2.23*hs,.26,w*(l===1?.56:l===5?.8:.69),.08,.52,tr,sd,'1')}
    if(l===11)box(fr,x,y+2.26*hs,.42,w*.85,.09,.84,tr,sd,'1');
    if(l===1){const X0=(fl?1-.766:.766)*w+c*w,Y=y+1.15*hs;quad(ac,fr,[[X0-.4,Y-.28,.36],[X0+.4,Y-.28,.36],[X0+.4,Y+.28,.36],[X0-.4,Y+.28,.36]],[0,0,1],u0);for(const[z0,z1]of[[-1,1]])quad(ac,fr,[[X0-.4,Y+.28,.36],[X0+.4,Y+.28,.36],[X0+.4,Y+.28,.02],[X0-.4,Y+.28,.02]],[0,1,0],[[.02,.02],[.05,.02],[.05,.05],[.02,.05]]);for(const e of[-1,1])quad(ac,fr,e>0?[[X0+.4,Y-.28,.36],[X0+.4,Y-.28,.02],[X0+.4,Y+.28,.02],[X0+.4,Y+.28,.36]]:[[X0-.4,Y-.28,.02],[X0-.4,Y-.28,.36],[X0-.4,Y+.28,.36],[X0-.4,Y+.28,.02]],[e,0,0],[[.02,.02],[.05,.02],[.05,.05],[.02,.05]])}
    if(l>=16&&l<=17&&f>0){const W=w*.93,D=1.1,solid=H(sd,k,c,4)%3!==0;box(fr,x,y-.06,D/2,W,.14,D,tr,sd,'1');
     if(solid){const cc=H(sd,1,1,1)%2?acc:tint;box(fr,x,y+.42,D-.05,W,.82,.1,cc,sd);for(const e of[-1,1])box(fr,x+e*(W/2-.05),y+.42,D/2,.1,.82,D-.1,cc,sd);box(fr,x,y+.86,D-.05,W+.06,.06,.18,tr,sd)}
     else{const q3=[[-W/2,D-.03,W/2,D-.03],[-W/2,0,-W/2,D-.03],[W/2,D-.03,W/2,0]];for(const[xa,za,xb,zb]of q3){const ln=Math.hypot(xb-xa,zb-za);quad(rl,fr,[[x+xa,y,za],[x+xb,y,zb],[x+xb,y+1.02,zb],[x+xa,y+1.02,za]],[0,0,1],[[0,0],[ln,0],[ln,1],[0,1]])}}
     if(f===nf-1)box(fr,x,y+fh-.1,D/2,W,.12,D,tr,sd,'1');
     if(v2%5<2){let cxx=x-W*.42;for(let z=0;z<5&&cxx<x+W*.3;z++){const cw=.3+(H(sd,c,f,z+40)%30)/100,ch=.45+(H(sd,c,z,f+50)%40)/100,co=CLO[H(sd,z,f,c+60)%CLO.length],yt=y+2.1*hs;const K=mt4(0,0,0,1,1,1);quad(kit,fr,[[cxx,yt-ch,D*.72],[cxx+cw,yt-ch+.03,D*.76],[cxx+cw,yt,D*.72],[cxx,yt,D*.72]],[0,0,1],u0,co);cxx+=cw+.1}}}
    if(g===1&&k===0&&f===0){{const q0=v.set(x,0,2.6).applyMatrix4(fr),cc=v2%4===0?[.85,.93,1]:v2%4===1?[1,.86,.64]:[1,.72,.42];HZ.add(q0.x,q0.z,cc,2.4,.55+.25*(v2%3),.6)}const t=H(sd,c,2,71)%22,U0=(t%2)/2,V0=1-(Math.floor(t/2)+1)/11,uu=[[U0+.003,V0+.004],[U0+.497,V0+.004],[U0+.497,V0+1/11-.004],[U0+.003,V0+1/11-.004]],dk=[[U0+.004,V0+.005],[U0+.006,V0+.005],[U0+.006,V0+.007],[U0+.004,V0+.007]],W=w*.95,Y=2.8*hs,h2=.29;
     quad(sg,fr,[[x-W/2,Y-h2,.34],[x+W/2,Y-h2,.34],[x+W/2,Y+h2,.34],[x-W/2,Y+h2,.34]],[0,0,1],uu);quad(sg,fr,[[x-W/2,Y+h2,.34],[x+W/2,Y+h2,.34],[x+W/2,Y+h2,0],[x-W/2,Y+h2,0]],[0,1,0],dk);quad(sg,fr,[[x-W/2,Y-h2,0],[x+W/2,Y-h2,0],[x+W/2,Y-h2,.34],[x-W/2,Y-h2,.34]],[0,-1,0],dk);for(const e of[-1,1])quad(sg,fr,[[x+e*W/2,Y-h2,e>0?.34:0],[x+e*W/2,Y-h2,e>0?0:.34],[x+e*W/2,Y+h2,e>0?0:.34],[x+e*W/2,Y+h2,e>0?.34:0]],[e,0,0],dk);
     if(v2%5<3){const cc=[C('#2f5f93'),C('#a33b2c'),C('#3b6e4c'),C('#c8b48a')][v2%4],z1=1.5+(v2%3)*.25;quad(kit,fr,[[x-W/2,2.05,z1],[x+W/2,2.05,z1],[x+W/2,2.46,.1],[x-W/2,2.46,.1]],[0,.95,.3],u0,cc);quad(kit,fr,[[x-W/2,1.86,z1],[x+W/2,1.86,z1],[x+W/2,2.05,z1],[x-W/2,2.05,z1]],[0,0,1],u0,cc)}
     // goods, crates and a step on the pavement
     box(fr,x,.09,.35,w*.96,.18,.7,CON,sd,'15');if(v2%3===0)for(let z=0;z<3;z++)add(bx,m4.multiplyMatrices(fr,mt4(x-W*.3+z*.62,.42+.0,.45,.5,.45,.42)),CLO[(v2+z*3)%10])}
   }}
  // roof
  {const sh=pts.map(p=>new T.Vector2(p[0],-p[1])),o=P.length/3,tri=T.ShapeUtils.triangulateShape(sh,[]);for(const p of pts){P.push(p[0],h0+.02,p[1]);Nn.push(0,1,0);U.push(0,0);B.push(sd,0,0,1);E.push(1,0,1);Co.push(tint.r,tint.g,tint.b)}for(const t of tri)I.push(o+t[0],o+t[1],o+t[2])}
  if(d<RR&&kind<3){const a=pts[0],b=pts[1],e=pts[n-1],ux=b[0]-a[0],uz=b[1]-a[1],lu=Math.hypot(ux,uz),wx=e[0]-a[0],wz=e[1]-a[1],lw=Math.hypot(wx,wz),nx=-uz/lu,nz=ux/lu;const F0=new T.Matrix4().set(ux/lu,0,nx,a[0],0,1,0,h0,uz/lu,0,nz,a[1],0,0,0,1),z=t=>-t; // z<0 goes inwards
   const hx=2.4+(sd%3)*(lu>9?lu/4:.3),hz=-(lw*.62);if(lu>5&&lw>5){box(F0,hx,1.25,hz,3,2.5,2.9,tint,sd,'5');box(F0,hx,2.56,hz,3.4,.13,3.3,tr,sd);box(F0,hx+.2,1.0,hz+1.46,.95,2,.05,C('#5a4030'),sd,'1');
    const nt=1+sd%3;for(let t=0;t<nt;t++){const X0=hx-.75+t*1.25,b2=(sd>>2)%4===0?WHT:(sd>>3)%7===0?YEL:BLK;if(t<2)add(tank,m4.multiplyMatrices(F0,mt4(X0,2.62,hz,1,1,1)),b2);else{box(F0,lu-1.8,.45,-1.9,1.5,.9,1.5,CON,sd,'5');add(tank,m4.multiplyMatrices(F0,mt4(lu-1.8,.9,-1.9,1.1,1.1,1.1)),b2)}}
    if(near||d<RR/3){if(sd%5<2){add(bx,m4.multiplyMatrices(F0,mt4(lu*.55,.75,-lw*.3,2.0,.06,1.1,0,.5)),SOL);add(cyl,m4.multiplyMatrices(F0,mt4(lu*.55,1.18,-lw*.3-.62,.24,2.1,.24).multiply(new T.Matrix4().makeRotationZ(Math.PI/2).multiply(new T.Matrix4().makeScale(1,1,1)))),WHT)}
     add(cyl,m4.multiplyMatrices(F0,mt4(lu*.3,.6,-1,.025,1.2,.025)),GRY);add(dish,m4.multiplyMatrices(F0,mt4(lu*.3,1.35,-1,1,1,1,.6,.9)),WHT);
     if(sd%4===1&&s!==3){const y=1.75,xa=lu*.2,xb=lu*.85;for(const x of[xa,xb])add(cyl,m4.multiplyMatrices(F0,mt4(x,.9,-lw*.2,.025,1.8,.025)),GRY);let x=xa+.2,z=0;while(x<xb-.6&&z<8){const cw=.4+(H(sd,z,1,1)%50)/100;quad(kit,F0,[[x,y-.8,-lw*.2],[x+cw,y-.76,-lw*.2+.05],[x+cw,y,-lw*.2],[x,y,-lw*.2]],[0,0,1],u0,CLO[H(sd,z,2,2)%10]);x+=cw+.12;z++}}
     if(s===3||sd%6===0)for(const x of[.4,lu/2,lu-.4])for(const zz of[-.4,-lw+.4]){box(F0,x,.7,zz,.3,1.4,.3,CON,sd,'5');for(const e of[-1,1])for(const j of[-1,1])add(cyl,m4.multiplyMatrices(F0,mt4(x+e*.09,1.75,zz+j*.09,.009,.9,.009)),C('#5a3a28'))}}}}
  cnt++}
 const G=(o,x)=>{const g=new T.BufferGeometry(),f=(k,a,s)=>g.setAttribute(k,new T.Float32BufferAttribute(a,s));f('position',o.p,3);if(o.n)f('normal',o.n,3);if(o.u&&o.u.length)f('uv',o.u,2);if(o.c&&o.c.length)f('color',o.c,x||3);g.setIndex(o.i);return g};
 const W=G({p:P,n:Nn,u:U,c:Co,i:I});W.setAttribute('aB',new T.Float32BufferAttribute(B,4));W.setAttribute('aE',new T.Float32BufferAttribute(E,3));
 const mesh=(g,m,sh)=>{const k=new T.Mesh(g,m);k.castShadow=!!sh&&!phone;k.receiveShadow=true;S.add(k);return k};mesh(W,mk(0),1);
 mesh(G({...kit,u:null}),new T.MeshStandardMaterial({vertexColors:true,roughness:.7,side:T.DoubleSide}),1);
 const bc=document.createElement('canvas');bc.width=128;bc.height=128;{const x=bc.getContext('2d');x.fillStyle='#fff';for(let i=0;i<9;i++)x.fillRect(4+i*14.2,0,2.6,128);x.fillRect(0,0,128,6);x.fillRect(0,14,128,3);x.fillRect(0,112,128,4)}const bt=new T.CanvasTexture(bc);bt.wrapS=T.RepeatWrapping;bt.anisotropy=8;
 const R1=mesh(G(rl),new T.MeshStandardMaterial({color:'#2b2b2d',alphaMap:bt,transparent:true,depthWrite:false,side:T.DoubleSide,roughness:.6}));R1.renderOrder=1;
 mesh(G(ac),new T.MeshStandardMaterial({map:Sf.t('ac'),roughness:.6}));
 const sm=new T.MeshStandardMaterial({map:Sf.t('signs'),roughness:.55,emissive:'#ffffff',emissiveIntensity:0});sm.emissiveMap=sm.map;mesh(G(sg),sm,1);
 const K=mesh(G(sk,4),new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));K.renderOrder=1;K.receiveShadow=false;
 // the wider town: one box each, same facades
 {const hb=new T.BoxGeometry(1,1,1).translate(0,.5,0),Lb=phone?city.b.filter((_,i)=>i%5!==0):city.b,I=new T.InstancedMesh(hb,mk(1),Lb.length),J=new T.InstancedMesh(hb.clone(),M.roofc,Lb.length),K=new T.InstancedMesh(tank,new T.MeshStandardMaterial({color:'#1b1c1e',roughness:.6}),Lb.length),q=new T.Matrix4(),c=new T.Color(),a=new Float32Array(Lb.length*4);let nt=0;
  Lb.forEach((b,i)=>{const[x,y,w,d,h]=b,sd=(i*53+7)%4093,r=H(sd,9,9,9)%100,big=h>220,s=big?(r<82?1:2):r<56?0:r<84?1:r<92?3:0,g=big?2:r%3===0?2:r%5===0?1:0;q.makeScale(w/10,h/10,d/10).setPosition(x,-.05,-y);I.setMatrixAt(i,q);c.copy(TINT[H(sd,5,5,5)%TINT.length]);if(s===3)c.set('#a9a398');if(big)c.lerp(C('#dedad0'),.5);I.setColorAt(i,c);a.set([sd,s+4*g,Math.max(1,Math.round(h/31)),0],i*4);q.makeScale(3.1,h>60?2.5:1.1,3.1).setPosition(x+(i%3-1)*2.4,h/10-.1,-y+(i%2?2.4:-2.4));J.setMatrixAt(i,q);if(x*x+y*y<750**2&&!big&&!phone){q.makeScale(1.1,1.1,1.1).setPosition(x+(i%3-1)*2.4,h/10+(h>60?2.4:1),-y+(i%2?2.4:-2.4));K.setMatrixAt(nt++,q)}});
  hb.setAttribute('aB',new T.InstancedBufferAttribute(a,4));K.count=nt;for(const m of[I,J,K]){m.frustumCulled=false;S.add(m)}}
 X.night=X.night||[];X.night.push(n=>{sm.emissiveIntensity=uN.value*.42});
 console.info('neighbours',cnt,'verts',P.length/3,'kit',kit.i.length/3)}

export async function buildExterior(X){
 const {S,R,cam,TL,GL,M,TM,tex,mt,cl,lit,CTX,uT,uN,U,sun,phone,trees,flora,got,each,mname,flat,put,unpack,redraw}=X;X.night=[];
 // every lit room keeps its own bulb: amber lamps, plain white, some dimmed
 for(const k in TM)if(TM[k]!==M[k]&&k!=='glass'){const m=TM[k],f=m.onBeforeCompile,key=m.customProgramCacheKey();m.onBeforeCompile=(s,r)=>{f(s,r);s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','if(vW.y>3.95){vec3 qe=floor(vec3(vW.x/4.3+40.,(vW.y-4.)/3.15,vW.z/4.3+40.));float qh=fract(sin(dot(qe,vec3(7.31,51.7,23.9)))*9631.7);outgoingLight*=mix(vec3(1.),(qh<.55?vec3(1.16,.84,.50):qh<.85?vec3(1.10,.92,.70):vec3(.96,1.,1.04))*mix(.55,1.40,fract(qh*17.3)),clamp(uN,0.,1.));if(fract(qh*5.71)<.20)outgoingLight*=mix(1.,.20,clamp(uN,0.,1.));}\n#include <opaque_fragment>');if(k==='ceil')s.fragmentShader=s.fragmentShader.replace('*uN*step(.42,hh)*(.16','*uN*step(5.,vW.y)*step(.42,hh)*(.16').replace('#include <opaque_fragment>','if(vW.y<5.)outgoingLight=diffuseColor.rgb*vec3(.36,.27,.18)*(.16+.55*uN)+outgoingLight*.35;\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>key+'bulb'}
 // ground-floor glass: warm rooms behind it after dark
 {const m=M.glass;m.onBeforeCompile=s=>{s.uniforms.uN=uN;s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <project_vertex>',VW);s.fragmentShader='varying vec3 vW;uniform float uN;\n'+s.fragmentShader.replace('#include <opaque_fragment>','if(vW.y<3.7&&abs(vW.x)<30.&&abs(vW.z)<25.){outgoingLight=outgoingLight*mix(.8,.35,min(uN,1.))+vec3(1.,.60,.28)*(.05+uN*(.16+.13*smoothstep(.4,2.9,vW.y)));diffuseColor.a=mix(diffuseColor.a,.52,min(uN,1.));}\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>'gfg'}
 const Sf=surfaces(X),sitT=Sf.t('site',0);sitT.flipY=false;sitT.wrapS=sitT.wrapT=T.ClampToEdgeWrapping;M.playA.color.set('#a65a42');M.playB.color.set('#7f9390');
 const groundM=gt=>{const m=new T.MeshStandardMaterial({map:gt,roughness:1});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{dL:{value:Sf.t('lawn_d')},dS:{value:Sf.t('soil_d')},dW:{value:sitT},uSt:{value:Sf.stain}});s.vertexShader='varying vec3 vG;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvG=(modelMatrix*vec4(transformed,1.)).xyz;');s.fragmentShader='varying vec3 vG;uniform sampler2D dL,dS,uSt,dW;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 {vec3 m0=diffuseColor.rgb;float gr=smoothstep(.0,.05,m0.g-m0.r*.92);vec3 n1=texture2D(uSt,vG.xz/83.).rgb,n2=texture2D(uSt,vG.zx/19.).rgb;gr=clamp(gr*.75+(n1.b-.5)*1.1+(n2.b-.5)*.5,0.,1.);
 {float sl=smoothstep(.03,.10,m0.r-m0.b)*(1.-gr),pt=smoothstep(.44,.60,texture2D(uSt,vG.zx/47.).g*.55+n2.g*.45);m0=mix(m0,vec3(.15,.175,.06)*(.8+.6*n1.r),sl*pt*.8);gr=max(gr,sl*pt*.9);}
 vec3 L=texture2D(dL,vG.xz/2.3).rgb/vec3(.107,.147,.033),D=texture2D(dS,vG.xz/3.1).rgb/vec3(.214,.127,.073);float fd=exp(-length(vViewPosition)/220.);
 vec3 dt=mix(D,L,gr);dt=mix(vec3(1.),clamp(dt,0.,2.6),.25+.75*fd);float wd=(texture2D(dW,(vG.xz/1.4236+vec2(768.,392.))/vec2(1519.,793.)).g-.5)*60.+(n2.r-.5)*3.;diffuseColor.rgb=m0*mix(vec3(1.12,1.,.84),vec3(.86,1.,.74),gr)*dt*(.72+.5*n1.b);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.50,.56,.44),smoothstep(-9.,-1.,wd));}`)};return m};
 const gt=TL.load('tex/ground.jpg',()=>redraw(3)); gt.colorSpace=T.SRGBColorSpace; gt.anisotropy=8; const s=1.4236,gw=1519*s,gh=793*s;
 const gr=new T.Mesh(new T.PlaneGeometry(gw,gh),groundM(gt)); gr.rotation.x=-Math.PI/2; gr.position.set((1519/2-768)*s,-.06,(793/2-392)*s); gr.receiveShadow=true; S.add(gr);
 const far=new T.Mesh(new T.CircleGeometry(6000,48),new T.MeshStandardMaterial({color:'#7d7a55',roughness:1})); far.rotation.x=-Math.PI/2; far.position.y=-1.5; S.add(far);
 // lake: broken bank, slow two-way ripple, the hazed skyline and the lamps lying on the water
 {const w=M.water,NL=phone?10:20,lk={value:new Float32Array(NL*3).fill(-999)};X.lake=()=>{const p=HZ.lk||[],a=[];for(let i=0;i<p.length;i+=3){const d=Math.hypot(p[i]-60,p[i+2]-150);a.push([d,p[i],p[i+1],p[i+2]])}a.sort((x,y)=>x[0]-y[0]);a.slice(0,NL).forEach((q,i)=>lk.value.set(q.slice(1),i*3))};
  w.color.set('#2c4644');w.roughness=.06;w.metalness=0;w.envMapIntensity=1;w.transparent=true;w.normalScale.set(1,1);w.normalMap.repeat.setScalar(1);
  w.onBeforeCompile=s=>{Object.assign(s.uniforms,{uT,uN,uLk:lk,dW:{value:sitT}});
   s.fragmentShader='uniform float uT,uN;uniform vec3 uLk['+NL+'];uniform sampler2D dW;float wh(float x){return fract(sin(x*127.1)*43758.5);}vec2 wSl;\n'+s.fragmentShader
   .replace('#include <normal_fragment_maps>',`{float D=length(vHW-cameraPosition),am=mix(.075,.020,smoothstep(20.,420.,D))*(1.+1.6*hzW.y);vec2 g=vHW.xz;
 vec2 a=texture2D(normalMap,g*.071+vec2(uT*.008,uT*.011)).xy-.5,b=texture2D(normalMap,g.yx*.023-vec2(uT*.004,-uT*.003)).xy-.5,c=texture2D(normalMap,g*.0061+vec2(uT*.0011,0.)).xy-.5;
 float calm=smoothstep(-.12,.16,c.x+.6*c.y);wSl=(a*.9+b*1.1)*am*mix(.45,1.25,calm)*2.;normal=normalize((viewMatrix*vec4(normalize(vec3(-wSl.x,1.,-wSl.y)),0.)).xyz);}`)
   .replace('#include <opaque_fragment>',`{float wd=(texture2D(dW,(vHW.xz/1.4236+vec2(768.,392.))/vec2(1519.,793.)).g-.5)*60.;bool lake=abs(vHW.y-.06)<.05;
 vec3 V=normalize(cameraPosition-vHW),N=normalize(vec3(-wSl.x,1.,-wSl.y)),R=reflect(-V,N);R.y=abs(R.y);float F=.02+.98*pow(1.-max(dot(N,V),0.),5.);
 if(lake){
  // skyline and tree line at the far bank
  float az=atan(R.z,R.x),e=R.y/max(length(R.xz),.01),k=az*46.,i=floor(k),h=.014+.016*wh(i)+.012*step(.86,wh(i+3.7));float sil=smoothstep(h+.012,h-.012,e);vec3 city=mix(vec3(.030,.034,.032),mix(hzA,hzH,.5)*.62,.55);
  outgoingLight=mix(outgoingLight,outgoingLight*.22+city*F*1.1,sil);
  float col=wh(floor(az*230.)),wn=step(.78,col)*sil*smoothstep(.0,.02,e);outgoingLight+=mix(vec3(1.,.55,.24),vec3(.9,.85,.8),step(.95,col))*wn*uN*F*.55*(.4+.6*wh(floor(az*230.)+9.));
  // street lamps: facets that tip the right way make the long broken streaks
  if(uN>.05){vec3 sm=vec3(0.);for(int q=0;q<${NL};q++){vec3 L=uLk[q]-vHW;float d=length(L);vec3 H=normalize(L/d+V);vec2 hs=H.xz/max(H.y,.05)+wSl*1.0;hs-=wSl*2.;float s2=.0028;sm+=exp(-dot(hs,hs)/s2)*(q%7==3?vec3(.85,.9,1.):vec3(1.,.66,.36))/(1.+d*d*.00008);}outgoingLight+=sm*uN*(.03+F)*2.4;}
  float sh=wd+(texture2D(normalMap,vHW.xz*.09).x-.5)*5.;outgoingLight=mix(outgoingLight*vec3(.78,.84,.72)+vec3(.010,.013,.008),outgoingLight,smoothstep(0.,14.,sh));diffuseColor.a=smoothstep(.2,4.5,sh);}}
#include <opaque_fragment>`)};w.customProgramCacheKey=()=>'lake';w.needsUpdate=true}
 const all=[...trees.near.map(t=>[...t,1]),...trees.far], N1=170**2, leafM=flora.map((v,k)=>{const wb=v.tex[0]==='l',t=TL.load(wb?'tex/x/'+v.tex+'.webp':'tex/'+v.tex+'.png',()=>redraw(3));t.colorSpace=T.SRGBColorSpace;t.anisotropy=phone?2:4;
   const m=new T.MeshStandardMaterial({map:t,alphaTest:.4,side:T.DoubleSide,roughness:.72,envMapIntensity:.9,color:new T.Color().setRGB(...[[1.42,1.30,.98],[1.5,1.36,1.02],[2.0,1.85,1.45],[.72,.68,.60]][k])});m.defines={...m.defines,HZ_LEAF:1};m.alphaToCoverage=true;
   m.onBeforeCompile=q=>{q.uniforms.uT=uT;q.uniforms.uN=uN;q.uniforms.uS=U.sd;
    q.vertexShader='uniform float uT;attribute float aA;varying float vA;varying vec3 vC;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvA=aA;vC=mat3(modelMatrix)*mat3(instanceMatrix)*normal;float ph=instanceMatrix[3].x*.31+instanceMatrix[3].z*.23;float sw=max(position.y-.25,0.);transformed.x+=sw*(.02*sin(uT*1.3+ph)+.009*sin(uT*4.3+ph*3.+position.z*22.));transformed.z+=sw*.015*sin(uT*1.05+ph*1.7);');
    q.fragmentShader='varying float vA;varying vec3 vC;uniform float uN;uniform vec3 uS;\n'+q.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;float faceDirection=1.;')
     .replace('#include <map_fragment>',`#include <map_fragment>
 {vec2 lx=dFdx(vMapUv)*512.,ly=dFdy(vMapUv)*512.;float lod=max(0.,.5*log2(max(dot(lx,lx),dot(ly,ly))));diffuseColor.a*=1.+lod*.20;}`)
     .replace('#include <alphatest_fragment>','diffuseColor.a=clamp((diffuseColor.a-.40)/max(fwidth(diffuseColor.a),.001)+.5,0.,1.);if(diffuseColor.a<.04)discard;float lA=diffuseColor.a;diffuseColor.rgb*=mix(.34,1.22,vA);')
     // light coming through the leaves when the sun is behind the crown, and the last sky on the tops at dusk
     .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
#if NUM_DIR_LIGHTS>0
 {vec3 vd=normalize(vHW-cameraPosition);float th=pow(max(dot(vd,normalize(uS)),0.),3.)*.55+.12;reflectedLight.directDiffuse+=directionalLights[0].color*diffuseColor.rgb*vec3(1.25,1.25,.45)*th*vA*.32*step(.02,uS.y+.12);}
#endif
 reflectedLight.indirectDiffuse*=.75+.75*max(normalize(vC).y,0.)*vA;`)
     .replace('#include <opaque_fragment>','#include <opaque_fragment>\ngl_FragColor.a=lA;')};m.customProgramCacheKey=()=>'leaf2';return m});
 const city=await fetch('city.json').then(r=>r.json()); neighbours(X,city,Sf); {const q=new T.Matrix4();
  const rm=new T.InstancedMesh(new T.BoxGeometry(1,.1,1),mt(null,.95),city.r.length);rm.material.color.set('#6b6a68');const fm=new T.InstancedMesh(new T.BoxGeometry(1,.1,1),mt(null,.95),city.r.length);fm.material.color.set('#a9a296');city.r.forEach((r,i)=>{const h=r[1]===r[3],l=Math.abs(r[2]-r[0])+Math.abs(r[3]-r[1]),cx=(r[0]+r[2])/2,cy=-(r[1]+r[3])/2;q.makeScale(h?l:6.5,1,h?6.5:l).setPosition(cx,.02,cy);rm.setMatrixAt(i,q);q.makeScale(h?l:10,1,h?10:l).setPosition(cx,-.01,cy);fm.setMatrixAt(i,q)});for(const m of[rm,fm]){m.frustumCulled=false;S.add(m)}}
 const plants=await fetch('plants.json').then(r=>r.json()); {const g=new T.IcosahedronGeometry(1,phone?2:4),p=g.attributes.position,v=new T.Vector3(),nz=(x,y,z)=>Math.sin(x*7.1+y*3.3)*Math.sin(y*8.7+z*4.1)*Math.sin(z*7.9+x*2.7);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=1+.10*nz(v.x,v.y,v.z)+.07*nz(v.x*2.7,v.y*2.7,v.z*2.7)+.05*nz(v.x*6,v.y*6,v.z*6);p.setXYZ(i,v.x*k,v.y*k*.82+.5,v.z*k)}g.computeVertexNormals();
  const gt=Sf.t('lawn_d'),bm=new T.MeshStandardMaterial({map:gt,roughness:1});bm.onBeforeCompile=q=>{q.vertexShader='varying vec3 vL;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvL=position;');q.fragmentShader='varying vec3 vL;\n'+q.fragmentShader.replace('#include <map_fragment>','vec3 gx=texture2D(map,vL.xz*.55+vL.y*.31).rgb*1.35;diffuseColor.rgb*=gx*(.42+.62*clamp(vL.y*.9,0.,1.));')};
  const I=new T.InstancedMesh(g,bm,plants.b.length),q=new T.Matrix4(),e=new T.Euler(),c=new T.Color(),tn=['#cfe0b0','#e6ecb4','#f2f4c8'];plants.b.forEach((b,i)=>{e.set(0,i*1.7,0);q.compose(new T.Vector3(b[0],.02+(b[4]||0),-b[1]),new T.Quaternion().setFromEuler(e),new T.Vector3(b[2]*1.12,b[2]*1.15,b[2]*1.12));I.setMatrixAt(i,q);I.setColorAt(i,c.set(tn[b[3]]))});I.castShadow=!phone;I.receiveShadow=true;S.add(I);
  // leaves over every shrub and clipped hedge, so none of them ends in a smooth edge
  {const rnd=(()=>{let x=77;return()=>{x=(x*16807)%2147483647;return x/2147483647}})(), card=(o,p,n,sz)=>{const f=n.clone().add(new T.Vector3(rnd()-.5,rnd()-.5,rnd()-.5).multiplyScalar(1.1)).normalize(),t=new T.Vector3().crossVectors(f,new T.Vector3(.1,1,.05)).normalize(),b=new T.Vector3().crossVectors(t,f),a=rnd()*6.283,ca=Math.cos(a),sa=Math.sin(a),t2=t.clone().multiplyScalar(ca).addScaledVector(b,sa),b2=b.clone().multiplyScalar(ca).addScaledVector(t,-sa),k=o.p.length/3,N=n.clone().add(new T.Vector3(0,.5,0)).normalize(),ao=Math.min(1,.42+.6*Math.max(0,n.y)+.12*rnd());for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]]){o.p.push(p.x+(t2.x*i+b2.x*j)*sz,p.y+(t2.y*i+b2.y*j)*sz,p.z+(t2.z*i+b2.z*j)*sz);o.n.push(N.x,N.y,N.z);o.u.push((i+1)/2,(j+1)/2);o.a.push(ao)}o.i.push(k,k+1,k+2,k,k+2,k+3)};
   const mk=o=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(o.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(o.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(o.u,2));g.setAttribute('aA',new T.Float32BufferAttribute(o.a,1));g.setIndex(o.i);return g},Z=()=>({p:[],n:[],u:[],a:[],i:[]});
   const o=Z(),nC=phone?12:30;for(let i=0;i<nC;i++){const y=1-1.25*(i+.5)/nC,r=Math.sqrt(1-y*y),a=i*2.39996,n=new T.Vector3(Math.cos(a)*r,y,Math.sin(a)*r);card(o,new T.Vector3(n.x*.92,n.y*.82+.5,n.z*.92),n,phone?.62:.44)}
   const J=new T.InstancedMesh(mk(o),leafM[1],plants.b.length);J.instanceMatrix.copy(I.instanceMatrix);const tn2=[[.72,.90,.70],[1.05,1.10,.72],[1.25,1.18,.80]];plants.b.forEach((b,i)=>J.setColorAt(i,c.setRGB(...tn2[b[3]])));J.receiveShadow=true;J.frustumCulled=false;S.add(J);
   const h=Z(),A=new T.Vector3(),B=new T.Vector3(),D=new T.Vector3(),n=new T.Vector3(),P=new T.Vector3();for(const src of[got.site,got.context])src&&each(src,q=>{if(q.material!==M.hedge)return;const g=q.geometry,ix=g.index,ps=g.attributes.position,far=src===got.context;for(let t=0;t<ix.count;t+=3){A.fromBufferAttribute(ps,ix.getX(t)).applyMatrix4(q.matrixWorld);B.fromBufferAttribute(ps,ix.getX(t+1)).applyMatrix4(q.matrixWorld);D.fromBufferAttribute(ps,ix.getX(t+2)).applyMatrix4(q.matrixWorld);n.crossVectors(P.copy(B).sub(A),new T.Vector3().copy(D).sub(A));const ar=n.length()/2;n.normalize();if(n.y<-.3)continue;let m=ar*(phone?2.2:far?4:9);while(m>rnd()){m--;let u=rnd(),w=rnd();if(u+w>1){u=1-u;w=1-w}card(h,new T.Vector3().copy(A).addScaledVector(P.copy(B).sub(A),u).addScaledVector(P.copy(D).sub(A),w),n,phone||far?.36:.24)}}});
   if(h.i.length){const K=new T.InstancedMesh(mk(h),leafM[1],1);K.setMatrixAt(0,new T.Matrix4());K.setColorAt(0,c.setRGB(.80,.95,.70));K.receiveShadow=true;K.frustumCulled=false;S.add(K)}
   M.hedge.color.set('#2c401d')}
  const F=new T.InstancedMesh(new T.IcosahedronGeometry(.055,1),new T.MeshStandardMaterial({roughness:.8}),plants.f.length);plants.f.forEach((b,i)=>{q.makeTranslation(b[0],b[2],-b[1]);F.setMatrixAt(i,q);F.setColorAt(i,c.set(['#e3b341','#d9603f','#f4eee2'][b[3]]))});S.add(F)}
 const gm=(p,n,u,i,ao)=>{const g=new T.BufferGeometry();if(u)g.setAttribute('aA',new T.Float32BufferAttribute(ao||new Array(p.length/3).fill(.9),1));g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));if(u)g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(i);return g};
 flora.forEach((v,k)=>{const kind=(t,j)=>{const h=Math.abs(Math.sin(t[0]*12.99+t[1]*78.2)*43758.5)%1;return(h<.40?0:h<.78?1:h<.90?2:3)===k},mine=all.filter(kind),nr=mine.filter(t=>t[0]**2+t[1]**2<N1),fr=mine.filter(t=>t[0]**2+t[1]**2>=N1).filter((_,i)=>!phone||i%2);
  for(const[list,l,b,sh]of[[nr,v.leaf,v.bark,1],[fr,v.far,null,0]]){if(!list.length)continue;const q=new T.Matrix4(),e=new T.Euler(),c=new T.Color(),mk=(g,m)=>{const i=new T.InstancedMesh(g,m,list.length);list.forEach((t,j)=>{const w=t[2]*[1.25,1.05,.9,1.05][k],y=t[2]*[1.05,1.15,1.35,1.35][k];e.set(0,j*2.4,0);q.compose(new T.Vector3(t[0],-.02,-t[1]),new T.Quaternion().setFromEuler(e),new T.Vector3(w,y,w));i.setMatrixAt(j,q);if(m!==M.bark){const a=.5+.5*Math.sin(j*3.3),b=.5+.5*Math.sin(j*1.7+k),y=j%9===4?.35:0;c.setRGB(.86+.42*a+y,.94+.24*b+y*.3,.72+.36*(1-a)-y*.6);i.setColorAt(j,c)}});i.castShadow=!!sh;i.receiveShadow=!!sh;i.frustumCulled=false;if(sh&&m!==M.bark)i.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:m.map,alphaTest:.4,side:T.DoubleSide});S.add(i)};
   mk(gm(l[0],l[1],l[2],l[3],l[4]),leafM[k]);if(b)mk(gm(b[0],b[1],null,b[2]),M.bark)}});

 return{ step(t,dt){}, time(n,t){if(X.lake&&HZ.lk){X.lake();X.lake=null}for(const f of X.night)f(n,t)} }; // step: every drawn frame (seconds). time: n = 0 day .. 1 night, t = slider 0..1
}
