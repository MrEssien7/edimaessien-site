/* ---- work: today is a real date, so the line moves by itself ---- */
(()=>{const y=$('.years'),d=new Date,s=new Date(d.getFullYear(),0,1),now=d.getFullYear()+(d-s)/(365.25*864e5);y.style.setProperty('--now',now.toFixed(3));$$('li',y).forEach(l=>{if(l.style.getPropertyValue('--b').trim()==='now')l.style.setProperty('--b',now.toFixed(3))});
 new IntersectionObserver((e,o)=>{if(e.at(-1).isIntersecting){y.classList.add('in');o.disconnect()}},{threshold:.35}).observe(y)})();

/* ---- people: each line goes up once that person has approved it ---- */
const PEOPLE=[{name:'Lee Bailey',seat:'Manager, Dollarama',says:'Every shift, Edima brought reliability, composure, and genuine care, keeping service steady and accurate even at our busiest hours.'},
 {name:'Daksh Dave',seat:'Teammate, VentureU 2026',says:'He brought structure, curiosity, and calm to our team, turning a week of raw ideas into the pitch that won VentureU.'},
 {name:'Nifemi Koleosho',seat:'Mentee, Computer Science, University of Windsor',says:'As a mentor, Edima is patient, clear, and honest, helping me turn uncertainty into a plan I could act on with confidence.'}];
$('#words').innerHTML=PEOPLE.map(p=>`<li><q>${p.says}</q><small><b>${p.name}</b>${p.seat}</small></li>`).join('');

/* ---- life: the list finishes the sentence, the picture answers ---- */
(()=>{const B=$$('.ask button'),F=$$('.look figure');F.forEach(f=>f.hidden=false);
 function pick(k,first){B.forEach(b=>{const on=b.dataset.look===k;b.setAttribute('aria-pressed',on);b.parentElement.classList.toggle('on',on)});F.forEach(f=>f.classList.toggle('on',f.dataset.is===k));if(!first)$$('img',$(`.look [data-is=${k}]`)).forEach(i=>i.loading='eager')}
 B.forEach(b=>b.onclick=()=>pick(b.dataset.look));pick('car',1);seen($('.look'),()=>$$('.look img').forEach(i=>i.loading='eager'),null,'500px')})();

/* a strip of frames you can take hold of */
function turner(cv,{n,name,size,frame,start=0,grip=.09}){const x=cv.getContext('2d'),F=reel(name,n,size),W=cv.width;let p=start,v=0,held=null,moved=0,last=-1;
 const load=()=>F.load(()=>draw(1)),at=i=>((Math.round(i)%n)+n)%n;
 function draw(force){const fast=Math.abs(v)>34,i=at(p);if((i===last&&!force&&!fast)||F.near(i)<0)return;last=i;x.clearRect(0,0,W,W);if(fast){/* quick enough to smear */for(let j=0;j<4;j++){x.globalAlpha=1/(j+1);F.put(x,at(p-j*v/220),W)}x.globalAlpha=1}else F.put(x,i,W)}
 cv.addEventListener('pointerdown',e=>{held={x:e.clientX,t:performance.now()};moved=1;v=0;cv.classList.add('held');cv.setPointerCapture(e.pointerId)});
 cv.addEventListener('pointermove',e=>{if(!held)return;const d=(e.clientX-held.x)*grip,t=performance.now(),dt=Math.max(4,t-held.t)/1000;p+=d;v=mix(v,d/dt,.35);held={x:e.clientX,t};draw()});
 const off=()=>{held=null;cv.classList.remove('held')};cv.addEventListener('pointerup',off);cv.addEventListener('pointercancel',off);
 return{load,draw,get p(){return p},push(d){v+=d},turn(d){p+=d;moved=1;v=0;draw()},frame(T,dt){if(held)return;const rest=frame?frame(moved):0;v+=(rest-v)*Math.min(1,dt*(Math.abs(v)>Math.abs(rest)?1.7:3));p+=v*dt;draw()}}}
(()=>{const cv=$('.look canvas');const t=turner(cv,{n:36,name:'car',size:600,grip:.085,start:2,frame:moved=>moved||calm.matches?0:2.6});
 cv.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();t.turn(d);cv.setAttribute('aria-valuenow',((Math.round(t.p)%36)+36)%36)}});
 seen($('.look'),t.load,null,'900px');seen($('.look'),()=>wake(t.frame),()=>sleep(t.frame),'0px')})();

/* ---- the end: every letter you type winds the motor up ---- */
(()=>{const cv=$('.wind canvas'),f=$('.fix'),q=$('#broken');const t=turner(cv,{n:24,name:'rotor',size:640,grip:.22,frame:()=>calm.matches?0:9+Math.min(q.value.length,40)*.9});
 seen($('.end'),t.load,null,'900px');seen(cv,()=>wake(t.frame),()=>sleep(t.frame),'0px');const grow=()=>{q.style.height='50px';q.style.height=Math.min(230,Math.max(50,q.scrollHeight))+'px'};q.addEventListener('input',()=>{grow();if(!calm.matches)t.push(16)});q.addEventListener('grow',grow);q.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();f.requestSubmit()}});
 f.onsubmit=e=>{e.preventDefault();tally('message-form','Message form');if(!calm.matches)t.push(190);const w=q.value.trim();$('.addr',f).firstChild.data='If your email app did not open, write to ';location.href='mailto:essienedima74@gmail.com?subject='+encodeURIComponent(w?'A problem to solve: '+w.slice(0,60):'Hi Edima')+'&body='+encodeURIComponent(w?`Hi Edima,\n\n${w}\n\n`:'Hi Edima,\n\n')};
 $('.addr button',f).onclick=async e=>{const b=e.target;try{tally('email-copy','Email copied');await navigator.clipboard.writeText('essienedima74@gmail.com');b.textContent='Copied'}catch{const r=document.createRange();r.selectNodeContents($('.addr b',f));getSelection().removeAllRanges();getSelection().addRange(r);b.textContent='Selected'}setTimeout(()=>b.textContent='Copy',1800)};
 /* Get in touch, anywhere on the page, puts the cursor where the words go */
 $$('[data-say]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();f.scrollIntoView({block:'center'});setTimeout(()=>{if(fine.matches)q.focus({preventScroll:true})},900)}));
 /* the hint keeps changing its mind until you start */
 const H=['Reports that never agree','A process that takes too long','Data spread across systems','An idea that needs structure','A decision that needs evidence'];let i=0,busy=0;
 async function next(){if(busy||q.value||calm.matches||document.hidden||i>=H.length-1)return;busy=1;const w=ms=>new Promise(r=>setTimeout(r,ms));let s=q.placeholder;while(s.length>0){s=s.slice(0,-2);q.placeholder=s||'\u200b';await w(16)}i++;await w(160);for(let k=1;k<=H[i].length;k++){q.placeholder=H[i].slice(0,k);await w(26+Math.random()*34)}busy=0}
 let tick=0;seen(f,()=>{clearInterval(tick);tick=setInterval(next,4200)},()=>clearInterval(tick),'0px');
 const g=$('.sign');g.innerHTML=$('#ink').innerHTML.replace(/<path /g,'<path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" ');new IntersectionObserver((e,o)=>{if(e.at(-1).isIntersecting){g.classList.add('go');o.disconnect()}},{threshold:.4}).observe(g)})();
