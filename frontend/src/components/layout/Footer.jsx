import { Link } from 'react-router-dom';
import { useEffect, useRef } from 'react';
import Brand,{EstateMark} from './Brand';
import './chrome.css';

const sections=[{title:'Discover',links:[['/properties','All properties'],['/about','Our story'],['/blog','Journal'],['/faq','FAQs'],['/contact','Contact']]},{title:'Property collection',links:['Apartment','Villa','Plot','Commercial','Penthouse'].map(t=>['/properties?propertyType='+t,t])}];
export default function Footer(){
  const ref=useRef(null);
  useEffect(()=>{
    if(!ref.current || !('IntersectionObserver' in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const node=ref.current; const ob=new IntersectionObserver(([e])=>{if(e.isIntersecting){node.classList.add('ex-footer-in');ob.unobserve(node)}},{threshold:.08});
    ob.observe(node);return()=>ob.disconnect();
  },[]);
  const top=()=>window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  return <footer ref={ref} className="ex-chrome-footer">
    <div className="ex-footer-intro">
      <div className="ex-footer-head"><span className="ex-chrome-eyebrow">Your next chapter</span><h2>Find your<br/>kind of space.</h2><p>Explore thoughtful homes, distinctive architecture and spaces that fit the way you live.</p><Link className="ex-footer-cta" to="/properties">Explore properties</Link></div>
      <Link to="/contact" className="ex-footer-image"><img src="/editorial/doorway.webp" alt="Architectural arch framing an elegant residence" loading="lazy"/><span><small>Have something in mind?</small><strong>Let's talk.</strong></span></Link>
    </div>
    <div className="ex-footer-links">
      <div className="ex-footer-brand"><Brand/><p>Real estate, reimagined.<br/>Discover a different perspective on property.</p></div>
      {sections.map(s=><section key={s.title} aria-label={s.title}><h3>{s.title}</h3><ul>{s.links.map(([href,name])=><li key={href}><Link to={href} onClick={()=>window.scrollTo({top:0,behavior:"instant"})}>{name}</Link></li>)}</ul></section>)}
      <div className="ex-footer-contact"><h3>Get in touch</h3><p>Questions about a listing or EstateX?</p><Link to="/contact" className="ex-footer-contact-link">Contact EstateX</Link><button onClick={top} className="ex-to-top">Back to top <span aria-hidden="true">⌃</span></button></div>
    </div>
    <div className="ex-footer-signature" aria-hidden="true"><span>EstateX</span><EstateMark className="ex-footer-glyph"/></div>
    <div className="ex-footer-bottom"><small>© {new Date().getFullYear()} EstateX. All rights reserved.</small><small>PROPERTY DISCOVERY · INDIA</small><button onClick={top}>Back to top</button></div>
  </footer>
}
