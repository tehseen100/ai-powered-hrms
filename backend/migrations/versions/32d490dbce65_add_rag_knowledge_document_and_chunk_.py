"""add RAG knowledge document and chunk tables

Revision ID: 32d490dbce65
Revises: 09cd22acbbb6
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from pgvector.sqlalchemy import VECTOR
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = "32d490dbce65"
down_revision: str | Sequence[str] | None = "09cd22acbbb6"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Create RAG knowledge document and chunk tables."""

    # Ensure pgvector is available before creating vector columns.
    op.execute("CREATE EXTENSION IF NOT EXISTS vector")

    op.create_table(
        "knowledge_documents",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("document_id", sa.String(length=100), nullable=False),
        sa.Column("title", sa.String(length=255), nullable=False),
        sa.Column("organization", sa.String(length=150), nullable=True),
        sa.Column("source_filename", sa.String(length=255), nullable=False),
        sa.Column("file_hash", sa.String(length=64), nullable=False),
        sa.Column("version", sa.String(length=50), nullable=False),
        sa.Column("effective_date", sa.Date(), nullable=True),
        sa.Column("review_date", sa.Date(), nullable=True),
        sa.Column("owner", sa.String(length=150), nullable=True),
        sa.Column("approval_status", sa.String(length=100), nullable=True),
        sa.Column(
            "ingestion_status",
            sa.String(length=30),
            server_default="pending",
            nullable=False,
        ),
        sa.Column("ingestion_error", sa.Text(), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint(
            "document_id",
            "version",
            name="uq_knowledge_documents_document_version",
        ),
        sa.UniqueConstraint("file_hash"),
    )

    op.create_index(
        "ix_knowledge_documents_approval_status",
        "knowledge_documents",
        ["approval_status"],
        unique=False,
    )

    op.create_index(
        "ix_knowledge_documents_ingestion_status",
        "knowledge_documents",
        ["ingestion_status"],
        unique=False,
    )

    op.create_table(
        "document_chunks",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("knowledge_document_id", sa.Uuid(), nullable=False),
        sa.Column("chunk_index", sa.Integer(), nullable=False),
        sa.Column("content", sa.Text(), nullable=False),
        sa.Column("embedding", VECTOR(768), nullable=True),
        sa.Column("embedding_model", sa.String(length=100), nullable=True),
        sa.Column(
            "metadata",
            postgresql.JSONB(astext_type=sa.Text()),
            nullable=False,
        ),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.CheckConstraint(
            "chunk_index >= 0",
            name="ck_document_chunks_nonnegative_index",
        ),
        sa.ForeignKeyConstraint(
            ["knowledge_document_id"],
            ["knowledge_documents.id"],
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint(
            "knowledge_document_id",
            "chunk_index",
            name="uq_document_chunks_document_index",
        ),
    )

    op.create_index(
        "ix_document_chunks_knowledge_document_id",
        "document_chunks",
        ["knowledge_document_id"],
        unique=False,
    )


def downgrade() -> None:
    """Remove RAG knowledge document and chunk tables."""

    op.drop_index(
        "ix_document_chunks_knowledge_document_id",
        table_name="document_chunks",
    )
    op.drop_table("document_chunks")

    op.drop_index(
        "ix_knowledge_documents_ingestion_status",
        table_name="knowledge_documents",
    )
    op.drop_index(
        "ix_knowledge_documents_approval_status",
        table_name="knowledge_documents",
    )
    op.drop_table("knowledge_documents")

    # Do not drop the vector extension.
    # Other tables or applications may depend on it.
