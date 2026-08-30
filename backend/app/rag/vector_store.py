import os
import math
from typing import List, Dict, Any, Optional
from app.config import settings
from app.rag.embeddings import EmbeddingService

class VectorStore:
    def __init__(self):
        self.embedding_service = EmbeddingService()
        self.chroma_client = None
        self.collection = None
        self._fallback_store: List[Dict[str, Any]] = []

        self._init_chroma()

    def _init_chroma(self):
        """Initialize ChromaDB with persistence."""
        try:
            import chromadb
            os.makedirs(settings.CHROMA_PERSIST_DIR, exist_ok=True)
            self.chroma_client = chromadb.PersistentClient(path=settings.CHROMA_PERSIST_DIR)
            self.collection = self.chroma_client.get_or_create_collection(
                name=settings.COLLECTION_NAME,
                metadata={"description": "CampusAI College Knowledge Base"}
            )
            print(f"[OK] ChromaDB initialized successfully at {settings.CHROMA_PERSIST_DIR}")
        except Exception as e:
            print(f"Notice: ChromaDB persistence initialization notice ({e}). Using robust in-memory vector storage.")
            self.chroma_client = None
            self.collection = None

    def add_chunks(self, chunks: List[Dict[str, Any]]) -> List[str]:
        """
        Embed and store document chunks in the vector database.
        Each chunk is a dict: { document_id, document_title, category, page_number, chunk_index, content }
        """
        if not chunks:
            return []

        texts = [c["content"] for c in chunks]
        embeddings = self.embedding_service.get_embeddings(texts)
        ids = [f"{c['document_id']}_{c['chunk_index']}" for c in chunks]
        metadatas = [
            {
                "document_id": str(c["document_id"]),
                "document_title": str(c["document_title"]),
                "category": str(c.get("category", "General")),
                "page_number": int(c.get("page_number", 1)),
                "chunk_index": int(c.get("chunk_index", 0))
            }
            for c in chunks
        ]

        if self.collection is not None:
            try:
                self.collection.upsert(
                    ids=ids,
                    embeddings=embeddings,
                    documents=texts,
                    metadatas=metadatas
                )
                return ids
            except Exception as e:
                print(f"Error adding to ChromaDB: {e}. Storing in fallback vector store.")

        # Fallback in-memory storage
        for i, chunk in enumerate(chunks):
            self._fallback_store.append({
                "id": ids[i],
                "document_id": chunk["document_id"],
                "document_title": chunk["document_title"],
                "category": chunk.get("category", "General"),
                "page_number": chunk.get("page_number", 1),
                "chunk_index": chunk.get("chunk_index", 0),
                "content": chunk["content"],
                "embedding": embeddings[i]
            })

        return ids

    def search(self, query: str, top_k: int = None) -> List[Dict[str, Any]]:
        """
        Perform semantic similarity search on the knowledge base.
        Returns top matching chunks with metadata and similarity scores.
        """
        top_k = top_k or settings.TOP_K_RESULTS
        if not query.strip():
            return []

        query_embedding = self.embedding_service.get_query_embedding(query)

        if self.collection is not None:
            try:
                count = self.collection.count()
                if count == 0:
                    return []

                results = self.collection.query(
                    query_embeddings=[query_embedding],
                    n_results=min(top_k, count),
                    include=["documents", "metadatas", "distances"]
                )

                matched = []
                if results and results.get("ids") and results["ids"][0]:
                    for i in range(len(results["ids"][0])):
                        meta = results["metadatas"][0][i]
                        doc = results["documents"][0][i]
                        distance = results["distances"][0][i] if "distances" in results else 0.5
                        similarity = max(0.0, 1.0 - (distance / 2.0))

                        matched.append({
                            "id": results["ids"][0][i],
                            "document_id": meta.get("document_id"),
                            "document_title": meta.get("document_title"),
                            "category": meta.get("category", "General"),
                            "page_number": meta.get("page_number", 1),
                            "chunk_index": meta.get("chunk_index", 0),
                            "content": doc,
                            "similarity": round(float(similarity), 4)
                        })
                return matched
            except Exception as e:
                print(f"Error querying ChromaDB: {e}. Querying fallback store.")

        # In-memory cosine similarity search
        if not self._fallback_store:
            return []

        scored = []
        for item in self._fallback_store:
            sim = self._cosine_similarity(query_embedding, item["embedding"])
            scored.append({
                "id": item["id"],
                "document_id": item["document_id"],
                "document_title": item["document_title"],
                "category": item["category"],
                "page_number": item["page_number"],
                "chunk_index": item["chunk_index"],
                "content": item["content"],
                "similarity": round(sim, 4)
            })

        scored.sort(key=lambda x: x["similarity"], reverse=True)
        return scored[:top_k]

    def delete_document_chunks(self, document_id: str) -> bool:
        """Remove all chunks associated with a document_id."""
        if self.collection is not None:
            try:
                self.collection.delete(where={"document_id": str(document_id)})
            except Exception as e:
                print(f"Error deleting from ChromaDB: {e}")

        self._fallback_store = [c for c in self._fallback_store if str(c.get("document_id")) != str(document_id)]
        return True

    def get_stats(self) -> Dict[str, Any]:
        """Return total chunks and storage health."""
        if self.collection is not None:
            try:
                count = self.collection.count()
                return {"total_chunks": count, "engine": "ChromaDB (Persistent)"}
            except Exception:
                pass
        return {"total_chunks": len(self._fallback_store), "engine": "In-Memory Vector Store"}

    def _cosine_similarity(self, vec_a: List[float], vec_b: List[float]) -> float:
        if not vec_a or not vec_b or len(vec_a) != len(vec_b):
            return 0.0
        dot = sum(a * b for a, b in zip(vec_a, vec_b))
        norm_a = math.sqrt(sum(a * a for a in vec_a))
        norm_b = math.sqrt(sum(b * b for b in vec_b))
        if norm_a == 0 or norm_b == 0:
            return 0.0
        return dot / (norm_a * norm_b)

# Global singleton
vector_store = VectorStore()
