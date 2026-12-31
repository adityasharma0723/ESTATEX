// Native scrolling stays available for touch, keyboards, zoom, accessibility,
// and draggable scrollbars. Only fine-pointer vertical wheel input is eased.
export function installCinematicWheel(root){
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 const fine=window.matchMedia('(pointer: fine)');
 let frame=0, target=0, value=0, lastWrite=0, time=0;
 const cap=n=>Math.max(0,Math.min(n,Math.max(0,document.documentElement.scrollHeight-window.innerHeight)));
 const cancel=()=>{if(frame)cancelAnimationFrame(frame);frame=0;target=value=lastWrite=window.scrollY;time=0};
 function tick(now){
   const dt=Math.min(50,time?now-time:16.7);time=now;
   target=cap(target);value+=(target-value)*(1-Math.exp(-dt/94));
   if(Math.abs(target-value)<.35){value=target;frame=0}else frame=requestAnimationFrame(tick);
   lastWrite=value;window.scrollTo({top:value,behavior:'instant'});
   if(!frame)time=0;
 }
 function nestedScroll(el,d){
   for(let node=el;node&&node!==document.body;node=node.parentElement){
     if(node.matches?.('dialog[open], textarea, input, select, [contenteditable=true], [data-native-scroll]'))return true;
     const style=getComputedStyle(node);
     if(/auto|scroll/.test(style.overflowY)&&node.scrollHeight>node.clientHeight+1&&
       (d>0?node.scrollTop+node.clientHeight<node.scrollHeight-1:node.scrollTop>0))return true;
   }return false;
 }
 function wheel(e){
   if(media.matches||!fine.matches||e.ctrlKey||e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||!e.cancelable||!root.isConnected||document.querySelector('dialog[open]')){cancel();return}
   if(!e.deltaY||nestedScroll(e.target instanceof Element?e.target:null,e.deltaY)){cancel();return}
   const delta=e.deltaY*(e.deltaMode===1?36:e.deltaMode===2?innerHeight:1);
   if(!frame){value=target=window.scrollY;time=0}
   target=cap(target+Math.max(-1400,Math.min(1400,delta)));
   e.preventDefault();
   if(!frame)frame=requestAnimationFrame(tick);
 }
 function onScroll(){ if(frame&&Math.abs(window.scrollY-lastWrite)>4)cancel() }
 window.addEventListener('wheel',wheel,{passive:false});
 window.addEventListener('scroll',onScroll,{passive:true});
 window.addEventListener('pointerdown',cancel,{passive:true});
 window.addEventListener('keydown',cancel);
 window.addEventListener('touchstart',cancel,{passive:true});
 window.addEventListener('resize',cancel);
 media.addEventListener?.('change',cancel);
 return()=>{cancel();window.removeEventListener('wheel',wheel);window.removeEventListener('scroll',onScroll);window.removeEventListener('pointerdown',cancel);window.removeEventListener('keydown',cancel);window.removeEventListener('touchstart',cancel);window.removeEventListener('resize',cancel);media.removeEventListener?.('change',cancel)};
}
export const clamp=n=>Math.max(0,Math.min(1,n));
export function smoothstep(a,b,n){const x=clamp((n-a)/(b-a));return x*x*(3-2*x)}
