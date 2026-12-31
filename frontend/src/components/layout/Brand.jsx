import { Link } from 'react-router-dom';

// The mark is an architectural E folded into an X: a single, scalable visual identity.
export function EstateMark({className=''}) {
  return <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <path className="ex-mark-frame" d="M5 41V7h30L23 19H15v10h8l12 12H5Z" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="miter"/>
    <path className="ex-mark-cross" d="m28 13 15 15M43 13 28 28" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square"/>
    <path d="M5 41 15 31M5 7l10 10" stroke="currentColor" strokeWidth="1" opacity=".65"/>
  </svg>;
}
export default function Brand({className='',onClick}) {
  return <Link to="/" onClick={onClick} className={'ex-brand '+className} aria-label="EstateX home"><EstateMark className="ex-mark"/><span className="ex-wordmark">Estate<span>X</span></span></Link>;
}
