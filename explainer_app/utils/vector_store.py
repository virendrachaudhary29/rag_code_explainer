# explainer_app/utils/vector_store.py
import chromadb
from chromadb.config import Settings
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("all-MiniLM-L6-v2")
client = chromadb.PersistentClient(path="./chroma_db")

collection = client.get_or_create_collection(name="code_chunks")

def embed_text(text):
    return model.encode(text).tolist()

def store_code_chunks(chunks):
    for chunk in chunks:
        embedding = embed_text(chunk['content'])
        collection.add(
            documents=[chunk['content']],
            metadatas=[{"filename": chunk['filename']}],
            ids=[chunk['id']],
            embeddings=[embedding]
        )

# ✅ Only return chunks relevant to BOTH the question and the filename
def retrieve_relevant_chunks(question, filename=None, top_k=5):
    """Retrieve top-k relevant chunks for a question.

    If `filename` is provided (truthy), filter results by the filename metadata.
    If not provided, search across all files.
    """
    embedding = embed_text(question)

    query_kwargs = dict(
        query_embeddings=[embedding],
        n_results=top_k,
        include=["documents", "metadatas"]
    )

    # Only apply the metadata filter when filename is provided
    if filename:
        query_kwargs["where"] = {"filename": filename}
    else:
        print("please provide chunks.")
    

    results = collection.query(**query_kwargs)

    chunks = [doc for doc in results["documents"][0]]

    return "\n\n".join(chunks)


