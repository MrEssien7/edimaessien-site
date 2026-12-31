/* ---- a project, brought to life: its film, its switch and the workings behind it. It runs in the sheet and on the project's own page ---- */
let lights=/[?&]lab\b/.test(location.search);
function enliven(id,roll,win){let bench=null;const mover=win?window:roll,far=()=>win?scrollY:roll.scrollTop;
  const f=$('.top .film',roll),head=$('.top',roll),film=f&&stage(f);let under=false;const goes=head&&(()=>{const u=far()>head.offsetHeight-8;if(u===under)return;under=u;head.style.visibility=u?'hidden':'';film&&film.rest(u)});(win?window:roll).onscroll=goes;const tk=$('.ticks',roll);if(tk){$$('i',tk).forEach((e,i)=>e.style.transitionDelay=i*9+'ms');new IntersectionObserver((e,o)=>{if(e.at(-1).isIntersecting){tk.classList.add('in');o.disconnect()}},{threshold:.4}).observe(tk)}
  const lab=$('.lab',roll);if(lab){const sw=$('.rock',lab),on=$('.lab-on',lab),dark=$('.lab-off',lab);
   const start=()=>{bench||=EX[MADE[id].lab[1]]($('.ex',lab),lab)};let run=null;
   const flip=(v,quick)=>{lights=v;start();sw.setAttribute('aria-checked',v);on.inert=!v;lab.classList.add('lit');const sr=sw.getBoundingClientRect(),lr=lab.getBoundingClientRect(),cx=sr.left+sr.width/2-lr.left,cy=sr.top+sr.height/2-lr.top,R=Math.hypot(Math.max(cx,lr.width-cx),lab.offsetHeight-cy)+60;dark.style.setProperty('--x',cx+'px');dark.style.setProperty('--y',cy+'px');
    const end=()=>{run=null;lab.classList.toggle('lit',v);lab.classList.toggle('clear',v)};if(v){bench.go?.();if(!quick)tally('lights-on-'+id,'Lights on: '+MADE[id].name)}lab.classList.remove('clear');if(quick||calm.matches)return end();
    const from=run?getComputedStyle(dark).getPropertyValue('--hole'):v?'0px':R+'px';run?.cancel();run=dark.animate([{'--hole':from},{'--hole':v?R+'px':'0px'}],{duration:v?1000:620,delay:v?60:0,easing:v?'cubic-bezier(.5,.05,.25,1)':'cubic-bezier(.4,0,.2,1)',fill:'both'});const mine=run;run.onfinish=()=>{end();mine.cancel()};
    if(!v){sw.focus({preventScroll:true});const top=lab.getBoundingClientRect().top;if(top<60)mover.scrollBy({top:top-100,behavior:'smooth'})}};
   new IntersectionObserver((e,o)=>{if(e.at(-1).isIntersecting){o.disconnect();if(lab.isConnected)start()}},{rootMargin:'420px'}).observe(lab);
   sw.onclick=()=>flip(true);$('.off',lab).onclick=()=>flip(false);if(lights){flip(true,true);if(/[?&]lab\b/.test(location.search)&&!enliven.went){enliven.went=1;setTimeout(()=>{const y=lab.getBoundingClientRect().top;mover.scrollBy({top:y-24,behavior:'instant'})},90)}}}
 return{stop(){bench?.stop?.();bench=null}}}
