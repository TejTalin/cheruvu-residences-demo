// What the builder sees. Everything marked "sample" is made up to show the layout; "This visit" is real and stays in this browser tab.
const now=()=>performance.now();
const S={start:now(),film:null,open:{},cur:null,at:0,leads:[],walks:0};
const key=(n,f)=>`${n}${f}`;
export function seen(n,f){const t=now();if(S.cur)S.open[S.cur]=(S.open[S.cur]||0)+(t-S.at)/1000;S.cur=n&&f?key(n,f):null;S.at=t;if(S.cur)S.open[S.cur]??=0}
export const watched=(s,done)=>{if(!S.film||s>S.film.s)S.film={s,done}};
export const walked=()=>S.walks++;
export const lead=(what,msg)=>S.leads.unshift({what,msg,t:new Date()});
const dur=s=>s<60?Math.round(s)+' s':Math.floor(s/60)+' min '+Math.round(s%60)+' s';
const hash=(a,b)=>{const x=Math.sin(a*12.9898+b*78.233)*43758.5453;return x-Math.floor(x)};
export function ownerView(d,{NF,F,status,go}){
 seen();const col=['04','02','03','01'],ROW=[...Array(NF)].map((_,i)=>NF-i),heat=(n,f)=>{const v=.18+.5*hash(n*3.1,+f*7.7)+(F[f].lake?.22:0)+(n>7?.12:0);return Math.min(1,v)};
 const mine=Object.entries(S.open).sort((a,b)=>b[1]-a[1]),cnt=s=>{let c=0;for(const n of ROW)for(const f of col)if(status(n,f)===s)c++;return c};
 const L=[['R. K., Kondapur','1104','4 PM, Saturday','Visit booked'],['S. M., Dubai','904','Video call, Sunday','Follow up'],['A. P., Nallagandla','702','11 AM, Sunday','Visit booked'],['V. R., New Jersey','1202','Asked for payment plan','New']];
 d.innerHTML=`<div class="ow"><header><div><h2 tabindex="-1" autofocus>Owner view</h2><p>What your sales team sees while buyers explore.</p></div><button id="ox" aria-label="Close owner view">Close</button></header>
 <section class="live"><h3>This visit <span class="dot">live</span></h3><p class="cap">Real activity from this tab, right now.</p>
 <div class="nums"><div><b>${dur((now()-S.start)/1000)}</b>on the site</div><div><b>${mine.length}</b>${mine.length===1?'flat':'flats'} opened</div><div><b>${S.leads.length}</b>${S.leads.length===1?'enquiry':'enquiries'}</div></div>
 ${S.film?`<ul><li><b>The film</b><span>${S.film.done?'watched to the end':'stopped at '+dur(S.film.s)}</span></li></ul>`:''}
 ${mine.length?`<ul>${mine.slice(0,4).map(([k,s])=>`<li><b>Flat ${k}</b><span>${dur(s)}</span></li>`).join('')}</ul>`:'<p class="cap">Open a flat, then come back here to see it recorded.</p>'}
 ${S.leads.length?`<ul>${S.leads.slice(0,3).map(l=>`<li><b>${l.what}</b><span>${l.t.toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'})}</span></li>`).join('')}</ul>`:''}</section>
 <section><h3>Last 7 days <span class="smp">sample data</span></h3><div class="nums"><div><b>412</b>visitors</div><div><b>6 min</b>average time</div><div><b>37</b>enquiries</div><div><b>11</b>site visits</div></div>
 <h3 style="margin-top:18px">Where buyers look <span class="smp">sample data</span></h3><div class="heat"><i></i>${col.map(f=>`<em>${f}</em>`).join('')}${ROW.map(n=>`<i>${n}</i>`+col.map(f=>{const st=status(n,f);return`<button data-n="${n}" data-f="${f}" class="${st}" style="--h:${heat(n,f).toFixed(2)}" aria-label="Flat ${key(n,f)}, ${st}">${st==='Sold'?'Sold':''}</button>`}).join('')).join('')}</div><p class="cap">Brighter means more time spent. ${cnt('Available')} available, ${cnt('Held')} held, ${cnt('Sold')} sold.</p></section>
 <section><h3>Enquiries <span class="smp">sample data</span></h3><ul class="leads">${L.map(l=>`<li><div><b>${l[0]}</b><span>Flat ${l[1]}. ${l[2]}</span></div><u>${l[3]}</u></li>`).join('')}</ul><p class="cap">Each enquiry arrives on WhatsApp with the exact flat, floor and visit time.</p></section></div>`;
 d.querySelector('#ox').onclick=()=>d.close();d.querySelectorAll('.heat button').forEach(b=>b.onclick=()=>{d.close();go('flat',{n:+b.dataset.n,f:b.dataset.f})});d.showModal();d.scrollTop=0}
export const session=S;
