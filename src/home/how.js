/* a film in trimmed pictures, one behind the other in a single file: a few from all along it come first, the ones between follow.
   Each is opened on its own ahead of time, so nothing big is ever unpacked while you scroll. */
function cut(M,name){const B=Array(M.n),cuts=[0];M.o.forEach(i=>cuts.push(cuts.at(-1)+M.r[i][4]));
 const light=(navigator.deviceMemory||8)<=(M.w>999?4:2)||(navigator.connection||{}).saveData,all=light?M.b:M.n;let buf=null,got=0,next=0,busy=0,on=0,gen=0,say=null;
 const open=async k=>{const g=gen,i=M.o[k],blob=new Blob([buf.subarray(cuts[k],cuts[k+1])],{type:'image/webp'});let im=null;
  try{im=self.createImageBitmap?await createImageBitmap(blob):await new Promise((ok,no)=>{const e=new Image,u=URL.createObjectURL(blob);e.onload=()=>{URL.revokeObjectURL(u);ok(e)};e.onerror=no;e.src=u})}catch{}
  if(g!==gen){im&&im.close&&im.close();return}busy--;if(im){B[i]=im;say&&say(i)}pump()};
 const pump=()=>{while(on&&busy<2&&next<all&&got>=cuts[next+1]){busy++;open(next++)}};
 const load=cb=>{say=cb;if(on)return;on=1;pump();if(buf)return;const mine=buf=new Uint8Array(cuts[all]);got=0;
  fetch(`img/how-${name}.webp`).then(async r=>{if(!r.ok)throw 0;const rd=r.body.getReader();for(;;){const{done,value}=await rd.read();if(done)break;const v=value.subarray(0,mine.length-got);mine.set(v,got);got+=v.length;pump();if(got===mine.length){rd.cancel().catch(()=>{});break}}if(got<mine.length)throw 0}).catch(()=>{buf=null;on=0})};
 const drop=()=>{gen++;on=busy=next=0;for(let i=0;i<M.n;i++){const b=B[i];b&&b.close&&b.close();B[i]=undefined}};
 const lo=t=>{let i=0;while(i<M.n-2&&M.t[i+1]<=t)i++;return i},at=(A,t)=>{const i=lo(t),u=clamp((t-M.t[i])/(M.t[i+1]-M.t[i]));return Array.isArray(A[0])?[mix(A[i][0],A[i+1][0],u),mix(A[i][1],A[i+1][1],u)]:mix(A[i],A[i+1],u)};
 const near=i=>{for(let d=0;d<M.n;d++)for(const j of[i-d,i+d])if(B[j])return j;return-1};
 /* the open pictures either side of a moment, and how far along between them it is */
 const pair=t=>{let a=lo(t),b=a+1;while(a>=0&&!B[a])a--;while(b<M.n&&!B[b])b++;if(a<0)a=b<M.n?b:-1;if(b>=M.n)b=a;if(a<0||a===b)return[a,b,0];const gap=M.t[b]-M.t[a],u=clamp((t-M.t[a])/gap);/* far apart, while the rest still loads: the nearer one, alone */return[a,b,gap>.05?+(u>.5):u]};
 /* two neighbours melt together on the way past, each held to where the camera is by now */
 const put=(x,a,b,u,t)=>{const P=t==null?0:at(M.c,t),W=t==null?1:at(M.wd,t),
   box=j=>{if(t==null||Math.abs(M.t[j]-t)>.05)return[1,0,0];const s=M.wd[j]/W,q=M.c[j];return[s,(P[0]-q[0]*s)*M.w,(P[1]-q[1]*s)*M.h]},
   lay=(j,f,k)=>{const r=M.r[j];x.globalAlpha=k;x.setTransform(f[0],0,0,f[0],f[1],f[2]);x.drawImage(B[j],r[2],r[3],r[0],r[1])};
  x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.clearRect(0,0,M.w,M.h);const A=box(a);if(a===b||u<.004)return lay(a,A,1);const C=box(b);if(u>.996)return lay(b,C,1);
  lay(a,A,1-u);x.globalCompositeOperation='lighter';lay(b,C,u);
  /* moving in or out, the closer view ends inside the screen: past its edges the wider one carries on alone */
  const[f,j,g,k]=A[0]<C[0]?[A,b,C,1-u]:[C,a,A,u];if(f[0]<.998){x.save();x.setTransform(1,0,0,1,0,0);x.beginPath();x.rect(0,0,M.w,M.h);x.rect(f[1],f[2],M.w*f[0],M.h*f[0]);x.clip('evenodd');lay(j,g,k);x.restore()}};
 return{load,drop,near,pair,at,lo,put}}
/* ---- how it works: a problem taken apart by your own scrolling ---- */
(()=>{const sec=$('#how'),st=$('.stage',sec),cv=$('.reel',sec),x=cv.getContext('2d'),li=$$('.steps>li',sec),h2=$('.how-in h2',sec),rb=$$('.rail button',sec),bars=$$('.track b',sec),track=$('.track',sec),mk=$('.marks',sec),rope=$('.rope path',sec),tow=$('.tow',sec);
 /* in screens of scrolling: where each step begins, where the car leaves, where the next part has arrived.
    A step is about one swipe. Everything it changes happens in the first RAMP of it; the rest drifts, so your thumb always moves something. */
 const PACE={wide:{AT:[.22,.86,1.58,2.24,2.90],OUT:3.54,END:4.30,RAMP:.26},tall:{AT:[.16,.74,1.40,2.02,2.64],OUT:3.24,END:3.90,RAMP:.24}};
 /* what the film shows when a step has settled, and how far it has drifted by the next one */
 const REST=[[.085,.182],[.438,.478],[.614,.660],[.862,.90],[.90,.90]];
 let M,F,Q,K,wide,L0,LN;const mode=()=>{const k=big.matches?'wide':'tall';wide=big.matches;M=FILM[k];F=cut(M,k);L0=M.t.findIndex(t=>t>=.8999);LN=M.n-L0;cv.width=M.w;cv.height=M.h;
  Q=PACE[k];K=[[-.8,0],[Q.AT[0],.05]];REST.forEach(([a,b],i)=>K.push([Q.AT[i]+Q.RAMP,a],[(Q.AT[i+1]??Q.OUT)-.01,b]))};mode();
 const NAMES=[['base','People'],['shell','Systems'],['stator','Root cause','mk-r'],['rotor','What works','mk-k'],['rear','Constraints'],['blades','Process'],['front','Symptoms']];
 mk.innerHTML=NAMES.map(([k,n,c],i)=>`<span class="mk ${c||''}" style="--n:${i}"><i></i><u></u><b>${n}</b></span>`).join('');const tags=$$('.mk',mk);let geo=null,LB=[];
 const dot=1/Math.min(3,devicePixelRatio||1),px=v=>Math.round(v/dot)*dot+'px';
 const film=y=>{for(let i=0;i<K.length-1;i++)if(y<=K[i+1][0])return mix(K[i][1],K[i+1][1],clamp((y-K[i][0])/(K[i+1][0]-K[i][0])));return .9};
 function size(){const W=st.offsetWidth,H=st.offsetHeight;let w,h,l,t,wy=0;
  if(wide){w=Math.min(Math.max(W,2*H),W*1.16);h=w/2;l=(W-w)/2;t=h<H?(H-h)*.30:(H-h)/2}
  else{/* the words get the room they need at the foot of the screen, the film gets the rest */wy=Math.max(...li.map(e=>e.offsetHeight),h2.offsetHeight)+30;h=Math.min(W*4/3,H*.82,(H-wy-46)/.80);w=h*.75;l=(W-w)/2;t=clamp((H-h-128)*.55,18,96)}
  sec.style.setProperty('--wy',wy+'px');geo={W,H,w,h,l,t};mk.classList.toggle('side',!wide);cv.style.cssText=`width:${w}px;height:${h}px;left:${l}px;top:${t}px`;geo.road=wide?track.offsetTop+1-(t+M.ground*h):0;geo.low=wide?clamp(li[1].offsetTop-22-(t+.514*h),-.03*h,.066*h):clamp(H-wy-40-(t+.838*h),-.062*h,-.042*h);geo.up=clamp(t+.172*h+geo.low-52,54,Math.max(H*.155,108));LB=tags.map(m=>$('b',m).offsetWidth);dirty=1;was={}}
 const lay=t=>[wide?Math.min(geo.w*.045,geo.W*.97-geo.l-geo.w*.87)*ss(.70,.88,t):0,geo.low*ss(wide?.31:.20,.395,t)*(1-ss(.475,.57,t))+geo.road*ss(.68,.88,t)];
 function names(t,ox,oy,up=geo.up){const G=geo,i=clamp(F.lo(t)-M.from,0,M.s.base.length-2),z=i+M.from,k=clamp((t-M.t[z])/(M.t[z+1]-M.t[z]));tags.forEach((m,n)=>{const S=M.s[NAMES[n][0]],a=mix(S[i][0],S[i+1][0],k),b=mix(S[i][1],S[i+1][1],k),X=G.l+ox+a*G.w,Y=G.t+oy+b*G.h,[l,d,w]=m.children;
   if(wide){const top=up,y0=top+27;l.style.translate=`${px(X)} ${px(Y-11)}`;l.style.scale=`1 ${Math.max(8,Y-10-y0)}`;d.style.translate=`${px(X)} ${px(Y-9)}`;w.style.translate=`${px(clamp(X-LB[n]/2,12,G.W-LB[n]-12))} ${px(top)}`}
   else{const left=n>3,E=left?20:G.W-20-LB[n],x0=left?20+LB[n]+8:X+7,x1=left?X-7:G.W-20-LB[n]-8;l.style.transformOrigin=`${left?100:0}% 50%`;l.style.translate=`${px(left?x1-1:x0)} ${px(Y)}`;l.style.scale=`${Math.max(6,x1-x0)} 1`;d.style.translate=`${px(left?x1:x0)} ${px(Y+.5)}`;w.style.translate=`${px(E)} ${px(Y-10)}`}})}
 let dirty=1,was={};
 if(calm.matches){/* nothing pinned, nothing flying: the parts, named, then the five steps */sec.classList.add('still','is-named');
  const lay=()=>{geo={W:cv.offsetWidth,H:cv.offsetHeight,w:cv.offsetWidth,h:cv.offsetHeight,l:cv.offsetLeft,t:cv.offsetTop};mk.classList.toggle('side',!wide);LB=tags.map(m=>$('b',m).offsetWidth);names(.42,0,0,cv.offsetTop+geo.h*.03)};
  seen(sec,()=>{lay();const im=new Image;im.onload=()=>{x.clearRect(0,0,M.w,M.h);x.drawImage(im,0,0)};im.src=`img/how-${wide?'wide':'tall'}-still.webp`},null,'900px');addEventListener('resize',lay);document.fonts?.ready.then(lay);return}
 sec.classList.add('scrub');$('#page').classList.add('is-towed');tow.append($('.work .lead'));const long=()=>sec.style.setProperty('--long',Q.END+1.06);long();
 const f=new Spring(0,.88),car=new Spring(0,.42);let step=-2,soft=0,last='',lit=false,then=0;
 const put=(k,v,go)=>{if(was[k]!==v){was[k]=v;go(v)}};
 function frame(T,dt){if(!geo||geo.W!==st.offsetWidth||geo.H!==st.offsetHeight)size();const G=geo,{AT,OUT,END,RAMP}=Q,y=-sec.getBoundingClientRect().top/G.H,fresh=T-then>.4;then=T;
  let s=-1;AT.forEach((a,i)=>{if(y>=a-(i<=step?.03:0))s=i});if(y>=OUT-(step===5?.03:0))s=5;
  if(s!==step){step=s;sec.classList.toggle('is-go',s>=0);sec.classList.toggle('is-off',s===5);li.forEach((l,i)=>{l.classList.toggle('on',i===s);l.classList.toggle('is-past',i<s);$$('a',l).forEach(a=>a.tabIndex=i===s?0:-1)});rb.forEach((b,i)=>{b.classList.toggle('on',i<=s);i===s?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current')})}
  /* what answers the thumb directly: five bars filling, and the words riding up a little as you go */
  const E=[0,...AT.slice(1),OUT];bars.forEach((b,i)=>put('b'+i,clamp((y-E[i])/(E[i+1]-E[i])).toFixed(3),v=>b.style.transform=`scaleX(${v})`));
  const ride=wide?30:24;for(let i=Math.max(0,s-1);i<=Math.min(4,s+1);i++){const q=(y-AT[i])/((AT[i+1]??OUT)-AT[i]);put('l'+i,px((.5-clamp(q,-.4,1.5))*ride),v=>li[i].style.translate='0 '+v)}if(s<1)put('h',px(-clamp(y/AT[0],-1,1.6)*ride*.6),v=>h2.style.translate='0 '+v);
  f.to=film(y);if(fresh){f.v=f.to;f.s=0}else f.step(dt);if(f.still&&f.v!==f.to){f.v=f.to;f.s=0}const cur=clamp(f.v,0,.9);
  /* handing over: it first takes up the slack in the rope, then drives off with the next part of the page tied to it */
  const SL=wide?88:44,slack=SL*.7,roll=ss(AT[4]+RAMP,OUT,y)*slack,go=clamp((y-OUT)/(END-OUT));car.to=roll+(G.W+SL-slack)*go**1.25;if(fresh||y>=END+.05){car.v=car.to;car.s=0}else car.step(dt);if(Math.abs(car.v-car.to)<.15&&Math.abs(car.s)<4){car.v=car.to;car.s=0}
  const d=Math.max(0,car.v),X=G.W-Math.max(0,d-SL),[ox,oy]=lay(cur),hx=G.l+ox+M.hitch[0]*G.w-d,hy=G.t+oy+M.hitch[1]*G.h;
  put('cv',`translate3d(${(ox-d).toFixed(2)}px,${oy.toFixed(2)}px,0)`,v=>cv.style.transform=v);put('built',cur>.865,v=>sec.classList.toggle('is-built',v));
  put('tow',X.toFixed(2),()=>{tow.style.visibility=X<G.W?'visible':'';tow.style.transform=`translate3d(${X}px,0,0)`;const r=Math.min(52,X)+'px';tow.style.borderRadius=`${r} 0 0 ${r}`;tow.classList.toggle('home',X<2);sec.dataset.clear=X<G.W*.4?1:''});
  if(cur>.85)put('rope',`${hx.toFixed(1)} ${hy.toFixed(1)} ${X.toFixed(1)}`,()=>{tow.style.setProperty('--ring',hy+'px');const sag=Math.sqrt(Math.max(0,SL-d))*(wide?9:6);rope.setAttribute('d',`M${hx} ${hy}Q${(hx+X)/2} ${hy+sag*1.4} ${X} ${hy}`)});
  /* the parts are named once they have come to rest */
  const on=cur>.372&&cur<.480&&Math.abs(f.s)<.42;if(on!==lit){lit=on;sec.classList.toggle('is-named',on)}if(cur>.33&&cur<.52)put('names',cur.toFixed(4)+oy.toFixed(1),()=>names(cur,ox,oy));
  /* the picture: melted between neighbours while it moves, one clean frame when it rests */
  let a,b,u,t=cur;const drives=cur>=.8995,quick=drives?Math.abs(car.s)/60:(Math.abs(f.s)-.05)/.22;soft+=(clamp(quick)-soft)*(1-Math.exp(-dt*16));
  if(drives){const q=d/(G.w*M.roll/LN),n=Math.floor(q);a=F.near(L0+n%LN);b=F.near(L0+(n+1)%LN);u=q-n;t=null}else[a,b,u]=F.pair(cur);if(a<0)return;
  u=mix(u<.5?0:1,u,soft);const key=a+' '+b+' '+u.toFixed(2)+' '+(t==null?'':t.toFixed(4));if(!dirty&&key===last)return;dirty=0;last=key;F.put(x,a,b,u,t)}
 const far=wide?'1900px':'2600px';let close=0;const get=()=>F.load(()=>dirty=1);seen(sec,()=>{close=1;get()},()=>{close=0;F.drop()},far);big.addEventListener('change',()=>{F.drop();mode();long();geo=null;if(close)get()});seen(sec,()=>wake(frame),()=>sleep(frame),'0px');addEventListener('resize',()=>geo=null);document.fonts?.ready.then(()=>geo=null);frame(0,0);
 rb.forEach((b,i)=>b.onclick=()=>scrollTo({top:sec.getBoundingClientRect().top+scrollY+mix(Q.AT[i],Q.AT[i+1]??Q.OUT,.62)*st.offsetHeight,behavior:'smooth'}))})();
