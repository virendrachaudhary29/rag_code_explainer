import ast
import uuid
import re
import os


def extract_code_chunks(file_path=None, content=None, filename=None):
    """Extract code chunks from a file path or raw content string."""
    if file_path:
        with open(file_path, 'r', encoding='utf-8') as f:
            source = f.read()
        filename = filename or os.path.basename(file_path)
        ext = os.path.splitext(file_path)[1].lower()
    elif content is not None and filename:
        source = content
        ext = os.path.splitext(filename)[1].lower()
    else:
        raise ValueError("Provide file_path or (content, filename)")

    if ext == '.py':
        return _parse_python(source)
    return _parse_generic(source)


def _parse_python(source):
    """Parse Python code using the AST module."""
    try:
        tree = ast.parse(source)
    except SyntaxError:
        return _chunk_by_lines(source)

    chunks = []
    for node in ast.walk(tree):
        if isinstance(node, (ast.FunctionDef, ast.ClassDef, ast.AsyncFunctionDef)):
            start_line = node.lineno - 1
            end_line = getattr(node, 'end_lineno', None)
            if end_line is None:
                end_line = node.body[-1].lineno

            chunk_lines = source.splitlines()[start_line:end_line]
            chunk_text = "\n".join(chunk_lines).strip()
            if chunk_text:
                chunks.append({"id": str(uuid.uuid4()), "content": chunk_text})

    return chunks if chunks else _chunk_by_lines(source)


_BOUNDARY_RE = re.compile(
    r'(?:export\s+)?(?:async\s+)?function\s+\w+'
    r'|(?:const|let|var)\s+\w+\s*=\s*(?:async\s+)?\('
    r'|class\s+\w+'
    r'|def\s+\w+\s*\('
    r'|(?:public|private|protected)\s+.*\w+\s*\('
    r'|func\s+\w+'
    r'|(?:pub\s+)?fn\s+\w+'
)


def _parse_generic(source):
    """Parse any language using regex boundary detection."""
    lines = source.splitlines()
    boundaries = [i for i, line in enumerate(lines) if _BOUNDARY_RE.search(line)]

    if not boundaries:
        return _chunk_by_lines(source)

    chunks = []
    for idx, start in enumerate(boundaries):
        end = boundaries[idx + 1] if idx + 1 < len(boundaries) else len(lines)
        chunk_text = "\n".join(lines[start:end]).strip()
        if chunk_text and len(chunk_text) > 20:
            chunks.append({"id": str(uuid.uuid4()), "content": chunk_text})
    return chunks


def _chunk_by_lines(source, chunk_size=50):
    """Fallback: chunk code by fixed line count."""
    lines = source.splitlines()
    chunks = []
    for i in range(0, len(lines), chunk_size):
        chunk_text = "\n".join(lines[i:i + chunk_size]).strip()
        if chunk_text:
            chunks.append({"id": str(uuid.uuid4()), "content": chunk_text})
    return chunks
