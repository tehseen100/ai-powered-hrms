import asyncio
import selectors
from dataclasses import dataclass
from pathlib import Path

from sqlalchemy import delete, select

from app.core.config import settings
from app.db.session import AsyncSessionLocal
from app.models.document_chunk import DocumentChunk
from app.models.knowledge_document import KnowledgeDocument
from app.rag.ingestion.chunker import TextChunk, chunk_text
from app.rag.ingestion.document_loader import load_document
from app.rag.ingestion.metadata_extractor import (
    DocumentMetadata,
    extract_metadata,
)
from app.rag.ingestion.text_cleaner import clean_text
from app.rag.services.embedding_service import embed_texts

PROJECT_ROOT = Path(__file__).resolve().parents[4]

KNOWLEDGE_BASE_DIR = PROJECT_ROOT / "docs" / "knowledge_base"

SUPPORTED_EXTENSIONS = {".docx", ".pdf"}


@dataclass
class PreparedDocument:
    metadata: DocumentMetadata
    chunks: list[TextChunk]
    embeddings: list[list[float]]


def prepare_documents() -> list[PreparedDocument]:
    """Extract, clean, and chunk all supported HR documents."""

    if not KNOWLEDGE_BASE_DIR.is_dir():
        raise FileNotFoundError(
            f"Knowledge base directory not found: {KNOWLEDGE_BASE_DIR}"
        )

    files = sorted(
        path
        for path in KNOWLEDGE_BASE_DIR.iterdir()
        if path.is_file() and path.suffix.lower() in SUPPORTED_EXTENSIONS
    )

    if not files:
        raise FileNotFoundError(f"No supported documents found in {KNOWLEDGE_BASE_DIR}")

    prepared_documents: list[PreparedDocument] = []

    for file_path in files:
        extracted = load_document(file_path)

        metadata_result = extract_metadata(
            extracted.text,
            file_path,
        )

        metadata = metadata_result.metadata

        if not metadata_result.metadata_table_found:
            raise ValueError(f"Document-control metadata not found: {file_path.name}")

        if not metadata.document_id or not metadata.version:
            raise ValueError(f"Document ID or version is missing: {file_path.name}")

        cleaned_text = clean_text(metadata_result.content_text)

        chunks = chunk_text(
            cleaned_text,
            max_chars=2000,
            overlap_chars=300,
        )

        if not chunks:
            raise ValueError(f"No chunks generated for {file_path.name}")

        prepared_documents.append(
            PreparedDocument(
                metadata=metadata,
                chunks=chunks,
                embeddings=[],
            )
        )

        print(f"Prepared: {file_path.name} ({len(chunks)} chunks)")

    return prepared_documents


async def ingest_documents() -> None:
    """Generate embeddings and save HR documents and chunks to Neon."""

    if settings.db_provider != "neon":
        raise RuntimeError(
            "This ingestion script requires DB_PROVIDER=neon. Check your .env file."
        )

    documents = prepare_documents()

    # Generate all embeddings locally through Ollama.
    all_chunk_texts = [
        chunk.content for document in documents for chunk in document.chunks
    ]

    print(f"\nGenerating embeddings for {len(all_chunk_texts)} chunks...")

    all_embeddings = await embed_texts(all_chunk_texts)

    if len(all_embeddings) != len(all_chunk_texts):
        raise RuntimeError("Embedding count does not match chunk count.")

    # Attach embeddings to their respective documents.
    position = 0

    for document in documents:
        chunk_count = len(document.chunks)

        document.embeddings = all_embeddings[position : position + chunk_count]

        position += chunk_count

    documents_written = 0
    chunks_written = 0

    # Save everything inside one database transaction.
    async with AsyncSessionLocal() as session, session.begin():
        for document in documents:
            metadata = document.metadata

            existing = await session.scalar(
                select(KnowledgeDocument).where(
                    KnowledgeDocument.document_id == metadata.document_id,
                    KnowledgeDocument.version == metadata.version,
                )
            )

            hash_owner = await session.scalar(
                select(KnowledgeDocument).where(
                    KnowledgeDocument.file_hash == metadata.file_hash
                )
            )

            if hash_owner is not None and (
                existing is None or hash_owner.id != existing.id
            ):
                raise ValueError(
                    f"Duplicate file content registered under "
                    f"another document identity: "
                    f"{metadata.source_filename}"
                )

            if existing is None:
                existing = KnowledgeDocument(
                    document_id=metadata.document_id,
                    title=metadata.title,
                    organization=metadata.organization,
                    source_filename=metadata.source_filename,
                    file_hash=metadata.file_hash,
                    version=metadata.version,
                    effective_date=metadata.effective_date,
                    review_date=metadata.review_date,
                    owner=metadata.owner,
                    approval_status=metadata.approval_status,
                    ingestion_status="processing",
                )

                session.add(existing)
                await session.flush()

            else:
                existing.title = metadata.title
                existing.organization = metadata.organization
                existing.source_filename = metadata.source_filename
                existing.file_hash = metadata.file_hash
                existing.effective_date = metadata.effective_date
                existing.review_date = metadata.review_date
                existing.owner = metadata.owner
                existing.approval_status = metadata.approval_status
                existing.ingestion_status = "processing"
                existing.ingestion_error = None

                # Replace old chunks when re-ingesting a document.
                await session.execute(
                    delete(DocumentChunk).where(
                        DocumentChunk.knowledge_document_id == existing.id
                    )
                )

            chunk_records = []

            for chunk, embedding in zip(
                document.chunks,
                document.embeddings,
                strict=True,
            ):
                chunk_records.append(
                    DocumentChunk(
                        knowledge_document_id=existing.id,
                        chunk_index=chunk.chunk_index,
                        content=chunk.content,
                        embedding=embedding,
                        embedding_model=settings.ollama_embedding_model,
                        chunk_metadata={
                            "document_id": metadata.document_id,
                            "title": metadata.title,
                            "version": metadata.version,
                            "source_filename": metadata.source_filename,
                            "approval_status": metadata.approval_status,
                            "effective_date": (
                                metadata.effective_date.isoformat()
                                if metadata.effective_date
                                else None
                            ),
                            "chunk_index": chunk.chunk_index,
                        },
                    )
                )

            session.add_all(chunk_records)

            existing.ingestion_status = "completed"
            existing.ingestion_error = None

            documents_written += 1
            chunks_written += len(chunk_records)

    # Reaching this point means the database transaction committed.
    print("\nINGESTION COMPLETED SUCCESSFULLY")
    print(f"Documents processed: {documents_written}")
    print(f"Chunks stored: {chunks_written}")
    print("Embedding dimensions: 768")
    print(f"Embedding model: {settings.ollama_embedding_model}")


if __name__ == "__main__":
    asyncio.run(
        ingest_documents(),
        loop_factory=lambda: asyncio.SelectorEventLoop(selectors.SelectSelector()),
    )
