import { PrismLight as SyntaxHighlighter } from 'react-syntax-highlighter';
import python from 'react-syntax-highlighter/dist/esm/languages/prism/python';
import javascript from 'react-syntax-highlighter/dist/esm/languages/prism/javascript';
import jsx from 'react-syntax-highlighter/dist/esm/languages/prism/jsx';
import typescript from 'react-syntax-highlighter/dist/esm/languages/prism/typescript';
import tsx from 'react-syntax-highlighter/dist/esm/languages/prism/tsx';
import java from 'react-syntax-highlighter/dist/esm/languages/prism/java';
import json from 'react-syntax-highlighter/dist/esm/languages/prism/json';
import markup from 'react-syntax-highlighter/dist/esm/languages/prism/markup';
import css from 'react-syntax-highlighter/dist/esm/languages/prism/css';
import markdown from 'react-syntax-highlighter/dist/esm/languages/prism/markdown';
import sql from 'react-syntax-highlighter/dist/esm/languages/prism/sql';
import bash from 'react-syntax-highlighter/dist/esm/languages/prism/bash';
import yaml from 'react-syntax-highlighter/dist/esm/languages/prism/yaml';
import cpp from 'react-syntax-highlighter/dist/esm/languages/prism/cpp';
import c from 'react-syntax-highlighter/dist/esm/languages/prism/c';

const languages={python,javascript,jsx,typescript,tsx,java,json,markup,css,markdown,sql,bash,yaml,cpp,c};
Object.entries(languages).forEach(([name,grammar])=>SyntaxHighlighter.registerLanguage(name,grammar));
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';

/* Map file extensions to language identifiers for syntax highlighting */
function getLanguage(filename) {
  const ext = filename.split('.').pop().toLowerCase();
  const map = {
    py: 'python', js: 'javascript', jsx: 'jsx', ts: 'typescript', tsx: 'tsx',
    java: 'java', cpp: 'cpp', c: 'c', h: 'c', cs: 'csharp',
    go: 'go', rs: 'rust', rb: 'ruby', php: 'php', swift: 'swift',
    kt: 'kotlin', scala: 'scala', r: 'r',
    html: 'html', css: 'css', scss: 'scss', less: 'less',
    json: 'json', xml: 'xml', yaml: 'yaml', yml: 'yaml',
    toml: 'toml', md: 'markdown', sql: 'sql',
    sh: 'bash', bash: 'bash', ps1: 'powershell',
    dockerfile: 'docker', makefile: 'makefile',
    vue: 'markup', svelte: 'markup',
  };
  return map[ext] || 'text';
}

const customStyle = {
  ...oneDark,
  'pre[class*="language-"]': {
    ...oneDark['pre[class*="language-"]'],
    background: '#10151c',
    margin: 0,
    borderRadius: 0,
    fontSize: '.82rem',
    lineHeight: '1.7',
  },
  'code[class*="language-"]': {
    ...oneDark['code[class*="language-"]'],
    background: 'transparent',
    fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
  },
};

const CodeViewer = ({ filename, content, loading }) => {
  if (loading) {
    return (
      <div className="code-viewer-panel">
        <div className="code-viewer-header">
          <span className="code-viewer-filename">Loading…</span>
        </div>
        <div className="code-placeholder">
          <div className="spinner" />
          <p>Fetching file content…</p>
        </div>
      </div>
    );
  }

  if (!filename) {
    return (
      <div className="code-viewer-panel">
        <div className="code-placeholder">
          <div className="code-placeholder-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.25 }}>
              <polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>
            </svg>
          </div>
          <p>Select a file to view its source code</p>
        </div>
      </div>
    );
  }

  const requested = getLanguage(filename);
  const language = Object.hasOwn(languages, requested) ? requested : ['html','xml'].includes(requested) ? 'markup' : 'text';

  return (
    <div className="code-viewer-panel">
      <div className="code-viewer-header">
        <span className="code-viewer-filename">{filename}</span>
        <span style={{ fontSize: '.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.06em' }}>
          {language}
        </span>
      </div>
      <div className="code-viewer-content">
        <SyntaxHighlighter
          language={language}
          style={customStyle}
          showLineNumbers
          lineNumberStyle={{ minWidth: '3em', color: 'rgba(255,255,255,.38)', paddingRight: '1em' }}
          wrapLongLines
        >
          {content}
        </SyntaxHighlighter>
      </div>
    </div>
  );
};

export default CodeViewer;

