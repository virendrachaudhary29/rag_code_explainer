import { useState, useMemo } from 'react';

/* Build a nested tree structure from a flat file list */
function buildTree(items) {
  const root = { children: Object.create(null) };

  for (const item of items) {
    const parts = item.path.split('/');
    let current = root;
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      if (!current.children[part]) {
        current.children[part] = {
          name: part,
          path: parts.slice(0, i + 1).join('/'),
          type: i === parts.length - 1 ? item.type : 'dir',
          children: Object.create(null),
        };
      }
      current = current.children[part];
    }
  }

  return root.children;
}

/* Get file extension icon */
function getFileIcon(name) {
  const ext = name.split('.').pop().toLowerCase();
  const iconMap = {
    py: '🐍', js: '📜', jsx: '⚛️', ts: '🔷', tsx: '⚛️',
    json: '📋', md: '📝', html: '🌐', css: '🎨',
    java: '☕', go: '🔵', rs: '🦀', rb: '💎',
    yml: '⚙️', yaml: '⚙️', toml: '⚙️',
    sh: '🖥️', bash: '🖥️', sql: '🗄️',
    dockerfile: '🐳',
  };
  return iconMap[ext] || '📄';
}

const TreeNode = ({ node, depth, selectedPath, onSelect }) => {
  const [expanded, setExpanded] = useState(depth < 2);
  const isDir = node.type === 'dir';
  const isActive = node.path === selectedPath;
  const childEntries = Object.values(node.children || {});

  /* Sort: directories first, then alphabetical */
  childEntries.sort((a, b) => {
    if (a.type === 'dir' && b.type !== 'dir') return -1;
    if (a.type !== 'dir' && b.type === 'dir') return 1;
    return a.name.localeCompare(b.name);
  });

  const handleClick = () => {
    if (isDir) {
      setExpanded((prev) => !prev);
    } else {
      onSelect(node.path);
    }
  };

  return (
    <>
      <button type="button"
        className={`tree-item ${isDir ? 'dir' : ''} ${isActive ? 'active' : ''}`}
        style={{ paddingLeft: `${16 + depth * 16}px` }}
        onClick={handleClick}
        aria-expanded={isDir ? expanded : undefined}
        aria-current={isActive ? "true" : undefined}
        title={node.path}
      >
        <span className="tree-icon">
          {isDir ? (expanded ? '▾' : '▸') : getFileIcon(node.name)}
        </span>
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {node.name}
        </span>
      </button>
      {isDir && expanded && childEntries.map((child) => (
        <TreeNode
          key={child.path}
          node={child}
          depth={depth + 1}
          selectedPath={selectedPath}
          onSelect={onSelect}
        />
      ))}
    </>
  );
};

const FileTree = ({ tree, selectedPath, onSelectFile }) => {
  const nestedTree = useMemo(() => buildTree(tree), [tree]);
  const entries = Object.values(nestedTree);

  entries.sort((a, b) => {
    if (a.type === 'dir' && b.type !== 'dir') return -1;
    if (a.type !== 'dir' && b.type === 'dir') return 1;
    return a.name.localeCompare(b.name);
  });

  return (
    <div className="file-tree-panel">
      <div className="file-tree-header">Explorer</div>
      {entries.length === 0 ? (
        <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '.85rem' }}>
          Import a repository to browse files
        </div>
      ) : (
        entries.map((node) => (
          <TreeNode
            key={node.path}
            node={node}
            depth={0}
            selectedPath={selectedPath}
            onSelect={onSelectFile}
          />
        ))
      )}
    </div>
  );
};

export default FileTree;

