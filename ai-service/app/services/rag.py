from pathlib import Path
import re
KB_DIR = Path(__file__).resolve().parents[2] / 'knowledge_base'

def _tokens(text: str) -> set[str]:
    return {x for x in re.findall(r'[a-zA-Z0-9]+', text.lower()) if len(x) > 2}

def retrieve(query: str, top_k: int = 4) -> list[dict]:
    chunks = []
    for path in KB_DIR.rglob('*'):
        if path.suffix.lower() not in {'.md', '.txt'}:
            continue
        try:
            content = path.read_text(encoding='utf-8')
        except OSError:
            continue
        paragraphs = [p.strip() for p in re.split(r'\n\s*\n', content) if p.strip()]
        for index, paragraph in enumerate(paragraphs):
            chunks.append({'source': path.name, 'chunk': index + 1, 'text': paragraph[:1800]})
    query_terms = _tokens(query)
    scored = []
    for chunk in chunks:
        terms = _tokens(chunk['text'])
        overlap = len(query_terms & terms)
        if overlap:
            scored.append((overlap / max(1, len(query_terms)), chunk))
    scored.sort(key=lambda item: item[0], reverse=True)
    return [item[1] for item in scored[:top_k]]


def retrieve_from_company_documents(query: str, documents: list[dict], top_k: int = 4) -> list[dict]:
    """Retrieve only the policy text provided by the authenticated company tenant."""
    query_terms = _tokens(query)
    scored = []
    for document in documents:
        title = str(document.get('title') or 'Company policy')
        content = str(document.get('content') or '')
        paragraphs = [p.strip() for p in re.split(r'\n\s*\n', content) if p.strip()]
        for index, paragraph in enumerate(paragraphs):
            chunk = {'source': title, 'chunk': index + 1, 'text': paragraph[:1800]}
            terms = _tokens(f"{title} {paragraph}")
            overlap = len(query_terms & terms)
            if overlap:
                scored.append((overlap / max(1, len(query_terms)), chunk))
    scored.sort(key=lambda item: item[0], reverse=True)
    return [item[1] for item in scored[:top_k]]
