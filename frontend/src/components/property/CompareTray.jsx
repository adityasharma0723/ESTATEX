import { useRef, useEffect } from 'react';
import { useSelector,useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { clearCompare,removeFromCompare } from '../../store/slices/uiSlice';
import { formatPrice } from '../../utils/helpers';
import '../layout/pages.css';

const fields=[
  ['Location',p=>[p.city,p.state].filter(Boolean).join(', ')],
  ['Price',p=>p.price==null?'—':formatPrice(p.price)+(p.status==='For Rent'?' / month':'')],
  ['Type',p=>p.propertyType],
  ['Status',p=>p.status],
  ['Area',p=>p.area!=null?p.area+' sq ft':'—'],
  ['Bedrooms',p=>p.bedrooms],
  ['Bathrooms',p=>p.bathrooms],
  ['Amenities',p=>p.amenities?.length?p.amenities.join(', '):'—'],
];
export default function CompareTray(){
  const list=useSelector(s=>s.ui.compareList);
  const dispatch=useDispatch(),dialog=useRef(null),trigger=useRef(null);
  useEffect(()=>{if(list.length===0&&dialog.current?.open)dialog.current.close()},[list.length]);
  if(!list.length)return null;
  return <aside className="ex-compare-layer" aria-label="Property comparison">
    <div><strong>Compare properties</strong><p style={{fontSize:'.76rem',marginTop:'.2rem'}}>{list.length} of 3 selected</p></div>
    <div className="ex-page-actions">
      <button type="button" className="ex-page-link" onClick={()=>dispatch(clearCompare())}>Clear</button>
      <button ref={trigger} type="button" className="ex-page-button" onClick={()=>dialog.current?.showModal()}>Compare ({list.length})</button>
    </div>
    <dialog ref={dialog} className="ex-compare-dialog" aria-labelledby="ex-compare-title" onClose={()=>trigger.current?.focus()} onClick={e=>{if(e.target===e.currentTarget)dialog.current.close()}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:'1rem'}}><h2 id="ex-compare-title" style={{fontSize:'1.4rem'}}>Compare your shortlist</h2><button type="button" className="ex-page-link" onClick={()=>dialog.current.close()}>Close ×</button></div>
      <div style={{overflowX:'auto'}}><table className="ex-compare-table" aria-label="Property features comparison">
        <thead><tr><th scope="col">Property</th>{list.map(p=><th scope="col" key={p._id}><Link to={'/properties/'+p._id} onClick={()=>dialog.current.close()}>{p.title}</Link><div><button onClick={()=>dispatch(removeFromCompare(p._id))} aria-label={'Remove '+p.title+' from comparison'} style={{textDecoration:'underline',marginTop:'.5rem',fontSize:'.75rem'}}>Remove</button></div></th>)}</tr></thead>
        <tbody>{fields.map(([label,get])=><tr key={label}><th scope="row">{label}</th>{list.map(p=><td key={p._id}>{get(p)??'—'}</td>)}</tr>)}</tbody>
      </table></div>
    </dialog>
  </aside>
}
