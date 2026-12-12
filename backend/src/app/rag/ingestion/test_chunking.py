from pathlib import Path

from app.rag.ingestion.chunker import chunk_text
from app.rag.ingestion.document_loader import load_document
from app.rag.ingestion.metadata_extractor import extract_metadata
from app.rag.ingestion.text_cleaner import clean_text

KNOWLEDGE_BASE = Path(__file__).resolve().parents[5] / "docs" / "knowledge_base"

MAX_CHARS = 2000
OVERLAP_CHARS = 300


def main() -> None:
    documents = sorted(KNOWLEDGE_BASE.glob("*.docx"))

    if not documents:
        raise FileNotFoundError(f"No DOCX documents found in {KNOWLEDGE_BASE}")

    total_chunks = 0

    for file_path in documents:
        extracted = load_document(file_path)

        metadata_result = extract_metadata(
            extracted.text,
            file_path,
        )

        metadata = metadata_result.metadata

        # Validate required sample document metadata.
        assert metadata.document_id, "Missing document ID"
        assert metadata.version, "Missing document version"
        assert metadata.effective_date, "Missing effective date"
        assert metadata.review_date, "Missing review date"
        assert metadata.owner, "Missing document owner"
        assert metadata.approval_status, "Missing approval status"
        assert metadata_result.metadata_table_found

        # Clean and chunk only the knowledge content.
        cleaned_text = clean_text(metadata_result.content_text)

        assert metadata.document_id not in cleaned_text

        chunks = chunk_text(
            cleaned_text,
            max_chars=MAX_CHARS,
            overlap_chars=OVERLAP_CHARS,
        )

        if not chunks:
            raise ValueError(f"No chunks generated for {file_path.name}")

        assert all(chunk.char_count <= MAX_CHARS for chunk in chunks)

        print("=" * 70)
        print(f"Filename: {metadata.source_filename}")
        print(f"Title: {metadata.title}")
        print(f"Document ID: {metadata.document_id}")
        print(f"Version: {metadata.version}")
        print(f"Effective date: {metadata.effective_date}")
        print(f"Review date: {metadata.review_date}")
        print(f"Owner: {metadata.owner}")
        print(f"Approval status: {metadata.approval_status}")
        print(f"SHA-256: {metadata.file_hash[:16]}...")
        print(
            "Document-control table separated:",
            metadata_result.metadata_table_found,
        )
        print(f"Knowledge text characters: {len(cleaned_text)}")
        print(f"Generated chunks: {len(chunks)}")

        for chunk in chunks:
            print(f"Chunk {chunk.chunk_index}: {chunk.char_count} characters")

        total_chunks += len(chunks)

    print("\n" + "=" * 70)
    print("METADATA EXTRACTION AND CHUNKING COMPLETED")
    print(f"Documents processed: {len(documents)}")
    print(f"Total chunks generated: {total_chunks}")


if __name__ == "__main__":
    main()
