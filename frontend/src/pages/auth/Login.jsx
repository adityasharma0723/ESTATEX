import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser, clearError } from '../../store/slices/authSlice';
import AuthFrame,{PasswordField} from '../../components/layout/AuthFrame';

export default function Login(){
  const dispatch=useDispatch(), navigate=useNavigate();
  const {loading,error,isAuthenticated,user}=useSelector(s=>s.auth);
  const [form,setForm]=useState({email:'',password:''});
  useEffect(()=>{if(isAuthenticated&&user)navigate(user.role==='admin'?'/admin/dashboard':user.role==='agent'?'/agent/dashboard':'/dashboard',{replace:true})},[isAuthenticated,user,navigate]);
  useEffect(()=>{dispatch(clearError())},[dispatch]);
  const change=e=>setForm(prev=>({...prev,[e.target.name]:e.target.value}));
  return <AuthFrame title="Welcome back." description="Sign in to continue exploring your saved properties and inquiries.">
    <form className="ex-auth-form" aria-busy={loading} onSubmit={e=>{e.preventDefault();if(!loading)dispatch(loginUser({...form,email:form.email.trim()}))}}>
      <label className="ex-field">Email<input name="email" type="email" autoComplete="email" required value={form.email} onChange={change} placeholder="you@example.com"/></label>
      <PasswordField value={form.password} onChange={change}/>
      <div className="ex-auth-bottom"><Link to="/forgot-password">Forgot password?</Link></div>
      {error&&<div className="ex-form-status" data-mode="error" role="alert">{error}</div>}
      <button className="ex-page-button" disabled={loading}>{loading?'Signing in…':'Sign in'} <span aria-hidden="true">↗</span></button>
      <p className="ex-auth-bottom">New to EstateX? <Link to="/register">Create account</Link></p>
    </form>
  </AuthFrame>
}
