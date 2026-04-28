"""Utility to fetch GitHub repository contents via the GitHub API."""
import requests
import re
import os

GITHUB_API_BASE = "https://api.github.com"
RAW_CONTENT_BASE = "https://raw.githubusercontent.com"

CODE_EXTENSIONS = {
    '.py', '.js', '.jsx', '.ts', '.tsx', '.java', '.cpp', '.c', '.h',
    '.hpp', '.cs', '.go', '.rs', '.rb', '.php', '.swift', '.kt',
    '.scala', '.vue', '.svelte', '.html', '.css', '.scss',
    '.sql', '.sh', '.bash', '.yaml', '.yml', '.json', '.xml',
    '.toml', '.md', '.dockerfile',
}


def parse_github_url(url):
    """Extract owner and repo from a GitHub URL."""
    match = re.search(r'github\.com/([^/]+)/([^/\s?#]+)', url)
    if match:
        owner = match.group(1)
        repo = match.group(2)
        if repo.endswith('.git'):
            repo = repo[:-4]
        return owner, repo
    raise ValueError(f"Invalid GitHub URL: {url}")


def fetch_repo_tree(owner, repo, branch='main'):
    """Fetch the full file tree of a GitHub repository."""
    url = f"{GITHUB_API_BASE}/repos/{owner}/{repo}/git/trees/{branch}?recursive=1"
    response = requests.get(url, timeout=30)

    if response.status_code == 404:
        url = f"{GITHUB_API_BASE}/repos/{owner}/{repo}/git/trees/master?recursive=1"
        response = requests.get(url, timeout=30)

    response.raise_for_status()
    data = response.json()

    tree = []
    for item in data.get('tree', []):
        tree.append({
            'path': item['path'],
            'type': 'dir' if item['type'] == 'tree' else 'file',
            'size': item.get('size', 0),
        })
    return tree, 'main' if 'main' in url else 'master'


def fetch_file_content(owner, repo, path, branch='main'):
    """Fetch raw file content from GitHub."""
    url = f"{RAW_CONTENT_BASE}/{owner}/{repo}/{branch}/{path}"
    response = requests.get(url, timeout=30)

    if response.status_code == 404 and branch == 'main':
        url = f"{RAW_CONTENT_BASE}/{owner}/{repo}/master/{path}"
        response = requests.get(url, timeout=30)

    response.raise_for_status()
    return response.text


def is_code_file(path):
    """Check if a file is a code file based on extension."""
    _, ext = os.path.splitext(path.lower())
    basename = os.path.basename(path).lower()
    return ext in CODE_EXTENSIONS or basename in {
        'dockerfile', 'makefile', 'gemfile', 'rakefile', 'cmakelists.txt'
    }
