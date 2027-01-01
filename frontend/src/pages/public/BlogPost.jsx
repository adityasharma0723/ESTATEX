import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../../api/axios';
import { formatDate } from '../../utils/helpers';
import EditorialPage,{PageNotice,PageAction} from '../../components/layout/EditorialPage';
import { journalGuides } from './journalGuides';

export default function BlogPost(){
  const {slug}=useParams();
  const guide=journalGuides.find(g=>g.slug===slug);
  const [result,setResult]=useState({slug:null,blog:null,state:'loading'});
  const [attempt,setAttempt]=useState(0);
  useEffect(()=>{
    if(guide)return;
    const controller=new AbortController();
    API.get('/blogs/'+encodeURIComponent(slug),{signal:controller.signal}).then(({data})=>{
      setResult({slug,blog:data?.blog||null,state:data?.blog?'ready':'missing'});
    }).catch(err=>{
      if(!controller.signal.aborted)setResult({slug,blog:null,state:err.response?.status===404?'missing':'offline'});
    });
    return ()=>controller.abort();
  },[slug,guide,attempt]);
  const blog=guide|| (result.slug===slug?result.blog:null);
  const status=guide?'ready':result.slug===slug?result.state:'loading';
  return <EditorialPage>
    <article className="ex-article">
      <Link to="/blog" className="ex-page-link" style={{justifySelf:'start'}}>← Back to journal</Link>
      {!blog?status==='loading'?<PageNotice title="Loading the article">One moment, please.</PageNotice>:<PageNotice title={status==='missing'?'Article not found':'Article unavailable'} action={status==='offline'?<button className="ex-page-button" onClick={()=>{setResult({slug:null,blog:null,state:'loading'});setAttempt(n=>n+1)}}>Try again</button>:<PageAction to="/blog" secondary>Browse the journal</PageAction>}>{status==='missing'?'This article may have moved.':'The live journal could not be reached right now.'}</PageNotice>:<>
        <span className="ex-page-eyebrow">{blog.editorial?'EstateX editorial guide':'EstateX journal'}</span>
        <h1>{blog.title}</h1>
        <div className="ex-journal-meta"><span>{blog.author?.name||'EstateX journal'}</span>{blog.createdAt&&<span>{formatDate(blog.createdAt)}</span>}{blog.readTime&&<span>{blog.readTime}</span>}</div>
        <img src={blog.coverImage||'/editorial/residence.webp'} alt="" onError={e=>{if(!e.currentTarget.src.endsWith('/editorial/residence.webp'))e.currentTarget.src='/editorial/residence.webp'}}/>
        <div className="ex-journal-meta">{blog.tags?.map(tag=><span key={tag}>{tag}</span>)}</div>
        <div className="ex-article-prose">{blog.content||blog.excerpt}</div>
        <PageAction to="/properties" secondary>Explore properties</PageAction>
      </>}
    </article>
  </EditorialPage>
}
