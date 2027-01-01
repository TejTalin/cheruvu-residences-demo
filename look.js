// Camera, light, reflections and grading. Owned by the lighting work stream.
import * as T from 'three';
// weather now: o cloud cover, h haze. wx.js writes the same object.
export const WN={o:0,h:1};
// slider t, zenith, horizon (sun side), sun glow, night amount, sun strength, sun colour, sky fill
export const KEY=[[0,'#5f7fa8','#f0c096','#ff9a55',.3,1.7,'#ffae74',.54],[.14,'#4579b4','#dcdcd0','#ffcf96',.04,3.4,'#ffd9ab',.42],[.45,'#2f6cb0','#cbd9df','#ffe6bd',0,4.1,'#fff0da',.42],[.70,'#2b6cab','#d8d6c8','#ffd29a',0,4.2,'#ffe0b6',.40],[.80,'#2c68a2','#ecc79c','#ffae66',.12,4.0,'#ffca92',.48],[.87,'#274f7e','#f6a15e','#ff7434',.52,2.7,'#ffab6e',.44],[.93,'#18365e','#9a7d84','#e06a3e',.92,.42,'#94a8d6',.88],[1,'#0a1430','#22304c','#1c2740',1,.40,'#8ea8e0',.46]];

const pl=(x=0,y=0,z=0,w=0)=>({x,y,z,w}), MW=1024, MH=536;
export const HZ={h:pl(),a:pl(),s:pl(0,1,0),p:pl(150,2900,.001,.055),l:pl(),wx:pl(),map:new T.DataTexture(new Uint8Array(MW*MH*4),MW,MH),w:MW,h2:MH,
 px:(x,z)=>[(x/1.4236+768)/1519*MW,(z/1.4236+392)/793*MH],
 // one light: position, colour, height of the source, strength
 add(x,z,c,h=8,k=1,rad=0){const[u,v]=HZ.px(x,z),m=2.112,R=Math.ceil((h*3.2+rad)/m),d=HZ.f;for(let j=Math.max(0,Math.floor(v-R));j<=Math.min(MH-1,v+R);j++)for(let i=Math.max(0,Math.floor(u-R));i<=Math.min(MW-1,u+R);i++){const q=Math.max(0,Math.hypot((i+.5-u)*m,(j+.5-v)*m)-rad)/h,e=k*Math.pow(1+q*q,-1.7)*(1-Math.min(1,q/3.2)**2),o=(j*MW+i)*3;d[o]+=c[0]*e;d[o+1]+=c[1]*e;d[o+2]+=c[2]*e}},
 f:new Float32Array(MW*MH*3),bake(){const d=HZ.map.image.data;for(let i=0;i<MW*MH;i++)for(let k=0;k<3;k++)d[i*4+k]=Math.min(255,Math.sqrt(HZ.f[i*3+k]/2.2)*255);HZ.map.needsUpdate=true}};
{const m=HZ.map;m.minFilter=m.magFilter=T.LinearFilter;m.generateMipmaps=false;m.clone=()=>m;m.needsUpdate=true;
 const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=MW;c.height=MH;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,MW,MH);const p=x.getImageData(0,0,MW,MH).data,d=m.image.data;for(let i=0;i<MW*MH;i++)d[i*4+3]=p[i*4];m.needsUpdate=true};im.src='tex/x/site.jpg';
 const C=T.ShaderChunk, u={hzH:{value:HZ.h},hzA:{value:HZ.a},hzS:{value:HZ.s},hzP:{value:HZ.p},hzL:{value:HZ.l},hzM:{value:m},hzW:{value:HZ.wx}};
 for(const k in T.ShaderLib)if(T.ShaderLib[k].uniforms?.fogColor)Object.assign(T.ShaderLib[k].uniforms,u);
 C.fog_pars_vertex='#ifdef USE_FOG\nvarying float vFogDepth;varying vec3 vHW;\n#endif';
 C.fog_vertex='#ifdef USE_FOG\nvFogDepth=-mvPosition.z;vHW=cameraPosition+mvPosition.xyz*mat3(viewMatrix);\n#endif';
 C.fog_pars_fragment=`#ifdef USE_FOG
uniform vec3 fogColor;uniform float fogNear,fogFar;varying float vFogDepth;varying vec3 vHW;uniform vec3 hzH,hzA,hzS;uniform vec4 hzP,hzL,hzW;uniform sampler2D hzM;
vec4 hzT(){return texture2D(hzM,(vHW.xz/1.4236+vec2(768.,392.))/vec2(1519.,793.));}
vec3 hazed(vec3 c){vec3 r=vHW-cameraPosition;float D=length(r),y0=max(cameraPosition.y,0.),y1=max(vHW.y,0.),b=hzP.w,lo=min(y0,y1),hi=max(max(y0,y1),lo+.4);vec4 t=hzT();
 float base=max(D-hzP.x,0.)/hzP.y,av=(exp(-b*lo)-exp(-b*hi))/(b*(hi-lo)),pa=.82+.18*sin(vHW.x*.021+hzL.y*.05+1.7*sin(vHW.z*.013))*sin(vHW.z*.017-hzL.y*.037);
 float low=max(D-45.,0.)*av*hzP.z*(.30+1.25*t.a)*pa;vec2 q=normalize(r.xz+1e-5),s2=normalize(hzS.xz+1e-5);float s=.5+.5*dot(q,s2);
 vec3 f=mix(hzA,hzH,s*s),lc=f*hzL.z+t.rgb*t.rgb*vec3(.55,.42,.30)*hzL.x*.10;float A=1.-exp(-base),B=1.-exp(-min(low,1.6));
 c=mix(c,lc,B);return mix(c,f,min(A,.965));}
#endif`;
 // rain on open ground: darker, smoother, with standing water and rings where drops land
 C.normal_fragment_maps+=`
#if defined(STANDARD)&&defined(USE_FOG)&&!defined(USE_LIGHTMAP)&&!defined(HZ_LEAF)
if(hzW.x>.01&&(vHW.y<3.&&!(abs(vHW.x)<25.&&abs(vHW.z)<20.)||vHW.y>47.9)){float up=(vec4(nonPerturbedNormal,0.)*viewMatrix).y;if(up>.7){
 float gn=smoothstep(.0,.035,diffuseColor.g-diffuseColor.r);vec2 g=vHW.xz;
 float pd=smoothstep(.12,.34,sin(g.x*.33+1.3*sin(g.y*.21))*sin(g.y*.29+1.1*sin(g.x*.17))+.3*sin(g.x*1.3+g.y*.7)*sin(g.y*1.1))*(1.-gn)*hzW.x;
 diffuseColor.rgb*=1.-hzW.x*(.40-.12*gn)-.14*pd;roughnessFactor=mix(roughnessFactor,mix(.38,.05,pd),hzW.x*(1.-gn));
 vec3 wn=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;normal=normalize(mix(normal,wn,max(pd,.45*hzW.x*(1.-gn))));
 float dd=length(vHW-cameraPosition);if(hzW.y>.01&&dd<38.&&gn<.5){vec2 rp=vec2(0.);for(int k=0;k<2;k++){vec2 q=g*(2.1+.9*float(k))+float(k)*3.7,c=floor(q),f=fract(q)-.5;float h0=fract(sin(dot(c,vec2(127.1,311.7)))*43758.5),t=fract(hzW.z*1.15+h0),e=length(f-(vec2(h0,fract(h0*17.3))-.5)*.4);rp+=normalize(f+1e-4)*sin((e-t*.42)*46.)*smoothstep(.09,0.,abs(e-t*.42))*(1.-t);}
 normal=normalize(normal+(viewMatrix*vec4(rp.x,0.,rp.y,0.)).xyz*.16*(1.-smoothstep(18.,38.,dd)));}}}
#endif
`;
 C.fog_fragment='';
 C.opaque_fragment+='\n#ifdef USE_FOG\ngl_FragColor.rgb=hazed(gl_FragColor.rgb);\n#endif\n'; // before tone mapping, so phone and desktop match
 C.lights_fragment_end+=`
#if defined(USE_FOG)&&!defined(USE_LIGHTMAP)
if(hzL.x>.001&&vHW.y<11.){vec3 hl=hzT().rgb;hl*=hl;float ny=(vec4(normal,0.)*viewMatrix).y;
#ifdef HZ_LEAF
 float hf=smoothstep(11.,5.,vHW.y)*(.95-.45*ny);
#else
 float hf=smoothstep(10.,4.5,vHW.y)*mix(.42,smoothstep(6.4,3.2,vHW.y),max(ny,0.))*step(-.6,ny);
#endif
 reflectedLight.directDiffuse+=hl*hf*hzL.x*2.2*BRDF_Lambert(material.diffuseColor);}
#endif
`}
const SKY=`varying vec3 d;uniform vec3 zen,hor,glow,sd,anti;uniform float n,lo,g,lt,tm,ov;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float v(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*v(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.1;a*=.5;}return s;}
void main(){vec3 q=normalize(d);float y=max(q.y,0.),m=max(dot(q,sd),0.),s=.5+.5*dot(normalize(q.xz+1e-5),normalize(sd.xz+1e-5));
vec3 hz=mix(anti,hor,s*s);float k=1.-exp(-y*mix(6.4,6.,lo));vec3 c=mix(hz,zen,k);
c+=vec3(.30,.17,.09)*lt*exp(-y*13.);
c+=glow*(pow(m,5.)*.16+pow(m,36.)*.30+pow(m,420.)*1.3+pow(m,3000.)*3.)*(1.-.75*n)*(1.-ov);
if(q.y>.015){vec2 p=q.xz/(q.y+.16)+vec2(tm*.014,tm*.004);vec2 w=vec2(fb(p*.7),fb(p*.7+4.));float f=fb(p*vec2(1.15,.75)+w*1.3+2.),a=smoothstep(.50,.80,f)*smoothstep(.015,.22,q.y);
 vec3 cl=mix(hz*1.05+.10*(1.-n),mix(vec3(1.02,1.,.97),glow*1.05,lo)*(1.-.88*n),.35+.5*s);c=mix(c,cl,a*mix(.62,.5,lo)*(1.-.55*n));
 c+=vec3(.7,.78,.95)*smoothstep(.75,1.,n)*step(.9986,h(floor(q.xz/(q.y+.3)*260.)))*smoothstep(.12,.45,q.y)*(1.-a);}
c+=mix(vec3(1.,.95,.85),glow,lo*.6)*smoothstep(.99990,.99996,m)*26.*(1.-n)*pow(1.-ov,3.);
if(ov>.01){vec2 p=q.xz/(y+.22)+vec2(tm*.02,tm*.006);vec2 w=vec2(fb(p*.5+1.),fb(p*.5+7.));float f=fb(p*.8+w*1.6);float L=dot(mix(hz,zen,.35),vec3(.3,.55,.15));vec3 gr=L*mix(vec3(.80,.84,.90),vec3(1.16,1.17,1.16),smoothstep(.25,.75,f));gr=mix(hz,gr,smoothstep(0.,.16,y)*.9+.1);gr+=vec3(.15,.095,.06)*lt*(.35+.65*exp(-y*3.));c=mix(c,gr,ov*.97);}
gl_FragColor=vec4(c*g,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
const VQ='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
export function makeLook({R,S,cam,phone,M,TM,U,uN,uT,sun,hemi,sky}){
 U.anti={value:new T.Color()};U.lo={value:0};U.g={value:1};U.lt={value:0};U.tm={value:0};U.ov={value:0};
 const sm=sky.material;sm.uniforms=U;sm.fragmentShader=SKY;sm.toneMapped=true;sm.needsUpdate=true;
 S.fog.near=150;S.fog.far=2900;
 S.userData.look={q:3,expo:1,pre:null};const X=S.userData.look; // q 3 full, 2 no contact shade, 1 no glow or mirror
 let expo=1,sI=1,hI=1,night=0,lamps=0;const hz=new T.Color(),an=new T.Color(),dir=new T.Vector3(),sz=new T.Vector2();
 
 const post=!phone&&R.capabilities.isWebGL2&&!!R.extensions.get('EXT_color_buffer_float');
 let rt=null,ao,ab,b1,b2,b3,b4,W=0,H=0;const qs=new T.Scene(),qc=new T.Camera(),qg=new T.BufferGeometry();
 qg.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));qg.setAttribute('uv',new T.Float32BufferAttribute([0,0,2,0,0,2],2));
 const qm=new T.Mesh(qg);qm.frustumCulled=false;qs.add(qm);
 const mk=(f,u,o={})=>new T.ShaderMaterial({vertexShader:VQ,fragmentShader:'varying vec2 u;\n'+f,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false,...o});
 const PI=new T.Matrix4(),px=new T.Vector2(),hp=new T.Vector2(),bp=new T.Vector2();
 const VP='uniform sampler2D dep;uniform mat4 pi;vec3 vp(vec2 p){vec4 q=pi*vec4(p*2.-1.,texture2D(dep,p).r*2.-1.,1.);return q.xyz/q.w;}\n';
 // contact shade: ten taps in a spiral over a real 1.9 m reach, half size
 const mAO=mk(VP+`uniform vec2 px;uniform float ps;void main(){float z0=texture2D(dep,u).r;if(z0>=.99999){gl_FragColor=vec4(1.,1e4,0.,1.);return;}vec3 p=vp(u);
 if(-p.z>620.){gl_FragColor=vec4(1.,-p.z,0.,1.);return;}
 vec3 r=vp(u+vec2(px.x,0.))-p,l=p-vp(u-vec2(px.x,0.)),t=vp(u+vec2(0.,px.y))-p,b=p-vp(u-vec2(0.,px.y));vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));
 float R=1.9,sr=clamp(R*ps/-p.z,2.5,70.),s=0.;vec2 f=floor(gl_FragCoord.xy);float ph=6.2832*fract(52.9829189*fract(dot(f,vec2(.06711056,.00583715))));
 for(int i=0;i<10;i++){float k=(float(i)+.5)/10.,a=ph+k*6.2832*3.;vec3 v=vp(u+vec2(cos(a),sin(a))*k*sr*px)-p;float vv=dot(v,v),vn=dot(v,n)-.02+p.z*.0009-.085*sqrt(vv),q=max(R*R-vv,0.);s+=q*q*q*max(vn/(.02+vv),0.);}
 float A=max(0.,1.-s*5./(10.*pow(R,6.))*1.5);A=mix(A,1.,smoothstep(220.,600.,-p.z));A=mix(1.,A,smoothstep(5.,14.,-p.z)); // close to the eye the reach is cut short and depth rounding drew stripes
 gl_FragColor=vec4(A,-p.z,0.,1.);}`,{dep:{value:null},pi:{value:PI},px:{value:hp},ps:{value:1}});
 const mBl=mk(`uniform sampler2D t;uniform vec2 px;void main(){vec2 c=texture2D(t,u).rg;float s=0.,w=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){vec2 q=texture2D(t,u+vec2(float(i),float(j))*px).rg;float k=max(0.,1.-abs(q.g-c.g)/(.25+c.g*.012));s+=q.r*k;w+=k;}gl_FragColor=vec4(w>0.?s/w:c.r,c.g,0.,1.);}`,{t:{value:null},px:{value:hp}});
 const mBr=mk(`uniform sampler2D t;uniform vec2 px;uniform float th,ex;vec3 f(vec2 p){vec3 c=min(texture2D(t,p).rgb*ex,vec3(14.));float l=max(c.r,max(c.g,c.b));return c*(smoothstep(th*.75,th*1.5,l))/(1.+l*.25);}void main(){gl_FragColor=vec4((f(u+px*vec2(-1.,-1.))+f(u+px*vec2(1.,-1.))+f(u+px*vec2(-1.,1.))+f(u+px*vec2(1.,1.)))*.25,1.);}`,{t:{value:null},px:{value:px},th:{value:1},ex:{value:1}});
 const mG=mk(`uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+px*1.385).rgb+texture2D(t,u-px*1.385).rgb)*.3162;c+=(texture2D(t,u+px*3.231).rgb+texture2D(t,u-px*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}`,{t:{value:null},px:{value:bp}});
 const mC=mk(VP+`uniform sampler2D t,ao,ba,bb;uniform vec2 hp;uniform float ak,bk,ex,vg;
 float sh(){float z=-vp(u).z;vec2 g=u/hp-.5,i=floor(g),f=fract(g);float s=0.,w=0.;for(int a=0;a<2;a++)for(int b=0;b<2;b++){vec2 o=vec2(float(a),float(b));vec2 q=texture2D(ao,(i+o+.5)*hp).rg;float k=(a==0?1.-f.x:f.x)*(b==0?1.-f.y:f.y);k=(k+.02)*max(.001,1.-abs(q.g-z)/(.3+z*.015));s+=q.r*k;w+=k;}return s/w;}
 void main(){vec3 c=texture2D(t,u).rgb;if(ak>0.&&texture2D(dep,u).r<.99999){float l=dot(c,vec3(.25,.65,.1))*ex;c*=mix(1.,sh(),ak*(1.-.45*clamp(l,0.,1.)));}
 if(bk>0.)c+=(texture2D(ba,u).rgb*.6+texture2D(bb,u).rgb*.55)*bk/ex;
 vec2 v=(u-.5)*1.25;c*=1.-vg*dot(v,v);gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)*.0065;}`,{t:{value:null},dep:{value:null},pi:{value:PI},ao:{value:null},ba:{value:null},bb:{value:null},hp:{value:hp},ak:{value:0},bk:{value:0},ex:{value:1},vg:{value:.12}},{toneMapped:true});
 const pass=(m,to)=>{qm.material=m;R.setRenderTarget(to);R.render(qs,qc)};
 function alloc(w,h){for(const t of[rt,ao,ab,b1,b2,b3,b4])t&&t.dispose();rt?.depthTexture?.dispose();W=w;H=h;const hf={type:T.HalfFloatType,depthBuffer:false},t=(k,o)=>new T.WebGLRenderTarget(Math.max(1,w/k|0),Math.max(1,h/k|0),{...hf,...o});
  rt=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:w*h>3.2e6?2:4,depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType)});const nn={minFilter:T.NearestFilter,magFilter:T.NearestFilter};ao=t(2,nn);ab=t(2,nn);b1=t(4);b2=t(4);b3=t(16);b4=t(16)}
 
 let lt=0,ft=16,cnt=0;function pace(){const n=performance.now(),d=n-lt;lt=n;if(d>200||document.hidden)return;ft+=(d-ft)*.04;if(++cnt>90&&ft>29&&X.q>1){X.q--;cnt=0;ft=20}}
 // the floor-view scrim is written for a display canvas; the half-float chain needs linear values
 let fixed=!post;function scrim(){fixed=true;for(const o of S.children){const m=o.material;if(m?.isShaderMaterial&&m.uniforms.o&&m.transparent){m.fragmentShader=m.fragmentShader.replace('vec4(.055,.125,.12,o*','vec4(.006,.017,.016,1.17*o*');m.needsUpdate=true}}}
 function render(mode){fixed||scrim();
  pace();const walk=mode==='walk',g=walk?1+.45*(1-night):1; // seen from a room, daylight outside runs a little hot
  U.g.value=g;U.tm.value=uT.value;sun.intensity=sI*g;hemi.intensity=hI*g;cam.getWorldDirection(dir);const l=Math.hypot(dir.x,dir.z)||1,sd=U.sd.value,sl=Math.hypot(sd.x,sd.z)||1,s=.5+.5*(dir.x*sd.x+dir.z*sd.z)/l/sl;S.fog.color.copy(an).lerp(hz,s*s).multiplyScalar(g);const cg=U.lt.value*.9*(1-.55*WN.o);HZ.h.x=(hz.r+.30*cg)*g;HZ.h.y=(hz.g+.17*cg)*g;HZ.h.z=(hz.b+.09*cg)*g;HZ.a.x=(an.r+.30*cg)*g;HZ.a.y=(an.g+.17*cg)*g;HZ.a.z=(an.b+.09*cg)*g;HZ.s.x=sd.x;HZ.s.y=sd.y;HZ.s.z=sd.z;HZ.l.y=uT.value;
  const ex=expo*(walk?X.expo:1);R.toneMappingExposure=ex;if(walk&&X.pre)X.pre(cam);
  if(!post||X.off){R.render(S,cam);return}
  R.getDrawingBufferSize(sz);if(sz.x!==W||sz.y!==H)alloc(sz.x,sz.y);
  R.setRenderTarget(rt);R.render(S,cam);
  const su=R.shadowMap.needsUpdate;PI.copy(cam.projectionMatrixInverse);const oa=X.q>2&&!walk&&mode!=='floor'&&mode!=='flat',gl=X.q>1;
  if(oa){hp.set(1/ao.width,1/ao.height);mAO.uniforms.dep.value=rt.depthTexture;mAO.uniforms.ps.value=ao.height*.5*cam.projectionMatrix.elements[5];pass(mAO,ao);mBl.uniforms.t.value=ao.texture;pass(mBl,ab)}
  if(gl){px.set(1/W,1/H);mBr.uniforms.t.value=rt.texture;mBr.uniforms.ex.value=ex;mBr.uniforms.th.value=walk?1.05:1.15-.45*lamps;pass(mBr,b1);
   const bl=(a,b)=>{mG.uniforms.t.value=a.texture;bp.set(1/a.width,0);pass(mG,b);mG.uniforms.t.value=b.texture;bp.set(0,1/a.height);pass(mG,a)};bl(b1,b2);mG.uniforms.t.value=b1.texture;bp.set(1/b1.width,0);pass(mG,b3);bl(b3,b4)}
  const c=mC.uniforms;c.t.value=rt.texture;c.dep.value=rt.depthTexture;c.ao.value=ab.texture;c.ba.value=b1.texture;c.bb.value=b3.texture;c.ak.value=oa?.84:0;c.bk.value=gl?(walk?.16:.13+.34*lamps):0;c.ex.value=ex;c.vg.value=mode==='floor'||mode==='flat'?0:.17;pass(mC,null);R.shadowMap.needsUpdate=su}
 return{render,X,
  compile(){if(post){R.getDrawingBufferSize(sz);alloc(sz.x,sz.y);R.setRenderTarget(rt)}R.compile(S,cam);R.setRenderTarget(null)},
  time(n,t){ // n = 0 day .. 1 night, t = slider 0..1 ; runs after the sun and sky are set
   night=T.MathUtils.smoothstep(n,.3,1);lamps=T.MathUtils.smoothstep(n,.25,.9);sI=sun.intensity;hI=hemi.intensity;const sd=U.sd.value;
   if(t>.85){const k=T.MathUtils.degToRad(5.5-12*(t-.85)/.08),a=Math.atan2(sd.z,sd.x),e=Math.max(k,-.2);sd.set(Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e))}
   U.lt.value=lamps*.42;const lo=U.lo.value=T.MathUtils.smoothstep(t,.68,.86)+T.MathUtils.smoothstep(.16-t,.02,.16);
   hz.copy(U.hor.value);an.copy(U.zen.value).lerp(new T.Color('#bfc3c6').lerp(new T.Color('#c9ab9c'),T.MathUtils.smoothstep(t,.80,.88)),.55*(1-night*.72));an.lerp(hz,.75*(1-Math.min(1,lo)));U.anti.value.copy(an);{const o=U.ov.value=WN.o;if(o){sI*=1-.96*Math.pow(o,1.3);hI*=1+1.15*o;for(const c of[hz,an]){const l=(c.r*.3+c.g*.55+c.b*.15)*(1-.14*o);c.r+=(l*.97-c.r)*o;c.g+=(l-c.g)*o;c.b+=(l*1.05-c.b)*o}U.anti.value.copy(an);U.hor.value.copy(hz)}}
   expo=T.MathUtils.lerp(1.0,1.10,lo)*(1-.04*night);
   const am=1-T.MathUtils.smoothstep(t,.07,.17),pm=T.MathUtils.smoothstep(t,.76,.89);HZ.p.z=(.00045+.0019*am+.0026*pm)*WN.h;HZ.p.w=1/(15+6*pm);HZ.p.y=(2750-500*am-800*pm)/Math.pow(WN.h,.9);HZ.l.z=1+.10*am+.12*pm*(1-night*.4);HZ.l.x=4.6*T.MathUtils.smoothstep(uN.value,.25,1.6)},
  size(w,h,pr){} // the drawing buffer is checked on every frame, so pixel-ratio steps are covered too
 }}
