import { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import api from '../api';

const ChatPanel = ({ repoInfo }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    const question = input.trim();
    if (!question || loading) return;

    setMessages((prev) => [...prev, { role: 'user', content: question }]);
    setInput('');
    setLoading(true);

    try {
      const filename = repoInfo
        ? `${repoInfo.owner}/${repoInfo.name}/`
        : undefined;

      const res = await api.post('explainer/qa/', { question, filename });
      setMessages((prev) => [...prev, { role: 'ai', content: res.data.answer }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'ai', content: '⚠️ Something went wrong. Make sure the repository has been indexed first, then try again.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chat-panel">
      <div className="chat-header">
        <h3>
          <span className="chat-status-dot" />
          AI Assistant
        </h3>
        {repoInfo?.indexed && (
          <span style={{ fontSize: '.72rem', color: 'var(--clr-secondary)', fontWeight: 600 }}>
            ● Indexed
          </span>
        )}
      </div>

      <div className="chat-messages">
        {messages.length === 0 && (
          <div style={{
            flex: 1, display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', gap: '12px',
            color: 'var(--text-muted)', textAlign: 'center', padding: '2rem',
          }}>
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.3 }}>
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
            <p style={{ fontSize: '.9rem' }}>Ask a question about the code</p>
            <p style={{ fontSize: '.78rem', maxWidth: '240px' }}>
              Import and index a repo first, then ask anything about its structure, logic, or behavior.
            </p>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`chat-msg ${msg.role}`}>
            {msg.role === 'ai' ? (
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
            ) : (
              msg.content
            )}
          </div>
        ))}

        {loading && (
          <div className="chat-msg ai" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="spinner" />
            <span style={{ color: 'var(--text-muted)' }}>Thinking<span className="loading-dots" /></span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form className="chat-input-area" onSubmit={handleSend}>
        <input
          className="input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about the code…"
          disabled={loading}
          id="chat-input"
        />
        <button className="btn btn-primary" type="submit" disabled={loading || !input.trim()} id="chat-send-btn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
          </svg>
        </button>
      </form>
    </div>
  );
};

export default ChatPanel;
