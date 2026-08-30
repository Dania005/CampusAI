import math
import hashlib
import re
from typing import List
from app.config import settings

class EmbeddingService:
    def __init__(self):
        self.provider = settings.AI_PROVIDER.lower()
        self._gemini_client = None
        self._openai_client = None

        if self.provider == "gemini" and settings.GEMINI_API_KEY:
            try:
                import google.generativeai as genai
                genai.configure(api_key=settings.GEMINI_API_KEY)
                self._gemini_client = genai
            except Exception as e:
                print(f"Warning: Failed to initialize Gemini API: {e}. Falling back to deterministic embeddings.")
                self.provider = "mock"

        elif self.provider == "openai" and settings.OPENAI_API_KEY:
            try:
                from openai import OpenAI
                self._openai_client = OpenAI(api_key=settings.OPENAI_API_KEY)
            except Exception as e:
                print(f"Warning: Failed to initialize OpenAI API: {e}. Falling back to deterministic embeddings.")
                self.provider = "mock"

    def get_embeddings(self, texts: List[str]) -> List[List[float]]:
        """Generate numerical embedding vectors for a list of texts."""
        if not texts:
            return []

        if self.provider == "gemini" and self._gemini_client:
            try:
                vectors = []
                for text in texts:
                    res = self._gemini_client.embed_content(
                        model=settings.GEMINI_EMBED_MODEL,
                        content=text,
                        task_type="retrieval_document"
                    )
                    vectors.append(res["embedding"])
                return vectors
            except Exception as e:
                print(f"Gemini embedding error: {e}. Using deterministic fallback.")
                return [self._generate_deterministic_vector(t) for t in texts]

        elif self.provider == "openai" and self._openai_client:
            try:
                response = self._openai_client.embeddings.create(
                    model=settings.OPENAI_EMBED_MODEL,
                    input=texts
                )
                return [item.embedding for item in response.data]
            except Exception as e:
                print(f"OpenAI embedding error: {e}. Using deterministic fallback.")
                return [self._generate_deterministic_vector(t) for t in texts]

        return [self._generate_deterministic_vector(t) for t in texts]

    def get_query_embedding(self, query: str) -> List[float]:
        """Generate embedding vector for a single query text."""
        if self.provider == "gemini" and self._gemini_client:
            try:
                res = self._gemini_client.embed_content(
                    model=settings.GEMINI_EMBED_MODEL,
                    content=query,
                    task_type="retrieval_query"
                )
                return res["embedding"]
            except Exception as e:
                print(f"Gemini query embedding error: {e}")
                return self._generate_deterministic_vector(query)

        elif self.provider == "openai" and self._openai_client:
            try:
                response = self._openai_client.embeddings.create(
                    model=settings.OPENAI_EMBED_MODEL,
                    input=[query]
                )
                return response.data[0].embedding
            except Exception as e:
                print(f"OpenAI query embedding error: {e}")
                return self._generate_deterministic_vector(query)

        return self._generate_deterministic_vector(query)

    def _generate_deterministic_vector(self, text: str, dimensions: int = 256) -> List[float]:
        """
        Creates a normalized dense vector with token feature hashing and subword n-grams.
        """
        vector = [0.0] * dimensions
        words = [w for w in re.findall(r'\b[a-zA-Z0-9_\-]{2,}\b', text.lower())]

        if not words:
            return vector

        stop_words = {"the", "and", "for", "with", "from", "that", "this", "are", "can", "was", "will", "what", "when", "where", "how", "who", "which"}

        for word in words:
            if word in stop_words:
                continue

            # Primary token hash
            h1 = int(hashlib.sha256(word.encode('utf-8')).hexdigest()[:8], 16)
            idx1 = h1 % dimensions
            # Weight longer, rarer keywords higher
            weight = 2.0 + math.log(len(word) + 1)
            vector[idx1] += weight

            # Secondary token hash to reduce collisions
            h2 = int(hashlib.md5((word + "_salt").encode('utf-8')).hexdigest()[:8], 16)
            idx2 = h2 % dimensions
            vector[idx2] += (weight * 0.5)

            # Character n-grams for typo & stem tolerance
            if len(word) >= 4:
                for i in range(len(word) - 3):
                    ngram = word[i:i+4]
                    h_ng = int(hashlib.md5(ngram.encode('utf-8')).hexdigest()[:8], 16)
                    vector[h_ng % dimensions] += 0.8

        # Normalize to unit vector
        norm = math.sqrt(sum(x * x for x in vector))
        if norm > 0:
            vector = [x / norm for x in vector]

        return vector
