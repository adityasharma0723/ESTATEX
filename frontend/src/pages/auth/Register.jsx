import { useState,useEffect } from 'react';
import { Link,useNavigate } from 'react-router-dom';
import { useDispatch,useSelector } from 'react-redux';
import { registerUser,clearError } from '../../store/slices/authSlice';
import AuthFrame,{PasswordField} from '../../components/layout/AuthFrame';
export default function Register(){
  const dispatch=useDispatch(),navigate=useNavigate();
  const {loading,error,isAuthenticated,user}=useSelector(s=>s.auth);
  const [form,setForm]=useState({name:'',email:'',password:'',confirmPassword:'',role:'user'});
  const [validation,setValidation]=useState('');
  useEffect(()=>{if(isAuthenticated&&user)navigate(user.role==='admin'?'/admin/dashboard':user.role==='agent'?'/agent/dashboard':'/dashboard',{replace:true})},[isAuthenticated,user,navigate]);
  useEffect(()=>{dispatch(clearError())},[dispatch]);
  const change=e=>{setForm(prev=>({...prev,[e.target.name]:e.target.value}));setValidation('')};
  function submit(e){e.preventDefault();if(loading)return;if(form.password!==form.confirmPassword){setValidation('Passwords do not match.');return}setValidation('');dispatch(registerUser({name:form.name.trim(),email:form.email.trim(),password:form.password,role:form.role}))}
  return <AuthFrame title="Create your account." description="Join EstateX and make your next property journey your own.">
    <form className="ex-auth-form" aria-busy={loading} onSubmit={submit}>
      <label className="ex-field">Full name<input name="name" type="text" autoComplete="name" required value={form.name} onChange={change} placeholder="Your name"/></label>
      <label className="ex-field">Email<input name="email" type="email" autoComplete="email" required value={form.email} onChange={change} placeholder="you@example.com"/></label>
      <PasswordField value={form.password} onChange={change} autoComplete="new-password" minLength={6}/>
      <label className="ex-field">Confirm password<input name="confirmPassword" type="password" autoComplete="new-password" required minLength={6} value={form.confirmPassword} onChange={change} placeholder="••••••••"/></label>
      <fieldset className="ex-field"><legend>I want to</legend><div className="ex-auth-role">{[['user','Buy / Rent'],['agent','List properties']].map(([role,label])=><button key={role} type="button" aria-pressed={form.role===role} onClick={()=>setForm(prev=>({...prev,role}))}>{label}</button>)}</div></fieldset>
      {(validation||error)&&<div className="ex-form-status" data-mode="error" role="alert">{validation||error}</div>}
      <button className="ex-page-button" disabled={loading}>{loading?'Creating account…':'Create account'} <span aria-hidden="true">↗</span></button>
      <p className="ex-auth-bottom">Already have an account? <Link to="/login">Sign in</Link></p>
    </form>
  </AuthFrame>
}
