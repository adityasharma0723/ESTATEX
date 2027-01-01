import { useState } from 'react';
import API from '../../api/axios';
import EditorialPage, { PageHero, PageAction } from '../../components/layout/EditorialPage';

const blank={name:'',email:'',subject:'',message:''};
export default function Contact(){
  const [form,setForm]=useState(blank);
  const [sending,setSending]=useState(false);
  const [status,setStatus]=useState(null);
  function change(e){setForm(prev=>({...prev,[e.target.name]:e.target.value}));setStatus(null)}
  async function submit(e){
    e.preventDefault();
    if(sending)return;
    const data=Object.fromEntries(Object.entries(form).map(([key,value])=>[key,value.trim()]));
    if(Object.values(data).some(v=>!v)){setStatus({type:'error',text:'Please complete all fields.'});return}
    setSending(true);setStatus(null);
    try {const {data:result}=await API.post('/auth/contact',data);if(!result?.success)throw Error('Message not accepted');setForm(blank);setStatus({type:'success',text:'Your message was sent. Thank you for getting in touch.'});}
    catch(err){setStatus({type:'error',text:err.response?.data?.message||'We could not send your message right now. Your details are still here; please try again.'})}
    finally{setSending(false)}
  }
  return <EditorialPage>
    <PageHero label="Contact" title={<>Let's talk about <em>your next chapter.</em></>} description="Questions about EstateX, an account or a listing? Start the conversation here." image="/editorial/interior.webp" imageAlt="Light-filled interior with warm architectural materials"/>
    <section className="ex-page-section ex-page-split">
      <div className="ex-section-heading"><span className="ex-page-eyebrow">Send a message</span><h2>We'd like to hear from you.</h2><p>Use this form for general inquiries. For questions about a specific property, its detail page also offers a direct inquiry to the listing agent.</p></div>
      <form onSubmit={submit} className="ex-page-card ex-form-layout" aria-busy={sending}>
        <label className="ex-field">Name<input name="name" autoComplete="name" required maxLength={120} value={form.name} onChange={change} placeholder="Your name"/></label>
        <label className="ex-field">Email<input name="email" type="email" autoComplete="email" required maxLength={180} value={form.email} onChange={change} placeholder="you@example.com"/></label>
        <label className="ex-field ex-field-wide">Subject<input name="subject" required maxLength={180} value={form.subject} onChange={change} placeholder="How can we help?"/></label>
        <label className="ex-field ex-field-wide">Message<textarea name="message" required rows={6} maxLength={4000} value={form.message} onChange={change} placeholder="Tell us about your inquiry"/></label>
        {status&&<div className="ex-form-status" role={status.type==='error'?'alert':'status'} data-mode={status.type}>{status.text}</div>}
        <button className="ex-page-button" disabled={sending}>{sending?'Sending…':'Send message'} <span aria-hidden="true">↗</span></button>
      </form>
    </section>
    <section className="ex-page-section"><div className="ex-section-heading"><span className="ex-page-eyebrow">Explore more</span><h2>Find the right place to start.</h2></div><div className="ex-page-grid">
      <article className="ex-page-card"><span className="ex-page-number">01</span><h3>Property inquiries</h3><p>Find a listing and send its agent a question from the details page.</p><PageAction to="/properties" secondary>Browse properties</PageAction></article>
      <article className="ex-page-card"><span className="ex-page-number">02</span><h3>Account support</h3><p>Read answers to common questions about accounts, saved properties and listings.</p><PageAction to="/faq" secondary>Visit FAQs</PageAction></article>
      <article className="ex-page-card"><span className="ex-page-number">03</span><h3>Sign in</h3><p>Manage inquiries and saved properties through your account.</p><PageAction to="/login" secondary>Go to login</PageAction></article>
    </div></section>
  </EditorialPage>
}
