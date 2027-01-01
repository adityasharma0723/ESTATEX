import { useState } from 'react';
import EditorialPage, { PageHero, PageAction } from '../../components/layout/EditorialPage';

const faqs = [
 ['How do I create an account?', 'Choose Join EstateX, then select Buy / Rent or List properties. Enter your name, email and password to create an account.'],
 ['Is it free to browse properties?', 'You can search, filter and review public property listings without creating an account.'],
 ['How do I contact a property agent?', 'Open the property details page and sign in to send an inquiry or start a conversation with the listing agent.'],
 ['Can I save properties for later?', 'Sign in and choose the heart icon on a property. Access saved properties through your account.'],
 ['How does property comparison work?', 'Select the comparison icon on up to three properties. Choose Compare from the tray to view price, area and other available listing details together.'],
 ['How do I list a property?', 'Create an agent account, open your agent dashboard and choose Add Property. Enter the details and images, then submit for review.'],
 ['Are listings reviewed?', 'Listings go through an admin approval process before publication. Independently verify property documents and details before making any commitments.'],
 ['What are featured listings?', 'Featured listings have additional visibility. Any available upgrade and its cost should be reviewed at checkout before you confirm payment.'],
 ['How do I reset my password?', 'Choose Forgot password from the login page and enter your account email. If a reset email is delivered, follow its instructions.'],
];
export default function FAQ(){
  const [open,setOpen]=useState(0);
  return <EditorialPage>
    <PageHero label="Frequently asked questions" title={<>Good questions. <em>Clear answers.</em></>} description="Find your way around EstateX with these practical answers." image="/editorial/villa-solid.webp" imageAlt="Architectural scale model">
      <PageAction to="/contact" secondary>Ask another question</PageAction>
    </PageHero>
    <section className="ex-page-section ex-page-split">
      <div className="ex-section-heading"><span className="ex-page-eyebrow">The essentials</span><h2>Getting started.</h2><p>Explore the answers below or use the contact page if you need more information.</p></div>
      <div className="ex-accordion">{faqs.map(([question,answer],index)=><div className="ex-accordion-item" key={question}>
        <button type="button" aria-expanded={open===index} aria-controls={'faq-'+index} id={'faq-question-'+index} onClick={()=>setOpen(open===index?-1:index)}>
          <span>{question}</span><span aria-hidden="true">{open===index?'−':'+'}</span>
        </button>
        <div id={'faq-'+index} role="region" aria-labelledby={'faq-question-'+index} hidden={open!==index} className="ex-accordion-answer"><p>{answer}</p></div>
      </div>)}</div>
    </section>
  </EditorialPage>
}
