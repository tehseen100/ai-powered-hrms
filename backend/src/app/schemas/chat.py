from datetime import date

from pydantic import BaseModel, ConfigDict, Field


class ChatRequest(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True,
    )

    question: str = Field(
        min_length=1,
        max_length=1000,
        description="Employee's HR question.",
    )


class ChatSource(BaseModel):
    source_id: str
    document_id: str
    title: str
    source_filename: str
    version: str
    approval_status: str | None
    effective_date: date | None
    chunk_index: int
    cosine_distance: float
    excerpt: str


class ChatResponse(BaseModel):
    answer: str
    sources: list[ChatSource]
    retrieved_chunks: int
