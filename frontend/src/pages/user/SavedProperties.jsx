import { useEffect,useState,useCallback } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/axios';
import PropertyCard from '../../components/property/PropertyCard';
import CompareTray from '../../components/property/CompareTray';
const SavedProperties=()=>{
  const [saved,setSaved]=useState([]);
  const [state,setState]=useState('loading');
  const fetchSaved=useCallback(async signal=>{
    try {
      const {data}=await API.get('/saved',{signal});
      if(!Array.isArray(data?.saved))throw Error('Invalid saved response');
      setSaved(data.saved);setState('ready')
    }catch{if(!signal?.aborted)setState('offline')}
  },[]);
  useEffect(()=>{const controller=new AbortController();fetchSaved(controller.signal);return()=>controller.abort()},[fetchSaved]);
  return <div><h1 className="text-2xl font-medium text-gray-900 dark:text-white mb-6">Saved properties</h1>
    {state==='loading'?<div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">{Array.from({length:3},(_,i)=><div key={i} className="h-72 skeleton rounded-2xl"/>)}</div>:state==='offline'?<div role="status" className="bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border p-8 rounded-xl"><h2 className="text-lg font-semibold">Saved properties unavailable</h2><p className="text-gray-500 dark:text-dark-text mt-2">We could not reach the saved-property service.</p><button className="mt-4 px-4 py-3 text-white bg-primary rounded-xl" onClick={()=>{setState('loading');fetchSaved()}}>Retry</button></div>:!saved.length?<div className="text-center py-16 bg-white dark:bg-dark-card rounded-2xl border border-gray-100 dark:border-dark-border"><h2 className="text-lg font-semibold">No saved properties yet</h2><p className="text-gray-500 dark:text-dark-text mt-2">Browse listings and save the ones you like.</p><Link to="/properties" className="inline-block mt-4 text-primary font-medium">Explore properties →</Link></div>:<div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">{saved.map(s=>s.property&&<PropertyCard key={s._id} property={s.property} initiallySaved onSaveToggle={()=>fetchSaved()}/>)}</div>}
    <CompareTray/>
  </div>
}
export default SavedProperties;
