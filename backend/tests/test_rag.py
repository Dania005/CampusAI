import pytest
from app.rag.chunker import TextChunker
from app.rag.embeddings import EmbeddingService
from app.rag.vector_store import VectorStore
from app.rag.generator import AnswerGenerator

def test_chunker_basic():
    chunker = TextChunker(chunk_size=100, chunk_overlap=20)
    sample_text = "This is sentence one. This is sentence two. This is sentence three about university guidelines. Another paragraph about hostel rules."
    chunks = chunker.split_text(sample_text)
    assert len(chunks) >= 1
    assert all(len(c) <= 150 for c in chunks)

def test_embeddings_generation():
    embedder = EmbeddingService()
    texts = ["Admissions criteria for B.Tech", "Hostel accommodation rules"]
    vectors = embedder.get_embeddings(texts)
    assert len(vectors) == 2
    assert len(vectors[0]) > 0

def test_vector_store_and_search():
    vs = VectorStore()
    test_chunks = [
        {
            "document_id": "doc_test_adm",
            "document_title": "Admission Guidelines",
            "category": "Admissions",
            "page_number": 1,
            "chunk_index": 0,
            "content": "Candidates applying for B.Tech in CSE must have 60% aggregate in PCM."
        },
        {
            "document_id": "doc_test_hostel",
            "document_title": "Hostel Rules",
            "category": "Hostel",
            "page_number": 2,
            "chunk_index": 0,
            "content": "Hostel main gates close strictly at 9:30 PM on weekdays."
        }
    ]
    ids = vs.add_chunks(test_chunks)
    assert len(ids) == 2

    # Query 1: Admission
    results_adm = vs.search("What is the admission eligibility for B.Tech CSE PCM?", top_k=2)
    assert len(results_adm) > 0
    assert any("PCM" in r["content"] for r in results_adm)

    # Query 2: Hostel
    results_hostel = vs.search("Hostel main gates close weekdays timing 9:30 PM", top_k=2)
    assert len(results_hostel) > 0
    assert any("9:30 PM" in r["content"] for r in results_hostel)

def test_generator_unknown_handling():
    gen = AnswerGenerator()
    answer, sources, is_unknown = gen.generate_answer(
        question="What is the recipe for chocolate cake in the cafeteria?",
        retrieved_chunks=[]
    )
    assert is_unknown is True
    assert "couldn't find" in answer.lower()
