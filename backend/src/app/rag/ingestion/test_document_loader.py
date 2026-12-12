from pathlib import Path

from app.rag.ingestion.document_loader import load_document

KNOWLEDGE_BASE = Path(__file__).resolve().parents[5] / "docs" / "knowledge_base"


def main() -> None:
    documents = sorted(KNOWLEDGE_BASE.glob("*.docx"))

    if not documents:
        print("No DOCX documents found.")
        return

    for file_path in documents:
        document = load_document(file_path)

        print("=" * 70)
        print(f"Filename: {document.filename}")
        print(f"File type: {document.file_type}")
        print(f"Extracted characters: {len(document.text)}")
        print("\nFirst 500 characters:")
        print(document.text[:500])
        print()


if __name__ == "__main__":
    main()
