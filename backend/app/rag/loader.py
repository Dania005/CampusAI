import os
import re
from typing import List, Dict, Any
from pypdf import PdfReader

class DocumentLoader:
    @staticmethod
    def clean_text(text: str) -> str:
        """Clean and normalize extracted text."""
        if not text:
            return ""
        # Replace multiple newlines with double newline
        text = re.sub(r'\r\n', '\n', text)
        text = re.sub(r'\n{3,}', '\n\n', text)
        # Normalize whitespace
        text = re.sub(r'[ \t]+', ' ', text)
        # Strip trailing/leading spaces on lines
        lines = [line.strip() for line in text.split('\n')]
        return '\n'.join(lines).strip()

    @classmethod
    def load_file(cls, file_path: str) -> List[Dict[str, Any]]:
        """
        Load text from supported file types (PDF, TXT, MD).
        Returns a list of dicts: [{"page_number": int, "text": str}]
        """
        if not os.path.exists(file_path):
            raise FileNotFoundError(f"File not found: {file_path}")

        ext = os.path.splitext(file_path)[1].lower()

        if ext == ".pdf":
            return cls._load_pdf(file_path)
        elif ext in [".txt", ".md"]:
            return cls._load_text(file_path)
        else:
            raise ValueError(f"Unsupported file format: {ext}. Supported formats: .pdf, .txt, .md")

    @classmethod
    def _load_pdf(cls, file_path: str) -> List[Dict[str, Any]]:
        pages = []
        try:
            reader = PdfReader(file_path)
            for page_idx, page in enumerate(reader.pages):
                page_text = page.extract_text() or ""
                cleaned = cls.clean_text(page_text)
                if cleaned:
                    pages.append({
                        "page_number": page_idx + 1,
                        "text": cleaned
                    })
        except Exception as e:
            raise RuntimeError(f"Error reading PDF file '{file_path}': {str(e)}")

        if not pages:
            # Empty PDF or unextractable text
            pages.append({
                "page_number": 1,
                "text": "No extractable text found in this PDF document."
            })
        return pages

    @classmethod
    def _load_text(cls, file_path: str) -> List[Dict[str, Any]]:
        try:
            with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
                content = f.read()
            cleaned = cls.clean_text(content)
            # For plain text files, if it contains '--- PAGE X ---' or similar page delimiters, split them
            page_splits = re.split(r'\n--- PAGE (\d+) ---\n', cleaned)
            if len(page_splits) > 1:
                pages = []
                # First part might be before Page 1
                if page_splits[0].strip():
                    pages.append({"page_number": 1, "text": page_splits[0].strip()})
                for i in range(1, len(page_splits), 2):
                    page_num = int(page_splits[i])
                    page_text = page_splits[i + 1].strip() if i + 1 < len(page_splits) else ""
                    if page_text:
                        pages.append({"page_number": page_num, "text": page_text})
                return pages
            else:
                return [{"page_number": 1, "text": cleaned}]
        except Exception as e:
            raise RuntimeError(f"Error reading text file '{file_path}': {str(e)}")
