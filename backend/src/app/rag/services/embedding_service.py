from math import isfinite

import httpx

from app.core.config import settings

VECTOR_DIMENSIONS = 768


class EmbeddingServiceError(RuntimeError):
    """Raised when local embedding generation fails."""


async def embed_texts(texts: list[str]) -> list[list[float]]:
    """
    Generate embeddings through Ollama's /api/embed endpoint.

    Processes input in batches and validates the output dimensions
    and numerical values.
    """
    if not texts:
        return []

    if any(not isinstance(text, str) or not text.strip() for text in texts):
        raise ValueError("Embedding inputs must be non-empty strings.")

    batch_size = settings.ollama_embedding_batch_size

    if batch_size < 1:
        raise ValueError("Embedding batch size must be positive.")

    base_url = settings.ollama_base_url.rstrip("/")
    all_embeddings: list[list[float]] = []

    async with httpx.AsyncClient(timeout=settings.ollama_timeout_seconds) as client:
        for start in range(0, len(texts), batch_size):
            batch = texts[start : start + batch_size]

            try:
                response = await client.post(
                    f"{base_url}/api/embed",
                    json={
                        "model": settings.ollama_embedding_model,
                        "input": batch,
                    },
                )
                response.raise_for_status()
                result = response.json()

            except (httpx.HTTPError, ValueError) as exc:
                raise EmbeddingServiceError(
                    f"Ollama embedding request failed: {exc}"
                ) from exc

            if not isinstance(result, dict):
                raise EmbeddingServiceError(
                    "Ollama returned an invalid embeddings response."
                )

            embeddings = result.get("embeddings")

            if not isinstance(embeddings, list):
                raise EmbeddingServiceError(
                    "Ollama returned an invalid embeddings response."
                )

            if len(embeddings) != len(batch):
                raise EmbeddingServiceError(
                    "Ollama returned a different number of embeddings than requested."
                )

            for embedding in embeddings:
                if not isinstance(embedding, list):
                    raise EmbeddingServiceError("An embedding has an invalid format.")

                try:
                    vector = [float(value) for value in embedding]
                except (TypeError, ValueError) as exc:
                    raise EmbeddingServiceError(
                        "An embedding contains invalid values."
                    ) from exc

                if len(vector) != VECTOR_DIMENSIONS:
                    raise EmbeddingServiceError(
                        f"Expected {VECTOR_DIMENSIONS} dimensions, "
                        f"received {len(vector)}."
                    )

                if not all(isfinite(value) for value in vector):
                    raise EmbeddingServiceError(
                        "An embedding contains non-finite values."
                    )

                all_embeddings.append(vector)

    return all_embeddings
