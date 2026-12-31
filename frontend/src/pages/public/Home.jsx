import { useEffect,useRef } from 'react';
import { Link } from 'react-router-dom';
import Hero from '../../components/home/Hero';
import FeaturedListings from '../../components/home/FeaturedListings';
import ExperienceFilm from '../../components/home/ExperienceFilm';
import './editorial.css';
import './film.css';

export default function Home(){
  const root=useRef(null);
  useEffect(()=>{
    const el=root.current;
    if(!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    const items=[...el.querySelectorAll('.ex-reveal')];items.forEach(i=>i.classList.add('ex-await'));
    const ob=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('ex-in');ob.unobserve(entry.target);}})},{threshold:0.12});
    items.forEach(i=>ob.observe(i));return()=>ob.disconnect();
  },[]);
  return <main ref={root} className="ex-home ex-v2">
    <Hero/>
    <ExperienceFilm/>
    <FeaturedListings/>
    <section className="ex-cinematic ex-final-scene" aria-labelledby="ex-cinematic-title">
      <img src="/editorial/interior.webp" alt="Illustrative contemporary apartment interior in warm tones" loading="lazy"/>
      <div className="ex-cinematic-content ex-reveal"><span className="ex-kicker">YOUR NEXT CHAPTER</span><h2 id="ex-cinematic-title">Make it<br/><em>your own.</em></h2><p>Find the space that feels like yours.</p><Link to="/properties" className="ex-btn">Discover properties</Link></div>
      <div className="ex-cinematic-credit">ARCHITECTURAL CONCEPT / ILLUSTRATIVE IMAGE</div>
    </section>
  </main>;
}
