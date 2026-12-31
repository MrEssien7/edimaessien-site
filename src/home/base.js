const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)'),big=matchMedia('(min-width:900px)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
const blip=(t,c,k)=>Math.exp(-(((t-c)*k)**2));
const out3=t=>1-(1-clamp(t))**3,back=(t,s=1.7)=>{t=clamp(t)-1;return 1+(s+1)*t**3+s*t*t};
/* the visitor counter, where there is one: which project was opened, nothing about who opened it */
const tally=(path,title)=>{try{window.goatcounter?.count?.({path,title,event:true})}catch{}};
const dpr=()=>Math.min(2,devicePixelRatio||1);
/* one clock for everything that moves; anything off screen sleeps */
const live=new Set;let clock=0,was=0;
function beat(t){clock=0;const dt=clamp((t-was)/1000,0,.05);was=t;/* one scene in trouble never stops the others */for(const f of live)try{f(t/1000,dt)}catch(e){live.delete(f);console.error(e)}if(live.size)clock=requestAnimationFrame(beat)}
function wake(f){live.add(f);if(!clock){was=performance.now();clock=requestAnimationFrame(beat)}}
const sleep=f=>live.delete(f);
/* seen(el, inside, outside, margin): tells a scene when it comes into view and when it leaves */
function seen(el,on,off,margin='80px'){new IntersectionObserver(e=>e.at(-1).isIntersecting?on():off&&off(),{rootMargin:margin}).observe(el)}
/* a spring you can grab: no bounce unless asked */
class Spring{constructor(v=0,resp=.4,damp=1){this.v=this.to=v;this.s=0;this.set(resp,damp)}set(r,d){const w=2*Math.PI/r;this.k=w*w;this.c=2*d*w;return this}
 step(dt){let n=Math.max(1,Math.ceil(dt/.008)),h=dt/n;while(n--){this.s+=(-this.k*(this.v-this.to)-this.c*this.s)*h;this.v+=this.s*h}return this.v}get still(){return Math.abs(this.v-this.to)<.0006&&Math.abs(this.s)<.0006}}
/* a film kept as contact sheets: twelve frames to a picture */
function reel(name,n,w,cols=3,rows=4){const per=cols*rows,S=[],m=Math.ceil(n/per);let asked=0;
 const load=cb=>{if(asked)return;asked=1;let k=0;const next=()=>{if(k>=m)return;const s=k++,im=new Image;im.onload=()=>im.decode().catch(()=>{}).then(()=>{S[s]=im;cb&&cb(s);next()});im.onerror=next;im.src=`/img/${name}-${s}.webp`};next();next()};
 const near=i=>{for(let d=0;d<n;d++)for(const j of[i-d,i+d])if(j>=0&&j<n&&S[Math.floor(j/per)])return j;return-1};
 const put=(x,i,W)=>{const j=near(i);if(j<0)return-1;const k=j%per;x.drawImage(S[Math.floor(j/per)],k%cols*w,Math.floor(k/cols)*w,w,w,0,0,W,W);return j};return{load,near,put}}
/* the signature at the foot of the page, written as you reach it */
function signOff(){const g=$('.sign');g.innerHTML=$('#ink').innerHTML.replace(/<path /g,'<path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" ');new IntersectionObserver((e,o)=>{if(e.at(-1).isIntersecting){g.classList.add('go');o.disconnect()}},{threshold:.4}).observe(g)}
