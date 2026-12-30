from typing import List, Dict, Any, Tuple
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import re

class RAGService:
    @staticmethod
    def chunk_text(text: str, chunk_size: int = 600, overlap: int = 120) -> List[str]:
        cleaned = re.sub(r'\s+', ' ', text).strip()
        if not cleaned:
            return []
        
        chunks = []
        start = 0
        text_len = len(cleaned)

        while start < text_len:
            end = min(start + chunk_size, text_len)
            
            # If not at end, try to break at last period or space
            if end < text_len:
                last_period = cleaned.rfind('. ', start, end)
                if last_period != -1 and last_period > start + (chunk_size // 2):
                    end = last_period + 1
                else:
                    last_space = cleaned.rfind(' ', start, end)
                    if last_space != -1 and last_space > start + (chunk_size // 2):
                        end = last_space

            chunk = cleaned[start:end].strip()
            if chunk:
                chunks.append(chunk)

            if end >= text_len:
                break
            start = max(start + 1, end - overlap)

        return chunks

    @staticmethod
    def search_chunks(query: str, chunks: List[str], top_k: int = 3) -> List[Dict[str, Any]]:
        if not chunks or not query.strip():
            return []

        corpus = [query] + chunks
        try:
            vectorizer = TfidfVectorizer(stop_words='english')
            tfidf_matrix = vectorizer.fit_transform(corpus)
            
            # Compute cosine similarity of query (row 0) with all chunks (rows 1..N)
            similarities = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:]).flatten()
            
            ranked_indices = similarities.argsort()[::-1]
            results = []

            for idx in ranked_indices[:top_k]:
                score = float(similarities[idx])
                if score > 0.01:  # Relevant match
                    results.append({
                        "chunk_index": int(idx),
                        "content": chunks[idx],
                        "score": round(score, 3)
                    })
            
            # If no keyword overlap found, return first few chunks as context
            if not results:
                for idx in range(min(top_k, len(chunks))):
                    results.append({
                        "chunk_index": idx,
                        "content": chunks[idx],
                        "score": 0.1
                    })

            return results
        except Exception:
            return [
                {"chunk_index": i, "content": chunks[i], "score": 0.2}
                for i in range(min(top_k, len(chunks)))
            ]

rag_service = RAGService()

