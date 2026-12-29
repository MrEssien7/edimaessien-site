/* ---- Five ways to wait in line: the real five algorithms, run on the same five jobs ---- */
const JOBS=[{at:0,need:9,c:['#ffb27d','#d9743a','#8d3d14']},{at:1,need:2,c:['#cdeaf5','#7cbdd6','#2f7391']},{at:2,need:5,c:['#5d8aa6','#1f4f6e','#0a2233']},{at:3,need:1,c:['#ffffff','#efe7d8','#b3a486']},{at:4,need:3,c:['#f08a78','#c4452f','#6d1c10']}];
function schedule(kind,jobs=JOBS,q=1.5){ // returns what ran when, and how long each one waited
 const S=jobs.map((j,i)=>({i,at:j.at,left:j.need,lvl:0,used:0})),run=[],end=[];let t=0,line=[],seenN=0;const st=.25;
 const arrive=()=>{while(seenN<S.length&&S[seenN].at<=t+1e-9)line.push(S[seenN++])};arrive();let cur=null,slice=0;const Q=[q,q*2,1e9];
 const pick=()=>{if(!line.length)return null;let k=0;if(kind==='sjf'||kind==='stcf')line.forEach((s,i)=>{if(s.left<line[k].left-1e-9)k=i});if(kind==='mlfq')line.forEach((s,i)=>{if(s.lvl<line[k].lvl)k=i});return line.splice(k,1)[0]};
 while(end.length<S.length||S.some(s=>s.left>1e-9)){if(!cur){cur=pick();slice=0;if(!cur){t+=st;arrive();continue}}
  const last=run.at(-1);if(last&&last.i===cur.i&&Math.abs(last.b-t)<1e-9)last.b=t+st;else run.push({i:cur.i,a:t,b:t+st});cur.left-=st;slice+=st;t+=st;arrive();
  if(cur.left<=1e-9){end[cur.i]=t;cur=null}else if(kind==='rr'&&slice>=q-1e-9){line.push(cur);cur=null}else if(kind==='mlfq'&&slice>=Q[cur.lvl]-1e-9){cur.lvl=Math.min(2,cur.lvl+1);line.push(cur);cur=null}
  else if(kind==='mlfq'&&line.some(s=>s.lvl<cur.lvl)){line.push(cur);cur=null}else if(kind==='stcf'&&line.some(s=>s.left<cur.left-1e-9)){line.push(cur);cur=null}
  if(t>400)break}
 const wait=jobs.map((j,i)=>end[i]-j.at-j.need);return{run,end,wait,avg:wait.reduce((a,b)=>a+b,0)/wait.length,total:t}}
const WAYS=[['fifo','First come'],['sjf','Shortest first'],['stcf','Least left first'],['rr','Take turns'],['mlfq','Prove yourself']];
function ball(x,X,Y,r,c,spin=0){if(r<.5)return;const g=x.createRadialGradient(X-r*.38,Y-r*.45,r*.08,X,Y,r*1.02);g.addColorStop(0,c[0]);g.addColorStop(.42,c[1]);g.addColorStop(1,c[2]);x.fillStyle=g;x.beginPath();x.arc(X,Y,r,0,7);x.fill();
 x.save();x.beginPath();x.arc(X,Y,r,0,7);x.clip();x.globalAlpha=.26;x.strokeStyle='#fff';x.lineWidth=r*.17;x.beginPath();x.ellipse(X,Y,r*.92,r*.30,spin,0,7);x.stroke();x.restore();
 x.fillStyle='rgba(255,255,255,.72)';x.beginPath();x.ellipse(X-r*.36,Y-r*.46,r*.22,r*.13,-.7,0,7);x.fill()}
function Queue(cv){const x=cv.getContext('2d');let t=0,w=0,R=WAYS.map(([k])=>schedule(k)),pos=null,sp=[];
 const PACE=3.9,HOLD=1.5,Rr=n=>13+Math.sqrt(n)*17.5;const dur=i=>.9+R[i].total/PACE+HOLD;
 function state(r,T){ // who is where at time T: left to do, place in line
  return JOBS.map((j,i)=>{let done=0,now=false,last=-1;for(const s of r.run){if(s.i!==i)continue;if(s.a<T){done+=Math.min(T,s.b)-s.a;last=s.b;if(T<=s.b)now=true}}return{i,left:j.need-done,now,here:T>=j.at-.001,out:T>=r.end[i],back:last>0?last:j.at}})}
 function frame(n,dt){t+=dt;if(t>dur(w)){t=0;w=(w+1)%WAYS.length;pos=null}
  const W=cv.width,H=cv.height,k=Math.max(W/800,H/600);x.setTransform(k,0,0,k,(W-800*k)/2,(H-600*k)/2);const ox=(800-W/k)/2,oy=(600-H/k)/2,ty=oy+Math.max(74,oy?56:112),r=R[w],T=clamp((t-.7)*PACE,0,r.total);
  const bg=x.createLinearGradient(0,0,0,600);bg.addColorStop(0,'#fbd976');bg.addColorStop(1,'#f3bd45');x.fillStyle=bg;x.fillRect(-300,-200,1400,1000);
  const S=state(r,T),BX=474,BY=352,FY=404;
  /* the counter: one dish, one at a time */
  x.fillStyle='rgba(120,72,8,.13)';x.beginPath();x.ellipse(BX,FY+36,150,20,0,0,7);x.fill();
  const dish=x.createLinearGradient(BX-120,0,BX+120,0);dish.addColorStop(0,'#fffaf0');dish.addColorStop(.5,'#ffffff');dish.addColorStop(1,'#e7d3a5');
  /* where everybody should be */
  let line=S.filter(s=>s.here&&!s.out&&!s.now);line.sort((a,b)=>r.kind==='x'?0:a.back-b.back);const kind=WAYS[w][0];if(kind==='sjf'||kind==='stcf')line.sort((a,b)=>a.left-b.left);if(kind==='mlfq')line.sort((a,b)=>(JOBS[a.i].need-a.left>0?1:0)-(JOBS[b.i].need-b.left>0?1:0)||a.back-b.back);
  let q=BX-168;const to=[];for(const s of line){const rr=Rr(s.left);q-=rr;to[s.i]=[q,FY+30-rr];q-=rr+7}
  let o=BX+186;for(const i of [...S].filter(s=>s.out).sort((a,b)=>r.end[a.i]-r.end[b.i]).map(s=>s.i)){to[i]=[o,FY+30-12];o+=30}
  for(const s of S){if(s.now)to[s.i]=[BX,BY+30-Rr(s.left)*.55];if(!s.here)to[s.i]=[-140-s.i*110,FY+30-Rr(s.left)]}
  if(!pos){pos=S.map((s,i)=>[to[i][0]-60,to[i][1]]);sp=S.map(()=>[0,0,0])}
  S.forEach((s,i)=>{const p=pos[i],v=sp[i],h=s.now?210:120,c=s.now?24:20;for(let m=0;m<2;m++){const d=dt/2;v[0]+=((to[i][0]-p[0])*h-v[0]*c)*d;v[1]+=((to[i][1]-p[1])*h*1.2-v[1]*c)*d;p[0]+=v[0]*d;p[1]+=v[1]*d}v[2]+=s.now?dt*9:v[0]*dt/40});
  /* track, line, dish, and the one being served */
  x.strokeStyle='rgba(120,72,8,.22)';x.lineWidth=3;x.lineCap='round';x.beginPath();x.moveTo(-300,FY+31.5);x.lineTo(BX-160,FY+31.5);x.moveTo(BX+162,FY+31.5);x.lineTo(1100,FY+31.5);x.stroke();
  const draw=s=>{const rr=s.out?12:Rr(s.left),p=pos[s.i];if(!s.now){x.fillStyle='rgba(120,72,8,.18)';x.beginPath();x.ellipse(p[0],FY+33,rr*.8,rr*.15,0,0,7);x.fill()}ball(x,p[0],p[1],rr,JOBS[s.i].c,sp[s.i][2])};
  S.filter(s=>!s.now).forEach(draw);x.fillStyle='#d9b567';x.beginPath();x.ellipse(BX,BY+22,122,26,0,0,7);x.fill();S.filter(s=>s.now).forEach(draw);
  x.fillStyle=dish;x.beginPath();x.moveTo(BX-124,BY+20);x.bezierCurveTo(BX-112,BY+82,BX-52,BY+88,BX,BY+88);x.bezierCurveTo(BX+52,BY+88,BX+112,BY+82,BX+124,BY+20);x.ellipse(BX,BY+20,124,28,0,0,Math.PI);x.fill();x.strokeStyle='rgba(255,255,255,.95)';x.lineWidth=2.5;x.beginPath();x.ellipse(BX,BY+20,123,27,0,Math.PI,2*Math.PI);x.stroke();
  /* what it is called and what it cost */
  const a=ss(.05,.35,t);x.globalAlpha=a;x.fillStyle='#3d2705';x.textAlign='left';x.font='500 50px Schibsted,sans-serif';x.letterSpacing='-1.7px';x.fillText(WAYS[w][1],ox+52,ty+(1-a)*14);x.letterSpacing='0px';
  const dn=S.map((s,i)=>s.here?Math.max(0,Math.min(T,r.end[i])-JOBS[i].at-(JOBS[i].need-s.left)):0).reduce((p,c)=>p+c,0)/5;x.font='400 25px Schibsted,sans-serif';x.fillStyle='#7a5510';x.fillText(`average wait ${dn.toFixed(1)}`,ox+54,ty+38+(1-a)*14);
  for(let i=0;i<5;i++){x.fillStyle=i===w?'#3d2705':'rgba(61,39,5,.24)';x.beginPath();x.arc(748-ox-(4-i)*20,ty-16,i===w?5.5:4,0,7);x.fill()}x.globalAlpha=1}
 return{load(){},frame,at:v=>{t=v},still:3.2,set:i=>{w=i;t=0;pos=null}}}
