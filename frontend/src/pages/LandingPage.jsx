import { Link } from 'react-router-dom';
import { demoFiles } from '../demo';

export default function LandingPage() {
  return (
    <div className="landing-shell">
      <nav className="topbar landing-nav">
        <Link to="/" className="brand"><span className="brand-icon">◈</span> CodeLens<span className="brand-ai"> AI</span></Link>
        <div className="nav-actions"><a href="https://github.com/virendrachaudhary29/rag_code_explainer/blob/master/README.md" className="text-link">Documentation ↗</a><Link to="/workspace" className="button primary">Open workspace <span>↗</span></Link></div>
      </nav>
      <main className="landing-main">
        <section className="landing-hero">
          <div className="hero-copy">
            <div className="eyebrow"><span className="signal"/> CODE INTELLIGENCE / RAG</div>
            <h1>Understand code.<br/><span>Find the why.</span></h1>
            <p>Explore a GitHub repository, retrieve relevant source files, and ask better questions about unfamiliar code. Built with Python, Django, React and semantic retrieval.</p>
            <div className="hero-buttons"><Link className="button primary large" to="/workspace">Try the interactive demo <span>↗</span></Link><a href="https://github.com/virendrachaudhary29/rag_code_explainer/blob/master/README.md" className="button secondary large">Read the architecture</a></div>
            <div className="tiny-note"><span className="signal small"/> No sign-in needed for the bundled sample. Live repository analysis requires a configured backend.</div>
          </div>
          <div className="hero-preview" aria-label="Sample CodeLens workspace preview">
            <div className="preview-head"><span className="dots"><i/><i/><i/></span><span>taskflow-demo / app/routes.py</span><b>DEMO</b></div>
            <div className="preview-layout"><div className="preview-tree"><small>EXPLORER</small><span>▾ app</span><strong>↳ routes.py</strong><span>↳ service.py</span><span>↳ repository.py</span><span>▾ tests</span><span>↳ test_service.py</span></div><div className="preview-code"><div className="preview-tab">● routes.py</div><pre>{demoFiles['app/routes.py'].split('\n').slice(6,14).map((l,i)=>String(i+7).padStart(2,' ')+'  '+l).join('\n')}</pre></div></div>
            <div className="preview-answer"><div className="eyebrow">RETRIEVAL RESULT</div><strong>Where is input validation handled?</strong><p>The sample route validates title presence before handing a request to the service layer.</p><span className="source-pill">app/routes.py · L9–12</span><span className="source-pill">app/service.py</span></div>
          </div>
        </section>
        <section className="feature-row">
          <article><span className="feature-num">01 / IMPORT</span><h2>Repository explorer</h2><p>Browse supported source files and follow the tree without downloading a project manually.</p></article>
          <article><span className="feature-num">02 / INDEX</span><h2>Retrieval pipeline</h2><p>Code-aware chunks and semantic embeddings, scoped to the selected repository.</p></article>
          <article><span className="feature-num">03 / ASK</span><h2>Grounded answers</h2><p>See the actual retrieved file paths and line ranges rather than opaque answers.</p></article>
        </section>
        <footer className="landing-footer"><span>CodeLens AI / Engineering portfolio project</span><a className="text-link" href="https://virendrachaudharyportfolio.vercel.app/">Built by Virendra Chaudhary ↗</a></footer>
      </main>
    </div>
  )
}
