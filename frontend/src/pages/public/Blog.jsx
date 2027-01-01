import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/axios';
import { formatDate } from '../../utils/helpers';
import EditorialPage,{PageHero} from '../../components/layout/EditorialPage';
import { journalGuides } from './journalGuides';

const fallbackImage='/editorial/residence.webp';
function ArticleCard({ article }){
  return <Link className="ex-journal-card" to={'/blog/'+encodeURIComponent(article.slug)}>
    <img src={article.coverImage||fallbackImage} alt="" loading="lazy" onError={e=>{if(!e.currentTarget.src.endsWith(fallbackImage))e.currentTarget.src=fallbackImage}}/>
    <div className="ex-page-card">
      <div className="ex-journal-meta"><span>{article.tags?.[0]||'Journal'}</span>{article.readTime&&<span>{article.readTime}</span>}</div>
      <h3>{article.title}</h3>
      <p>{article.excerpt}</p>
      <div className="ex-journal-meta"><span>{article.editorial?'EstateX guide':article.author?.name||'Journal contributor'}</span>{article.createdAt&&<span>{formatDate(article.createdAt)}</span>}</div>
      <div className="ex-journal-more">Read article <span aria-hidden="true">↗</span></div>
    </div>
  </Link>
}
export default function Blog(){
  const [blogs,setBlogs]=useState([]);
  const [state,setState]=useState('loading');
  const [tag,setTag]=useState('All');
  const [attempt,setAttempt]=useState(0);
  useEffect(()=>{
    const controller=new AbortController();
    API.get('/blogs',{signal:controller.signal}).then(({data})=>{
      if(!Array.isArray(data?.blogs))throw Error('Unexpected journal data');
      setBlogs(data.blogs.filter(b=>b?.slug&&b?.title));setState('ready')
    }).catch(()=>{if(!controller.signal.aborted)setState('offline')});
    return()=>controller.abort();
  },[attempt]);
  const articles=[...blogs,...journalGuides.filter(j=>!blogs.some(b=>b.slug===j.slug))];
  const tags=['All',...new Set(articles.flatMap(a=>a.tags||[]))];
  const filtered=tag==='All'?articles:articles.filter(a=>a.tags?.includes(tag));
  return <EditorialPage>
    <PageHero label="The journal" title={<>A little more <em>perspective.</em></>} description="Practical guides to property discovery, homes and considered decisions." image="/editorial/interior.webp" imageAlt="Architectural interior"/>
    <section className="ex-page-section"><div className="ex-section-heading"><span className="ex-page-eyebrow">Ideas & insights</span><h2>Explore the journal.</h2><p>Read EstateX editorial guides alongside available articles from the live journal.</p></div>
      {state==='loading'&&<p role="status">Checking for live articles, editorial guides are available below.</p>}
      {state==='offline'&&<div className="ex-page-actions" role="status"><p>Live articles are temporarily unavailable. You can still read the editorial guides.</p><button className="ex-page-link" onClick={()=>{setState('loading');setAttempt(n=>n+1)}}>Retry</button></div>}
      <div className="ex-journal-filters" aria-label="Filter journal articles">{tags.map(t=><button type="button" key={t} aria-pressed={tag===t} onClick={()=>setTag(t)}>{t}</button>)}</div>
      <div className="ex-page-grid">{filtered.map(article=><ArticleCard key={article.slug} article={article}/>)}</div>
      {!filtered.length&&<p>No articles match this category.</p>}
    </section>
  </EditorialPage>
}
