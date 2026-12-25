"""Scoped vector search. Chroma for local use, bounded relational storage for hosted demos."""
import hashlib
import math
from functools import lru_cache

from django.conf import settings
from django.db import transaction
from explainer_app.models import CodeChunk


def _key(scope):
    version = settings.EMBEDDING_PROVIDER + ':' + (
        settings.GEMINI_EMBEDDING_MODEL if settings.EMBEDDING_PROVIDER == 'gemini'
        else settings.LOCAL_EMBEDDING_MODEL
    )
    return 'cl_' + hashlib.sha256(f'{scope}:{version}'.encode()).hexdigest()[:40]


@lru_cache(maxsize=1)
def _local_model():
    from sentence_transformers import SentenceTransformer
    return SentenceTransformer(settings.LOCAL_EMBEDDING_MODEL)


@lru_cache(maxsize=1)
def _chroma_client():
    import chromadb
    return chromadb.PersistentClient(path=str(settings.CHROMA_PATH))


def embed_texts(texts, query=False):
    if settings.EMBEDDING_PROVIDER == 'gemini':
        from google.genai import types
        from .gemini_client import _client
        result = _client().models.embed_content(
            model=settings.GEMINI_EMBEDDING_MODEL,
            contents=texts,
            config=types.EmbedContentConfig(output_dimensionality=768),
        )
        return [list(item.values) for item in result.embeddings]
    return _local_model().encode(texts, normalize_embeddings=True).tolist()


def _cosine(a, b):
    if len(a) != len(b):
        return -1.0
    norm = math.sqrt(sum(v*v for v in a) * sum(v*v for v in b))
    return sum(x*y for x, y in zip(a,b)) / norm if norm else -1.0


def store_code_chunks(chunks, scope):
    if not chunks:
        return 0
    key = _key(scope)
    # Compute the embeddings before replacing the prior index.
    vectors = []
    for start in range(0, len(chunks), 32):
        vectors.extend(embed_texts([x['content'] for x in chunks[start:start+32]]))
    if len(vectors) != len(chunks):
        raise RuntimeError("Embedding service returned an incomplete index.")
    if settings.VECTOR_BACKEND == 'database':
        with transaction.atomic():
            CodeChunk.objects.filter(scope=key).delete()
            CodeChunk.objects.bulk_create([
                CodeChunk(scope=key, filename=c['filename'], content=c['content'],
                          start_line=c['start_line'], end_line=c['end_line'], embedding=e)
                for c, e in zip(chunks, vectors)
            ])
    else:
        client = _chroma_client()
        collection = client.get_or_create_collection(name=key, metadata={'hnsw:space':'cosine'})
        old_ids = collection.get(include=[])['ids']
        new_ids = [c['id'] for c in chunks]
        collection.upsert(ids=new_ids, documents=[c['content'] for c in chunks], embeddings=vectors,
                          metadatas=[{'filename':c['filename'], 'start_line':c['start_line'], 'end_line':c['end_line']} for c in chunks])
        stale = list(set(old_ids) - set(new_ids))
        if stale:
            collection.delete(ids=stale)
    return len(chunks)


def retrieve_relevant_chunks(question, scope, top_k=5):
    key = _key(scope)
    query = embed_texts([question], query=True)[0]
    if settings.VECTOR_BACKEND == 'database':
        candidates = list(CodeChunk.objects.filter(scope=key))
        ranked = sorted(candidates, key=lambda c: _cosine(query,c.embedding), reverse=True)[:top_k]
        return [{'content':c.content,'filename':c.filename,'start_line':c.start_line,'end_line':c.end_line} for c in ranked]
    collection = _chroma_client().get_or_create_collection(name=key, metadata={'hnsw:space':'cosine'})
    count = collection.count()
    if not count:
        return []
    result = collection.query(query_embeddings=[query], n_results=min(top_k,count), include=['documents','metadatas'])
    return [{'content':doc, **meta} for doc,meta in zip(result['documents'][0],result['metadatas'][0])]


def delete_scope(scope):
    key = _key(scope)
    if settings.VECTOR_BACKEND == 'database':
        CodeChunk.objects.filter(scope=key).delete()
    else:
        client = _chroma_client()
        try:
            client.delete_collection(key)
        except Exception:
            pass
