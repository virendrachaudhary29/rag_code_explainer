import { useState, useCallback } from 'react';
import Navbar from '../components/Navbar';
import FileTree from '../components/FileTree';
import CodeViewer from '../components/CodeViewer';
import ChatPanel from '../components/ChatPanel';
import api from '../api';

const WorkspacePage = () => {
  /* ── Repo state ───────────────────────────── */
  const [repoInfo, setRepoInfo] = useState(null);   // { id, owner, name, branch, indexed }
  const [tree, setTree] = useState([]);

  /* ── File viewer state ────────────────────── */
  const [selectedPath, setSelectedPath] = useState(null);
  const [fileContent, setFileContent] = useState('');
  const [fileLoading, setFileLoading] = useState(false);

  /* ── Import modal state ───────────────────── */
  const [showModal, setShowModal] = useState(false);
  const [repoUrl, setRepoUrl] = useState('');
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState('');

  /* ── Indexing state ───────────────────────── */
  const [indexing, setIndexing] = useState(false);
  const [indexResult, setIndexResult] = useState(null);

  /* ── Toast state ──────────────────────────── */
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  }, []);

  /* ── Import handler ───────────────────────── */
  const handleImport = async (e) => {
    e.preventDefault();
    if (!repoUrl.trim()) return;
    setImporting(true);
    setImportError('');

    try {
      const res = await api.post('explainer/github/import/', { url: repoUrl });
      const { repo, tree: fileTree } = res.data;
      setRepoInfo({ id: repo.id, owner: repo.owner, name: repo.name, branch: repo.branch, indexed: repo.indexed });
      setTree(fileTree);
      setSelectedPath(null);
      setFileContent('');
      setShowModal(false);
      setRepoUrl('');
      showToast(`Imported ${repo.owner}/${repo.name} successfully`);
    } catch (err) {
      setImportError(err.response?.data?.error || 'Failed to import repository');
    } finally {
      setImporting(false);
    }
  };

  /* ── File select handler ──────────────────── */
  const handleSelectFile = async (path) => {
    if (!repoInfo) return;
    setSelectedPath(path);
    setFileLoading(true);

    try {
      const res = await api.get('explainer/github/file/', {
        params: { owner: repoInfo.owner, repo: repoInfo.name, path, branch: repoInfo.branch },
      });
      setFileContent(res.data.content);
    } catch {
      setFileContent('// Failed to load file content');
    } finally {
      setFileLoading(false);
    }
  };

  /* ── Index handler ────────────────────────── */
  const handleIndex = async () => {
    if (!repoInfo) return;
    setIndexing(true);
    setIndexResult(null);

    try {
      const res = await api.post('explainer/github/index/', { repo_id: repoInfo.id });
      setIndexResult(res.data);
      setRepoInfo((prev) => ({ ...prev, indexed: true }));
      showToast(`Indexed ${res.data.total_chunks} chunks from ${res.data.indexed_files?.length} files`);
    } catch (err) {
      showToast(err.response?.data?.error || 'Indexing failed', 'error');
    } finally {
      setIndexing(false);
    }
  };

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar onImportClick={() => setShowModal(true)} />

      <div className="workspace">
        {/* ── Toolbar ──────────────────────── */}
        <div className="workspace-toolbar">
          {repoInfo ? (
            <>
              <div className="repo-url-display">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>
                </svg>
                {repoInfo.owner}/{repoInfo.name}
              </div>

              <button
                className="btn btn-secondary btn-sm"
                onClick={handleIndex}
                disabled={indexing}
                id="index-btn"
              >
                {indexing ? (
                  <><div className="spinner" style={{ width: 14, height: 14 }} /> Indexing…</>
                ) : repoInfo.indexed ? (
                  '✓ Re-Index for AI'
                ) : (
                  '⚡ Index for AI'
                )}
              </button>

              {indexResult && (
                <span style={{ fontSize: '.78rem', color: 'var(--clr-secondary)' }}>
                  {indexResult.total_chunks} chunks indexed
                </span>
              )}

              <div style={{ flex: 1 }} />

              <span style={{ fontSize: '.75rem', color: 'var(--text-muted)' }}>
                {tree.filter((f) => f.type === 'file').length} files
              </span>
            </>
          ) : (
            <>
              <span style={{ color: 'var(--text-muted)', fontSize: '.88rem' }}>
                No repository loaded
              </span>
              <div style={{ flex: 1 }} />
              <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)} id="toolbar-import-btn">
                Import Repository
              </button>
            </>
          )}
        </div>

        {/* ── File Tree ───────────────────── */}
        <FileTree tree={tree} selectedPath={selectedPath} onSelectFile={handleSelectFile} />

        {/* ── Code Viewer ─────────────────── */}
        <CodeViewer filename={selectedPath} content={fileContent} loading={fileLoading} />

        {/* ── Chat Panel ──────────────────── */}
        <ChatPanel repoInfo={repoInfo} />
      </div>

      {/* ── Import Modal ────────────────── */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="glass modal" onClick={(e) => e.stopPropagation()}>
            <h2>Import GitHub Repository</h2>
            <p>Paste a public GitHub repository URL to get started.</p>

            <form onSubmit={handleImport}>
              <input
                className="input"
                type="url"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/owner/repo"
                required
                autoFocus
                id="repo-url-input"
              />

              {importError && (
                <p style={{ color: '#f87171', fontSize: '.85rem', marginTop: '.75rem' }}>{importError}</p>
              )}

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={importing} id="import-submit-btn">
                  {importing ? (
                    <><div className="spinner" style={{ width: 14, height: 14 }} /> Importing…</>
                  ) : (
                    'Import'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Toast ────────────────────────── */}
      {toast && <div className={`toast ${toast.type}`}>{toast.message}</div>}
    </div>
  );
};

export default WorkspacePage;
