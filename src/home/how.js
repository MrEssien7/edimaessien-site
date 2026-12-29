/* a film in trimmed frames: only the part of each picture with something in it is kept */
function cut(M,name){const S=[];let asked=0,gen=0;
 /* the sheet that is needed now comes first; far from the section they are all let go again */
 const load=(cb,want=0)=>{if(asked)return;asked=1;const g=gen,Q=Array.from({length:M.m},(_,i)=>i).sort((a,b)=>Math.abs(a-want)-Math.abs(b-want));const next=()=>{if(!Q.length||g!==gen)return;const s=Q.shift(),im=new Image;im.onload=()=>im.decode().catch(()=>{}).then(()=>{if(g!==gen)return;S[s]=im;cb&&cb(s);next()});im.onerror=next;im.src=`img/how-${name}-${s}.webp`};next();next()};
 const drop=()=>{gen++;asked=0;S.length=0};
 const near=i=>{for(let d=0;d<M.n;d++)for(const j of[i-d,i+d])if(j>=0&&j<M.n&&S[M.r[j][0]])return j;return-1};
 const lo=t=>{let i=0;while(i<M.n-2&&M.t[i+1]<=t)i++;return i},at=(A,t)=>{const i=lo(t),u=clamp((t-M.t[i])/(M.t[i+1]-M.t[i]));return Array.isArray(A[0])?[mix(A[i][0],A[i+1][0],u),mix(A[i][1],A[i+1][1],u)]:mix(A[i],A[i+1],u)};
 const idx=t=>{let b=0;for(let i=1;i<M.n;i++)if(Math.abs(M.t[i]-t)<Math.abs(M.t[b]-t))b=i;return b};
 return{load,drop,near,at,idx,
  /* while the camera moves in or out, take the frame that sees more, so its cut edges stay outside the screen */
  pick:t=>{const b=idx(t),i=lo(t);return M.wd[b]<at(M.wd,t)*.996?(M.wd[i]>M.wd[i+1]?i:i+1):b},
  /* between two frames the nearer one is nudged and scaled, so a slow scroll still glides */
  put(x,j,t){const r=M.r[j];let s=1,X=0,Y=0;if(t!=null){const p=at(M.c,t),q=M.c[j];s=M.wd[j]/at(M.wd,t);X=p[0]*M.w-q[0]*M.w*s;Y=p[1]*M.h-q[1]*M.h*s}x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,M.w,M.h);x.setTransform(s,0,0,s,X,Y);x.drawImage(S[r[0]],r[1],r[2],r[3],r[4],r[5],r[6],r[3],r[4])}}}
/* ---- how it works: a problem taken apart by your own scrolling ---- */
(()=>{const sec=$('#how'),st=$('.stage',sec),cv=$('.reel',sec),x=cv.getContext('2d'),li=$$('.steps>li',sec),rb=$$('.rail button',sec),fill=$('.track i',sec),track=$('.track',sec),mk=$('.marks',sec),rope=$('.rope path',sec),tow=$('.tow',sec);
 let M,F,wide,L0,LN;const mode=()=>{const k=big.matches?'wide':'tall';wide=big.matches;M=FILM[k];F=cut(M,k);L0=M.t.findIndex(t=>t>=.8999);LN=M.n-L0;cv.width=M.w;cv.height=M.h};mode();
 const NAMES=[['base','People'],['shell','Systems'],['stator','Root cause','mk-r'],['rotor','What works','mk-k'],['rear','Constraints'],['blades','Process'],['front','Symptoms']];
 mk.innerHTML=NAMES.map(([k,n,c],i)=>`<span class="mk ${c||''}" style="--n:${i}"><i></i><u></u><b>${n}</b></span>`).join('');const tags=$$('.mk',mk);let geo=null,LB=[];
 /* where the page is, in screens; when each step takes over; what the film shows then */
 const AT=[.60,1.40,2.70,3.62,4.86],OUT=5.66,END=6.56,K=[[0,0],[.6,.03],[1.40,.135],[2.02,.40],[2.68,.47],[3.14,.585],[3.62,.645],[4.74,.90],[99,.90]],SEE=[1.0,2.34,3.38,4.34,5.36];
 let cur=0,cp=0,step=-2,lastJ=-1,lastT=-1;
 const film=y=>{for(let i=0;i<K.length-1;i++)if(y<=K[i+1][0])return mix(K[i][1],K[i+1][1],clamp((y-K[i][0])/(K[i+1][0]-K[i][0])));return .9};
 function size(){const W=st.offsetWidth,H=st.offsetHeight;let w,h,l,t;if(wide){w=Math.min(Math.max(W,2*H),W*1.16);h=w/2;l=(W-w)/2;t=h<H?(H-h)*.30:(H-h)/2}else{h=Math.min(W*4/3,H*.82);w=h*.75;l=(W-w)/2;t=clamp((H-h-128)*.55,18,96)}
  geo={W,H,w,h,l,t};mk.classList.toggle('side',!wide);cv.style.width=w+'px';cv.style.height=h+'px';cv.style.left=l+'px';cv.style.top=t+'px';cv.classList.toggle('soft',t>2);geo.road=wide?track.offsetTop+1-(t+M.ground*h):0;geo.low=wide?clamp(li[1].offsetTop-22-(t+.514*h),-.03*h,.066*h):-.042*h;geo.up=clamp(t+.172*h+geo.low-52,54,Math.max(H*.155,108));LB=tags.map(m=>$('b',m).offsetWidth);lastJ=-1}
 const lay=t=>[wide?Math.min(geo.w*.045,geo.W*.97-geo.l-geo.w*.87)*ss(.70,.88,t):0,geo.low*ss(wide?.31:.20,.395,t)*(1-ss(.475,.57,t))+geo.road*ss(.68,.88,t)];
 function names(t,ox,oy,up=geo.up){const i=clamp(Math.round(F.idx(t))-M.from,0,M.s.base.length-1),G=geo;tags.forEach((m,n)=>{const[a,b]=M.s[NAMES[n][0]][i],X=G.l+ox+a*G.w,Y=G.t+oy+b*G.h,l=$('i',m).style,d=$('u',m).style,w=$('b',m).style;
   if(wide){const top=up,y0=top+27;l.cssText=`left:${X}px;top:${y0}px;width:1px;height:${Math.max(8,Y-10-y0)}px;transform-origin:50% 100%`;d.left=X+'px';d.top=Y-9+'px';w.left=clamp(X-LB[n]/2,12,G.W-LB[n]-12)+'px';w.top=top+'px'}
   else{const left=n>3,E=left?20:G.W-20-LB[n],x0=left?20+LB[n]+8:X+7,x1=left?X-7:G.W-20-LB[n]-8;l.cssText=`left:${x0}px;top:${Y}px;height:1px;width:${Math.max(6,x1-x0)}px;transform-origin:${left?100:0}% 50%`;d.left=(left?x1:x0)+'px';d.top=Y+.5+'px';w.left=E+'px';w.top=Y-10+'px'}})}
 if(calm.matches){/* nothing pinned, nothing flying: the parts, named, then the five steps */sec.classList.add('still','is-named');const j=F.idx(.42),lay=()=>{geo={W:cv.offsetWidth,H:cv.offsetHeight,w:cv.offsetWidth,h:cv.offsetHeight,l:cv.offsetLeft,t:cv.offsetTop};mk.classList.toggle('side',!wide);LB=tags.map(m=>$('b',m).offsetWidth);names(.42,0,0,cv.offsetTop+geo.h*.03)};
  seen(sec,()=>{lay();F.load(()=>{const i=F.near(j);if(i>=0)F.put(x,i)},M.r[j][0])},null,'900px');addEventListener('resize',lay);document.fonts?.ready.then(lay);return}
 sec.classList.add('scrub');$('#page').classList.add('is-towed');tow.append($('.work .lead'));
 function frame(T,dt){if(!geo||geo.W!==st.offsetWidth||geo.H!==st.offsetHeight)size();const G=geo,y=-sec.getBoundingClientRect().top/G.H,e=1-Math.exp(-dt*13);cur+=(film(y)-cur)*e;if(Math.abs(film(y)-cur)<.0004)cur=film(y);
  let s=-1;AT.forEach((a,i)=>{if(y>=a)s=i});if(y>=OUT)s=5;
  if(s!==step){step=s;sec.classList.toggle('is-go',s>=0);sec.classList.toggle('is-off',s===5);li.forEach((l,i)=>{l.classList.toggle('on',i===s);l.classList.toggle('is-past',i<s);$$('a',l).forEach(a=>a.tabIndex=i===s?0:-1)});rb.forEach((b,i)=>{b.classList.toggle('on',i<=s);i===s?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current')})}
  const E=[...AT,OUT],r=s<0?0:s>4?1:(s+clamp((y-E[s])/(E[s+1]-E[s])))/5;fill.style.transform=`scaleX(${r})`;
  /* finished: it drives off, and the next part of the page is tied to it */
  const p=clamp((y-OUT)/(END-OUT));cp+=(p-cp)*(1-Math.exp(-dt*20));if(Math.abs(p-cp)<.0008||y>=END||y<OUT-.25)cp=p;const SL=wide?88:44,d=(G.W+SL)*cp**1.35,px=G.W-Math.max(0,d-SL),[ox,oy]=lay(cur),hx=G.l+ox+M.hitch[0]*G.w-d,hy=G.t+oy+M.hitch[1]*G.h;
  cv.style.transform=`translate3d(${ox-d}px,${oy}px,0)`;sec.classList.toggle('is-built',cur>.865);tow.style.visibility=cp>0?'visible':'';tow.style.transform=`translate3d(${px}px,0,0)`;const rr=Math.min(52,px)+'px';tow.classList.toggle('home',px<2);tow.style.borderRadius=`${rr} 0 0 ${rr}`;sec.dataset.clear=px<G.W*.4?1:'';
  if(cur>.85){tow.style.setProperty('--ring',hy+'px');const sag=Math.sqrt(Math.max(0,SL-d))*(wide?9:6);rope.setAttribute('d',`M${hx} ${hy}Q${(hx+px)/2} ${hy+sag*1.4} ${px} ${hy}`)}
  const on=cur>.372&&cur<.482;if(on!==mk.on){mk.on=on;sec.classList.toggle('is-named',on)}if(cur>.33&&cur<.52)names(cur,ox,oy);
  const wheel=G.w*M.roll/LN,j=F.near(cur>=.8995?L0+Math.floor(d/wheel)%LN:F.pick(cur));if(j<0)return;const far=Math.abs(M.t[j]-cur)>.05,t=cur>=.8995||far?null:cur;if(j===lastJ&&t===lastT)return;lastJ=j;lastT=t;F.put(x,j,t)}
 let close=0;const get=()=>{const y=-sec.getBoundingClientRect().top/st.offsetHeight;F.load(()=>lastJ=-1,M.r[F.idx(film(clamp(y,0,9)))][0])};seen(sec,()=>{close=1;get()},()=>{close=0;F.drop()},'1700px');big.addEventListener('change',()=>{F.drop();mode();geo=null;if(close)get()});seen(sec,()=>wake(frame),()=>sleep(frame),'0px');addEventListener('resize',()=>geo=null);document.fonts?.ready.then(()=>geo=null);frame(0,0);
 rb.forEach((b,i)=>b.onclick=()=>scrollTo({top:sec.getBoundingClientRect().top+scrollY+SEE[i]*st.offsetHeight+2,behavior:'smooth'}))})();
