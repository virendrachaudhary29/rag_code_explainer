import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

const LandingPage = () => {
  return (
    <div>
      <div className="mesh-bg" />
      <Navbar />

      {/* Hero Section */}
      <section className="hero" id="hero-section">
        <span className="hero-badge">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
          </svg>
          Powered by Gemini AI + RAG
        </span>

        <h1>
          Understand Any Codebase<br />
          <span className="gradient-text">In Seconds</span>
        </h1>

        <p>
          Import any GitHub repository, explore the source code, and ask
          AI-powered questions. Our RAG pipeline deeply understands code
          structure to give you precise, context-aware answers.
        </p>

        <div className="hero-actions">
          <Link to="/workspace" className="btn btn-primary" id="hero-cta-btn">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>
            </svg>
            Import a Repository
          </Link>
          <a href="#features" className="btn btn-secondary">
            Learn More ↓
          </a>
        </div>
      </section>

      {/* Features */}
      <section className="features-grid" id="features">
        <div className="glass feature-card">
          <div className="feature-icon purple">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>
            </svg>
          </div>
          <h3>GitHub Import</h3>
          <p>
            Paste any GitHub repository URL and instantly browse the full source
            tree. View files with syntax highlighting in a professional
            IDE-style interface.
          </p>
        </div>

        <div className="glass feature-card">
          <div className="feature-icon teal">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>
            </svg>
          </div>
          <h3>RAG-Powered Analysis</h3>
          <p>
            Code is automatically parsed into intelligent chunks, embedded into
            a vector store, and retrieved contextually when you ask questions —
            giving precise, grounded answers.
          </p>
        </div>

        <div className="glass feature-card">
          <div className="feature-icon pink">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
          </div>
          <h3>AI Chat Interface</h3>
          <p>
            Ask questions in natural language and receive accurate,
            context-aware explanations. Powered by Google Gemini 2.0 Flash
            with retrieved code context.
          </p>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
