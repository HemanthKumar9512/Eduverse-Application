import json
import logging
import numpy as np
from typing import List, Dict, Any

logger = logging.getLogger("VectorStore")

try:
    from sentence_transformers import SentenceTransformer
    HAS_SBERT = True
except ImportError:
    HAS_SBERT = False

try:
    from sklearn.feature_extraction.text import HashingVectorizer
    HAS_SKLEARN = True
except ImportError:
    HAS_SKLEARN = False


class EmbeddingModel:
    """Dense semantic encoder with automatic fixed-dimension TF-IDF fallback.

    TF-IDF mode uses a stateless hashing vectorizer with a fixed feature
    dimension so stored and query vectors can never fall out of alignment
    (a growing-vocabulary TfidfVectorizer produced mismatched lengths).
    """
    _instance = None
    TFIDF_DIM = 512

    def __init__(self):
        self.model = None
        self.model_name = None
        self._idf = np.ones(self.TFIDF_DIM)
        self._hash = HashingVectorizer(
            n_features=self.TFIDF_DIM,
            alternate_sign=False,
            norm=None,
        ) if HAS_SKLEARN else None

        if HAS_SBERT:
            try:
                self.model_name = "all-MiniLM-L6-v2"
                self.model = SentenceTransformer(self.model_name)
                logger.info("Loaded dense embedding model: all-MiniLM-L6-v2 (384-dim)")
            except Exception as e:
                logger.warning(f"Failed to load sentence-transformers: {str(e)[:150]}")
                self.model = None
        if self.model is None:
            logger.warning("Running in TF-IDF vector mode (fixed %d-dim hashing space)." % self.TFIDF_DIM)

    @staticmethod
    def get():
        if EmbeddingModel._instance is None:
            EmbeddingModel._instance = EmbeddingModel()
        return EmbeddingModel._instance

    def update_idf(self, texts: List[str]):
        """Refresh smoothed IDF weights over the current corpus (fixed-dim, stateless hashing)."""
        if self._hash is None or not texts:
            return
        try:
            freq = np.asarray(self._hash.transform(texts).sign().sum(axis=0)).ravel()
            n = len(texts)
            self._idf = 1.0 + np.log((1.0 + n) / (1.0 + freq))
        except Exception as e:
            logger.warning(f"IDF update error: {str(e)[:120]}")

    def encode(self, texts: List[str]) -> np.ndarray:
        if not texts:
            return np.zeros((0, self.TFIDF_DIM))
        if self.model is not None:
            try:
                return self.model.encode(texts, normalize_embeddings=True, show_progress_bar=False)
            except Exception as e:
                logger.warning(f"Dense encode error, falling back: {str(e)[:120]}")
        return self._tfidf_encode(texts)

    def encode_one(self, text: str) -> List[float]:
        return self.encode([text])[0].tolist()

    def _tfidf_encode(self, texts: List[str]) -> np.ndarray:
        if self._hash is None:
            return np.zeros((len(texts), self.TFIDF_DIM))
        try:
            vectors = self._hash.transform(texts).toarray() * self._idf
            norms = np.linalg.norm(vectors, axis=1, keepdims=True)
            return np.divide(vectors, norms, out=np.zeros_like(vectors), where=norms > 0)
        except Exception as e:
            logger.warning(f"TF-IDF encode error: {str(e)[:120]}")
            return np.zeros((len(texts), self.TFIDF_DIM))


class PersistentVectorStore:
    """In-memory cosine vector store over real dense embeddings."""

    def __init__(self):
        self.documents: List[Dict[str, Any]] = []

    @property
    def embedder(self) -> EmbeddingModel:
        return EmbeddingModel.get()

    def add_documents(self, docs: List[Dict[str, Any]]):
        """docs: list of {id, text, metadata} — computes embeddings."""
        if not docs:
            return
        texts = [doc["text"] for doc in docs]
        vectors = self.embedder.encode(texts)
        for doc, vec in zip(docs, vectors):
            self.documents.append({
                "id": doc["id"],
                "text": doc["text"],
                "metadata": doc.get("metadata", {}),
                "embedding": vec,
            })

    def add_documents_with_embeddings(self, docs: List[Dict[str, Any]]):
        """docs: list of {id, text, metadata, embedding(list[float])}."""
        for doc in docs:
            vec = np.asarray(doc["embedding"], dtype=np.float32)
            if vec.ndim == 0 or vec.shape[0] == 0:
                continue
            self.documents.append({
                "id": doc["id"],
                "text": doc["text"],
                "metadata": doc.get("metadata", {}),
                "embedding": vec,
            })

    def similarity_search(self, query: str, top_k: int = 3, min_score: float = 0.0) -> List[Dict[str, Any]]:
        if not self.documents or not query.strip():
            return []
        q_vec = self.embedder.encode([query])[0]
        if q_vec is None or np.linalg.norm(q_vec) == 0:
            return []

        scores = []
        for doc in self.documents:
            vec = doc["embedding"]
            if vec is None:
                continue
            sim = float(np.dot(q_vec, vec) / max(np.linalg.norm(q_vec) * np.linalg.norm(vec), 1e-9))
            scores.append(sim)

        order = np.argsort(scores)[::-1][:top_k]
        results = []
        for idx in order:
            if scores[idx] >= min_score:
                doc = {
                    "id": self.documents[idx]["id"],
                    "text": self.documents[idx]["text"],
                    "metadata": self.documents[idx]["metadata"],
                    "similarity_score": round(float(scores[idx]), 4),
                }
                results.append(doc)
        return results

    def compute_similarity(self, text1: str, text2: str) -> float:
        if not text1.strip() or not text2.strip():
            return 0.0
        vecs = self.embedder.encode([text1, text2])
        return float(np.dot(vecs[0], vecs[1]))

    def clear(self):
        self.documents = []

    def count(self) -> int:
        return len(self.documents)


# Global persistent stores
campus_rag_store = PersistentVectorStore()
paper_rag_store = PersistentVectorStore()


DEFAULT_DOCUMENTS = [
    {
        "title": "Semester Registration Notice",
        "category": "Academic",
        "content": (
            "EduVerse University Semester Exam Registration opens on October 15th, 2026. "
            "Students must complete payment by November 5th, 2026 to avoid late fees. "
            "Registration is mandatory for all continuing students before appearing for examinations."
        ),
    },
    {
        "title": "Annual AI & Hackathon Symposium 2026",
        "category": "Events",
        "content": (
            "Annual AI & Hackathon Symposium 2026 will take place in Auditorium B on November 20th. "
            "Submissions close on November 10th. Cash prize pool of 5,000 EduGems and $2,000 for the "
            "winning team. Registration is open to all departments."
        ),
    },
    {
        "title": "UG Research Grants",
        "category": "Research",
        "content": (
            "Research Grant Applications for Undergraduate AI students are now open. "
            "Grants up to $5,000 per team. An advisor signature is required. Priority is given to "
            "projects involving NLP, Computer Vision, and Robotics."
        ),
    },
    {
        "title": "Campus Placement Drive 2026",
        "category": "Careers",
        "content": (
            "Campus Placement Drive 2026 starts with top tech companies including OpenAI, Google, "
            "DeepMind, Microsoft, and NVIDIA beginning December 1st. Resume shortlisting and aptitude "
            "tests happen during the final week of November."
        ),
    },
]


def seed_default_documents(db=None):
    """Persist default campus docs into the RAG DB if empty, then hydrate the in-memory store."""
    from database import RagDocument, SessionLocal
    session = db or SessionLocal()
    try:
        existing = session.query(RagDocument).count()
        if existing == 0:
            campus_rag_store.embedder.update_idf([d["content"] for d in DEFAULT_DOCUMENTS])
            for i, doc in enumerate(DEFAULT_DOCUMENTS):
                vec = campus_rag_store.embedder.encode_one(doc["content"])
                chunk = RagDocument(
                    user_id=None,
                    title=doc["title"],
                    category=doc["category"],
                    chunk_index=0,
                    content=doc["content"],
                    embedding_json=json.dumps(vec),
                    source="seed",
                )
                session.add(chunk)
            session.commit()

        # Hydrate in-memory index from persistent DB (re-embed for a stable feature space)
        campus_rag_store.clear()
        rows = session.query(RagDocument).order_by(RagDocument.id.asc()).all()
        docs = [{
            "id": f"rag-{row.id}",
            "text": row.content,
            "metadata": {"title": row.title, "category": row.category, "chunk": row.chunk_index},
        } for row in rows]
        if docs:
            campus_rag_store.embedder.update_idf([d["text"] for d in docs])
        campus_rag_store.add_documents(docs)
        logger.info(f"Campus RAG store hydrated with {len(docs)} chunks from persistent DB.")
    finally:
        if db is None:
            session.close()
