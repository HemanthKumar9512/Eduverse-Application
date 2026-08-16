import json
import logging
from vector_store import campus_rag_store
from services.llm_service import LLMService
from database import RagDocument

logger = logging.getLogger("CampusAgent")


class CampusAgent:
    """
    Layer 10: NLP Campus Intelligence
    Persistent RAG engine over user-uploaded university documents (persisted in SQLite with dense embeddings).
    """

    @staticmethod
    def ingest_document(title: str, category: str, content: str, user_id=None, source: str = "manual", db_session=None) -> dict:
        """Chunk, embed and persist a document into the campus RAG store."""
        if not content.strip():
            return {"status": "error", "message": "Document content is empty."}

        chunk_size = 450
        chunks = [content[i:i + chunk_size] for i in range(0, len(content), chunk_size)] or [content]
        campus_rag_store.embedder.update_idf(chunks)
        embeddings = campus_rag_store.embedder.encode(chunks)

        docs_added = []
        if db_session is not None:
            for idx, (chunk, vec) in enumerate(zip(chunks, embeddings)):
                row = RagDocument(
                    user_id=user_id,
                    title=title,
                    category=category,
                    chunk_index=idx,
                    content=chunk,
                    embedding_json=json.dumps(vec.tolist()),
                    source=source,
                )
                db_session.add(row)
                docs_added.append({
                    "id": f"rag-{title}-{idx}",
                    "text": chunk,
                    "metadata": {"title": title, "category": category, "chunk": idx},
                    "embedding": vec.tolist(),
                })
            db_session.commit()
        else:
            for idx, (chunk, vec) in enumerate(zip(chunks, embeddings)):
                docs_added.append({
                    "id": f"rag-{title}-{idx}",
                    "text": chunk,
                    "metadata": {"title": title, "category": category, "chunk": idx},
                    "embedding": vec.tolist(),
                })

        # Hydrate in-memory store
        campus_rag_store.add_documents_with_embeddings(docs_added)

        return {
            "status": "success",
            "message": f"'{title}' indexed into the persistent Campus RAG store.",
            "chunks_indexed": len(chunks),
            "document_id": f"doc-{title}",
        }

    @staticmethod
    def query_campus(user_query: str, top_k: int = 4) -> dict:
        results = campus_rag_store.similarity_search(user_query, top_k=top_k, min_score=0.08)

        context_str = ""
        sources = []
        if results:
            context_str = "\n\n".join([
                f"[Document: {r['metadata']['title']} | Category: {r['metadata'].get('category', 'General')}]\n{r['text']}"
                for r in results
            ])
            sources = list(dict.fromkeys([r["metadata"]["title"] for r in results]))

        if not context_str:
            answer = (
                "I could not find a matching university document in the campus RAG index yet. "
                "Upload the relevant circular, syllabus, or notice using the document ingestion panel "
                "and I will answer with full grounding."
            )
            return {
                "query": user_query,
                "answer": answer,
                "sources": ["No matching document found - upload one to index it"],
                "verification": "Persistent RAG Index (no match)",
            }

        prompt = (
            "Answer the student's question using ONLY the official university documents below. "
            "If the documents do not contain the answer, say so clearly and suggest which document to upload.\n\n"
            f"DOCUMENT CONTEXT:\n{context_str}\n\nSTUDENT QUESTION: {user_query}"
        )
        answer = LLMService.generate_text(
            prompt,
            system_instruction="You are EduVerse Campus AI Assistant. Be precise, cite the document names, and stay strictly grounded in the provided context.",
        )

        return {
            "query": user_query,
            "answer": answer,
            "sources": sources,
            "verification": f"Grounded in {len(results)} persistent RAG chunks",
        }
