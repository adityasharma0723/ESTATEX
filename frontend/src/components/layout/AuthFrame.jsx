import { Link } from 'react-router-dom';
import Brand from './Brand';
import { HiEye, HiEyeOff } from 'react-icons/hi';
import { useState } from 'react';
import './pages.css';
import './chrome.css';

export function PasswordField({ label='Password', name='password', autoComplete='current-password', minLength, value, onChange }){
  const [visible,setVisible]=useState(false);
  return <label className="ex-field">{label}<span className="ex-password-wrap"><input name={name} type={visible?'text':'password'} autoComplete={autoComplete} required minLength={minLength} value={value} onChange={onChange} placeholder="••••••••"/><button type="button" title={visible?'Hide password':'Show password'} aria-label={visible?'Hide '+label.toLowerCase():'Show '+label.toLowerCase()} aria-pressed={visible} onClick={()=>setVisible(v=>!v)}>{visible?<HiEyeOff/>:<HiEye/>}</button></span></label>
}
export function AuthAction({to,children}){return <Link to={to} className="ex-page-link">{children}</Link>}
export default function AuthFrame({title,description,children}){
  return <main className="ex-auth-page">
    <aside className="ex-auth-visual"><Brand/><h2>A place for your <em>next chapter.</em></h2><small>EstateX / Architectural concept</small></aside>
    <section className="ex-auth-content"><div className="ex-auth-content-inner">
      <Link className="ex-auth-brand ex-page-link" to="/">← Explore EstateX</Link>
      <header className="ex-auth-head"><span className="ex-page-eyebrow">Your account / EstateX</span><h1>{title}</h1><p>{description}</p></header>
      {children}
    </div></section>
  </main>
}
