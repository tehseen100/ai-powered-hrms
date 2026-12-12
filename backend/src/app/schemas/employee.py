from datetime import date, datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class EmployeeBase(BaseModel):
    first_name: str = Field(min_length=1, max_length=100)
    last_name: str = Field(min_length=1, max_length=100)
    email: EmailStr
    phone: str | None = Field(default=None, max_length=20)
    hire_date: date
    employment_status: str = Field(default="active", max_length=30)
    department_id: UUID
    designation_id: UUID


class EmployeeCreate(EmployeeBase):
    employee_number: str = Field(min_length=1, max_length=30)


class EmployeeUpdate(BaseModel):
    first_name: str | None = Field(default=None, min_length=1, max_length=100)
    last_name: str | None = Field(default=None, min_length=1, max_length=100)
    email: EmailStr | None = None
    phone: str | None = Field(default=None, max_length=20)
    hire_date: date | None = None
    employment_status: str | None = Field(default=None, max_length=30)
    department_id: UUID | None = None
    designation_id: UUID | None = None


class EmployeeResponse(EmployeeBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    employee_number: str
    created_at: datetime
    updated_at: datetime


class EmployeeSelfUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    phone: str | None = Field(default=None, max_length=20)
