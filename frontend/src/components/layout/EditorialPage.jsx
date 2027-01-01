import { Link } from 'react-router-dom';
import './pages.css';

export function PageHero({ label, title, description, image = '/editorial/residence.webp', imageAlt = '', children }) {
  return (
    <section className="ex-page-hero">
      <div className="ex-page-intro">
        <span className="ex-page-eyebrow">{label} / EstateX</span>
        <h1>{title}</h1>
        <p>{description}</p>
        {children}
      </div>
      {image && <div className="ex-page-hero-image"><img src={image} alt={imageAlt} /><span aria-hidden="true">EstateX · Architectural concept</span></div>}
    </section>
  );
}
export function PageAction({ to, children, secondary = false }) {
  return <Link className={secondary ? 'ex-page-link' : 'ex-page-button'} to={to}>{children} <span aria-hidden="true">↗</span></Link>;
}
export function PageNotice({ title, children, action }) {
  return <section className="ex-page-notice" role="status"><div className="ex-page-eyebrow">EstateX / Discovery</div><h2>{title}</h2><p>{children}</p>{action}</section>;
}
export default function EditorialPage({ children, className = '' }) {
  return <main className={'ex-page ' + className}>{children}</main>;
}
