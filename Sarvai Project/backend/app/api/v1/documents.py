import os
import json
import shutil
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.config import settings
from app.api.v1.auth import get_current_user, get_current_user_optional, get_or_create_guest_user
from app.models.user import User
from app.models.document import Document, DocumentChunk
from app.schemas.document import (
    DocumentOut, DocumentQueryRequest, DocumentQueryResponse, DocumentChunkMatch
)
from app.services.document_parser import document_parser
from app.services.rag_service import rag_service
from app.services.llm_provider import get_llm_provider

router = APIRouter(prefix="/documents", tags=["Document Centre & RAG"])

@router.post("/upload", response_model=DocumentOut)
async def upload_document(
    file: UploadFile = File(...),
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db)
):
    if not current_user:
        current_user = get_or_create_guest_user(db)
    safe_filename = file.filename.replace(" ", "_")
    user_upload_dir = os.path.join(settings.UPLOAD_DIR, str(current_user.id))
    os.makedirs(user_upload_dir, exist_ok=True)
    file_path = os.path.join(user_upload_dir, safe_filename)

    # Save to disk
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    file_size = os.path.getsize(file_path)
    file_ext = os.path.splitext(safe_filename)[1].lower().replace(".", "")

    # Parse file contents
    extracted_text, metadata, summary = document_parser.parse_file(file_path, safe_filename)

    # Save document record
    doc_record = Document(
        user_id=current_user.id,
        filename=safe_filename,
        file_type=file_ext,
        file_size=file_size,
        file_path=file_path,
        summary=summary,
        doc_metadata=json.dumps(metadata)
    )
    db.add(doc_record)
    db.commit()
    db.refresh(doc_record)

    # Chunk text and store chunks for RAG
    chunks = rag_service.chunk_text(extracted_text)
    for idx, chunk_text in enumerate(chunks):
        chunk_rec = DocumentChunk(
            document_id=doc_record.id,
            chunk_index=idx,
            content=chunk_text
        )
        db.add(chunk_rec)
    db.commit()

    return DocumentOut(
        id=doc_record.id,
        filename=doc_record.filename,
        file_type=doc_record.file_type,
        file_size=doc_record.file_size,
        summary=doc_record.summary,
        doc_metadata=metadata,
        created_at=doc_record.created_at
    )


@router.get("/", response_model=List[DocumentOut])
def list_documents(
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db)
):
    if not current_user:
        current_user = get_or_create_guest_user(db)
    docs = db.query(Document).filter(
        Document.user_id == current_user.id
    ).order_by(Document.created_at.desc()).all()

    return [
        DocumentOut(
            id=d.id,
            filename=d.filename,
            file_type=d.file_type,
            file_size=d.file_size,
            summary=d.summary,
            doc_metadata=json.loads(d.doc_metadata) if d.doc_metadata else {},
            created_at=d.created_at
        )
        for d in docs
    ]


@router.get("/{doc_id}", response_model=DocumentOut)
def get_document_detail(
    doc_id: int,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db)
):
    if not current_user:
        current_user = get_or_create_guest_user(db)
    d = db.query(Document).filter(
        Document.id == doc_id,
        Document.user_id == current_user.id
    ).first()
    if not d:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")

    return DocumentOut(
        id=d.id,
        filename=d.filename,
        file_type=d.file_type,
        file_size=d.file_size,
        summary=d.summary,
        doc_metadata=json.loads(d.doc_metadata) if d.doc_metadata else {},
        created_at=d.created_at
    )


@router.post("/{doc_id}/query", response_model=DocumentQueryResponse)
async def query_document(
    doc_id: int,
    req: DocumentQueryRequest,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db)
):
    if not current_user:
        current_user = get_or_create_guest_user(db)
    d = db.query(Document).filter(
        Document.id == doc_id,
        Document.user_id == current_user.id
    ).first()
    if not d:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")

    chunks = db.query(DocumentChunk).filter(DocumentChunk.document_id == d.id).all()
    chunk_texts = [c.content for c in chunks]

    # Search top 3 relevant chunks
    matches = rag_service.search_chunks(req.query, chunk_texts, top_k=3)

    context_str = "\n\n".join([f"[Snippet {m['chunk_index']+1}]: {m['content']}" for m in matches])

    sys_prompt = (
        f"You are the SARVAI Document Assistant. Answer the citizen's query based strictly on the provided document excerpts from '{d.filename}'.\n"
        f"Document Excerpts:\n{context_str}\n\n"
        f"If the answer is found in the snippets, cite the snippet numbers clearly. If not mentioned in the text, politely state so."
    )

    provider = get_llm_provider()
    res = await provider.generate_response(
        system_prompt=sys_prompt,
        user_message=req.query,
        language=current_user.preferred_language or "en"
    )

    match_objs = [
        DocumentChunkMatch(
            chunk_index=m["chunk_index"],
            content=m["content"],
            score=m["score"]
        )
        for m in matches
    ]

    return DocumentQueryResponse(
        document_id=d.id,
        query=req.query,
        answer=res.get("content", ""),
        relevant_chunks=match_objs
    )


@router.delete("/{doc_id}")
def delete_document(
    doc_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    d = db.query(Document).filter(
        Document.id == doc_id,
        Document.user_id == current_user.id
    ).first()
    if not d:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")

    if os.path.exists(d.file_path):
        try:
            os.remove(d.file_path)
        except Exception:
            pass

    db.delete(d)
    db.commit()
    return {"message": "Document successfully deleted"}

