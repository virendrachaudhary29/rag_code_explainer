"""Line-attributed, bounded code chunks with AST-aware Python splitting."""
import ast
import hashlib
import os
import re

MAX_LINES = 40
MAX_CHARS = 3200
_BOUNDARY_RE = re.compile(r'^(?:export\s+)?(?:async\s+)?(?:function|class|def|func|fn)\s+\w+|^(?:export\s+)?(?:const|let|var)\s+\w+')


def extract_code_chunks(file_path=None, content=None, filename=None):
    if file_path:
        with open(file_path, encoding='utf-8') as file:
            content = file.read()
        filename = filename or os.path.basename(file_path)
    if content is None or not filename:
        raise ValueError("Provide source content and a filename.")
    lines = content.splitlines()
    if not lines:
        return []
    boundaries = {0, len(lines)}
    if filename.lower().endswith('.py'):
        try:
            tree = ast.parse(content)
            for node in ast.walk(tree):
                if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
                    boundaries.add(node.lineno - 1)
                    boundaries.add(node.end_lineno)
        except SyntaxError:
            pass
    else:
        boundaries.update(i for i, line in enumerate(lines) if _BOUNDARY_RE.search(line.strip()))
    output = []
    ordered = sorted(boundaries)
    for start, stop in zip(ordered, ordered[1:]):
        while start < stop:
            end = min(start + MAX_LINES, stop)
            while end > start + 1 and len('\n'.join(lines[start:end])) > MAX_CHARS:
                end -= 1
            text = '\n'.join(lines[start:end]).strip()[:MAX_CHARS]
            if text:
                digest = hashlib.sha256(f'{filename}:{start}:{end}:{text}'.encode()).hexdigest()
                output.append({'id': digest, 'content': text, 'filename': filename,
                               'start_line': start + 1, 'end_line': end})
            start = end
    return output
