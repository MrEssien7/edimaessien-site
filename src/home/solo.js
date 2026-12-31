/* ---- a project on its own page: the header, the project itself, and the signature ---- */
(()=>{const top=$('#top'),menu=$('#menu'),burger=$('.burger'),main=$('#page'),film=$('.top',main),foot=$('.end');document.documentElement.classList.add('ready');
 let ask=0,last=scrollY,run=0;const ground=top.dataset.on;
 function look(){ask=0;const y=scrollY,d=y-last;last=y;run=Math.sign(d)===Math.sign(run)?run+d:d;if(y<160||run<-14)top.classList.remove('away');else if(run>46&&!top.contains(document.activeElement))top.classList.add('away');
  const over=y<film.offsetHeight-60;top.classList.toggle('clear',over);top.dataset.on=over?ground:foot.getBoundingClientRect().top<38?'dark':'light'}
 const due=()=>{if(!ask)ask=requestAnimationFrame(look)};addEventListener('scroll',due,{passive:true});addEventListener('resize',due);top.addEventListener('focusin',()=>top.classList.remove('away'));look();
 function open(v){burger.setAttribute('aria-expanded',v);menu.hidden=!v;if(v){top.classList.remove('away','clear');top.dataset.on='light'}else look();document.documentElement.style.overflow=v?'hidden':'';if(v)$('a',menu).focus({preventScroll:true})}
 burger.onclick=()=>open(menu.hidden);addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){open(false);burger.focus()}});
 /* refreshed while open over the front page: Back then changes only the address, so fetch the page that goes with it */
 const own=location.pathname;addEventListener('popstate',()=>{if(location.pathname!==own)location.reload()});
 enliven(main.dataset.id,main,1);signOff()})();
