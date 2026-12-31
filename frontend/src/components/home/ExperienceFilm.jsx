import { useEffect,useRef } from 'react';
import { Link } from 'react-router-dom';

// One reveal per chapter. The browser owns all scrolling: no RAF loop, sticky pins,
// geometry polling, scroll listeners or recurring React state updates.
function useScene(){
 const section=useRef(null);
 useEffect(()=>{
   const el=section.current;
   if(!el || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   const observer=new IntersectionObserver(entries=>{
     for(const entry of entries)if(entry.isIntersecting){
       entry.target.classList.add('ex-film-revealed');observer.unobserve(entry.target);
     }
   },{threshold:.14});
   observer.observe(el);
   return()=>observer.disconnect();
 },[]);
 return {section};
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
function ModelChapter({mode='assemble'}) {
 const {section}=useScene();const entries=mode==='explode'?layers:phases;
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
      {mode==='explode'?<img src="/editorial/villa-explode.webp" width="1400" height="1000" alt="" loading="lazy" decoding="async"/>:<><img className="ex-still-wire" src="/editorial/villa-wire.webp" width="1400" height="1000" alt="" loading="lazy" decoding="async"/><img className="ex-still-solid" src="/editorial/villa-solid.webp" width="1400" height="1000" alt="" loading="lazy" decoding="async"/></>}
    </div>
   </div>
   <div className="ex-film-bottom">{mode==='explode'?<span className="ex-film-footnote">EXPLODED / CONCEPT STUDY</span>:<span className="ex-film-footnote">CONCEPT / FORM & MATERIAL</span>}<span className="ex-film-footnote">ARCHITECTURAL CONCEPT · NOT A LIVE LISTING</span></div>
  </div>
 </section>;
}
function PortalChapter(){
 const {section}=useScene();
 return <section ref={section} className="ex-film ex-portal" aria-label="A different kind of home">
   <div className="ex-film-pin">
      <div className="ex-portal-background"/>
      <div className="ex-portal-title"><span className="ex-kicker">BEYOND THE EXPECTED</span><h2>Life<br/>looks<br/><em>different.</em></h2></div>
      <div className="ex-portal-frame"><img src="/editorial/doorway.webp" alt="Sunlit archway into a quiet, landscaped courtyard" loading="lazy"/></div>
      <div className="ex-portal-right"><span>FROM</span><span><em>here.</em></span></div>
      <div className="ex-portal-bottom"><span>THE ART OF LIVING WELL.</span><span>A NEW PERSPECTIVE</span></div>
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
