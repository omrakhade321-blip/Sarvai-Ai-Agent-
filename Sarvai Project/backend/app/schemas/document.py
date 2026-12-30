from typing import Optional, Dict, Any, List
from datetime import datetime
from pydantic import BaseModel

class DocumentOut(BaseModel):
    id: int
    filename: str
    file_type: str
    file_size: int
    summary: Optional[str]
    doc_metadata: Optional[Dict[str, Any]] = None
    created_at: datetime

    class Config:
        from_attributes = True

class DocumentQueryRequest(BaseModel):
    document_id: int
    query: str

class DocumentChunkMatch(BaseModel):
    chunk_index: int
    content: str
    score: float

class DocumentQueryResponse(BaseModel):
    document_id: int
    query: str
    answer: str
    relevant_chunks: List[DocumentChunkMatch]

