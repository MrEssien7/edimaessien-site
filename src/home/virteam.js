/* ---- VirTeam: two tins on a string, one more that wants to listen, and everybody's hands on it at once ---- */
const TIN={};for(const n of['a','b','m'])TIN[n]={im:null,sh:null,n:0};
function tins(cb){for(const n in TIN){const q=TIN[n];if(q.im?.complete&&q.sh){cb&&cb();continue}if(!q.im){q.im=new Image;q.im.src=`/img/virteam-${n}.webp`}
 q.im.decode().then(()=>{if(!q.sh){/* its shadow: the same shape, small and soft */const c=document.createElement('canvas'),x=c.getContext('2d');c.width=c.height=64;x.globalAlpha=.075;for(let i=0;i<26;i++){const a=i*2.4,r=Math.sqrt(i/26)*3.6;x.drawImage(q.im,4+Math.cos(a)*r,4+Math.sin(a)*r,56,56)}x.globalAlpha=1;x.globalCompositeOperation='source-in';x.fillStyle='#24400f';x.fillRect(0,0,64,64);q.sh=c}cb&&cb()}).catch(()=>{})}}
const HAND={attack:['Attack','#b93a20'],defend:['Defend','#1b3f8f'],reset:['Reset','#1c1c1c']};
/* what the one in the middle does to it: a new number, or the longest word blotted out. Always the same length, so nothing looks wrong */
const twist=s=>/\d/.test(s)?s.replace(/\d/,d=>(+d+5)%10):s.replace(s.split(/\s+/).sort((a,b)=>b.length-a.length)[0],w=>'A'.repeat(w.length));
function VirTeam(cv,auto=true){const x=cv.getContext('2d'),N=40,P=[],beads=[],S=236;let t=0,k=1,vw=760,vh=520,half=300,ry=-90,my=90,first=true,step_=0;
 let on=0,g=0,u=0,b=0,grab=0,pull=0,loose=0,shake=0,ja=0,jb=0,jm=0,T0=0;const guests=new Map;
 const C={};for(const n in HAND)C[n]={x:0,y:0,q:[],p:0,fx:0,fy:0,press:0};
 const home={attack:()=>[half*.56,vh*.28],defend:()=>[-half*.80,vh*.09],reset:()=>[-half*.66,vh*.27]};
 const PA=()=>[-half+S*.303,ry],PB=()=>[half-S*.308,ry],tube=()=>[PA()[0]+30,PB()[0]-30];
 const mouth=()=>[0,my+8];
 function fit(){const W=cv.width,H=cv.height,o=vw;k=Math.min(W/760,H/520);vw=W/k;vh=H/k;half=Math.min(vw/2-104,452);ry=-vh*.175;my=vh/2-S*.735-(cv.closest('.top')?34:0);if(first||Math.abs(o-vw)>1){for(let i=0;i<=N;i++){const q=want(i/N);P[i]={x:q[0],y:q[1],vx:0,vy:0}}for(const n in C)if(!C[n].q.length)[C[n].x,C[n].y]=home[n]();first=false}}
 /* where the string wants to be: straight, or down through the third tin. Inside the glass it can only be straight */
 function want(s){const a=PA(),z=PB(),X=mix(a[0],z[0],s),sag=Math.sin(s*Math.PI)*5*(1-u);if(s<=u||b<=0)return[X,ry+sag];const F=mix(a[0],z[0],u),r=(s-u)/(1-u),m=mouth(),q=r<.5?[mix(F,m[0],r*2),mix(ry,m[1],r*2)]:[mix(m[0],z[0],r*2-1),mix(m[1],ry,r*2-1)];return[mix(X,q[0],b),mix(ry+sag,q[1],b)]}
 const on_=s=>{const f=clamp(s)*N,i=Math.min(N-1,f|0),d=f-i;return[mix(P[i].x,P[i+1].x,d),mix(P[i].y,P[i+1].y,d)]};
 const go=(n,...q)=>{const c=C[n];c.q=q;c.p=0;c.fx=c.x;c.fy=c.y};
 const mid=()=>[4,ry+4],rest=()=>[S*.36,my+34];
 const act={
  attack(done){if(g){go('attack',[()=>[10,ry-30],.55,()=>{shake=1;done&&done(false)}],[()=>[64,ry-92],.24],[home.attack,.8]);return}
   if(on){done&&done(true);return}go('attack',[mid,.55,()=>grab=1],[mouth,.72,()=>{grab=0;on=1;b=1;jm=1;done&&done(true)}],[rest,.4])},
  defend(done){if(g){done&&done();return}go('defend',[()=>[tube()[0],ry+6],.55,()=>pull=1],[()=>[tube()[1],ry+6],1.15,()=>{pull=0;g=1;u=1;free();done&&done()}],[home.defend,.9])},
  reset(done){go('reset',[()=>[PB()[0]-20,ry+36],.5,()=>{C.reset.press=1;free();g=0;pull=0;done&&done()}],[home.reset,.8]);if(C.attack.q.length||on)go('attack',[home.attack,.7])},
  set(s){on=s.on?1:0;g=s.g?1:0;b=on;u=g;grab=pull=0;for(const n in C)C[n].q=[]}};
 function free(){if(on||grab||b>.05){loose=1;if(on||grab)go('attack',[()=>[96,my-70],.22],[home.attack,.8])}on=0;grab=0}
 const send=(m,cb)=>{beads.push({s:0,m,red:0,hold:0,cb,d:0});ja=1};
 /* the short film: it works, someone listens in, someone stops them, and it all goes back for the next person */
 const PLAY=[[.5,()=>send('Meet at 9')],[2.1,()=>send('Meet at 9')],[3.5,()=>act.attack()],[5.5,()=>send('Meet at 9')],[8.0,()=>send('Meet at 9')],[10.3,()=>act.defend()],[12.3,()=>send('Meet at 9')],[13.1,()=>act.attack()],[14.1,()=>send('Meet at 9')],[16.2,()=>act.reset()],[18.6,()=>{T0=t;step_=0}]];
 function tick(dt){
  for(const n in C){const c=C[n];c.press=Math.max(0,c.press-dt*4);if(!c.q.length)continue;const[to,d,then]=c.q[0],[X,Y]=to();c.p+=dt/d;const e=ss(0,1,c.p),arc=Math.sin(e*Math.PI)*(d>.6&&!grab&&!pull?-16:0);c.x=mix(c.fx,X,e);c.y=mix(c.fy,Y,e)+arc;if(c.p>=1){c.q.shift();c.p=0;c.fx=c.x=X;c.fy=c.y=Y;then&&then()}}
  if(grab)b=clamp((C.attack.y-ry)/(mouth()[1]-ry));else if(!on)b=Math.max(0,b-dt*16);
  const[l,r]=tube();if(pull){u=Math.max(u,clamp((C.defend.x-l)/(r-l)));if(u>.44&&(on||grab))free()}else if(!g)u=Math.max(0,u-dt*3.4);
  shake=Math.max(0,shake-dt*3.2);ja=Math.max(0,ja-dt*3.4);jb=Math.max(0,jb-dt*3);jm=Math.max(0,jm-dt*3);loose=Math.max(0,loose-dt*.8);
  const K=820,D=loose?5:24,Q=640;for(let m=0;m<2;m++){const h=dt/2;for(let i=0;i<=N;i++){const p=P[i],q=want(i/N);if(i===0||i===N||(i/N<u&&u>.02)){p.x=q[0];p.y=q[1];p.vx=p.vy=0;continue}const a=P[i-1],z=P[i+1];p.vx+=((q[0]-p.x)*K+(a.x+z.x-2*p.x)*Q*.3-p.vx*D)*h;p.vy+=((q[1]-p.y)*K+(a.y+z.y-2*p.y)*Q-p.vy*D)*h}for(let i=1;i<N;i++){const p=P[i];p.x+=p.vx*h;p.y+=p.vy*h}}
  for(let i=beads.length;i--;){const o=beads[i];if(o.hold>0){o.hold-=dt;if(o.hold<=0){o.red=1;o.m=twist(o.m);o.s=.505;jm=1}continue}const was=o.s;o.s+=dt/(on?2.0:1.35);if(on&&was<.5&&o.s>=.5&&!o.red){o.s=.5;o.hold=.55;jm=1;continue}if(o.s>=1){beads.splice(i,1);jb=1;o.cb&&o.cb(o.m,o.red)}}}
 /* ---- drawing ---- */
 function tin(n,X,Y,r=0,z=1){const q=TIN[n];if(!q.sh)return;x.save();x.translate(X,Y);x.rotate(r);x.scale(z,z);x.save();x.translate(15,21);x.globalAlpha=.42;x.drawImage(q.sh,-S*.571,-S*.571,S*1.142,S*1.142);x.restore();x.drawImage(q.im,-S/2,-S/2,S,S);x.restore()}
 function line(dx,dy){x.beginPath();x.moveTo(P[0].x+dx,P[0].y+dy);for(let i=1;i<N;i++)x.quadraticCurveTo(P[i].x+dx,P[i].y+dy,(P[i].x+P[i+1].x)/2+dx,(P[i].y+P[i+1].y)/2+dy);x.lineTo(P[N].x+dx,P[N].y+dy)}
 function bead(X,Y,r,c){const v=x.createRadialGradient(X-r*.38,Y-r*.45,r*.08,X,Y,r*1.02);v.addColorStop(0,c[0]);v.addColorStop(.45,c[1]);v.addColorStop(1,c[2]);x.fillStyle=v;x.beginPath();x.arc(X,Y,r,0,7);x.fill();x.fillStyle='rgba(255,255,255,.75)';x.beginPath();x.ellipse(X-r*.36,Y-r*.46,r*.22,r*.13,-.7,0,7);x.fill()}
 function pill(X,Y,s,bg,fg,z,tail){x.font=`500 ${z}px Schibsted,sans-serif`;x.letterSpacing=(-z*.02).toFixed(2)+'px';x.textBaseline='middle';x.textAlign='center';const w=x.measureText(s).width+z*1.3,h=z*1.85;X=clamp(X,-vw/2+w/2+8,vw/2-w/2-8);x.fillStyle=bg;x.beginPath();x.roundRect(X-w/2,Y-h/2,w,h,z*.72);x.fill();if(tail){x.beginPath();x.moveTo(X-6,Y+h/2-1);x.lineTo(X,Y+h/2+7);x.lineTo(X+6,Y+h/2-1);x.fill()}x.fillStyle=fg;x.fillText(s,X,Y+z*.04);x.letterSpacing='0px'}
 function hand(X,Y,name,c,press,z,al=1){x.save();x.globalAlpha=al;x.translate(X,Y);const q=1-.16*Math.sin(press*Math.PI);x.save();x.scale(q*1.25,q*1.25);x.fillStyle='rgba(36,64,15,.22)';x.beginPath();x.moveTo(5,7);x.lineTo(20,20);x.lineTo(12.5,21.5);x.lineTo(8,28);x.closePath();x.fill();x.fillStyle=c;x.strokeStyle='#fff';x.lineWidth=2;x.lineJoin='round';x.beginPath();x.moveTo(0,0);x.lineTo(16.5,13.2);x.lineTo(8.2,14.6);x.lineTo(3.2,21.6);x.closePath();x.fill();x.stroke();x.restore();x.font=`500 ${z}px Schibsted,sans-serif`;const w=x.measureText(name).width+z*1.1;x.fillStyle=c;x.beginPath();x.roundRect(19,21,w,z*1.72,z*.62);x.fill();x.fillStyle='#fff';x.textAlign='left';x.textBaseline='middle';x.fillText(name,19+z*.55,21+z*.89);x.restore()}
 function draw(){const W=cv.width,H=cv.height;x.setTransform(k,0,0,k,W/2,H/2);const v=x.createLinearGradient(0,-vh/2,0,vh/2);v.addColorStop(0,'#d3e7b9');v.addColorStop(1,'#a8ca85');x.fillStyle=v;x.fillRect(-vw/2-1,-vh/2-1,vw+2,vh+2);const lg=x.createRadialGradient(-vw*.28,-vh*.4,20,-vw*.28,-vh*.4,vw*.7);lg.addColorStop(0,'rgba(255,255,238,.42)');lg.addColorStop(1,'rgba(255,255,238,0)');x.fillStyle=lg;x.fillRect(-vw/2,-vh/2,vw,vh);
  const css=k/dpr(),z=Math.max(19,12.5/css),up=on||grab?1:0,M=[0,my+S*.265];tin('m',M[0],M[1]+(1-Math.max(up,b))*10,Math.sin(jm*18)*jm*.05);
  tin('a',-half+Math.sin(ja*Math.PI)*7,ry,Math.sin(ja*14)*ja*.03);tin('b',half+Math.sin(jb*Math.PI)*8,ry,Math.sin(jb*16)*jb*.045);
  /* the string: a shadow, a dark edge, a lit core, and the twist in it */
  x.lineCap='round';x.lineJoin='round';line(9,14);x.strokeStyle='rgba(36,64,15,.20)';x.lineWidth=6;x.stroke();line(0,0);x.strokeStyle='#8a6636';x.lineWidth=6.4;x.stroke();line(0,-.6);x.strokeStyle='#dcb982';x.lineWidth=4.4;x.stroke();line(0,-.6);x.setLineDash([2.4,5]);x.strokeStyle='rgba(120,82,36,.55)';x.lineWidth=4.2;x.lineCap='butt';x.stroke();x.setLineDash([]);
  for(const o of beads){if(o.hold>0)continue;const[X,Y]=on_(o.s);x.fillStyle='rgba(36,64,15,.22)';x.beginPath();x.ellipse(X+9,Y+15,14,11,0,0,7);x.fill();bead(X,Y,15,o.red?['#ffc0ac','#d8452a','#6f1a0c']:['#ffffff','#ffd978','#b97f17'])}
  if(b>.02){/* the front of the third tin again, so the string really goes in */x.save();x.beginPath();x.ellipse(M[0],my,S*.249,S*.121,0,Math.PI,0,true);x.lineTo(S/2,my+S);x.lineTo(-S/2,my+S);x.closePath();x.clip();const q=TIN.m;if(q.sh){x.translate(M[0],M[1]+(1-Math.max(up,b))*10);x.rotate(Math.sin(jm*18)*jm*.05);x.drawImage(q.im,-S/2,-S/2,S,S)}x.restore()}
  if(u>.01){/* glass over the string: you can see through it, you can't get through it */const[l,r]=tube(),e=mix(l,r,u),dy=Math.sin(shake*26)*shake*3.4,h=25,Y=ry+dy;x.fillStyle='rgba(36,64,15,.15)';x.beginPath();x.roundRect(l+11,Y-h+19,e-l,h*2,h);x.fill();const q=x.createLinearGradient(0,Y-h,0,Y+h);q.addColorStop(0,'rgba(255,255,255,.78)');q.addColorStop(.16,'rgba(255,255,255,.26)');q.addColorStop(.6,'rgba(226,244,255,.13)');q.addColorStop(.88,'rgba(120,160,170,.22)');q.addColorStop(1,'rgba(255,255,255,.62)');x.fillStyle=q;x.beginPath();x.roundRect(l,Y-h,Math.max(8,e-l),h*2,10);x.fill();x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=1.6;x.stroke();if(e-l>60){x.fillStyle='rgba(255,255,255,.72)';x.beginPath();x.roundRect(l+22,Y-h+7,e-l-44,5,3);x.fill()}
   for(const X of[l,e]){const m=x.createLinearGradient(0,Y-h-4,0,Y+h+4);m.addColorStop(0,'#fff3cf');m.addColorStop(.3,'#d9a945');m.addColorStop(.7,'#a87420');m.addColorStop(1,'#e6bf68');x.fillStyle=m;x.beginPath();x.roundRect(X-7,Y-h-4,14,h*2+8,6);x.fill()}
   if(shake>0){x.strokeStyle=`rgba(255,255,255,${shake})`;x.lineWidth=3;x.lineCap='round';for(const a of[-2.5,-2,-1.55,-1.1,-.65]){const r0=34+(1-shake)*30;x.beginPath();x.moveTo(10+Math.cos(a)*r0,ry+4+Math.sin(a)*r0);x.lineTo(10+Math.cos(a)*(r0+13),ry+4+Math.sin(a)*(r0+13));x.stroke()}}}
  for(const o of beads){if(o.hold>0)continue;const[X,Y]=on_(o.s),a=ss(0,.05,o.s)*(1-ss(.95,1,o.s));x.globalAlpha=a;pill(X,Y-(u>.5?56:46)-z*.3,o.m,o.red?'#b93a20':'#ffffff',o.red?'#fff':'#1c1c1c',z*1.06,1);x.globalAlpha=1}
  for(const n in HAND){const c=C[n];if(auto||c.q.length||(n==='attack'&&on))hand(c.x+(c.q.length?0:Math.sin(t*.9+c.fx)*4),c.y+(c.q.length?0:Math.cos(t*.7+c.fy)*3),HAND[n][0],HAND[n][1],c.press,z)}
  for(const q of guests.values())if(q.x!=null){q.sx=mix(q.sx??q.x,q.x,.35);q.sy=mix(q.sy??q.y,q.y,.35);hand(q.sx*vw,q.sy*vh,q.name,'#6a3f8f',0,z)}}
 function frame(T,dt){t+=dt;fit();if(auto&&dt)while(step_<PLAY.length&&t-T0>=PLAY[step_][0]){PLAY[step_++][1]();if(!step_)break}if(dt)tick(dt);draw()}
 return{load(){tins(()=>{if(!live.size||calm.matches)try{fit();draw()}catch{}})},frame,still:6,
  /* one picture that tells it, for anyone who prefers things to hold still */
  at(){fit();act.set({on:1});for(let i=0;i<=N;i++){const q=want(i/N);P[i].x=q[0];P[i].y=q[1]}[C.attack.x,C.attack.y]=rest();[C.defend.x,C.defend.y]=home.defend();[C.reset.x,C.reset.y]=home.reset();beads.length=0;beads.push({s:.2,m:'Meet at 9',red:0,hold:0},{s:.8,m:'Meet at 4',red:1,hold:0})},
  act,send,guests,snap(){fit();for(let i=0;i<=N;i++){const q=want(i/N);P[i].x=q[0];P[i].y=q[1];P[i].vx=P[i].vy=0}},get state(){return{on,g}},toLocal:(X,Y)=>[(X-cv.clientWidth/2)/cv.clientWidth,(Y-cv.clientHeight/2)/cv.clientHeight]}}
