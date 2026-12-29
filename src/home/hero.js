/* ---- top of the page ---- */
(()=>{const top=$('#top'),menu=$('#menu'),burger=$('.burger'),links=$$('#top nav a'),secs=links.map(a=>$(a.getAttribute('href')));
 document.documentElement.classList.add('ready');
 const dark=$$('.night'),me=$('.me'),melt=$('.melt'),hero=$('.hero');let ask=0,last=scrollY,run=0;
 function look(){ask=0;const y=scrollY,H=hero.offsetHeight;
  /* going down it steps aside; the smallest move up brings it back */
  const d=y-last;last=y;run=Math.sign(d)===Math.sign(run)?run+d:d;if(y<160||run<-14)top.classList.remove('away');else if(run>46&&!top.contains(document.activeElement))top.classList.add('away');
  top.dataset.on=dark.some(d=>{if(d.dataset.clear)return false;const r=d.getBoundingClientRect();return r.top<38&&r.bottom>38})?'dark':'light';
  let now=-1;secs.forEach((s,i)=>{if(s&&s.getBoundingClientRect().top<innerHeight*.45)now=i});links.forEach((a,i)=>i===now?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
  if(y<H*1.2){if(!calm.matches)me.style.transform=`translate3d(0,${y*(big.matches?.13:.06)}px,0)`;melt.style.opacity=clamp(y/90)}}
 const due=()=>{if(!ask)ask=requestAnimationFrame(look)};addEventListener('scroll',due,{passive:true});addEventListener('resize',due);top.addEventListener('focusin',()=>top.classList.remove('away'));look();
 function open(v){burger.setAttribute('aria-expanded',v);menu.hidden=!v;if(v)top.classList.remove('away');document.documentElement.style.overflow=v?'hidden':'';if(v)$('a',menu).focus({preventScroll:true})}
 burger.onclick=()=>open(menu.hidden);menu.onclick=e=>{if(e.target.closest('a'))open(false)};addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){open(false);burger.focus()}});
})();
