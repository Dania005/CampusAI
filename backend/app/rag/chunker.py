from typing import List, Dict, Any
from app.config import settings

class TextChunker:
    def __init__(self, chunk_size: int = None, chunk_overlap: int = None):
        self.chunk_size = chunk_size or settings.CHUNK_SIZE
        self.chunk_overlap = chunk_overlap or settings.CHUNK_OVERLAP

    def split_text(self, text: str) -> List[str]:
        """
        Recursively split text by paragraphs, sentences, and words
        respecting chunk_size and chunk_overlap.
        """
        if not text:
            return []
        
        if len(text) <= self.chunk_size:
            return [text]

        chunks = []
        # Split by double newline first (paragraphs)
        paragraphs = text.split('\n\n')
        current_chunk = ""

        for para in paragraphs:
            para = para.strip()
            if not para:
                continue

            if len(current_chunk) + len(para) + 2 <= self.chunk_size:
                current_chunk = f"{current_chunk}\n\n{para}" if current_chunk else para
            else:
                if current_chunk:
                    chunks.append(current_chunk.strip())
                    # Keep overlap from previous chunk
                    overlap_len = min(len(current_chunk), self.chunk_overlap)
                    overlap_text = current_chunk[-overlap_len:]
                    current_chunk = overlap_text + "\n\n" + para
                else:
                    # Paragraph itself is larger than chunk_size, split by sentence or length
                    sentence_chunks = self._split_by_sentences(para)
                    chunks.extend(sentence_chunks[:-1])
                    current_chunk = sentence_chunks[-1] if sentence_chunks else ""

        if current_chunk.strip():
            chunks.append(current_chunk.strip())

        return chunks

    def _split_by_sentences(self, text: str) -> List[str]:
        """Split a long paragraph by sentence boundaries or character chunks."""
        import re
        sentences = re.split(r'(?<=[.!?]) +', text)
        chunks = []
        current = ""

        for s in sentences:
            if len(current) + len(s) + 1 <= self.chunk_size:
                current = f"{current} {s}" if current else s
            else:
                if current:
                    chunks.append(current.strip())
                    current = s
                else:
                    # Single sentence exceeds chunk size, split by character window
                    for i in range(0, len(s), self.chunk_size - self.chunk_overlap):
                        chunks.append(s[i:i + self.chunk_size])
                    current = ""

        if current.strip():
            chunks.append(current.strip())
        return chunks

    def chunk_pages(
        self,
        pages: List[Dict[str, Any]],
        document_id: str,
        document_title: str,
        category: str = "General"
    ) -> List[Dict[str, Any]]:
        """
        Convert pages into chunks annotated with rich metadata.
        Returns list of dicts with: content, page_number, chunk_index, document_id, etc.
        """
        all_chunks = []
        global_chunk_idx = 0

        for page_data in pages:
            page_num = page_data.get("page_number", 1)
            page_text = page_data.get("text", "")
            
            raw_chunks = self.split_text(page_text)
            for chunk_str in raw_chunks:
                if not chunk_str.strip():
                    continue
                all_chunks.append({
                    "document_id": document_id,
                    "document_title": document_title,
                    "category": category,
                    "page_number": page_num,
                    "chunk_index": global_chunk_idx,
                    "content": chunk_str.strip()
                })
                global_chunk_idx += 1

        return all_chunks
