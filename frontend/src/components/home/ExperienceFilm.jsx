import { useEffect,useRef,useState } from 'react';
import { Link } from 'react-router-dom';

import { clamp, smoothstep } from './scrollMotion';

// One shared read/write animation loop drives all visible cinematic chapters.
// No per-scroll React renders; state changes only at accessible chapter boundaries.
const scenes=new Set();
let scheduled=0,lastTime=0;
function scheduleScenes(){if(!scheduled)scheduled=requestAnimationFrame(renderScenes)}
function renderScenes(now){
 scheduled=0;
 const dt=Math.min(50,lastTime?now-lastTime:16.7);lastTime=now;
 const y=window.scrollY, height=window.innerHeight, writes=[];
 let pending=false;
 for(const scene of scenes){
   const {el}=scene;
   if(scene.dirty){
     const rect=el.getBoundingClientRect();
     scene.start=rect.top+y;scene.height=rect.height;
     const pin=el.querySelector('.ex-film-pin');scene.pinHeight=pin?.offsetHeight||height;scene.pinTop=parseFloat(pin?getComputedStyle(pin).top:'0')||0;scene.dirty=false;
   }
   const target=scene.motion.matches?.64:clamp((scene.pinTop+y-scene.start)/Math.max(1,scene.height-scene.pinHeight));
   const near=y+height>=scene.start-height*.25&&y<=scene.start+scene.height+height*.25;
   if(!near||scene.motion.matches||scene.initial){scene.value=target;scene.initial=false}
   else scene.value+=(target-scene.value)*(1-Math.exp(-dt/100));
   if(Math.abs(target-scene.value)<.00025)scene.value=target;else pending=true;
   const p=scene.value;
   const a=smoothstep(.24,.38,p),b=smoothstep(.64,.78,p);
   const chapter=p<.31?0:p<.71?1:2;
   const entry=clamp((y+height-scene.start)/(height*.58));
   if(Math.abs(p-scene.previous)>.0001||Math.abs(entry-scene.prevEntry)>.002){
     scene.previous=p;scene.prevEntry=entry;writes.push({scene,p,a,b,entry,chapter});
   }
 }
 for(const w of writes){
   const {scene,p,a,b,entry,chapter}=w;
   scene.progress.current=p;
   scene.el.style.setProperty('--p',p.toFixed(5));
   scene.el.style.setProperty('--phase0',(1-a).toFixed(4));
   scene.el.style.setProperty('--phase1',(a*(1-b)).toFixed(4));
   scene.el.style.setProperty('--phase2',b.toFixed(4));
   scene.el.style.setProperty('--entry',entry.toFixed(4));
   if(chapter!==scene.chapter){scene.chapter=chapter;scene.setChapter(chapter)}
 }
 if(pending)scheduleScenes();else lastTime=0;
}
function invalidateScenes(){for(const scene of scenes)scene.dirty=true;scheduleScenes()}
function useScene(){
 const section=useRef(null),progress=useRef(0),[chapter,setChapter]=useState(0);
 useEffect(()=>{
   const el=section.current;if(!el)return;
   const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
   const scene={el,progress,setChapter,motion,dirty:true,value:0,previous:-1,prevEntry:-1,chapter:-1,initial:true};
   const first=scenes.size===0;scenes.add(scene);
   const resize=new ResizeObserver(invalidateScenes);resize.observe(el);
   if(first){window.addEventListener('scroll',scheduleScenes,{passive:true});window.addEventListener('resize',invalidateScenes);document.fonts?.ready.then(invalidateScenes)}
   motion.addEventListener?.('change',invalidateScenes);scheduleScenes();
   return()=>{resize.disconnect();motion.removeEventListener?.('change',invalidateScenes);scenes.delete(scene);if(!scenes.size){window.removeEventListener('scroll',scheduleScenes);window.removeEventListener('resize',invalidateScenes);cancelAnimationFrame(scheduled);scheduled=0;lastTime=0}};
 },[]);
 return {section,progress,chapter};
}
const phases=[
 {title:<>A thought.<br/>A <em>possibility.</em></>,copy:'Every extraordinary space begins with an idea.',label:'CONCEPT / LINE STUDY'},
 {title:<>Every space<br/>begins with<br/>an <em>idea.</em></>,copy:'Natural materials. Honest geometry. An architecture that leaves room to live.',label:'ARCHITECTURE / IN TRANSITION'},
 {title:<>Designed<br/>for <em>living.</em></>,copy:'A place where light, proportion and nature come together.',label:'RESIDENCE / FORM & MATERIAL'},
];
const layers=[
 {title:<>The anatomy<br/>of <em>home.</em></>,copy:'See the structure beneath the surface.',label:'ASSEMBLED / RESIDENCE'},
 {title:<>Every detail<br/><em>has purpose.</em></>,copy:'The floors, the facade, the garden: each layer works in harmony.',label:'EXPLORING THE LAYERS'},
 {title:<>Belong<br/>to <em>the land.</em></>,copy:'A thoughtful connection between the interior and the world outside.',label:'EXPLODED / CONCEPT STUDY'},
];
function ScenePager({chapter,labels}) {
 return <div className="ex-scene-progress" aria-label="Current chapter"><div className="ex-scene-track"><div/></div><span>{labels[chapter]}</span><span className="ex-scene-page">0{chapter+1} / 03</span></div>;
}
function ModelChapter({mode='assemble'}) {
 const {section,chapter}=useScene();const entries=mode==='explode'?layers:phases;
 return <section ref={section} className={'ex-film ex-model-chapter ex-'+mode} aria-label={mode==='explode'?'The anatomy of home':'An architectural journey'}>
  <div className="ex-film-pin">
   <div className="ex-film-rules"><span>ESTATEX</span><span>{mode==='explode'?'FORM / FUNCTION':'VISION / CONCEPT'}</span><span>{mode==='explode'?'ARCHITECTURAL STUDY':'SCROLL TO EXPLORE'}</span></div>
   <div className="ex-model-word" aria-hidden="true">{mode==='explode'?'ANATOMY':'DESIGN'}</div>
   <div className="ex-model-layout">
    <div className="ex-film-copy">
      <div className="ex-kicker">{mode==='explode'?'THE ELEMENTS OF LIVING':'THE ART OF MAKING HOME'}</div>
      <div className="ex-static-copy"><h2>{entries[0].title}</h2><p>{mode==='explode'?'From garden to roof, each layer of the residence is considered.':'From the first line to a considered architectural form.'}</p></div>
      <Link to="/properties" className="ex-film-link">Explore homes</Link>
    </div>
    <div className={'ex-villa ex-still-villa '+(mode==='explode'?'ex-still-explode':'ex-still-assemble')} role="img" aria-label={mode==='explode'?'Illustrative exploded architectural structure with separately rendered roof and floors':'Architectural concept, from wireframe drawing to finished form'}>
      {mode==='explode'?<img src="/editorial/villa-explode.webp" width="1400" height="1000" alt="" loading="lazy" decoding="async"/>:<><img className="ex-still-wire" src="/editorial/villa-wire.webp" width="1400" height="1000" alt="" loading="eager" decoding="async"/><img className="ex-still-solid" src="/editorial/villa-solid.webp" width="1400" height="1000" alt="" loading="eager" decoding="async"/></>}
    </div>
   </div>
   <div className="ex-film-bottom">{mode==='explode'?<span className="ex-film-footnote">EXPLODED / CONCEPT STUDY</span>:<ScenePager chapter={chapter} labels={entries.map(x=>x.label)}/>}<span className="ex-film-footnote">ARCHITECTURAL CONCEPT · NOT A LIVE LISTING</span></div>
  </div>
 </section>;
}
function PortalChapter(){
 const {section,chapter}=useScene();
 return <section ref={section} className="ex-film ex-portal" aria-label="A different kind of home">
   <div className="ex-film-pin">
      <div className="ex-portal-background"/>
      <div className="ex-portal-title"><span className="ex-kicker">BEYOND THE EXPECTED</span><h2>Life<br/>looks<br/><em>different.</em></h2></div>
      <div className="ex-portal-frame"><img src="/editorial/doorway.webp" alt="Sunlit archway into a quiet, landscaped courtyard" loading="lazy"/></div>
      <div className="ex-portal-right"><span>FROM</span><span><em>here.</em></span></div>
      <div className="ex-portal-bottom"><span>THE ART OF LIVING WELL.</span><span>{chapter===2?'STEP INSIDE':'A NEW PERSPECTIVE'}</span></div>
   </div>
 </section>;
}
function DuskChapter(){
 const {section}=useScene();
 return <section ref={section} className="ex-film ex-dusk" aria-label="An evening at home">
  <div className="ex-film-pin">
   <img src="/editorial/residence.webp" alt="Illustrative modern villa glowing warmly at dusk by a pool" loading="lazy"/>
   <div className="ex-dusk-overlay"/>
   <div className="ex-dusk-top"><span>ESTATEX / QUIET LUXURY</span><span>INDIA / THE NEXT CHAPTER</span></div>
   <div className="ex-dusk-title"><h2>Let the day<br/><em>go quiet.</em></h2><p>Room to breathe. Space to be yourself.</p></div>
   <div className="ex-dusk-bottom"><span>ARCHITECTURAL CONCEPT</span><Link className="ex-film-link" to="/properties">Find your next home</Link></div>
  </div>
 </section>;
}
function Manifesto(){
 const {section}=useScene();
 return <section ref={section} className="ex-film ex-manifesto" aria-label="Open, calm and close to nature">
   <div className="ex-film-pin">
    <div className="ex-manifesto-inner">
     <span className="ex-kicker">A PHILOSOPHY OF HOME</span>
     <h2 className="ex-manifesto-first">OPEN, <span className="ex-manifesto-mask"><img src="/editorial/doorway.webp" alt="Sunlight by an arch" loading="lazy"/></span>CALM.</h2>
     <h2 className="ex-manifesto-second">AND CLOSE <em>TO</em> NATURE.</h2>
     <div className="ex-manifesto-bottom"><p>Space has a feeling. Explore spaces that make sense of the way you want to live.</p><Link className="ex-btn" to="/properties">Explore the collection</Link></div>
    </div>
   </div>
 </section>;
}
export default function ExperienceFilm(){
 return <div className="ex-experience-film">
  <ModelChapter/>
  <PortalChapter/>
  <DuskChapter/>
  <ModelChapter mode="explode"/>
  <Manifesto/>
 </div>;
}
