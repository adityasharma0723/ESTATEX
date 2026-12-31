import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchFeaturedProperties } from '../../store/slices/propertySlice';
import PropertyCard from '../property/PropertyCard';
import { Link } from 'react-router-dom';

export default function FeaturedListings() {
  const dispatch = useDispatch();
  const { featured }=useSelector(s=>s.properties);
  useEffect(()=>{ dispatch(fetchFeaturedProperties()); },[dispatch]);
  return <section className="ex-featured ex-section" id="properties">
    <header className="ex-featured-heading ex-reveal"><div><span className="ex-kicker">SELECTED SPACES</span><h2>Places with<br/><em>possibility.</em></h2></div><div><p>Discover homes across the city and beyond. Start with this collection, then find the space that speaks to you.</p><Link className="ex-text-link" to="/properties">View all properties</Link></div></header>
    {featured?.length ? <div className="ex-featured-grid">{featured.slice(0,6).map(p=><PropertyCard key={p._id} property={p}/>)}</div>:<div className="ex-empty"><p>Explore our property catalogue for the latest available listings.</p><Link to="/properties" className="ex-btn">Browse properties</Link></div>}
  </section>;
}
