import EditorialPage, { PageHero, PageAction } from '../../components/layout/EditorialPage';

const principles = [
  ['01', 'Discover with clarity', 'Browse available properties with filters for location, budget and property type, and review the details in one place.'],
  ['02', 'Make thoughtful decisions', 'Save properties to revisit, compare key details side by side and make an informed shortlist.'],
  ['03', 'Connect directly', 'Send an inquiry about a listing or message its agent through your EstateX account.'],
];

export default function About() {
  return <EditorialPage>
    <PageHero label="Our story" title={<>A different way to <em>find home.</em></>} description="EstateX brings property discovery, practical tools and direct conversations together in one experience." image="/editorial/doorway.webp" imageAlt="Architectural arch and landscaped modern residence">
      <PageAction to="/properties">Discover the collection</PageAction>
    </PageHero>
    <section className="ex-page-section ex-page-split">
      <div className="ex-section-heading"><span className="ex-page-eyebrow">Our approach</span><h2>More than <em>a listing.</em></h2></div>
      <div className="ex-page-copy"><p>A property search begins with a question about how you want to live. EstateX is designed to make the next steps easier to navigate, whether you are looking for a place to rent, a home to buy or a listing to manage.</p><p>Search by the things that matter to you, read available property information and bring the right questions to the agent. Our tools help organize the search; you remain in control of the decision.</p><PageAction to="/contact" secondary>Get in touch</PageAction></div>
    </section>
    <section className="ex-page-section"><div className="ex-section-heading"><span className="ex-page-eyebrow">The experience</span><h2>Considered, by design.</h2></div><div className="ex-page-grid">{principles.map(([number,title,description])=><article className="ex-page-card" key={number}><span className="ex-page-number">{number} / EstateX</span><h3>{title}</h3><p>{description}</p></article>)}</div></section>
    <section className="ex-page-section ex-page-split"><div className="ex-section-heading"><span className="ex-page-eyebrow">For property professionals</span><h2>Show your spaces.</h2></div><div className="ex-page-copy"><p>Agents can create an account and submit property listings, manage their details and receive inquiries. Published listings are subject to the platform's review process.</p><PageAction to="/register">Join EstateX</PageAction></div></section>
  </EditorialPage>;
}
