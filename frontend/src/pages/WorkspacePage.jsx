import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import FileTree from '../components/FileTree';
import CodeViewer from '../components/CodeViewer';
import ChatPanel from '../components/ChatPanel';
import api,{liveEnabled,clearSession} from '../api';
import {demoFiles,demoTree,demoRepo} from '../demo';

export default function WorkspacePage(){
  const [repo,setRepo]=useState(demoRepo),[tree,setTree]=useState(demoTree);
  const [path,setPath]=useState('app/routes.py'),[content,setContent]=useState(demoFiles['app/routes.py']);
  const [fileLoading,setFileLoading]=useState(false),[indexing,setIndexing]=useState(false);
  const [status,setStatus]=useState(''),[result,setResult]=useState(null),[modal,setModal]=useState(null);
  const [url,setUrl]=useState(''),[working,setWorking]=useState(false),[error,setError]=useState('');
  const [signedIn,setSignedIn]=useState(()=>!!sessionStorage.getItem('codelens_access'));
  const [mobileTab,setMobileTab]=useState('code');
  const requestId=useRef(0);
  useEffect(()=>{if(!modal)return;const key=e=>{if(e.key==='Escape'&&!working)setModal(null)};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[modal,working]);
  function resetDemo(){
    requestId.current++;setRepo(demoRepo);setTree(demoTree);setPath('app/routes.py');setContent(demoFiles['app/routes.py']);setFileLoading(false);setResult(null);setStatus('Bundled sample loaded.');setMobileTab('code');
  }
  const loadFile=async next=>{
    const id=++requestId.current;setPath(next);setMobileTab('code');
    if(repo.demo){setContent(demoFiles[next]||'');setFileLoading(false);return}
    setFileLoading(true);try{
      const {data}=await api.get('explainer/github/file/',{params:{repo_id:repo.id,path:next}});
      if(id===requestId.current)setContent(data.content);
    }catch(e){if(id===requestId.current){setContent('');setStatus(e.response?.data?.error||'Could not load the selected file.')}}finally{if(id===requestId.current)setFileLoading(false)}
  }
  const openImport=()=>{setError('');setStatus('');setModal(!liveEnabled?'offline':signedIn?'import':'login')};
  async function login(e){
    e.preventDefault();const values=new FormData(e.currentTarget);setWorking(true);setError('');
    try {const {data}=await api.post('auth/login/',{username:values.get('username'),password:values.get('password')});
      sessionStorage.setItem('codelens_access',data.access);setSignedIn(true);setModal('import');
    } catch(err){setError('Unable to sign in. Check your credentials or the backend connection.')}
    finally{setWorking(false)}
  }
  async function register(e){
    e.preventDefault();const v=new FormData(e.currentTarget);setWorking(true);setError('');
    try{await api.post('auth/register/',Object.fromEntries(v));setModal('login');setStatus('Account created. Sign in to continue.')}
    catch(err){const d=err.response?.data;setError(d?.error||Object.values(d||{}).flat().join(' ')||'Registration failed.')}
    finally{setWorking(false)}
  }
  async function importRepo(e){
    e.preventDefault();setWorking(true);setError('');
    try{const {data}=await api.post('explainer/github/import/',{url});
      requestId.current++;setRepo(data.repo);setTree(data.tree);setPath(null);setContent('');setResult(null);setModal(null);setStatus('Repository imported. Select a file or index it for AI.');
    }catch(err){if(err.response?.status===401){clearSession();setSignedIn(false);setModal('login')}setError(err.response?.data?.error||'Import failed.')}
    finally{setWorking(false)}
  }
  async function indexRepo(){
    setIndexing(true);setStatus('');setResult(null);
    try{const {data}=await api.post('explainer/github/index/',{repo_id:repo.id});setResult(data);setRepo(r=>({...r,indexed:true}));setStatus('Indexed '+data.total_chunks+' code chunks from '+data.indexed_files.length+' files.')}
    catch(err){setStatus(err.response?.data?.error||'Indexing failed. Check your server configuration.')}
    finally{setIndexing(false)}
  }
  return <div className="work-shell">
    <nav className="topbar"><Link to="/" className="brand"><span className="brand-icon">◈</span> CodeLens<span className="brand-ai"> AI</span></Link><div className="nav-actions"><span className={'mode-badge '+(repo.demo?'demo':'live')}><span className="signal small"/>{repo.demo?'SAMPLE MODE':'LIVE MODE'}</span><button className="button secondary" onClick={resetDemo}>Sample</button><button className="button primary" disabled={working||indexing} onClick={openImport}>Import repo ↗</button>{signedIn&&<button className="button secondary" onClick={()=>{clearSession();setSignedIn(false);resetDemo()}}>Sign out</button>}</div></nav>
    <div className="work-heading"><div><div className="eyebrow">WORKSPACE / {repo.demo?'LOCAL SAMPLE':'PUBLIC GITHUB REPOSITORY'}</div><h1>{repo.owner}<span> / </span>{repo.name}</h1><div className="repo-meta"><span>⑂ {repo.branch}</span><span>{tree.filter(x=>x.type==='file').length} files</span><span className={repo.indexed?'indexed':'muted'}>{repo.indexed?'● Indexed':'○ Not indexed'}</span>{result&&<span>{result.total_chunks} chunks</span>}</div></div>{!repo.demo&&<button className="button primary" disabled={indexing||working} onClick={indexRepo}>{indexing?'Indexing…':repo.indexed?'Re-index for AI':'Index for AI'}</button>}</div>
    <div className="notice" role="status">{repo.demo?'Sample walkthrough: source retrieval runs locally; no API key or generated AI answer is used.':'Live analysis: requests are scoped to your account. Never submit private or sensitive source.'}{status&&<span> · {status}</span>}</div>
    <div className="mobile-tabs" aria-label="Workspace panels">{['files','code','chat'].map(t=><button className={mobileTab===t?'active':''} key={t} onClick={()=>setMobileTab(t)}>{t}</button>)}</div>
    <div className={'workspace-grid mobile-'+mobileTab}><FileTree tree={tree} selectedPath={path} onSelectFile={loadFile}/><CodeViewer filename={path} content={content} loading={fileLoading}/><ChatPanel key={repo.id} repoInfo={repo} onSelectFile={loadFile}/></div>
    {modal&&<div className="modal-overlay" onClick={()=>!working&&setModal(null)}><section className="modal" role="dialog" aria-modal="true" aria-label={modal==='offline'?'Live analysis unavailable':'Repository access'} onClick={e=>e.stopPropagation()}>
      <button aria-label="Close dialog" className="close-button" onClick={()=>setModal(null)}>×</button>
      {modal==='offline'?<><div className="eyebrow">HOSTED DEMO</div><h2>Live analysis is not connected.</h2><p>The public sample demonstrates code browsing and retrieval without credentials. Configure a CodeLens API instance to enable GitHub import and Gemini generation.</p><div className="modal-actions"><a className="button secondary" href="https://github.com/virendrachaudhary29/rag_code_explainer/blob/master/README.md">Setup guide ↗</a><button className="button primary" onClick={()=>setModal(null)}>Continue demo</button></div></>:modal==='import'?<><h2>Import a public repository</h2><p>We fetch supported source files from GitHub. Private repositories and secret/config files are not supported.</p><form onSubmit={importRepo}><label htmlFor="repo-url">Repository URL</label><input id="repo-url" className="input" type="url" value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://github.com/owner/repo" required autoFocus/><p className="error" role="alert">{error}</p><button className="button primary" disabled={working}>{working?'Importing…':'Import repository'}</button></form></>:<><h2>{modal==='login'?'Sign in to CodeLens':'Create account'}</h2><p>Authentication keeps your imported code and indexes isolated.</p><form onSubmit={modal==='login'?login:register}><label htmlFor="identity">Username</label><input className="input" id="identity" name="username" autoComplete="username" required autoFocus/>{modal==='register'&&<><label htmlFor="email">Email</label><input className="input" id="email" name="email" type="email" required/></>}<label htmlFor="pass">Password</label><input className="input" id="pass" name="password" type="password" autoComplete={modal==='login'?'current-password':'new-password'} required/>{modal==='register'&&<><label htmlFor="pass2">Confirm password</label><input className="input" name="password2" id="pass2" type="password" required/></>}<p className="error" role="alert">{error}</p><button className="button primary" disabled={working}>{working?'Please wait…':modal==='login'?'Sign in':'Register'}</button><button className="button secondary" type="button" onClick={()=>{setModal(modal==='login'?'register':'login');setError('')}}>{modal==='login'?'Create account':'Back to sign in'}</button></form></>}
    </section></div>}
  </div>
}
