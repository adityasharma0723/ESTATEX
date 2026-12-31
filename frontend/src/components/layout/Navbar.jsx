import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { HiMoon, HiSun, HiHeart, HiChat, HiLogout, HiX } from 'react-icons/hi';
import { toggleDarkMode } from '../../store/slices/uiSlice';
import { logout } from '../../store/slices/authSlice';
import Brand from './Brand';
import './chrome.css';

const links=[{to:'/',label:'Home'},{to:'/properties',label:'Properties'},{to:'/about',label:'About'},{to:'/blog',label:'Journal'},{to:'/contact',label:'Contact'}];
const categories=['Apartment','Villa','Plot','Commercial','Penthouse'];
export default function Navbar(){
  const dispatch=useDispatch();
  const {user,isAuthenticated}=useSelector(s=>s.auth);
  const {darkMode}=useSelector(s=>s.ui);
  const [open,setOpen]=useState(false);
  const [scrolled,setScrolled]=useState(false);
  const menu=useRef(null), toggle=useRef(null), bar=useRef(null);
  const location=useLocation();
  const dashboard=user?.role==='admin'?'/admin/dashboard':user?.role==='agent'?'/agent/dashboard':'/dashboard';
  function close(){menu.current?.close();}
  function expand(){ if(menu.current && !menu.current.open){ menu.current.showModal(); setOpen(true); } }
  useEffect(()=>{menu.current?.close()},[location.key]);
  useEffect(()=>{
    let raf=0;const update=()=>{raf=0;const y=window.scrollY;const max=document.documentElement.scrollHeight-window.innerHeight;bar.current?.style.setProperty('--reading',max>0?Math.min(1,y/max):0);setScrolled(y>18)};
    const scroll=()=>{if(!raf)raf=requestAnimationFrame(update)};update();
    window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('resize',scroll);
    return ()=>{window.removeEventListener('scroll',scroll);window.removeEventListener('resize',scroll);cancelAnimationFrame(raf)};
  },[location.pathname]);
  return <>
    <header ref={bar} className={'ex-chrome-nav'+(scrolled?' ex-nav-scrolled':'')} aria-label="EstateX navigation">
      <div className="ex-nav-inner">
        <Brand/>
        <nav className="ex-nav-links" aria-label="Primary navigation">{links.map(l=><NavLink key={l.to} to={l.to} end={l.to==='/'}>{l.label}</NavLink>)}</nav>
        <div className="ex-nav-actions">
          <button className="ex-icon-btn" onClick={()=>dispatch(toggleDarkMode())} title={darkMode?'Light mode':'Dark mode'} aria-label={darkMode?'Switch to light mode':'Switch to dark mode'}>{darkMode?<HiSun/>:<HiMoon/>}</button>
          {isAuthenticated? <><Link className="ex-icon-btn ex-desktop" to="/saved" aria-label="Saved properties" title="Saved properties"><HiHeart/></Link><Link className="ex-icon-btn ex-desktop" to="/chat" aria-label="Messages" title="Messages"><HiChat/></Link><Link className="ex-login ex-desktop" to={dashboard}>Account</Link></>:<><Link className="ex-login ex-desktop" to="/login">Log in</Link><Link className="ex-signup ex-desktop" to="/register">Join EstateX<span className="ex-join-icon" aria-hidden="true">+</span></Link></>}
          <button ref={toggle} className="ex-menu-trigger" onClick={expand} aria-haspopup="dialog" aria-expanded={open} aria-controls="estate-menu"><span>Menu</span><span className="ex-menu-lines" aria-hidden="true"><i/><i/></span></button>
        </div>
        <div className="ex-reading-line" aria-hidden="true"/>
      </div>
    </header>
    <dialog ref={menu} id="estate-menu" className="ex-menu-dialog" aria-labelledby="estate-menu-title" onClose={()=>{setOpen(false);toggle.current?.focus()}} onClick={e=>{if(e.target===e.currentTarget)close()}}>
      <div className="ex-menu-shell">
        <div className="ex-menu-top"><Brand onClick={close}/><button className="ex-menu-trigger ex-close-menu" onClick={close} aria-label="Close menu"><span>Close</span><HiX/></button></div>
        <div className="ex-menu-body">
          <div className="ex-menu-main"><p className="ex-chrome-eyebrow" id="estate-menu-title">Explore EstateX</p><nav aria-label="Menu navigation">{links.map(l=><NavLink key={l.to} to={l.to} end={l.to==='/'} onClick={close}>{l.label}</NavLink>)}</nav></div>
          <div className="ex-menu-secondary"><p className="ex-chrome-eyebrow">Find your space</p><div className="ex-menu-types">{categories.map(type=><Link key={type} to={'/properties?propertyType='+type} onClick={()=>{close();window.scrollTo({top:0,behavior:'instant'})}}>{type}</Link>)}</div><Link to="/properties" className="ex-menu-photo" onClick={close}><img src="/editorial/residence.webp" alt="" /><span>Discover the collection</span></Link></div>
        </div>
        <div className="ex-menu-bottom">
          {isAuthenticated?<><Link to={dashboard} onClick={close}>Dashboard</Link><Link to="/saved" onClick={close}>Saved properties</Link><Link to="/chat" onClick={close}>Messages</Link><button onClick={()=>{dispatch(logout());close()}}><HiLogout/> Log out</button></>:<><Link to="/login" onClick={close}>Log in</Link><Link to="/register" onClick={close}>Create account</Link></>}
          <button onClick={()=>dispatch(toggleDarkMode())}>{darkMode?<HiSun/>:<HiMoon/>}{darkMode?'Light mode':'Dark mode'}</button>
        </div>
      </div>
    </dialog>
  </>
}
