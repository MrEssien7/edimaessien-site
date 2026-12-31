/* ---- the projects, opened over the front page ---- */
(()=>{const box=$('#sheet'),roll=$('.pane',box),root=document.documentElement;let cur=null,from=null,anim=null,hush=[],scene=null,back=null;
 /* on a phone the close button steps aside while you read down, and comes back when you scroll up or reach the end */
 let deep=0;roll.addEventListener('scroll',()=>{const y=roll.scrollTop,d=y-deep;if(Math.abs(d)<8)return;deep=y;box.classList.toggle('is-deep',d>0&&y>180&&y<roll.scrollHeight-roll.clientHeight-90)},{passive:true});
 /* where it opens from: the card you pressed, or the middle of the screen */
 const rect=()=>{const f=from&&from.isConnected?($('.film',from)||from):null,r=f&&f.getBoundingClientRect(),H=innerHeight,W=innerWidth;if(!r||r.bottom<0||r.top>H||!r.width)return`inset(${H*.5}px ${W*.3}px ${H*.5}px ${W*.3}px round 40px)`;return`inset(${Math.max(0,r.top)}px ${Math.max(0,W-r.right)}px ${Math.max(0,H-r.bottom)}px ${Math.max(0,r.left)}px round ${getComputedStyle(f).borderTopLeftRadius||'40px'})`};
 function fill(id){scene?.stop();for(const c of $$('canvas',roll))c.dispatchEvent(new Event('gone'));roll.innerHTML=pageFor(id);roll.scrollTop=0;deep=0;box.classList.remove('is-deep');cur=id;tally(TALLY[id]||'project-'+id,MADE[id]?'Project: '+MADE[id].name:id==='all'?'All projects':'Co-op, 2026');window.goatcounter?.bind_events?.();scene=enliven(id,roll)}
 function show(id,el){if(cur){/* already open: the next one takes its place */
   const go=()=>{fill(id);roll.focus({preventScroll:true})};if(calm.matches)return go();roll.animate([{opacity:1},{opacity:0,transform:'translateY(-14px)'}],{duration:150,easing:'ease-in'}).onfinish=()=>{go();roll.animate([{opacity:0,transform:'translateY(26px)'},{opacity:1,transform:'none'}],{duration:460,easing:'cubic-bezier(.23,1,.32,1)'})};return}
  from=el;back=document.activeElement;box.hidden=false;root.style.overflow='hidden';$('#page').inert=true;$('#top').inert=true;hush=[...live];hush.forEach(sleep);fill(id);roll.focus({preventScroll:true});
  if(!calm.matches){anim?.cancel();anim=box.animate([{clipPath:rect()},{clipPath:'inset(0px 0px 0px 0px round 0px)'}],{duration:620,easing:'cubic-bezier(.32,.72,0,1)'});$('.shut',box).animate([{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'none'}],{duration:380,delay:300,easing:'cubic-bezier(.23,1,.32,1)',fill:'backwards'})}}
 function hide(){if(!cur)return;cur=null;const end=()=>{box.hidden=true;scene?.stop();scene=null;for(const c of $$('canvas',roll))c.dispatchEvent(new Event('gone'));roll.innerHTML='';box.getAnimations().forEach(a=>a.cancel())};
  root.style.overflow='';$('#page').inert=false;$('#top').inert=false;hush.forEach(wake);hush=[];(back&&back.isConnected?back:document.body).focus?.({preventScroll:true});
  if(calm.matches)return end();anim=box.animate([{clipPath:'inset(0px 0px 0px 0px round 0px)',opacity:1},{clipPath:rect(),opacity:1,offset:.86},{clipPath:rect(),opacity:0}],{duration:520,easing:'cubic-bezier(.32,.72,0,1)',fill:'forwards'});anim.onfinish=end}
 /* the address bar follows, so Back closes it, and the address you copy is the project's own page */
 const here=()=>ofPath(location.pathname)||location.hash.slice(1);
 const known=h=>h==='all'||h==='one-summer'||h in MADE;
 const put=(id,rep)=>{try{history[rep?'replaceState':'pushState']({s:id},'',id?id in MADE?`/${slug(id)}/`:'/#'+id:'/')}catch{}};
 let mine=0,leaving=0,after=null;const land=()=>{if(!leaving)return;leaving=0;const f=after;after=null;f&&f()};
 const go=b=>{const id=b.dataset.open;if(id===cur)return;put(id,!!cur);if(!cur)mine=1;show(id,b)};
 document.addEventListener('click',e=>{const b=e.target.closest('[data-open]');if(!b||e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();if(leaving)after=()=>go(b);else go(b)});
 const away=()=>{if(!cur)return;hide();if(mine){mine=0;leaving=1;try{history.back()}catch{}setTimeout(land,300)}else put('',1)};
 $('.shut',box).onclick=away;addEventListener('popstate',()=>{if(leaving)return land();const h=here();if(known(h)){if(h!==cur)show(h,$(`[data-open="${h}"]`))}else{mine=0;hide()}});
 addEventListener('keydown',e=>{if(!cur)return;if(e.key==='Escape'){e.preventDefault();away()}if(e.key==='Tab'){const f=$$('a[href],button,input,[tabindex="0"]',box).filter(n=>n.offsetParent!==null&&!n.disabled),a=f[0],z=f.at(-1);if(e.shiftKey&&(document.activeElement===a||document.activeElement===roll)){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
 /* links from before the projects had pages of their own: /#tend, /#ours */
 let h=location.hash.slice(1);if(h==='ours')h='virteam';if(known(h)){show(h,$(`[data-open="${h}"]`));if(h in MADE)put(h,1)}})();
