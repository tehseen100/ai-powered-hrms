from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class DesignationCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    department_id: UUID


class DesignationUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=100)
    department_id: UUID | None = None


class DesignationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    department_id: UUID
    created_at: datetime
