import re
from dataclasses import dataclass


@dataclass(frozen=True, slots=True)
class TextChunk:
    chunk_index: int
    content: str
    char_count: int


def split_long_paragraph(
    paragraph: str,
    max_chars: int,
) -> list[str]:
    """Split a long paragraph using sentence and word boundaries."""
    sentences = re.split(r"(?<=[.!?])\s+", paragraph)

    pieces: list[str] = []
    current = ""

    for sentence in sentences:
        sentence = sentence.strip()

        if not sentence:
            continue

        if len(sentence) <= max_chars:
            candidate = f"{current} {sentence}".strip()

            if len(candidate) <= max_chars:
                current = candidate
            else:
                if current:
                    pieces.append(current)

                current = sentence

            continue

        # Handle sentences longer than the maximum chunk size.
        if current:
            pieces.append(current)
            current = ""

        for word in sentence.split():
            if len(word) > max_chars:
                if current:
                    pieces.append(current)
                    current = ""

                for start in range(0, len(word), max_chars):
                    pieces.append(word[start : start + max_chars])

                continue

            candidate = f"{current} {word}".strip()

            if len(candidate) <= max_chars:
                current = candidate
            else:
                if current:
                    pieces.append(current)

                current = word

    if current:
        pieces.append(current)

    return pieces


def split_into_units(
    text: str,
    max_chars: int,
) -> list[str]:
    """Divide text into paragraph-sized or sentence-sized units."""
    paragraphs = re.split(r"\n\s*\n", text)

    units: list[str] = []

    for paragraph in paragraphs:
        paragraph = paragraph.strip()

        if not paragraph:
            continue

        if len(paragraph) <= max_chars:
            units.append(paragraph)
        else:
            units.extend(split_long_paragraph(paragraph, max_chars))

    return units


def get_overlap(
    units: list[str],
    overlap_chars: int,
) -> list[str]:
    """Preserve trailing context from the previous chunk."""
    if overlap_chars <= 0 or not units:
        return []

    selected: list[str] = []
    total_chars = 0

    for unit in reversed(units):
        additional_chars = len(unit)

        if selected:
            additional_chars += 2

        if total_chars + additional_chars > overlap_chars:
            break

        selected.append(unit)
        total_chars += additional_chars

    if selected:
        return list(reversed(selected))

    # If the last unit is larger than the overlap,
    # retain a trailing fragment starting at a word boundary.
    tail = units[-1][-overlap_chars:]

    if " " in tail:
        tail = tail.split(" ", 1)[1]

    return [tail] if tail else []


def chunk_text(
    text: str,
    max_chars: int = 2000,
    overlap_chars: int = 300,
) -> list[TextChunk]:
    """
    Divide cleaned text into overlapping chunks.

    Paragraph boundaries are preferred. Long paragraphs are
    split at sentence and word boundaries.
    """
    if max_chars <= 0:
        raise ValueError("max_chars must be greater than zero")

    if overlap_chars < 0 or overlap_chars >= max_chars:
        raise ValueError(
            "overlap_chars must be non-negative and smaller than max_chars"
        )

    if not text.strip():
        return []

    units = split_into_units(text, max_chars)

    chunks: list[TextChunk] = []
    current: list[str] = []

    for unit in units:
        candidate = "\n\n".join(current + [unit])

        if current and len(candidate) > max_chars:
            content = "\n\n".join(current)

            chunks.append(
                TextChunk(
                    chunk_index=len(chunks),
                    content=content,
                    char_count=len(content),
                )
            )

            current = get_overlap(current, overlap_chars)

            candidate = "\n\n".join(current + [unit])

            if len(candidate) > max_chars:
                current = []

        current.append(unit)

    if current:
        content = "\n\n".join(current)

        chunks.append(
            TextChunk(
                chunk_index=len(chunks),
                content=content,
                char_count=len(content),
            )
        )

    return chunks
