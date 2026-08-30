import re
from typing import List, Dict, Any, Tuple
from app.config import settings
from app.schemas.chat import SourceItem

SYSTEM_PROMPT = """You are CampusAI, an official, helpful, and precise College Information AI Assistant.
Your job is to answer student questions accurately based ONLY on the provided college document excerpts.

Strict Rules:
1. Grounding: Answer strictly using facts present in the provided Context. Do NOT make up deadlines, fees, policies, or contact details.
2. Handling Unknowns: If the provided Context does NOT contain the necessary information to answer the question, do not speculate. Explicitly state: "I couldn't find this information in the official college knowledge base. Please contact the college administration office for assistance."
3. Clarity & Tone: Be concise, friendly, and structured (use bullet points or numbered lists where helpful).
4. Directness: Answer the question directly without preamble like 'Based on the context provided...'
"""

UNKNOWN_MESSAGE = "I couldn't find this information in the official college knowledge base. Please contact the college administration office for assistance."

class AnswerGenerator:
    def __init__(self):
        self.provider = settings.AI_PROVIDER.lower()
        self._gemini_model = None
        self._openai_client = None

        if self.provider == "gemini" and settings.GEMINI_API_KEY:
            try:
                import google.generativeai as genai
                genai.configure(api_key=settings.GEMINI_API_KEY)
                self._gemini_model = genai.GenerativeModel(
                    model_name=settings.GEMINI_MODEL,
                    system_instruction=SYSTEM_PROMPT
                )
            except Exception as e:
                print(f"Warning: Failed to init Gemini model: {e}")

        elif self.provider == "openai" and settings.OPENAI_API_KEY:
            try:
                from openai import OpenAI
                self._openai_client = OpenAI(api_key=settings.OPENAI_API_KEY)
            except Exception as e:
                print(f"Warning: Failed to init OpenAI model: {e}")

    def generate_answer(
        self,
        question: str,
        retrieved_chunks: List[Dict[str, Any]]
    ) -> Tuple[str, List[SourceItem], bool]:
        """
        Generate answer from retrieved chunks.
        Returns: (answer_text, list_of_sources, is_unknown)
        """
        if not retrieved_chunks:
            return (UNKNOWN_MESSAGE, [], True)

        # Extract content words from question
        q_words = set(re.findall(r'\b[a-zA-Z]{3,}\b', question.lower()))
        stop_words = {"what", "when", "where", "which", "who", "whom", "whose", "why", "how", "the", "are", "for", "and", "can", "tell", "about", "give", "details", "please", "with", "from", "does", "have", "been"}
        q_keywords = q_words - stop_words

        # Check if any chunk contains at least one meaningful keyword from question
        all_context_text = " ".join(c["content"] for c in retrieved_chunks).lower()
        has_keyword_match = any(kw in all_context_text for kw in q_keywords) if q_keywords else True

        if q_keywords and not has_keyword_match:
            return (UNKNOWN_MESSAGE, [], True)

        # Format sources
        sources = []
        seen_sources = set()
        for chunk in retrieved_chunks:
            key = (chunk.get("document_title"), chunk.get("page_number"))
            if key not in seen_sources:
                seen_sources.add(key)
                snippet = chunk["content"][:180].replace('\n', ' ') + "..." if len(chunk["content"]) > 180 else chunk["content"]
                sources.append(SourceItem(
                    document=chunk.get("document_title", "Document"),
                    document_id=chunk.get("document_id"),
                    page=chunk.get("page_number", 1),
                    category=chunk.get("category", "General"),
                    snippet=snippet,
                    similarity=chunk.get("similarity")
                ))

        # Build context string
        context_blocks = []
        for idx, c in enumerate(retrieved_chunks):
            context_blocks.append(
                f"[Source {idx+1}: {c.get('document_title', 'Doc')} (Page {c.get('page_number', 1)})]\n{c['content']}"
            )
        context_str = "\n\n".join(context_blocks)

        prompt = f"""Context from Official College Documents:
----------------------------------------
{context_str}
----------------------------------------

Student Question: {question}

Answer the student's question clearly and accurately based on the context above. If the context does not contain the answer, say "I couldn't find this information in the official college knowledge base. Please contact the college administration office for assistance."."""

        # 1. Try Gemini
        if self.provider == "gemini" and self._gemini_model:
            try:
                response = self._gemini_model.generate_content(prompt)
                ans_text = response.text.strip()
                is_unknown = "couldn't find this information" in ans_text.lower() or "not mentioned" in ans_text.lower()
                return (ans_text, [] if is_unknown else sources, is_unknown)
            except Exception as e:
                print(f"Gemini generation error: {e}. Using smart synthesizer fallback.")

        # 2. Try OpenAI
        elif self.provider == "openai" and self._openai_client:
            try:
                response = self._openai_client.chat.completions.create(
                    model=settings.OPENAI_MODEL,
                    messages=[
                        {"role": "system", "content": SYSTEM_PROMPT},
                        {"role": "user", "content": prompt}
                    ],
                    temperature=0.2
                )
                ans_text = response.choices[0].message.content.strip()
                is_unknown = "couldn't find this information" in ans_text.lower() or "not mentioned" in ans_text.lower()
                return (ans_text, [] if is_unknown else sources, is_unknown)
            except Exception as e:
                print(f"OpenAI generation error: {e}. Using smart synthesizer fallback.")

        # 3. Smart Extractive Synthesizer (Local / Offline mode)
        answer, is_unknown = self._synthesize_local_answer(question, retrieved_chunks, q_keywords)
        return (answer, [] if is_unknown else sources, is_unknown)

    def _synthesize_local_answer(self, question: str, chunks: List[Dict[str, Any]], q_keywords: set) -> Tuple[str, bool]:
        """
        Extractive RAG response synthesizer when running offline / without an API key.
        Extracts relevant sentences and bullet points.
        """
        best_sentences = []
        for chunk in chunks:
            text = chunk["content"]
            lines = re.split(r'(?<=[.!?])\s+|\n[-*•]\s*|\n\d+\.\s*', text)
            for line in lines:
                line_clean = line.strip()
                if len(line_clean) < 15:
                    continue
                line_lower = line_clean.lower()
                score = sum(1 for token in q_keywords if token in line_lower)
                if score > 0:
                    best_sentences.append((score, line_clean, chunk.get("document_title"), chunk.get("page_number")))

        if not best_sentences:
            return (UNKNOWN_MESSAGE, True)

        # Sort by score descending and pick unique sentences
        best_sentences.sort(key=lambda x: x[0], reverse=True)
        picked = []
        seen_snippets = set()
        for score, sentence, doc, page in best_sentences:
            norm = sentence[:50].lower()
            if norm not in seen_snippets:
                seen_snippets.add(norm)
                picked.append(f"• {sentence}")
            if len(picked) >= 4:
                break

        doc_ref = best_sentences[0][2]
        page_ref = best_sentences[0][3]
        response_body = "\n\n".join(picked)

        return (f"Based on official college records (**{doc_ref}**, Page {page_ref}):\n\n{response_body}", False)
