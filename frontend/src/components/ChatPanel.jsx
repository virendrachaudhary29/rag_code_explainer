import {useState,useEffect,useRef} from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import api from '../api';
import {retrieveDemo,sampleQuestions} from '../demo';

export default function ChatPanel({repoInfo,onSelectFile}){
  const [messages,setMessages]=useState([]),[input,setInput]=useState(''),[loading,setLoading]=useState(false);
  const bottom=useRef(null);
  useEffect(()=>{ bottom.current?.scrollIntoView({block:'nearest'}); },[messages,loading]);
  async function ask(q){
    q=q.trim();if(!q||loading||!repoInfo?.indexed)return;
    setMessages(prev=>[...prev,{role:'user',content:q}]);setInput('');setLoading(true);
    try {
      const data=repoInfo.demo?retrieveDemo(q):(await api.post('explainer/qa/',{question:q,repo_id:repoInfo.id})).data;
      setMessages(prev=>[...prev,{role:'ai',content:data.answer,sources:data.sources||[]}]);
    }catch(e){setMessages(prev=>[...prev,{role:'error',content:e.response?.data?.error||'The answer service is unavailable. Please try again.'}])}
    finally{setLoading(false)}
  }
  return <aside className="chat-panel"><header className="panel-header"><strong>{repoInfo.demo?'Retrieval demo':'Code assistant'}</strong><span className="panel-sub">{repoInfo.demo?'NO LIVE AI':'GEMINI'}</span></header><div className="chat-messages">
    {!messages.length&&<div className="chat-empty"><span className="chat-glyph">◈</span><h3>{repoInfo.demo?'Explore the sample code':repoInfo.indexed?'Ask about this codebase':'Index this repository first'}</h3><p>{repoInfo.demo?'Try a question to retrieve relevant source snippets.':'Questions are grounded in the selected repository’s indexed source.'}</p>{repoInfo.demo&&sampleQuestions.map(q=><button key={q} className="suggestion" onClick={()=>ask(q)}>{q} <span>↗</span></button>)}</div>}
    {messages.map((m,i)=><article key={i} className={'chat-message '+m.role}><div className="message-label">{m.role==='user'?'YOU':m.role==='error'?'ERROR':repoInfo.demo?'RETRIEVAL RESULT':'CODELENS AI'}</div><ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>{m.sources?.length>0&&<div className="sources"><strong>Retrieved source</strong>{m.sources.map((s,j)=><div key={j}><button className="source-button" onClick={()=>onSelectFile(s.filename)}>{j+1}. {s.filename} <span>L{s.start_line}–{s.end_line}</span></button>{repoInfo.demo&&s.content&&<pre>{s.content.slice(0,550)}</pre>}</div>)}</div>}</article>)}
    {loading&&<p className="muted" role="status">Retrieving relevant source…</p>}<div ref={bottom}/></div>
    <form className="chat-input-area" onSubmit={e=>{e.preventDefault();ask(input)}}><label className="sr-only" htmlFor="question">Question</label><textarea id="question" className="input" value={input} onChange={e=>setInput(e.target.value)} maxLength={1200} placeholder={repoInfo.indexed?'Ask about this code…':'Index the repository first'} disabled={!repoInfo.indexed||loading} rows={2}/><button className="button primary" disabled={!input.trim()||loading||!repoInfo.indexed}>Ask ↗</button></form>
    <div className="chat-disclaimer">{repoInfo.demo?'Demo retrieval only.':'AI output can be wrong. Verify against the source.'}</div>
  </aside>
}
