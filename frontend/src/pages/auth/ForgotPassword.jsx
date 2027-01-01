import { useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/axios';
import AuthFrame,{AuthAction} from '../../components/layout/AuthFrame';
export default function ForgotPassword(){
  const [email,setEmail]=useState('');
  const [loading,setLoading]=useState(false);
  const [sent,setSent]=useState(false);
  const [error,setError]=useState('');
  async function submit(e){e.preventDefault();if(loading)return;setLoading(true);setError('');try{await API.post('/auth/forgot-password',{email:email.trim()});setSent(true)}catch(err){setError(err.response?.data?.message||'Could not request the reset link right now. Please try again.')}finally{setLoading(false)}}
  return <AuthFrame title={sent?'Check your email.':'Forgot your password?'} description={sent?'If a matching account exists, follow the reset instructions delivered to your inbox.':'Enter the email address associated with your account.'}>
    {sent?<AuthAction to="/login">Back to sign in</AuthAction>:<form onSubmit={submit} className="ex-auth-form" aria-busy={loading}>
      <label className="ex-field">Email address<input name="email" autoComplete="email" type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label>
      {error&&<div className="ex-form-status" role="alert" data-mode="error">{error}</div>}
      <button className="ex-page-button" disabled={loading}>{loading?'Sending…':'Request reset link'} <span aria-hidden="true">↗</span></button>
      <div className="ex-auth-bottom"><Link to="/login">Back to sign in</Link></div>
    </form>}
  </AuthFrame>
}
