/* Smooth (inertia) scroll for mouse wheel, trackpad and keyboard.
   Touch screens and "reduce motion" keep the browser's own scroll. */
(()=>{
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
  const root=document.documentElement, LERP=0.1; // 0.1 = medium weight; lower = heavier
  root.classList.add('smooth-on');
  let target=scrollY, cur=scrollY, raf=0, own=0;
  const max=()=>root.scrollHeight-innerHeight;
  const frame=()=>{cur+=(target-cur)*LERP;
    if(Math.abs(target-cur)<0.5){cur=target;raf=0}else raf=requestAnimationFrame(frame);
    own++;scrollTo(0,cur)};
  const to=y=>{target=Math.max(0,Math.min(max(),y));if(!raf){cur=scrollY;raf=requestAnimationFrame(frame)}};
  const stop=()=>{if(raf)cancelAnimationFrame(raf);raf=0;target=cur=scrollY};
  addEventListener('scroll',()=>{if(own){own--;return}if(raf)stop();else target=cur=scrollY},{passive:true});
  addEventListener('resize',()=>{target=Math.min(target,max())});
  const scrollable=(el,dx,dy)=>{for(;el&&el!==document.body&&el!==root;el=el.parentElement){
      const s=getComputedStyle(el);
      if(dy&&/(auto|scroll)/.test(s.overflowY)&&el.scrollHeight>el.clientHeight+1)return true;
      if(dx&&/(auto|scroll)/.test(s.overflowX)&&el.scrollWidth>el.clientWidth+1)return true}return false};
  addEventListener('wheel',e=>{
    if(e.ctrlKey||e.defaultPrevented)return;
    const horiz=Math.abs(e.deltaX)>Math.abs(e.deltaY);
    if(horiz||scrollable(e.target,0,1))return;          // let sliders and inner panels scroll themselves
    e.preventDefault();
    const k=e.deltaMode===1?40:e.deltaMode===2?innerHeight:1;
    to(target+e.deltaY*k)},{passive:false});
  addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey)return;
    const t=e.target;if(t.closest&&t.closest('input,textarea,select,[contenteditable],button,[role=slider]')&&e.key===' ')return;
    if(t.closest&&t.closest('input,textarea,select,[contenteditable]'))return;
    const page=innerHeight*.85;let d=null;
    if(e.key==='PageDown'||(e.key===' '&&!e.shiftKey))d=page;
    else if(e.key==='PageUp'||(e.key===' '&&e.shiftKey))d=-page;
    else if(e.key==='ArrowDown')d=80;else if(e.key==='ArrowUp')d=-80;
    else if(e.key==='Home'){e.preventDefault();to(0);return}
    else if(e.key==='End'){e.preventDefault();to(max());return}
    if(d!==null){e.preventDefault();to(target+d)}});
  // in-page links glide to their section, below the floating nav
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey)return;
    const id=decodeURIComponent(a.getAttribute('href').slice(1));
    const el=id?document.getElementById(id):null;
    if(id&&!el)return;
    e.preventDefault();
    const pad=parseFloat(getComputedStyle(root).scrollPaddingTop)||0;
    const y=(!el||id==='top')?0:el.getBoundingClientRect().top+scrollY-pad;
    to(y);history.replaceState(null,'','#'+id);
    if(el){el.setAttribute('tabindex',el.getAttribute('tabindex')||'-1');el.focus({preventScroll:true})}});
  window.smoothScroll={to,stop};
})();
