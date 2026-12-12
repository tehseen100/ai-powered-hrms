from dataclasses import dataclass
from pathlib import Path

from docx import Document as DocxDocument
from pypdf import PdfReader

SUPPORTED_EXTENSIONS = {".docx", ".pdf"}


@dataclass
class ExtractedDocument:
    filename: str
    file_type: str
    text: str


def extract_docx(path: Path) -> str:
    """Extract paragraphs and tables from a DOCX document."""
    document = DocxDocument(str(path))
    sections: list[str] = []

    for paragraph in document.paragraphs:
        content = paragraph.text.strip()

        if content:
            sections.append(content)

    for table_index, table in enumerate(document.tables, start=1):
        sections.append(f"[Table {table_index}]")

        for row in table.rows:
            cells = [cell.text.strip().replace("\n", " ") for cell in row.cells]

            if any(cells):
                sections.append(" | ".join(cells))

    return "\n\n".join(sections)


def extract_pdf(path: Path) -> str:
    """Extract text from a text-based PDF document."""
    reader = PdfReader(path)
    pages: list[str] = []

    for page_number, page in enumerate(reader.pages, start=1):
        content = page.extract_text() or ""

        if content.strip():
            pages.append(f"[Page {page_number}]\n{content.strip()}")

    return "\n\n".join(pages)


def load_document(file_path: str | Path) -> ExtractedDocument:
    """Load a supported document and extract its text."""
    path = Path(file_path)

    if not path.exists():
        raise FileNotFoundError(f"Document not found: {path}")

    if not path.is_file():
        raise ValueError(f"Expected a file, received: {path}")

    extension = path.suffix.lower()

    if extension not in SUPPORTED_EXTENSIONS:
        raise ValueError(
            f"Unsupported file type: {extension}. "
            f"Supported types: {', '.join(sorted(SUPPORTED_EXTENSIONS))}"
        )

    if extension == ".docx":
        extracted_text = extract_docx(path)
    else:
        extracted_text = extract_pdf(path)

    if not extracted_text.strip():
        raise ValueError(f"No extractable text found in document: {path.name}")

    return ExtractedDocument(
        filename=path.name,
        file_type=extension.lstrip("."),
        text=extracted_text,
    )
