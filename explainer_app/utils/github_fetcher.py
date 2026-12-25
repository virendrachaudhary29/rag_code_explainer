"""Bounded, public-only GitHub repository access."""
import os
import re
from urllib.parse import quote, urlsplit

import requests

GITHUB_API_BASE = "https://api.github.com"
RAW_CONTENT_BASE = "https://raw.githubusercontent.com"
MAX_FILE_BYTES = 128_000
MAX_TREE_ITEMS = 3000
_COMPONENT = re.compile(r"^[A-Za-z0-9_.-]{1,100}$")
CODE_EXTENSIONS = {
    '.py', '.js', '.jsx', '.ts', '.tsx', '.java', '.cpp', '.c', '.h',
    '.hpp', '.cs', '.go', '.rs', '.rb', '.php', '.swift', '.kt', '.scala',
    '.vue', '.svelte', '.html', '.css', '.scss', '.sql', '.sh', '.bash',
    '.yaml', '.yml', '.toml', '.md',
}
_EXCLUDE = {'node_modules', 'vendor', 'dist', 'build', '.git', '__pycache__', '.venv', 'venv'}


def parse_github_url(url):
    parsed = urlsplit(url.strip())
    if (parsed.scheme != 'https' or parsed.hostname != 'github.com'
            or parsed.netloc != 'github.com' or parsed.query or parsed.fragment):
        raise ValueError("Enter a public HTTPS GitHub repository URL, such as https://github.com/owner/repo.")
    parts = parsed.path.strip('/').split('/')
    if len(parts) != 2:
        raise ValueError("Enter a repository URL, not a file or branch URL.")
    owner, repo = parts
    repo = repo.removesuffix('.git')
    if not all(_COMPONENT.fullmatch(x) and x not in {'.', '..'} for x in (owner, repo)):
        raise ValueError("Invalid repository name.")
    return owner.lower(), repo.lower()


def _segments(owner, repo):
    if not all(isinstance(x, str) and _COMPONENT.fullmatch(x) and x not in {'.', '..'} for x in (owner, repo)):
        raise ValueError("Invalid repository name.")


def _get_json(url):
    response = requests.get(url, timeout=(5, 15), headers={'Accept': 'application/vnd.github+json'}, allow_redirects=False)
    if response.status_code != 200:
        raise ValueError("GitHub could not load this public repository. Check the URL or try again later.")
    return response.json()


def fetch_repo_tree(owner, repo, branch=None):
    _segments(owner, repo)
    if branch is None:
        metadata = _get_json(f"{GITHUB_API_BASE}/repos/{owner}/{repo}")
        if metadata.get('private') is not False:
            raise ValueError("Only public repositories are supported.")
        branch = metadata.get('default_branch')
    if not isinstance(branch, str) or not branch or len(branch) > 100:
        raise ValueError("Repository branch is unavailable.")
    data = _get_json(f"{GITHUB_API_BASE}/repos/{owner}/{repo}/git/trees/{quote(branch, safe='')}?recursive=1")
    tree = []
    for item in data.get('tree', []):
        path = item.get('path', '')
        if item.get('type') not in {'blob', 'tree'} or not safe_path(path):
            continue
        if item['type'] == 'blob' and (not is_code_file(path) or item.get('size', 0) > MAX_FILE_BYTES):
            continue
        tree.append({'path': path, 'type': 'dir' if item['type'] == 'tree' else 'file', 'size': item.get('size', 0)})
        if len(tree) >= MAX_TREE_ITEMS:
            break
    return tree, branch


def safe_path(path):
    if not isinstance(path, str) or not path or len(path) > 400 or '\\' in path or any(x in path for x in ('?', '#', '%')):
        return False
    parts = path.split('/')
    return all(part and part not in {'.', '..'} and part.lower() not in _EXCLUDE and not part.startswith('.') for part in parts)


def is_code_file(path):
    if not safe_path(path):
        return False
    name = os.path.basename(path).lower()
    if any(word in name for word in ('secret', 'credential', 'password', 'private_key', 'api_key', 'token')):
        return False
    return os.path.splitext(name)[1] in CODE_EXTENSIONS or name in {'dockerfile', 'makefile'}


def fetch_file_content(owner, repo, path, branch='main'):
    _segments(owner, repo)
    if not is_code_file(path):
        raise ValueError("Only supported code and documentation files can be viewed.")
    url = f"{RAW_CONTENT_BASE}/{owner}/{repo}/{quote(branch, safe='')}/{quote(path, safe='/')}"
    with requests.get(url, timeout=(5, 15), stream=True, allow_redirects=False) as response:
        if response.status_code != 200:
            raise ValueError("Could not load the selected file.")
        chunks = bytearray()
        for part in response.iter_content(8192):
            chunks.extend(part)
            if len(chunks) > MAX_FILE_BYTES:
                raise ValueError("File exceeds the supported size limit.")
    try:
        return chunks.decode('utf-8')
    except UnicodeDecodeError as exc:
        raise ValueError("This file is not UTF-8 text.") from exc
