import logging

from fastapi import APIRouter, HTTPException, status

from app.core.dependencies import CurrentUser, DBSession
from app.rag.services.embedding_service import EmbeddingServiceError
from app.rag.services.generation_service import (
    GenerationServiceError,
    generate_grounded_answer,
)
from app.rag.services.retrieval_service import retrieve_relevant_chunks
from app.schemas.chat import ChatRequest, ChatResponse, ChatSource

logger = logging.getLogger(__name__)

GREETING_MESSAGES = {
    "hi",
    "hello",
    "hey",
    "hi there",
    "hello there",
    "hey there",
    "good morning",
    "good afternoon",
    "good evening",
}


def is_greeting(question: str) -> bool:
    normalized = question.strip().lower().rstrip("!.,?")
    return normalized in GREETING_MESSAGES


router = APIRouter(
    prefix="/chat",
    tags=["HR Assistant"],
)


@router.post(
    "",
    response_model=ChatResponse,
    status_code=status.HTTP_200_OK,
)
async def chat_with_hr_assistant(
    payload: ChatRequest,
    db: DBSession,
    _current_user: CurrentUser,
) -> ChatResponse:
    """
    Answer an authenticated employee's HR question using RAG.

    Retrieval and generation use local Ollama models.
    Source citations are constructed from actual database records.
    """
    # Handle simple greetings without invoking the RAG pipeline.
    if is_greeting(payload.question):
        return ChatResponse(
            answer="Hello! How can I help you with your HR-related questions today?",
            sources=[],
            retrieved_chunks=0,
        )

    try:
        # 1. Retrieve relevant HR document chunks.
        chunks = await retrieve_relevant_chunks(
            db=db,
            question=payload.question,
            top_k=3,
        )

        # 2. Release the database connection before LLM generation.
        # Retrieval is read-only, so rolling back this transaction
        # does not modify or delete any database records.
        await db.rollback()

        # 3. Generate an answer using the retrieved context.
        answer = await generate_grounded_answer(
            question=payload.question,
            chunks=chunks,
        )

    except (EmbeddingServiceError, GenerationServiceError):
        logger.exception("HR assistant service failed.")

        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="The HR assistant is temporarily unavailable.",
        ) from None

    except Exception:
        logger.exception("Unexpected HR assistant error.")

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to process your HR question.",
        ) from None

    # 4. Construct trusted source citations from database records.
    sources = [
        ChatSource(
            source_id=f"S{index}",
            document_id=chunk.document_id,
            title=chunk.title,
            source_filename=chunk.source_filename,
            version=chunk.version,
            approval_status=chunk.approval_status,
            effective_date=chunk.effective_date,
            chunk_index=chunk.chunk_index,
            cosine_distance=chunk.cosine_distance,
            excerpt=chunk.content,
        )
        for index, chunk in enumerate(chunks, start=1)
    ]

    # 5. Return the answer and its actual sources.
    return ChatResponse(
        answer=answer,
        sources=sources,
        retrieved_chunks=len(chunks),
    )
