import { useState } from 'react';
import { useParams,useNavigate,Link } from 'react-router-dom';
import API from '../../api/axios';
import AuthFrame,{PasswordField} from '../../components/layout/AuthFrame';
export default function ResetPassword(){
  const {token}=useParams(),navigate=useNavigate();
  const [form,setForm]=useState({password:'',confirmPassword:''});
  const [loading,setLoading]=useState(false),[error,setError]=useState('');
  const change=e=>setForm(prev=>({...prev,[e.target.name]:e.target.value}));
  async function submit(e){e.preventDefault();if(loading)return;if(form.password!==form.confirmPassword){setError('Passwords do not match.');return}setLoading(true);setError('');try{await API.put('/auth/reset-password/'+encodeURIComponent(token),{password:form.password});navigate('/login',{replace:true})}catch(err){setError(err.response?.data?.message||'Password reset failed. Request a new link and try again.')}finally{setLoading(false)}}
  return <AuthFrame title="Reset your password." description="Choose a new password for your EstateX account.">
    <form onSubmit={submit} className="ex-auth-form" aria-busy={loading}>
      <PasswordField label="New password" value={form.password} onChange={change} autoComplete="new-password" minLength={6}/>
      <label className="ex-field">Confirm password<input name="confirmPassword" type="password" autoComplete="new-password" required minLength={6} value={form.confirmPassword} onChange={change} placeholder="••••••••"/></label>
      {error&&<div className="ex-form-status" role="alert" data-mode="error">{error}</div>}
      <button className="ex-page-button" disabled={loading}>{loading?'Resetting…':'Reset password'} <span aria-hidden="true">↗</span></button>
      <p className="ex-auth-bottom">Link expired? <Link to="/forgot-password">Request a new one</Link></p>
    </form>
  </AuthFrame>
}
