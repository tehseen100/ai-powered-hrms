import asyncio
import selectors
import textwrap

from app.core.config import settings
from app.db.session import AsyncSessionLocal
from app.rag.services.retrieval_service import (
    retrieve_relevant_chunks,
)

TEST_QUESTIONS = [
    "How do employees request annual leave?",
    "Who approves leave requests?",
    "What should a new employee do during their first week?",
    "How should employees report unexpected absence?",
]


async def main() -> None:
    if settings.db_provider != "neon":
        raise RuntimeError("Retrieval testing requires DB_PROVIDER=neon.")

    async with AsyncSessionLocal() as session:
        for question in TEST_QUESTIONS:
            print("\n" + "=" * 75)
            print(f"QUESTION: {question}")
            print("=" * 75)

            chunks = await retrieve_relevant_chunks(
                db=session,
                question=question,
                top_k=3,
            )

            if not chunks:
                print("No relevant document chunks found.")
                continue

            for rank, chunk in enumerate(chunks, start=1):
                print(f"\nResult #{rank}")
                print(f"Document: {chunk.title}")
                print(f"Document ID: {chunk.document_id}")
                print(f"Chunk index: {chunk.chunk_index}")
                print(f"Distance: {chunk.cosine_distance:.4f}")
                print(f"Approval status: {chunk.approval_status}")

                preview = textwrap.shorten(
                    chunk.content.replace("\n", " "),
                    width=450,
                    placeholder="...",
                )

                print(f"Content: {preview}")


if __name__ == "__main__":
    asyncio.run(
        main(),
        loop_factory=lambda: asyncio.SelectorEventLoop(selectors.SelectSelector()),
    )
