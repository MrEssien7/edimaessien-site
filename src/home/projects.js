/* ---- Land's own short film: down out of the sky, into one head, into the other, and away again ---- */
function LandFilm(box){const cv=$('canvas',box),c=Land(cv),say=$('.lw',box),S1=$('small',say),S2=$('b',say),bar=$('.heads',box.parentElement);
 let t=3.6,ok=0,own=null,line=-2,drag=null,since=0;const END=26,H=new Spring(0,1.8),Q=new Spring(0,1.35),yaw=new Spring(0,.45),pit=new Spring(0,.45);
 const WORDS=[['7:40 in the morning','Still half dark. A bus stop.'],['You’re the woman in the green coat.','You have an interview at 9, and you haven’t told your boss.'],['Now you’re the man beside her.','You’re her boss, and you’re wondering why she’s dressed up.'],['','You can leave. They can’t.']];
 cv.addEventListener('gone',()=>{ok=0;cv.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext()});
 async function load(){if(ok)return;ok=1;if(!await c.init()){box.classList.add('flat');bar&&(bar.hidden=true);ok=0;return}ok=2;c.size();frame(0,0)}
 /* where the camera is, in street terms: east, away from the road, up */
 const T0=[.7,0,1.3],v3=(a,b,f)=>a.map((q,i)=>mix(q,b[i],f)),put=v=>[v[0]*c.E[0]+v[1]*c.N[0],v[2],v[0]*c.E[1]+v[1]*c.N[1]];
 function dive(s,a){const e0=[60-Math.cos(a)*490,-20+Math.sin(a)*490,188],p=[e0[0]-T0[0],e0[1]-T0[1],e0[2]-T0[2]],d0=Math.hypot(...p),d=Math.exp(mix(Math.log(d0),Math.log(3.33),s)),az=mix(Math.atan2(p[1],-p[0]),-Math.asin(Math.min(1,4.1/d)),ss(0,.5,s)),el=mix(Math.asin(p[2]/d0),.1265,ss(.25,.9,s));
  return[[T0[0]-Math.cos(az)*Math.cos(el)*d,T0[1]+Math.sin(az)*Math.cos(el)*d,T0[2]+Math.sin(el)*d],v3([60,-30,22],T0,ss(0,.55,s))]}
 const K1=[[0,.02,1.612],[1.42,.32,1.665]],K3=[[1.42,.42,1.772],[.04,-.08,1.535]];
 function heads(u){const q=(a,b,m)=>a.map((v,i)=>(1-u)**2*v+2*u*(1-u)*m[i]+u*u*b[i]);return[q(K1[0],K3[0],[.72,-6.75,1.74]),v3(K1[1],K3[1],u)]}
 const auto=t=>[ss(4.4,8,t)*(1-ss(21.7,25.6,t)),-ss(9.4,10.8,t)*(1-ss(14.9,16.0,t))+ss(16.0,17.1,t)*(1-ss(21.3,22.7,t))];
 const words=(h,m)=>{const i=own?(own==='sky'?3:h<.86?-1:m<-.72?1:m>.72?2:-1):t>8.2&&t<9.5?0:t>10.5&&t<14.9?1:t>17&&t<21.3?2:t>22.7&&t<25.7?3:-1;if(i===line)return;line=i;since=0;if(i<0){say.classList.remove('on');return}S1.textContent=WORDS[i][0];S2.textContent=WORDS[i][1];say.classList.remove('on');void say.offsetWidth;say.classList.add('on')};
 function frame(T,dt){if(ok<2)return;c.t+=dt;since+=dt;c.size();let h,m;if(own){H.step(dt);Q.step(dt);h=clamp(H.v);m=clamp(Q.v,-1,1)}else{t=(t+dt)%END;[h,m]=auto(t)}yaw.step(dt);pit.step(dt);
  const a=.10+.16*Math.sin(c.t*.05)+(h<.5?yaw.v*1.4*(1-h*2):0),[e,at]=dive(h,a),f=ss(.6,1,h),[be,ba]=heads((m+1)/2),[me,ma]=heads(.5),in_=Math.abs(m)*f;for(let i=0;i<3;i++){e[i]+=(be[i]-me[i])*f;at[i]+=(ba[i]-ma[i])*f}e[2]+=Math.sin(c.t*1.5)*.005*in_;
  /* turn your head: only while you're in one */
  const Y=yaw.v*f*(own||drag?1:.35)+Math.sin(c.t*.42)*.018*in_-(cv.width>cv.height*1.45?mix(.28,.06,(m+1)/2)*in_:0),P=pit.v*f,dx=at[0]-e[0],dn=at[1]-e[1],r=Math.hypot(dx,dn),g=Math.atan2(dn,dx)-Y,z=at[2]-e[2]+P*r;at[0]=e[0]+Math.cos(g)*r;at[1]=e[1]+Math.sin(g)*r;at[2]=e[2]+z;
  c.eye=put(e);c.at=put(at);c.fov=mix(.74,.98,ss(.3,1,h));c.hazeAt=Math.exp(mix(Math.log(2500),Math.log(520),ss(.2,.9,h)));c.snow=ss(.86,1,h);
  const k=c.t%6.4;c.his=-.42+.05*Math.sin(c.t*.7);c.hisTip=.03*Math.sin(c.t*.5);c.hers=.16+.86*ss(2.2,2.6,k)*(1-ss(3.7,4.1,k))*(m>.5?1:0);c.herTip=.05;c.bus=mix(150,46,own?.5+.5*Math.sin(c.t*.03):clamp((t-5)/19));words(h,m);c.draw();
  if(bar)$$('button',bar).forEach(b=>b.setAttribute('aria-pressed',b.dataset.be===(own||(h<.5?'sky':m<-.5?'her':m>.5?'him':''))))}
 if(bar){const go=k=>{if(!own){[H.v,Q.v]=auto(t);H.s=Q.s=0}own=k;H.to=k==='sky'?0:1;Q.to=k==='her'?-1:k==='him'?1:0;H.set(k==='sky'?2.2:1.8,1);yaw.to=pit.to=0;if(calm.matches){H.v=H.to;Q.v=Q.to;yaw.v=pit.v=0;frame(0,0)}};$$('button',bar).forEach(b=>b.onclick=()=>go(b.dataset.be));
  cv.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId);cv.classList.add('held')});cv.addEventListener('pointermove',e=>{if(!drag)return;yaw.set(.16,1);pit.set(.16,1);const near=2.5*Math.tan(c.fov/2)/cv.clientHeight;yaw.to=clamp(yaw.to-(e.clientX-drag[0])*near,-1.5,1.5);pit.to=clamp(pit.to+(e.clientY-drag[1])*near,-.35,.45);drag=[e.clientX,e.clientY];if(calm.matches){yaw.v=yaw.to;pit.v=pit.to;frame(0,0)}});const off=()=>{drag=null;cv.classList.remove('held');yaw.set(.45,1);pit.set(.45,1)};cv.addEventListener('pointerup',off);cv.addEventListener('pointercancel',off)}
 return{load,frame,at:v=>{if(!own)t=v},still:11.6,nudge:d=>{if(!bar)yaw.to=d*.5}}}

/* ---- every card wakes when you reach it and sleeps when you leave ---- */
const FILMS={tend:b=>Tend($('canvas',b)),virteam:b=>VirTeam($('canvas',b)),water:b=>WaterFilm($('canvas',b)),drip:b=>Drip(b),land:b=>LandFilm(b)};
function stage(box,kind=box.dataset.film){const f=FILMS[kind](box),cv=$(':scope>canvas',box);let on=0;
 const fit=()=>{if(!cv||kind==='land')return;const r=box.getBoundingClientRect(),k=dpr(),w=Math.round(box.clientWidth*k),h=Math.round(box.clientHeight*k);if(w&&(cv.width!==w||cv.height!==h)){cv.width=w;cv.height=h}};
 const step=(t,dt)=>{fit();f.frame(t,dt)};const hold=()=>{fit();f.at(f.still);let n=0;const go=()=>{fit();f.at(f.still);f.frame(performance.now()/1000,0);if(n++<20)setTimeout(go,120)};go()};
 seen(box,()=>{f.load();on=1;calm.matches?hold():wake(step)},()=>{on=0;sleep(step)},'0px');
 new ResizeObserver(()=>{fit();if(on&&calm.matches)hold()}).observe(box);f.box=box;f.rest=v=>{if(v)sleep(step);else if(on&&!calm.matches)wake(step)};return f}
(()=>{if(!$('.cards'))return;const S=$$('.cards .film').map(b=>stage(b)),tag=$('.tag'),name=$('span',tag);
 /* the name tag: a spring behind the pointer */
 if(fine.matches){const X=new Spring(0,.22),Y=new Spring(0,.22);let on=null;const run=(t,dt)=>{X.step(dt);Y.step(dt);tag.style.transform=`translate(${X.v}px,${Y.v}px)`;if(X.still&&Y.still&&!on)sleep(run)};
  $$('.cards .card').forEach((c,i)=>{c.addEventListener('pointerenter',e=>{if(!on&&!tag.classList.contains('on')){X.v=e.clientX;Y.v=e.clientY}on=c;name.textContent=$('h3',c).textContent;tag.style.setProperty('--c',getComputedStyle(c).getPropertyValue('--tag'));tag.classList.add('on');wake(run)});
   c.addEventListener('pointermove',e=>{X.to=e.clientX;Y.to=e.clientY;const r=c.getBoundingClientRect();S[i].nudge?.((e.clientX-r.left)/r.width-.5)});c.addEventListener('pointerleave',()=>{on=null;setTimeout(()=>on||tag.classList.remove('on'),40)})});
  addEventListener('scroll',()=>{if(on&&!on.matches(':hover')){on=null;tag.classList.remove('on')}},{passive:true})}
})();
