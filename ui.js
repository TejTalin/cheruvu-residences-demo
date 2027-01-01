// Folding panels, small-screen menu, zoom and scale. Reads and drives the scene through window.demo only.
const $=i=>document.getElementById(i),small=matchMedia('(max-width:1240px),(max-height:560px)'),phone=matchMedia('(max-width:700px),(max-height:560px)');
const el=(t,id,html,parent=document.body)=>{const e=document.createElement(t);if(id)e.id=id;e.innerHTML=html;parent.append(e);return e};
const menu=el('button','menu','Menu');menu.className='card';menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-controls','bar');
const go=el('button','go','Walk inside');go.onclick=()=>$('bW').click();
const shut=()=>{document.body.classList.remove('menu');menu.setAttribute('aria-expanded','false')};
menu.onclick=e=>{e.stopPropagation();const on=document.body.classList.toggle('menu');menu.setAttribute('aria-expanded',on)};
const own=el('button','mO','Owner view',$('bar'));own.className='mo';own.onclick=()=>$('ownb').click();
const sal=el('button','mS','Sales-office screen',$('bar'));sal.setAttribute('aria-pressed',new URLSearchParams(location.search).has('sales'));sal.onclick=()=>{const v=!document.body.classList.contains('sales');demo.sales(v);sal.setAttribute('aria-pressed',v)};sal.className='mo';
$('bar').addEventListener('click',()=>setTimeout(shut,0));addEventListener('pointerdown',e=>{if(!e.target.closest('#bar,#menu'))shut()});addEventListener('keydown',e=>{if(e.key==='Escape')shut()});

// weather: beside the clock on wide screens, in the menu on small ones
const wx=document.createElement('select');wx.id='wx';wx.setAttribute('aria-label','Weather');wx.innerHTML=[['clear','Clear sky'],['hazy','Hazy'],['cloudy','Cloudy'],['rain','Monsoon rain'],['after','After rain']].map(a=>`<option value="${a[0]}">${a[1]}</option>`).join('');wx.onchange=()=>demo.weather(wx.value);wx.onclick=e=>e.stopPropagation();
const wp=()=>small.matches?$('bar').append(wx):$('clock').prepend(wx);small.addEventListener('change',wp);wp();

// side panel: one button folds it to its title. The choice holds while you move between flats.
let folded=phone.matches&&false;const P=$('panel');
const fold=()=>{P.classList.toggle('min',folded);const b=P.querySelector('.pt');if(b){b.textContent=folded?'Show':'Hide';b.setAttribute('aria-expanded',!folded)}};
new MutationObserver(()=>{if(!P.firstElementChild||P.querySelector('.pt'))return;const b=document.createElement('button');b.className='pt';b.onclick=e=>{e.stopPropagation();folded=!folded;fold()};P.prepend(b);fold()}).observe(P,{childList:true});
// walk panel: starts folded on small screens
let lmin=small.matches;const L=$('look');const lf=()=>{L.classList.toggle('min',lmin);const b=$('lks');if(b){b.textContent=lmin?'Rooms':'Hide';b.setAttribute('aria-expanded',!lmin)}};
new MutationObserver(()=>{const a=$('lb');if(!a||$('lks'))return;const b=document.createElement('button');b.id='lks';b.onclick=()=>{lmin=!lmin;lf()};a.after(b);lf()}).observe(L,{childList:true});
L.addEventListener('click',e=>{if(phone.matches&&e.target.closest('[data-room],[data-fm]')){lmin=true;lf()}});

// zoom and scale
const Z=el('div','zoom','<button aria-label="Zoom in">+</button><input type="range" min="0" max="100" step="1" aria-label="Zoom"><button aria-label="Zoom out">−</button>');Z.className='card';
const [zi,zs,zo]=Z.children,S=el('div','scale','<span></span><i></i>');S.className='card';S.setAttribute('aria-label','Scale');
const step=d=>demo.zoom(Math.min(1,Math.max(0,demo.zoom()+d)));zi.onclick=()=>step(.1);zo.onclick=()=>step(-.1);
zs.oninput=()=>demo.zoom(zs.value/100,true);let last='';
setInterval(()=>{if(!window.demo?.zoom)return;if(document.activeElement!==zs||!zs.matches(':active'))zs.value=Math.round(demo.zoom()*100);
 if(getComputedStyle(S).display==='none')return;const k=demo.pxPerM();if(!(k>0))return;const nice=[1,2,5,10,20,50,100,200,500].find(m=>m*k>=46)||500,w=Math.round(nice*k);const t=nice+' m, '+Math.round(nice*3.28084)+' ft';if(t+w!==last){last=t+w;S.firstChild.textContent=t;S.lastChild.style.width=Math.min(w,190)+'px'}},160);
