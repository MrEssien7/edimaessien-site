/* ---- Land: a few real blocks of Windsor at 7:40 in the morning, two people at a bus stop, and a way into both heads.
   The light, sky and windows are the game's own. Streets and outlines: OpenStreetMap. Heights: Natural Resources Canada ---- */
const Land=(()=>{let data,cast;
 const E=[-.9992,.04],N=[.04,.9992];                       /* along the street to the east, and away from the road */
 const COMMON=`#version 300 es
 precision highp float;uniform vec3 eye;uniform float haze,T,lift;
 const vec3 GLOW=vec3(-.985,0.,-.172);
 float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
 float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
 vec3 sky(vec3 d){float y=abs(d.y),w=max(0.,dot(normalize(vec3(d.x,0.,d.z)+1e-5),GLOW));vec3 zen=vec3(.026,.052,.145),mid=vec3(.135,.205,.42),hor=mix(vec3(.33,.36,.53),vec3(.96,.52,.33),pow(w,2.));hor=mix(hor,vec3(.60,.42,.47),(1.-w)*.45);vec3 c=mix(hor,mid,smoothstep(0.,.24+.10*w,y));return mix(c,zen,smoothstep(.12,.9,y));}
 vec3 far(vec3 c,vec3 p,float tall){vec3 v=p-eye;float d=length(v);v/=d;float f=1.-exp(-pow(d/(haze*(1.+2.*smoothstep(15.,80.,tall))),2.));return mix(c,sky(vec3(v.x,max(v.y,0.)*.6+.006,v.z)),f);}
 vec4 show(vec3 c){c=pow(max(c,0.),vec3(1./2.2));c+=(h21(gl_FragCoord.xy)-.5)/255.;return vec4(c,1.);}
 `;
 const VS='#version 300 es\nprecision highp float;uniform mat4 M;';
 const SRC={
  sky:[`#version 300 es\nin vec2 p;out vec2 q;void main(){q=p;gl_Position=vec4(p,.9999,1.);}`,`in vec2 q;out vec4 o;uniform mat3 ray;void main(){o=show(sky(normalize(ray*vec3(q,1.))));}`],
  wall:[VS+`in vec3 p;in vec3 n;in vec4 w;in float k;out vec3 vP,vN;out vec2 vW;flat out vec2 vS;flat out float vK;void main(){vP=p;vN=n;vW=w.xy;vS=w.zw;vK=k;gl_Position=M*vec4(p,1.);}`,
  `in vec3 vP,vN;in vec2 vW;flat in vec2 vS;flat in float vK;out vec4 o;
  void main(){float seed=vS.x,H=vS.y;vec3 n=normalize(vN);float west=max(0.,dot(n,GLOW));int k=int(vK+.5);vec3 c;
   if(k==2)c=vec3(.26,.335,.53)*(.90+.12*n.z+.35*west);
   else{float r=h11(seed*3.1);vec3 base=r<.30?vec3(.36,.25,.22):r<.55?vec3(.40,.38,.37):r<.80?vec3(.30,.32,.37):vec3(.46,.41,.35);base*=.8+.4*h11(seed*5.3);
    vec3 amb=vec3(.27,.35,.55)*(.62+.25*n.z)+vec3(.95,.50,.34)*west*.62;amb*=mix(.50,1.,smoothstep(0.,16.,vW.y));amb+=vec3(1.,.66,.34)*.34*exp(-vW.y/3.6);c=base*amb*1.25;
    float tall=step(24.,H),cw=mix(3.0,2.5,tall)*(1.+.5*h11(seed*9.7)),fh=mix(3.4,3.7,tall);if(k==1){cw=2.7;fh=2.9;}
    vec2 g=vec2(vW.x/cw,(vW.y-.9)/fh),id=floor(g),f=fract(g),px=fwidth(g);vec2 hw=vec2(mix(.27,.36,h11(seed*2.3)),mix(.24,.30,tall));
    vec2 e=smoothstep(hw+px*.6,hw-px*.6,abs(f-.5));float m=e.x*e.y*step(0.,id.y)*step((id.y+1.)*fh+.6,H);
    float row=step(h21(vec2(id.y,seed*13.)),.10*tall),p=mix(.24,.40,tall)*(.6+.8*h11(seed*1.7));p=mix(p,.93,row);
    float who=h21(id+seed*37.),on=step(who,p),warm=h21(id*1.7+seed*11.);on=mix(on,1.,step(.965,h21(id*3.1+seed+floor(T*.23+who*9.))));
    vec3 lit=mix(vec3(1.,.66,.33),vec3(.86,.92,1.),step(.62,h11(seed*4.9)+.25*(warm-.5)))*(.55+.75*warm);
    vec3 dark=vec3(.035,.05,.10)+.165*sky(reflect(normalize(vP-eye),n));float fa=smoothstep(.45,1.2,max(px.x,px.y));
    c=mix(mix(c,mix(dark,lit,on),m),mix(c,mix(dark,lit,p),4.*hw.x*hw.y),fa);}
   o=show(far(c,vP,H));}`],
  ground:[VS+`in vec2 p;in float k;out vec3 vP;flat out float vK;void main(){vP=vec3(p.x,0.,p.y);vK=k;gl_Position=M*vec4(vP,1.);}`,
  `in vec3 vP;flat in float vK;out vec4 o;
  float rip(vec2 p,float t){return vn(p*vec2(.05,.17)+vec2(t*.25,t*.10))*.55+vn(p*vec2(.16,.46)+vec2(-t*.34,t*.22))*.30+vn(p*vec2(.5,1.3)+vec2(t*.5,-t*.3))*.15;}
  void main(){int k=int(vK+.5);vec3 v=normalize(vP-eye),c;
   if(k==3){float d=distance(vP,eye),fade=exp(-d/900.),fr=pow(1.-abs(v.y),4.);float r=rip(vP.xz,T),st=smoothstep(.42,.66,r+.10*vn(vP.xz*.012));vec3 s=sky(normalize(vec3(v.x,abs(v.y),v.z)+vec3(0.,(r-.5)*.30+.05,0.)));c=mix(vec3(.030,.060,.115),s,.30+.45*fr+.22*(st-.4)*(.35+.65*fade));}
   else{c=k==0?vec3(.27,.34,.52):k==1?vec3(.22,.30,.47):k==5?vec3(.040,.048,.082):k==6?vec3(.135,.17,.27):vec3(.085,.10,.17);
    if(k<2)c*=.92+.16*vn(vP.xz*.31);
    if(k==5){float nearby=exp(-distance(vP,eye)/26.),l=vn(vP.xz*vec2(.35,2.2));c*=1.+(.3*l-.14)*nearby;c+=vec3(.05,.06,.09)*smoothstep(.62,.9,vn(vP.xz*.9)*.6+vn(vP.xz*3.1)*.4)*nearby;}
    c*=mix(vec3(1.),vec3(1.22,1.04,.96),max(0.,dot(v,GLOW)));
    /* the light under the shelter falls on the ground too, and people stand on it */
    vec2 q=vP.xz;float dl=length((q-vec2(${(.7*E[0]+1.2*N[0]).toFixed(3)},${(.7*E[1]+1.2*N[1]).toFixed(3)}))*vec2(.55,1.));c+=vec3(1.,.80,.55)*.20*exp(-dl*dl*.20);
    c*=1.-.62*exp(-dot(q,q)*9.)-.62*exp(-dot(q-vec2(${(1.42*E[0]+.42*N[0]).toFixed(3)},${(1.42*E[1]+.42*N[1]).toFixed(3)}),q-vec2(${(1.42*E[0]+.42*N[0]).toFixed(3)},${(1.42*E[1]+.42*N[1]).toFixed(3)}))*8.);}
   o=show(far(c,vP,0.));}`],
  prop:[VS+`uniform mat4 at;in vec3 p;in vec3 n;in vec4 c;out vec3 vP,vN;out vec4 vC;out vec3 vL;void main(){vec4 w=at*vec4(p,1.);vP=w.xyz;vN=mat3(at)*n;vC=c;vL=p;gl_Position=M*w;}`,
  `in vec3 vP,vN,vL;in vec4 vC;out vec4 o;const vec3 LAMP=vec3(${(.7*E[0]+.62*N[0]).toFixed(3)},2.5,${(.7*E[1]+.62*N[1]).toFixed(3)});
  void main(){vec3 n=normalize(vN),v=normalize(vP-eye);float m=vC.a;if(m>1.5){vec3 c=vC.rgb*(m>2.5?1.:1.5);if(m>2.5){float fr=pow(1.-abs(dot(n,v)),3.);o=vec4(pow(mix(vec3(.10,.14,.22),sky(reflect(v,n)),.25+.7*fr),vec3(.4545)),.16+.5*fr);return;}o=show(far(c,vP,30.));return;}
   vec3 amb=mix(vec3(.085,.105,.18),vec3(.27,.35,.57),n.y*.5+.5);float g=dot(n,GLOW)*.5+.5;amb+=vec3(1.,.53,.34)*g*g*g*.95;
   vec3 l=LAMP-vP;float d=length(l);l/=d;amb+=vec3(1.,.84,.62)*1.9*pow(max(dot(n,l)*.62+.38,0.),1.5)/(1.+d*d*.32);
   amb+=vec3(1.,.86,.70)*.28*pow(max(dot(n,-v)*.5+.5,0.),2.)*exp(-distance(vP,eye)*.55);       /* a little of the pale ground, back up */
   float wool=m<.5?.90+.20*vn(vL.xy*260.)*vn(vL.zy*190.+7.):1.;vec3 c=vC.rgb*amb*wool;
   float fr=pow(1.-max(dot(n,-v),0.),3.);c+=fr*sky(reflect(v,n))*(m<.5?.20:.30);if(m>.5&&m<1.5){vec3 h=normalize(l-v);c+=vec3(1.,.85,.7)*pow(max(dot(n,h),0.),38.)*.16/(1.+d*d*.2);}
   o=show(far(c,vP,30.));}`],
  snow:[VS+`uniform vec3 eye;uniform float T,px;in vec4 s;out float a;void main(){vec3 b=vec3(13.,7.,13.),q=s.xyz*b+vec3(sin(T*.6+s.w*40.)*.35+T*.45,-T*(.55+.5*s.w),cos(T*.5+s.w*31.)*.3);q=eye+mod(q-eye,b)-b*.5;vec4 c=M*vec4(q,1.);float d=length(q-eye);a=smoothstep(.35,1.1,d)*smoothstep(6.4,4.,d);gl_Position=c;gl_PointSize=px*(8.+11.*s.w)/max(d,.7);}`,`in float a;out vec4 o;void main(){float r=length(gl_PointCoord-.5);o=vec4(.86,.90,1.,a*.62*smoothstep(.5,.12,r));}`]};
 /* ---- shapes ---- */
 const area=r=>{let s=0;for(let i=0,j=r.length-1;i<r.length;j=i++)s+=r[j][0]*r[i][1]-r[i][0]*r[j][1];return s/2};
 function ears(r){const n=r.length,I=[...Array(n).keys()],o=[],s=area(r)>0?1:-1,x=(a,b,c)=>s*((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]));let guard=n*n;
  while(I.length>3&&guard-->0){let cut=-1;for(let i=0;i<I.length;i++){const a=r[I[(i+I.length-1)%I.length]],b=r[I[i]],c=r[I[(i+1)%I.length]];if(x(a,b,c)<=1e-6)continue;let ok=1;for(const j of I){const p=r[j];if(p===a||p===b||p===c)continue;if(x(a,b,p)>=0&&x(b,c,p)>=0&&x(c,a,p)>=0){ok=0;break}}if(ok){cut=i;break}}if(cut<0)break;o.push(I[(cut+I.length-1)%I.length],I[cut],I[(cut+1)%I.length]);I.splice(cut,1)}if(I.length===3)o.push(...I);return o}
 function box(r){let best=null;for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.3)continue;const ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l;let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const[x,z]of r){const u=x*ux+z*uz,v=z*ux-x*uz;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}const s=(u1-u0)*(v1-v0);if(best&&s>=best.s)continue;const um=(u0+u1)/2,vm=(v0+v1)/2,L=u1-u0>=v1-v0;best={s,x:um*ux-vm*uz,z:um*uz+vm*ux,w:Math.max(u1-u0,v1-v0),d:Math.min(u1-u0,v1-v0),a:L?[ux,uz]:[-uz,ux]}}return best}
 async function load(){const b=Int16Array.from(new Int16Array(Uint8Array.from(atob((await(await fetch('/img/land.json')).json()).data),c=>c.charCodeAt(0)).buffer));let i=0;const pts=m=>{const r=[];while(m--)r.push([b[i++]/10,b[i++]/10]);return r};
  const W=[],face=(a,c,y0,ya,yc,n,seed,h,k,u0,u1)=>{const v=(p,y,u)=>W.push(p[0],y,p[1],...n,u,y,seed,h,k);v(a,y0,u0);v(c,y0,u1);v(c,yc,u1);v(a,y0,u0);v(c,yc,u1);v(a,ya,u0)};
  const walls=(r,top,seed,h,k)=>{const t=area(r)>0?1:-1;let al=0;r.forEach((a,j)=>{const c=r[(j+1)%r.length],l=Math.hypot(c[0]-a[0],c[1]-a[1]);if(l<.05)return;const f=Math.round(al/3)*3;face(a,c,0,top(a),top(c),[t*(c[1]-a[1])/l,0,-t*(c[0]-a[0])/l],seed,h,k,f,f+l);al+=l})};
  for(let n=b[i++];n--;){const q=b[i++],h=b[i++]/10,seed=b[i++]/100,r=pts(q&1023);
   if(q&1024){const B=box(r);if(!B)continue;const ev=h*.62,[ux,uz]=B.a,vx=-uz,vz=ux,hf=B.d/2||1,ac=p=>(p[0]-B.x)*vx+(p[1]-B.z)*vz,top=p=>h-(h-ev)*Math.min(1,Math.abs(ac(p))/hf),s=[];r.forEach((a,j)=>{const c=r[(j+1)%r.length],x=ac(a),y=ac(c);s.push(a);if(x*y<0)s.push([a[0]+(c[0]-a[0])*x/(x-y),a[1]+(c[1]-a[1])*x/(x-y)])});walls(s,top,seed,h,1);
    for(const e of[-1,1]){const P=(su,sv)=>[B.x+ux*su*B.w/2+vx*sv*hf,B.z+uz*su*B.w/2+vz*sv*hf],L=Math.hypot(hf,h-ev),nn=[vx*e*(h-ev)/L,hf/L,vz*e*(h-ev)/L],A=P(-1,e),C=P(1,e),D=P(1,0),F=P(-1,0);for(const[p,y]of[[A,ev],[C,ev],[D,h],[A,ev],[D,h],[F,h]])W.push(p[0],y,p[1],...nn,0,h,seed,h,2)}}
   else{walls(r,()=>h,seed,h,0);for(const j of ears(r))W.push(r[j][0],h,r[j][1],0,1,0,0,h,seed,h,2)}}
  const G=[],fill=(r,k)=>{for(const j of ears(r))G.push(r[j][0],r[j][1],k)};const Q=6000;for(const[x,z]of[[-Q,-Q],[Q,-Q],[Q,Q],[-Q,-Q],[Q,Q],[-Q,Q]])G.push(x,z,0);
  const roads=[];for(let n=b[i++];n--;){const q=b[i++],w=b[i++]/10;roads.push([q>>8,w,pts(q&255)])}const wet=[],park=[];for(let n=b[i++];n--;)wet.push(pts(b[i++]));for(let n=b[i++];n--;)park.push(pts(b[i++]));
  park.forEach(r=>fill(r,1));wet.forEach(r=>fill(r,3));
  const strip=(p,w,k)=>{const h=w/2,d=p.slice(1).map((c,j)=>{const x=c[0]-p[j][0],z=c[1]-p[j][1],l=Math.hypot(x,z)||1;return[x/l,z/l]}),S=p.map((c,j)=>{const a=d[Math.max(0,j-1)],e=d[Math.min(d.length-1,j)];let nx=-(a[1]+e[1]),nz=a[0]+e[0];const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;const r=h/Math.max(.5,-nx*a[1]+nz*a[0]),t=j===0?-h:j===p.length-1?h:0;return[c[0]+a[0]*t+nx*r,c[1]+a[1]*t+nz*r,c[0]+a[0]*t-nx*r,c[1]+a[1]*t-nz*r]});for(let j=1;j<S.length;j++){const a=S[j-1],c=S[j];G.push(a[0],a[1],k,a[2],a[3],k,c[0],c[1],k,a[2],a[3],k,c[2],c[3],k,c[0],c[1],k)}};
  for(const[k,w,p]of roads)if(p.length>1)strip(p,w,k===0?6:5);
  const L=(a,n)=>[a*E[0]+n*N[0],a*E[1]+n*N[1]];                                 /* the sidewalk by the stop, both sides of the road */
  strip([L(-32,.35),L(16,.35)],3.5,6);strip([L(-34,-12.6),L(26,-12.6)],3.2,6);
  return{W:new Float32Array(W),G:new Float32Array(G)}}
 /* ---- people and the shelter, turned on a lathe ---- */
 function kit(){const V=[];const vtx=(p,n,c,m)=>V.push(...p,...n,...c,m);
  const net=(rows,c,m)=>{for(let j=1;j<rows.length;j++)for(let i=0;i<rows[0].length-1;i++){const a=rows[j-1][i],b=rows[j-1][i+1],d=rows[j][i],e=rows[j][i+1];for(const q of[a,b,e,a,e,d])vtx(q[0],q[1],c,m)}};
  const norm=v=>{const l=Math.hypot(...v)||1;return v.map(q=>q/l)};
  const lathe=(P,c,{sx=1,sz=1,at=[0,0,0],m=0,seg=40}={})=>{const R=P.map(([r,y],j)=>{const a=P[Math.max(0,j-1)],b=P[Math.min(P.length-1,j+1)],dr=b[0]-a[0],dy=b[1]-a[1];return Array.from({length:seg+1},(_,i)=>{const t=i/seg*6.28318,C=Math.cos(t),S=Math.sin(t);return[[at[0]+C*r*sx,at[1]+y,at[2]+S*r*sz],norm([C*dy/sx,-dr,S*dy/sz])]})});net(R,c,m)};
  const curve=(K,n=26)=>{const o=[];for(let i=0;i<=n;i++){const u=i/n*(K.length-1),j=Math.min(K.length-2,Math.floor(u)),f=u-j,p=q=>K[Math.max(0,Math.min(K.length-1,q))],h=k=>{const a=p(j-1)[k],b=p(j)[k],c=p(j+1)[k],d=p(j+2)[k];return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f*f*f)};o.push([Math.max(0,h(0)),h(1)])}return o};
  const ball=(c,r,col,m=0,A=22,B=14)=>{const R=[];for(let j=0;j<=B;j++){const v=j/B*3.14159;R.push(Array.from({length:A+1},(_,i)=>{const t=i/A*6.28318,n=[Math.cos(t)*Math.sin(v),Math.cos(v),Math.sin(t)*Math.sin(v)];return[[c[0]+n[0]*r[0],c[1]+n[1]*r[1],c[2]+n[2]*r[2]],norm([n[0]/r[0],n[1]/r[1],n[2]/r[2]])]}))}net(R,col,m)};
  /* one smooth head: an egg that narrows to the chin */
  const skull=(r,col,A=56,B=42)=>{const R=[];for(let j=0;j<=B;j++){const v=j/B*3.14159;R.push(Array.from({length:A+1},(_,i)=>{const t=i/A*6.28318,n=[Math.cos(t)*Math.sin(v),Math.cos(v),Math.sin(t)*Math.sin(v)],q=Math.min(0,n[1]),k=1-.30*q*q,w=1-.16*q*q;return[[n[0]*r[0]*k,n[1]*r[1]*(1-.06*q),n[2]*r[2]*w+.013*q*q],norm([n[0]/r[0],n[1]/r[1]+q*.30/r[1]*(1-n[1]*n[1]),n[2]/r[2]])]}))}net(R,col,1)};
  const tube=(a,b,r0,r1,col,m=0,A=18)=>{const d=norm([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),t=Math.abs(d[1])<.9?[0,1,0]:[1,0,0],x=norm([d[1]*t[2]-d[2]*t[1],d[2]*t[0]-d[0]*t[2],d[0]*t[1]-d[1]*t[0]]),y=[d[1]*x[2]-d[2]*x[1],d[2]*x[0]-d[0]*x[2],d[0]*x[1]-d[1]*x[0]],R=[],L=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
   for(let j=0;j<=12;j++){const cap=j<5?(j/4-1)*1.5708:j>7?((j-8)/4)*1.5708:0,r=j<6?r0:j>6?r1:(r0+r1)/2,rr=r*Math.cos(cap),al=(j<5?0:j>7?L:(j-4)/4*L)+r*Math.sin(cap);R.push(Array.from({length:A+1},(_,i)=>{const q=i/A*6.28318,C=Math.cos(q),S=Math.sin(q),n=norm([0,1,2].map(k=>(x[k]*C+y[k]*S)*Math.cos(cap)+d[k]*Math.sin(cap)));return[[0,1,2].map(k=>a[k]+d[k]*al+(x[k]*C+y[k]*S)*rr),n]}))}net(R,col,m)};
  const ringy=(c,r,t,col,{sx=1,sz=1,tilt=0,m=0}={})=>{const R=[];for(let j=0;j<=10;j++){const v=j/10*6.28318;R.push(Array.from({length:33},(_,i)=>{const q=i/32*6.28318,C=Math.cos(q),S=Math.sin(q),n=[C*Math.cos(v),Math.sin(v),S*Math.cos(v)];return[[c[0]+(C*(r+t*Math.cos(v)))*sx,c[1]+t*Math.sin(v)*1.25+S*tilt,c[2]+(S*(r+t*Math.cos(v)))*sz],norm(n)]}))}net(R,col,m)};
  const brick=(c,s,col,m=0,yaw=0)=>{const C=Math.cos(yaw),S=Math.sin(yaw),X=v=>[c[0]+v[0]*C+v[2]*S,c[1]+v[1],c[2]-v[0]*S+v[2]*C],Nn=v=>[v[0]*C+v[2]*S,v[1],-v[0]*S+v[2]*C];for(const[a,sg]of[[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]]){const u=(a+1)%3,w=(a+2)%3,q=(i,j)=>{const v=[0,0,0];v[a]=sg*s[a]/2;v[u]=i*s[u]/2;v[w]=j*s[w]/2;return X(v)},n=[0,0,0];n[a]=sg;const nn=Nn(n);for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])vtx(q(i,j),nn,col,m)}};
  const bank=(x0,x1,z,w,f,col)=>{const nx=Math.round((x1-x0)*4),nz=9,H=(x,v)=>{const u=v/w;return f(x)*Math.sqrt(Math.max(0,1-u*u))*(1+.16*Math.sin(x*5.1+v*9)+.10*Math.sin(x*11.7-v*14))},R=[];for(let j=0;j<=nz;j++){const v=-w+2*w*j/nz;R.push(Array.from({length:nx+1},(_,i)=>{const x=x0+(x1-x0)*i/nx,h=H(x,v),e=.04;return[[x,h-.012,z+v+.05*Math.sin(x*1.9)],norm([(H(x-e,v)-H(x+e,v))/(2*e),1,Math.max(-3,Math.min(3,(H(x,v-e)-H(x,v+e))/(2*e)))])]}))}net(R,col,0)};
  const poly=(P,n,col,m)=>{for(let i=1;i+1<P.length;i++)for(const q of[P[0],P[i],P[i+1]])vtx(q,n,col,m)};
  return{V,lathe,curve,ball,skull,tube,ringy,brick,bank,poly}}
 function folk(){const O={};const take=(n,f)=>{const K=kit();f(K);O[n]=new Float32Array(K.V)};
  const green=[.045,.30,.155],deep=[.03,.21,.11],skinA=[.31,.165,.10],skinB=[.50,.30,.19],ink=[.022,.02,.024],coal=[.060,.066,.088],cream=[.72,.62,.48],rust=[.42,.12,.07];
  take('her',({lathe,curve,ball,tube,ringy,brick})=>{lathe(curve([[.292,.40],[.288,.46],[.262,.70],[.216,.94],[.193,1.05],[.205,1.16],[.217,1.27],[.196,1.35],[.120,1.405],[.062,1.43]],34),green,{sx:.98,sz:.70});ringy([0,1.045,0],.190,.017,deep,{sx:.985,sz:.72});brick([0,1.045,.142],[.05,.042,.012],[.55,.42,.16],1);
   for(const y of[.62,.78,.93,1.15,1.26])ball([.030,y,y>1?.150:.150+(.98-y)*.105],[.011,.011,.006],[.02,.10,.06],1,10,8);
   for(const s of[-1,1]){tube([s*.182,1.305,0],[s*.232,1.085,.030],.064,.052,green);tube([s*.232,1.085,.030],[s*.085,1.02,.205],.052,.040,green);ball([s*.055,1.022,.222],[.036,.030,.030],skinA,1,14,10);tube([s*.072,.44,.0],[s*.066,.10,.0],.047,.032,[.03,.03,.045]);ball([s*.066,.062,.045],[.040,.034,.105],ink,1,14,10);tube([s*.066,.06,-.045],[s*.066,.012,-.05],.014,.010,ink,1,8)}
   /* what she's holding: the reason she dressed up */brick([0,1.085,.247],[.250,.330,.016],[.46,.22,.10],1);brick([0,1.085,.2562],[.205,.004,.003],[.70,.52,.24],1);
   ringy([0,1.418,.004],.083,.031,cream,{sx:1,sz:.92,tilt:.012});tube([0,1.40,0],[0,1.52,.004],.050,.047,skinA,1)});
  take('herhead',({ball,skull,tube})=>{/* turns on her neck; the middle of the head is the origin */skull([.081,.112,.097],skinA);ball([0,.032,-.030],[.092,.103,.098],ink,0,64,44);ball([0,.094,-.098],[.048,.044,.048],ink,0,26,18);ball([0,-.014,.0975],[.0105,.019,.0135],skinA,1,14,12);
   for(const s of[-1,1]){ball([s*.079,-.012,.002],[.012,.026,.018],skinA,1,12,10);ball([s*.084,-.043,.006],[.0085,.0085,.0085],[.95,.92,.86],1,12,8);ball([s*.031,.010,.0875],[.0115,.0085,.007],[.012,.010,.012],1,12,8);tube([s*.018,.034,.0915],[s*.046,.034,.0815],.0032,.0026,ink,1,8)}ball([0,-.052,.0905],[.0215,.0068,.008],[.34,.060,.055],1,14,8)});
  take('him',({lathe,curve,ball,tube,ringy,brick})=>{lathe(curve([[.262,.52],[.262,.60],[.258,.82],[.246,1.02],[.256,1.20],[.272,1.36],[.262,1.45],[.170,1.525],[.072,1.56]],34),coal,{sx:1,sz:.66});
   for(const y of[.80,.95,1.10])ball([.036,y,.170],[.013,.013,.007],[.02,.02,.026],1,10,8);
   for(const s of[-1,1]){tube([s*.232,1.42,0],[s*.298,1.16,.02],.076,.062,coal);tube([s*.090,.56,0],[s*.086,.10,.0],.074,.060,[.045,.046,.058]);ball([s*.088,.050,.050],[.052,.045,.135],ink,1,14,10)}
   tube([.298,1.16,.02],[.175,1.13,.240],.062,.048,coal);ball([.150,1.135,.272],[.042,.038,.040],skinB,1,14,10);lathe([[0,0],[.030,0],[.038,.105],[.041,.106],[.041,.120],[.030,.124],[0,.124]],[.80,.78,.74],{at:[.150,1.095,.300],m:1,seg:24});lathe([[.0355,.03],[.0385,.082]],[.40,.20,.11],{at:[.150,1.095,.300],m:0,seg:24});
   tube([-.298,1.16,.02],[-.262,.95,.075],.062,.055,coal);
   ringy([0,1.553,.006],.088,.038,rust,{sx:1.02,sz:.95,tilt:.014});tube([.045,1.505,.128],[.056,1.37,.186],.037,.036,rust);tube([.056,1.37,.186],[.064,1.17,.182],.036,.031,rust);tube([0,1.53,0],[0,1.66,.004],.058,.055,skinB,1)});
  take('hishead',({ball,skull,tube})=>{skull([.087,.118,.102],skinB);ball([0,-.072,.016],[.071,.058,.084],[.060,.042,.036],0,64,44);ball([0,-.026,.062],[.050,.040,.047],skinB,1,56,40);ball([0,.040,-.018],[.094,.096,.106],[.050,.036,.032],0,64,44);ball([0,-.018,.107],[.0165,.024,.018],skinB,1,12,10);
   for(const s of[-1,1]){ball([s*.086,-.010,.002],[.013,.030,.020],skinB,1,12,10);ball([s*.034,.014,.0935],[.0112,.0092,.007],[.012,.010,.012],1,12,8);tube([s*.020,.044,.0985],[s*.050,.042,.086],.0050,.0036,[.050,.036,.032],0,8);for(let i=0;i<16;i++){const a=i/16*6.283,b=(i+1)/16*6.283,q=t=>[s*.034+Math.cos(t)*.0275,.010+Math.sin(t)*.0245,.1125-Math.abs(s*.034+Math.cos(t)*.0275)*.16];tube(q(a),q(b),.0021,.0021,[.03,.03,.035],1,6)}tube([s*.0615,.014,.1025],[s*.088,.012,.010],.0020,.0020,[.03,.03,.035],1,6)}tube([-.0075,.013,.1125],[.0075,.013,.1125],.0021,.0021,[.03,.03,.035],1,6);tube([-.017,-.0655,.0985],[.017,-.0655,.0985],.0034,.0034,[.24,.10,.08],1,8)});
  /* the stop: a lit shelter, a sign, a curb with snow on it */
  take('stop',({brick,tube,ball,poly,bank})=>{const st=[.16,.18,.23];for(const x of[-1.15,2.55])for(const z of[.72,2.02])brick([x,1.22,z],[.055,2.44,.055],st,1);brick([.7,2.47,1.36],[3.95,.075,1.62],st,1);brick([.7,2.515,1.36],[3.90,.05,1.58],[.62,.70,.90],0);brick([.7,2.428,1.0],[3.3,.014,.11],[1.,.90,.74],2);
   brick([.7,.46,1.80],[2.5,.045,.36],[.34,.20,.11],1);for(const x of[-.3,1.7])brick([x,.23,1.80],[.05,.44,.30],st,1);brick([.7,.09,2.02],[3.7,.05,.04],st,1);
   /* a poster for a plane maker that doesn't exist */const X=2.508,ny=[-1,0,0];brick([2.555,1.32,1.36],[.07,1.86,1.20],st,1);poly([[X,.44,.82],[X,.44,1.90],[X,2.20,1.90],[X,2.20,.82]],ny,[.70,.80,.93],2);const A=X-.010;poly([[A,1.02,1.74],[A,1.78,.94],[A,1.32,1.34]],ny,[.045,.15,.25],2);poly([[A,1.32,1.34],[A,1.78,.94],[A,1.05,1.12]],ny,[.62,.26,.10],2);brickline(A);function brickline(a){poly([[a,.62,.98],[a,.62,1.74],[a,.66,1.74],[a,.66,.98]],ny,[.05,.13,.22],2);poly([[a,.72,1.22],[a,.72,1.74],[a,.76,1.74],[a,.76,1.22]],ny,[.05,.13,.22],2)}
   tube([-1.85,0,-.62],[-1.85,2.72,-.62],.030,.030,st,1);brick([-1.85,2.42,-.62],[.045,.62,.46],[.045,.17,.30],1);for(const s of[-1,1]){brick([-1.85+s*.028,2.47,-.62],[.014,.17,.27],[.85,.88,.94],1);brick([-1.85+s*.036,2.497,-.62],[.014,.070,.21],[.045,.17,.30],1);for(const z of[-.70,-.54])ball([-1.85+s*.030,2.378,z],[.012,.028,.028],[.85,.88,.94],1,10,8)}
   /* curb, and the snow the plow left */brick([-8,.04,-1.42],[50,.12,.16],[.20,.24,.36],0);const lump=x=>.10+.13*Math.abs(Math.sin(x*.83)+.55*Math.sin(x*2.1+1)),gap=x=>x>-3.0&&x<3.6?0:Math.min(1,Math.min(Math.abs(x+3.0),Math.abs(x-3.6))/1.4);bank(-30,17,-1.06,.42,x=>lump(x)*gap(x),[.60,.68,.88]);bank(-33,26,-10.95,.46,x=>lump(x+3),[.58,.66,.86]);
   /* street lamps */for(const x of[-14,17]){tube([x,0,-1.0],[x,6.6,-1.0],.075,.050,st,1,10);tube([x,6.6,-1.0],[x,6.95,-2.6],.045,.036,st,1,10);ball([x,6.90,-2.75],[.17,.06,.30],[1.,.80,.50],2,14,8)}});
  take('glass',({brick})=>{brick([.7,1.30,2.02],[3.62,2.02,.012],[.2,.3,.4],3);brick([-1.15,1.30,1.37],[.012,2.02,1.22],[.2,.3,.4],3)});
  /* the bus, late, a long way off */
  take('bus',({brick,ball})=>{brick([0,1.65,0],[2.5,2.8,10.5],[.13,.17,.25],1);brick([0,2.05,5.26],[2.1,1.15,.03],[.30,.36,.44],1);brick([0,2.88,5.27],[1.5,.22,.03],[1.,.62,.22],2);for(const s of[-1,1])ball([s*.92,.82,5.28],[.15,.12,.07],[1.6,1.5,1.25],2,12,8)});
  return O}
 return function(cv){let gl,P={},A={},ready=false,D;const me={t:0,eye:[0,60,0],at:[0,0,0],fov:.95,hazeAt:900,who:null,look:0,ready:()=>ready,hers:0,his:0,bus:90,snow:0};
  const buf=(prog,list,stride,arr)=>{const va=gl.createVertexArray();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,arr,gl.STATIC_DRAW);let o=0;for(const[n,s]of list){const l=gl.getAttribLocation(prog.p,n);if(l>=0){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,stride*4,o*4)}o+=s}return{va,n:arr.length/stride}};
  me.init=async()=>{gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'low-power'});if(!gl)return false;D=await(data||=load());
   for(const k in SRC){const p=gl.createProgram();SRC[k].forEach((s,i)=>{const q=gl.createShader(i?gl.FRAGMENT_SHADER:gl.VERTEX_SHADER);gl.shaderSource(q,i&&k!=='snow'?COMMON+s:i?'#version 300 es\nprecision highp float;'+s:s);gl.compileShader(q);if(!gl.getShaderParameter(q,gl.COMPILE_STATUS))console.error(k,gl.getShaderInfoLog(q));gl.attachShader(p,q)});gl.linkProgram(p);const u={},c=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<c;i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}P[k]={p,u}}
   A.sky=buf(P.sky,[['p',2]],2,new Float32Array([-1,-1,3,-1,-1,3]));A.wall=buf(P.wall,[['p',3],['n',3],['w',4],['k',1]],11,D.W);A.ground=buf(P.ground,[['p',2],['k',1]],3,D.G);const F=(cast||=folk());for(const k in F)A[k]=buf(P.prop,[['p',3],['n',3],['c',4]],10,F[k]);
   const S=new Float32Array(900*4);for(let i=0;i<S.length;i++)S[i]=Math.random();A.snow=buf(P.snow,[['s',4]],4,S);gl.enable(gl.DEPTH_TEST);return ready=true};
  me.size=()=>{const r=cv.getBoundingClientRect(),k=Math.min(dpr(),big.matches?1.75:1.6),w=Math.round(r.width*k),h=Math.round(r.height*k);if(w&&(cv.width!==w||cv.height!==h)){cv.width=w;cv.height=h}};
  const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
  /* people are placed in street terms: so far east, so far from the road, facing this way */
  const place=(e,n,y,f,tip=0)=>{const x=e*E[0]+n*N[0],z=e*E[1]+n*N[1],C=Math.cos(f),S=Math.sin(f),c=Math.cos(tip),s=Math.sin(tip);return new Float32Array([C,0,-S,0,S*s,c,C*s,0,S*c,-s,C*c,0,x,y,z,1])};
  const TURN=Math.atan2(-N[0],-N[1]),ALONG=new Float32Array([E[0],0,E[1],0,0,1,0,0,N[0],0,N[1],0,0,0,0,1]);
  me.draw=()=>{if(!ready||!cv.width)return;const W=cv.width,H=cv.height,e=me.eye,d=[0,1,2].map(i=>me.at[i]-e[i]),l=Math.hypot(...d),f=d.map(v=>v/l),rl=Math.hypot(f[0],f[2])||1e-6,r=[-f[2]/rl,0,f[0]/rl],u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]],up=clamp((e[1]-3)/60),n=mix(.06,2.5,up),z=7000,q=1/Math.tan(me.fov/2*Math.max(1,1.18*H/W)),dot=v=>v[0]*e[0]+v[1]*e[1]+v[2]*e[2];
   const M=mul([q*H/W,0,0,0,0,q,0,0,0,0,(z+n)/(n-z),-1,0,0,2*z*n/(n-z),0],[r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-dot(r),-dot(u),dot(f),1]);
   gl.viewport(0,0,W,H);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);const use=k=>{const p=P[k],U=p.u;gl.useProgram(p.p);U.M&&gl.uniformMatrix4fv(U.M,false,M);U.eye&&gl.uniform3fv(U.eye,e);U.haze&&gl.uniform1f(U.haze,me.hazeAt);U.T&&gl.uniform1f(U.T,me.t);U.lift&&gl.uniform1f(U.lift,up);gl.bindVertexArray(A[k]?.va||null);return U};
   gl.disable(gl.DEPTH_TEST);let U=use('sky');const ax=W/H/q,ay=1/q;gl.uniformMatrix3fv(U.ray,false,[r[0]*ax,r[1]*ax,r[2]*ax,u[0]*ay,u[1]*ay,u[2]*ay,...f]);gl.drawArrays(gl.TRIANGLES,0,3);use('ground');gl.drawArrays(gl.TRIANGLES,0,A.ground.n);
   gl.enable(gl.DEPTH_TEST);use('wall');gl.drawArrays(gl.TRIANGLES,0,A.wall.n);
   if(e[1]<130){U=use('prop');const put=(k,m)=>{gl.uniformMatrix4fv(U.at,false,m);gl.bindVertexArray(A[k].va);gl.drawArrays(gl.TRIANGLES,0,A[k].n)},b=Math.sin(me.t*1.5)*.003;put('stop',ALONG);
    const near=(a,y,n)=>Math.hypot(e[0]-a*E[0]-n*N[0],e[1]-y,e[2]-a*E[1]-n*N[1])<.34;
    if(!near(0,1.60,0)){put('her',place(0,0,b,TURN));put('herhead',place(0,0,1.612+b,TURN+me.hers,me.herTip||0))}
    if(!near(1.42,1.76,.42)){put('him',place(1.42,.42,-b,TURN-.86));put('hishead',place(1.42,.42,1.765-b,TURN-.86+me.his,me.hisTip||0))}
    const bx=me.bus;put('bus',place(bx,-3.9,0,Math.atan2(-E[0],-E[1])));
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);put('glass',ALONG);if(me.snow>0){U=use('snow');gl.uniform1f(U.px,H/620*Math.min(1,me.snow));gl.drawArrays(gl.POINTS,0,A.snow.n)}gl.depthMask(true);gl.disable(gl.BLEND)}};
  me.E=E;me.N=N;return me}})();
