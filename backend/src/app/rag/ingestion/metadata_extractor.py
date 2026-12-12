import re
from dataclasses import dataclass
from datetime import date
from hashlib import sha256
from pathlib import Path

CONTROL_TABLE_PATTERN = re.compile(
    r"(?ms)^\[Table\s+\d+\]\s*\n"
    r"(?P<table>.*?)"
    r"(?=^\[Table\s+\d+\]\s*$|\Z)"
)

FIELD_ALIASES = {
    "document id": "document_id",
    "version": "version",
    "effective date": "effective_date",
    "review date": "review_date",
    "document owner": "owner",
    "approval status": "approval_status",
}


@dataclass(frozen=True, slots=True)
class DocumentMetadata:
    organization: str | None
    title: str
    document_id: str | None
    version: str | None
    effective_date: date | None
    review_date: date | None
    owner: str | None
    approval_status: str | None
    source_filename: str
    file_hash: str


@dataclass(frozen=True, slots=True)
class MetadataExtractionResult:
    metadata: DocumentMetadata
    content_text: str
    metadata_table_found: bool


def parse_date(value: str | None) -> date | None:
    """Extract an ISO date from a metadata value."""
    if not value:
        return None

    match = re.search(r"\b\d{4}-\d{2}-\d{2}\b", value)

    if not match:
        return None

    try:
        return date.fromisoformat(match.group())
    except ValueError:
        return None


def extract_metadata(
    text: str,
    file_path: str | Path,
) -> MetadataExtractionResult:
    """
    Extract document-control metadata and separate its table
    from the text intended for semantic retrieval.
    """
    path = Path(file_path)

    metadata_values: dict[str, str] = {}
    metadata_span: tuple[int, int] | None = None

    for match in CONTROL_TABLE_PATTERN.finditer(text):
        table_text = match.group("table")
        table_values: dict[str, str] = {}

        for line in table_text.splitlines():
            if "|" not in line:
                continue

            label, value = line.split("|", maxsplit=1)

            normalized_label = re.sub(
                r"[^a-z]+",
                " ",
                label.strip().casefold(),
            ).strip()

            field_name = FIELD_ALIASES.get(normalized_label)

            if field_name:
                table_values[field_name] = value.strip()

        # Identify a document-control table rather than
        # accidentally removing an ordinary HR information table.
        if (
            "document_id" in table_values
            and "approval_status" in table_values
            and len(table_values) >= 4
        ):
            metadata_values = table_values
            metadata_span = (match.start(), match.end())
            break

    content_text = text
    metadata_table_found = metadata_span is not None

    if metadata_span is not None:
        start, end = metadata_span
        content_text = text[:start] + text[end:]

    content_lines = [line.strip() for line in content_text.splitlines() if line.strip()]

    organization = content_lines[0] if content_lines else None

    title = content_lines[1] if len(content_lines) > 1 else path.stem

    file_hash = sha256(path.read_bytes()).hexdigest()

    metadata = DocumentMetadata(
        organization=organization,
        title=title,
        document_id=metadata_values.get("document_id"),
        version=metadata_values.get("version"),
        effective_date=parse_date(metadata_values.get("effective_date")),
        review_date=parse_date(metadata_values.get("review_date")),
        owner=metadata_values.get("owner"),
        approval_status=metadata_values.get("approval_status"),
        source_filename=path.name,
        file_hash=file_hash,
    )

    return MetadataExtractionResult(
        metadata=metadata,
        content_text=content_text.strip(),
        metadata_table_found=metadata_table_found,
    )
