/* ---- Tend: a week of plants, and one of them wants checking ---- */
const pic=n=>{const i=new Image;i.decoding='async';i.src=`/img/${n}.webp`;return i};
function Tend(cv){const x=cv.getContext('2d');let I=null,t=0,W=0,H=0;
 const Z={pothos:[273.8,371.6,-134.7,-121.6],snake:[148.9,436.9,-76,-.7],ficus:[182.7,417.8,-93.3,-1.1],trad:[262.2,226.2,-128.9,-14.9],cactus:[143.1,290.2,-71.6,-1.1],aloe:[245.3,216.9,-113.8,-.7],anth:[275.1,410.7,-144.4,-.2],dry:[274.3,305.3,-143.7,14.7],wet:[274.3,305.3,-143.7,14.7],finger:[33.2,91.2,-68,97]};
 const load=()=>I||(I=Object.fromEntries(Object.keys(Z).map(k=>[k,pic('t-'+k)])));
 const ok=i=>i.complete&&i.naturalWidth;
 function put(k,fx,fy,s,{a=1,sq=1,rot=0,clip}={}){const i=I[k];if(!ok(i)||a<=0)return;const[w,h,ox,oy]=Z[k];x.save();x.globalAlpha=a;x.translate(fx,fy);x.rotate(rot);x.scale(s*(2-sq),s*sq);if(clip!=null){x.beginPath();x.rect(ox,-(h+oy)+clip[0]*h,w,(clip[1]-clip[0])*h);x.clip()}x.drawImage(i,ox,-(h+oy),w,h);x.restore()}
 const shade=(fx,fy,s,a=1)=>{x.save();x.translate(fx,fy);x.scale(s,s*.17);const g=x.createRadialGradient(0,0,0,0,0,118);g.addColorStop(0,`rgba(86,48,28,${.36*a})`);g.addColorStop(1,'rgba(86,48,28,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,118,0,7);x.fill();x.restore()};
 const D=['M','T','W','T','F','S','S'],COL=108,G=452,on={0:['trad',.60],1:['snake',.60],3:['anth',.64],4:['cactus',.60],6:['ficus',.62]},LOOP=12.6;
 /* which day the marker stands on, moving front edge first */
 const hops=[[0,.55],[1,1.35],[2,1.95],[3,2.55]];
 function frame(now,dt){t=(t+dt)%LOOP;W=cv.width;H=cv.height;const k=Math.max(W/800,H/600),q=ss(3.15,4.15,t)*(1-ss(8.75,9.75,t));x.setTransform(k,0,0,k,(W-800*k)/2,(H-600*k)/2);
  const bg=x.createLinearGradient(0,0,0,600);bg.addColorStop(0,'#f8e6d5');bg.addColorStop(1,'#f0cfb6');x.fillStyle=bg;x.fillRect(-400,-300,1600,1200);
  /* camera: from the whole week to one pot */
  const next=ss(9.6,11.15,t),wk=ss(10.05,12.3,t),day=3,px=76+COL*day,z=mix(1,3.1,q),cx=mix(400,px,q),cy=mix(300,G-104,q);
  x.save();x.translate(400,300);x.scale(z,z);x.translate(-cx-wk*7*COL,-cy);
  x.fillStyle='rgba(150,86,52,.10)';x.fillRect(-700,G,3200,400);
  for(let w=0;w<2;w++)for(let d=0;d<7;d++){const X=76+COL*d+w*7*COL;x.globalAlpha=(1-q);x.fillStyle='#8a6a58';x.font='500 23px Schibsted,sans-serif';x.textAlign='center';x.fillText(D[d],X,G+72);x.globalAlpha=1}
  /* the marker */
  let a=0,b=0;for(const[d,s]of hops){const f=ss(s-.18,s+.16,t),r=ss(s-.02,s+.36,t);if(d>0){a=mix(a,d,r);b=mix(b,d,f)}}const mk=(1-q)*(1-ss(9.6,9.9,t)),w2=ss(11.5,12.3,t);if(w2>0){a=7;b=7}
  const mo=w2>0?w2:mk;if(mo>.01){x.globalAlpha=mo;x.fillStyle='#3a2620';const l=76+COL*a-23,r=76+COL*b+23;x.beginPath();x.roundRect(l,G+41,r-l,46,23);x.fill();x.fillStyle='#fff';x.font='600 23px Schibsted,sans-serif';const dd=Math.round((a+b)/2);x.fillText(D[dd%7],76+COL*(a+b)/2,G+72);x.globalAlpha=1}
  /* everyone else */
  for(let w=0;w<2;w++)for(const d in on){if(d==3)continue;const[n,s]=on[d],X=76+COL*d+w*7*COL,h=hops.find(o=>o[0]==d),hit=h&&!w?blip(t,h[1]+.16,7):0;shade(X,G,s*(1-hit*.2),1-q);put(n,X,G-hit*15,s,{a:1-q*1.0,sq:1+hit*.05})}
  /* the one that is due: dry, checked, watered, and off to its next day */
  const s=on[3][1],jump=next,JX=px+jump*COL*7,JY=G-Math.sin(jump*Math.PI)*190,cutA=ss(3.7,4.25,t)*(1-ss(8.9,9.3,t)),hit=blip(t,2.7,7),land=blip(t,11.2,8),drink=ss(7.0,8.5,t),glad=Math.sin(clamp((t-8.0)/.9)*Math.PI);
  const JX2=JX;shade(JX2,G,s*(1-Math.sin(jump*Math.PI)*.5));
  const sag=1-.035*(1-ss(7.6,8.4,t))*ss(1.2,2.6,t);
  if(cutA<1)put('anth',JX2,JY-hit*15,s,{sq:(sag+hit*.05-land*.07)});
  if(cutA>0){put('dry',px,G,s,{a:cutA,sq:sag+glad*.028});if(drink>0){const top=.60;put('wet',px,G,s,{a:cutA,sq:sag+glad*.028,clip:[top,top+.42*drink]})}
   const f=ss(4.35,5.05,t)*(1-ss(6.3,6.85,t)),press=Math.sin(clamp((t-5.05)/1.1)*Math.PI)*2.2;if(f>0){x.save();x.beginPath();x.rect(px-200,G-400,400,400);x.clip();put('finger',px,G-(1-f)*118-press*0+press*.6,s,{a:Math.min(1,f*3)});x.restore()}
   /* rain from nowhere in particular */
   for(let i=0;i<9;i++){const r=(t-6.75-i*.13)/.42;if(r>0&&r<1){const X=px+(-52+((i*37)%104))*s,Y=mix(G-330*s,G-124*s,r*r);x.fillStyle='#6fb6d1';x.beginPath();x.moveTo(X,Y-9*s);x.bezierCurveTo(X+3*s,Y-3*s,X+5*s,Y,X,Y+5*s);x.bezierCurveTo(X-5*s,Y,X-3*s,Y-3*s,X,Y-9*s);x.fill()}}}
  x.restore();
  /* one word, once */
  const say=(m,a0,a1,X,Y)=>{const o=ss(a0,a0+.18,t)*(1-ss(a1-.18,a1,t));if(o>0){x.globalAlpha=o;x.fillStyle='#3a2620';x.font='500 64px Schibsted,sans-serif';x.textAlign='left';x.letterSpacing='-2.4px';x.fillText(m,X,Y+(1-ss(a0,a0+.4,t))*16);x.letterSpacing='0px';x.globalAlpha=1}};
  say('Dry.',5.25,6.75,72,488);say('Better.',8.05,9.0,72,488)}
 return{load,frame,at:v=>{t=v},still:5.7}}
