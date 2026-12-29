/* ---- Drip: the real thing, playing itself ---- */
/* the droplet, drawn the way his app draws it */
const dropFace=cv=>{const x=cv.getContext('2d');return(T,st,look=[0,0])=>{const c={ask:'#F2B13A',done:'#5AD08A'}[st]||'#4CC2DB';x.setTransform(4,0,0,4,0,0);x.clearRect(0,0,40,46);let cy=46*.64;const r=11;if(st==='ask')cy-=Math.abs(Math.sin(T*5))*3;if(st==='done')cy-=Math.max(0,Math.sin(T*3.2))*3.5;const sx=1+.05*Math.sin(T*(st==='work'?4:2));x.save();x.translate(20,cy);x.scale(sx,1/sx);
  x.beginPath();x.moveTo(0,-r*1.8);x.bezierCurveTo(r*.35,-r*1.2,r,-r*.6,r,0);x.arc(0,0,r,0,Math.PI);x.bezierCurveTo(-r,-r*.6,-r*.35,-r*1.2,0,-r*1.8);x.closePath();x.fillStyle=c;x.fill();const g=x.createRadialGradient(-r*.3,-r*.4,r*.2,0,0,r*1.5);g.addColorStop(0,'rgba(255,255,255,.22)');g.addColorStop(.6,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(0,0,0,.28)');x.fillStyle=g;x.fill();
  x.beginPath();x.ellipse(-r*.48,-r*.55,r*.14,r*.28,-.5,0,7);x.fillStyle='rgba(255,255,255,.55)';x.fill();const bl=(T%3.7)<.12?.12:1;for(const s of[-1,1]){const X=s*r*.38,Y=r*.08;if(st==='done'){x.lineWidth=1.6;x.lineCap='round';x.strokeStyle='#0A1116';x.beginPath();x.arc(X,Y+1.5,r*.2,Math.PI*1.15,Math.PI*1.85);x.stroke();continue}const b=st==='ask'?1.18:1;x.beginPath();x.ellipse(X,Y,r*.21*b,r*.27*b*bl,0,0,7);x.fillStyle='#F5FAFC';x.fill();if(bl>.5){x.beginPath();x.arc(X+look[0]*r*.09,Y+look[1]*r*.1,r*.12*b,0,7);x.fillStyle='#0A1116';x.fill()}}x.restore()}};
function Drip(box){box.innerHTML=`<div class="dr"><pre class="dr-code" aria-hidden="true"></pre><i class="dr-fall"></i><div class="dr-isl"><div class="dr-head"><canvas width="160" height="184"></canvas><span><b>weather-cli</b><small>Edit · forecast.ts</small></span><em>Working</em></div>
 <div class="dr-ask"><b>Claude wants to run a command</b><code>npm test -- --run forecast</code><i><u></u></i><div><span>Deny</span><span>Allow</span></div></div><div class="dr-done"><b>Done in 0:07</b><small>3 steps, 1 file, 1 command</small></div></div><svg class="dr-cur" viewBox="0 0 24 24"><path d="M4 2l15 11.500-6.700.900 3.900 7.200-3 1.600-3.900-7.300L4 20.500z" fill="#fff" stroke="#0b1116" stroke-width="1.300" stroke-linejoin="round"/></svg></div>`;
 const R=$('.dr',box),code=$('.dr-code',box),isl=$('.dr-isl',box),head=$('.dr-head',box),cv=$('canvas',box),face=dropFace(cv),cur=$('.dr-cur',box),bar=$('u',box),chip=$('.dr-head em',box),now=$('.dr-head small',box),fall=$('.dr-fall',box),allow=$$('.dr-ask div span',box)[1];
 const L=['export function parseHourly(raw: ApiHour[]) {','  return raw.map(h => ({','    time: new Date(h.ts * 1000),','    tempC: round1(h.temp),','    rain: h.pop,','  }));','}','','test("keeps the hour", () => {','  const [first] = parseHourly(sample);','  expect(first.tempC).toBe(-3.5);','});'],full=L.join('\n');
 const paint=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c])).replace(/\b(export|function|return|new|const)\b/g,'<b>$1</b>').replace(/("[^"]*")/g,'<i>$1</i>').replace(/\b(-?\d+\.?\d*)\b/g,'<u>$1</u>');
 let t=0,mode='',shown=-1,px=0,py=0,look=[0,0];const END=13.2;
 const set=m=>{if(m===mode)return;mode=m;R.dataset.m=m;chip.textContent={ask:'Needs you',done:'Done'}[m]||'Working';now.textContent={ask:'Waiting for your answer',done:'All tests passed'}[m]||'Edit · forecast.ts'};
 function frame(T,dt){t+=dt;if(t>END){t=0;shown=-1}
  const n=Math.floor(clamp((t-.2)/3.4)*full.length);if(n!==shown){shown=n;code.innerHTML=paint(full.slice(0,n))+(t<4?'<s></s>':'')}
  /* a drop forms at the top edge, falls, and opens into the island */
  set(t<4.1?'none':t<5.4?'work':t<8.9?'ask':t<11.7?'done':'none');
  const f=clamp((t-3.55)/.6);fall.style.opacity=f>0&&f<1?1:0;fall.style.transform=`translate(-50%,${mix(-60,30,f*f)}%) scale(${mix(.5,1,Math.min(1,f*2))},${mix(.6,1.25,f)})`;
  bar.style.transform=`scaleX(${1-clamp((t-5.4)/3.5)*.16})`;
  /* the pointer wanders over, late, and answers */
  const a=ss(6.1,7.8,t),b=ss(9.2,10.6,t),W=R.clientWidth,H=R.clientHeight,A=allow.getBoundingClientRect(),B=R.getBoundingClientRect(),k=B.width/W||1,tx=(A.left-B.left)/k+A.width/k*.55,ty=(A.top-B.top)/k+A.height/k*.55;if(mode==='ask'){px=tx;py=ty}
  const X=mix(mix(W*.86,px,a),W*.80,b),Y=mix(mix(H*.84,py,a)-Math.sin(a*Math.PI)*H*.05,H*.80,b);cur.style.transform=`translate(${X}px,${Y}px) scale(${1-.14*blip(t,8.62,14)})`;allow.classList.toggle('hit',t>8.5&&t<8.95);
  look=mode==='work'?[Math.sin(T*1.6)*.9,.3]:[clamp((X-W/2)/(W*.3),-1,1),clamp(Y/(H*.5),-1,1)];if(mode!=='none')face(T,mode,look)}
 return{load(){},frame,at:v=>{t=v},still:7.4}}
