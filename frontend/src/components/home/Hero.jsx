import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HiSearch } from 'react-icons/hi';

export const PROPERTY_TYPES = ['Apartment','Villa','House','Plot','Commercial','Penthouse'];

export default function Hero() {
  const navigate = useNavigate();
  const [searchData, setSearchData] = useState({city:'', propertyType:'', status:'For Sale'});
  function submit(e){
    e.preventDefault();
    const params = new URLSearchParams();
    for (const [key,value] of Object.entries(searchData)) if(value.trim()) params.set(key,value.trim());
    navigate('/properties?'+params.toString());
  }
  return <section className="ex-hero" aria-labelledby="ex-title">
    <div className="ex-hero-meta"><span>REAL ESTATE, REIMAGINED.</span><span>INDIA &nbsp; / &nbsp;  PROPERTY DISCOVERY</span></div>
    <div className="ex-hero-scene">
      <h1 id="ex-title" className="ex-monument"><span>Beyond</span><em>ordinary.</em></h1>
      <div className="ex-model-wrap">
        <img className="ex-hero-model" src="/editorial/model.webp" alt="Architectural concept model of a modern limestone and timber villa" fetchPriority="high" />
      </div>
      <div className="ex-hero-caption"><span>THE ART OF LIVING WELL.</span><span>Illustrative architectural concept</span></div>

    </div>
    <form className="ex-search" onSubmit={submit} aria-label="Find a property">
      <div className="ex-search-tabs" role="group" aria-label="Listing status">
        {['For Sale','For Rent'].map(status=><button key={status} type="button" aria-pressed={searchData.status===status} onClick={()=>setSearchData(s=>({...s,status}))}>{status==='For Sale'?'Buy':'Rent'}</button>)}
      </div>
      <label><span>Location</span><input value={searchData.city} onChange={e=>setSearchData(s=>({...s,city:e.target.value}))} placeholder="City or neighbourhood" aria-label="City or neighbourhood"/></label>
      <label><span>Property type</span><select value={searchData.propertyType} onChange={e=>setSearchData(s=>({...s,propertyType:e.target.value}))} aria-label="Property type"><option value="">All properties</option>{PROPERTY_TYPES.map(type=><option key={type}>{type}</option>)}</select></label>
      <button type="submit" className="ex-btn ex-search-submit"><HiSearch aria-hidden="true"/> Explore properties</button>
    </form>
    <div className="ex-scroll-note"><span>SCROLL TO DISCOVER</span><span className="ex-scroll-rule"/></div>
  </section>;
}
