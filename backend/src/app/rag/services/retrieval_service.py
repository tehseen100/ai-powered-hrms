from dataclasses import dataclass
from datetime import date
from typing import cast

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.models.document_chunk import DocumentChunk
from app.models.knowledge_document import KnowledgeDocument
from app.rag.services.embedding_service import embed_texts

# Provisional threshold; evaluate against a larger test set later.
MAX_COSINE_DISTANCE = 0.42


@dataclass(frozen=True, slots=True)
class RetrievedChunk:
    document_id: str
    title: str
    source_filename: str
    version: str
    approval_status: str | None
    effective_date: date | None
    chunk_index: int
    content: str
    cosine_distance: float


async def retrieve_relevant_chunks(
    db: AsyncSession,
    question: str,
    top_k: int = 4,
) -> list[RetrievedChunk]:
    """
    Retrieve relevant HR document chunks using PostgreSQL
    cosine-distance similarity search and local Ollama embeddings.

    Only completed documents with embeddings from the currently
    configured embedding model are considered.
    """
    question = question.strip()

    if not question:
        raise ValueError("Question cannot be empty.")

    if not 1 <= top_k <= 10:
        raise ValueError("top_k must be between 1 and 10.")

    # Step 1: Generate the question embedding locally.
    embeddings = await embed_texts([question])

    if len(embeddings) != 1:
        raise RuntimeError("Expected exactly one query embedding.")

    query_embedding = embeddings[0]

    # Step 2: Calculate cosine distance in PostgreSQL.
    distance = DocumentChunk.embedding.cosine_distance(query_embedding)

    # Step 3: Build the semantic similarity query.
    statement = (
        select(
            DocumentChunk,
            KnowledgeDocument,
            distance.label("cosine_distance"),
        )
        .join(
            KnowledgeDocument,
            DocumentChunk.knowledge_document_id == KnowledgeDocument.id,
        )
        .where(
            KnowledgeDocument.ingestion_status == "completed",
            DocumentChunk.embedding.is_not(None),
            DocumentChunk.embedding_model == settings.ollama_embedding_model,
            distance <= MAX_COSINE_DISTANCE,
        )
        .order_by(distance.asc())
        .limit(top_k)
    )

    # Step 4: Execute the query.
    result = await db.execute(statement)

    # Step 5: Convert database records into retrieval results.
    retrieved_chunks: list[RetrievedChunk] = []

    for chunk, document, cosine_distance in result.all():
        retrieved_chunks.append(
            RetrievedChunk(
                document_id=document.document_id,
                title=document.title,
                source_filename=document.source_filename,
                version=document.version,
                approval_status=document.approval_status,
                effective_date=document.effective_date,
                chunk_index=chunk.chunk_index,
                content=chunk.content,
                cosine_distance=float(cast(float, cosine_distance)),
            )
        )

    return retrieved_chunks
