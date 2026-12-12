import asyncio
import selectors
import textwrap

from app.core.config import settings
from app.db.session import AsyncSessionLocal
from app.rag.services.generation_service import (
    generate_grounded_answer,
)
from app.rag.services.retrieval_service import (
    retrieve_relevant_chunks,
)

TEST_QUESTIONS = [
    "How do employees request annual leave?",
    "What is the office Wi-Fi password?",
]


async def main() -> None:
    if settings.db_provider != "neon":
        raise RuntimeError("This test requires DB_PROVIDER=neon.")

    for question in TEST_QUESTIONS:
        print("\n" + "=" * 75)
        print(f"QUESTION: {question}")
        print("=" * 75)

        # Step 1: Retrieve documents using a short-lived DB session.
        async with AsyncSessionLocal() as session:
            chunks = await retrieve_relevant_chunks(
                db=session,
                question=question,
                top_k=3,
            )

        # The database session is now closed.
        # Do not hold a database connection during LLM generation.

        # Step 2: Generate the answer using local Ollama.
        answer = await generate_grounded_answer(
            question=question,
            chunks=chunks,
        )

        print("\nGENERATED ANSWER:")
        print(answer)

        # Step 3: Display actual retrieved sources.
        print("\nRETRIEVED SOURCES:")

        if not chunks:
            print("No document chunks retrieved.")

        for index, chunk in enumerate(chunks, start=1):
            print(f"\n[S{index}] {chunk.title}")
            print(f"Document ID: {chunk.document_id}")
            print(f"Chunk index: {chunk.chunk_index}")
            print(f"Cosine distance: {chunk.cosine_distance:.4f}")
            print(f"Approval: {chunk.approval_status}")

            preview = textwrap.shorten(
                " ".join(chunk.content.split()),
                width=700,
                placeholder="...",
            )

            print(f"Content: {preview}")

    print("\nRAG GENERATION TEST COMPLETED")


if __name__ == "__main__":
    asyncio.run(
        main(),
        loop_factory=lambda: asyncio.SelectorEventLoop(selectors.SelectSelector()),
    )
