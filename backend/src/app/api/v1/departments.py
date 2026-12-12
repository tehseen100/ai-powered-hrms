from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from app.core.dependencies import DBSession, require_roles
from app.core.roles import UserRole
from app.models.department import Department
from app.models.user import User
from app.schemas.department import (
    DepartmentCreate,
    DepartmentResponse,
    DepartmentUpdate,
)

router = APIRouter(prefix="/departments", tags=["Departments"])

Skip = Annotated[int, Query(ge=0)]
Limit = Annotated[int, Query(ge=1, le=100)]

AdminAccess = Annotated[
    User,
    Depends(require_roles(UserRole.ADMIN)),
]

DepartmentReadAccess = Annotated[
    User,
    Depends(
        require_roles(
            UserRole.ADMIN,
            UserRole.HR_MANAGER,
            UserRole.EMPLOYEE,
        )
    ),
]


@router.post(
    "",
    response_model=DepartmentResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_department(
    department_data: DepartmentCreate,
    db: DBSession,
    current_user: AdminAccess,
):
    department = Department(**department_data.model_dump())
    db.add(department)

    try:
        await db.commit()
        await db.refresh(department)
    except IntegrityError:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A department with this name already exists.",
        )

    return department


@router.get("", response_model=list[DepartmentResponse])
async def list_departments(
    db: DBSession,
    current_user: DepartmentReadAccess,
    skip: Skip = 0,
    limit: Limit = 20,
):
    statement = select(Department).order_by(Department.name).offset(skip).limit(limit)

    result = await db.execute(statement)
    return result.scalars().all()


@router.get("/{department_id}", response_model=DepartmentResponse)
async def get_department(
    department_id: UUID,
    db: DBSession,
    current_user: DepartmentReadAccess,
):
    department = await db.get(Department, department_id)

    if department is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Department not found.",
        )

    return department


@router.patch("/{department_id}", response_model=DepartmentResponse)
async def update_department(
    department_id: UUID,
    department_data: DepartmentUpdate,
    db: DBSession,
    current_user: AdminAccess,
):
    department = await db.get(Department, department_id)

    if department is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Department not found.",
        )

    updates = department_data.model_dump(exclude_unset=True)

    if not updates:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No update data provided.",
        )

    if "name" in updates and updates["name"] is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Department name cannot be null.",
        )

    if "is_active" in updates and updates["is_active"] is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="is_active cannot be null.",
        )

    for field, value in updates.items():
        setattr(department, field, value)

    try:
        await db.commit()
        await db.refresh(department)
    except IntegrityError:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A department with this name already exists.",
        )

    return department
