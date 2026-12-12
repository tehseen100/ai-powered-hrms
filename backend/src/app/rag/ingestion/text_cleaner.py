import re
import unicodedata


def clean_text(text: str) -> str:
    """
    Normalize extracted document text.

    Preserves paragraph boundaries while removing unnecessary
    whitespace and non-printable characters.
    """
    if not text:
        return ""

    # Normalize Unicode characters.
    text = unicodedata.normalize("NFKC", text)

    # Normalize line endings.
    text = text.replace("\r\n", "\n").replace("\r", "\n")

    # Remove non-printable characters while preserving newlines.
    text = "".join(
        character for character in text if character.isprintable() or character == "\n"
    )

    # Normalize horizontal whitespace.
    text = re.sub(r"[^\S\n]+", " ", text)

    # Remove whitespace at the beginning and end of lines.
    lines = [line.strip() for line in text.split("\n")]
    text = "\n".join(lines)

    # Limit excessive blank lines to one empty line.
    text = re.sub(r"\n{3,}", "\n\n", text)

    return text.strip()
