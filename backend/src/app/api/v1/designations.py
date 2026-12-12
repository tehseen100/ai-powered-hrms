from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import DBSession, require_roles
from app.core.roles import UserRole
from app.models.department import Department
from app.models.designation import Designation
from app.models.user import User
from app.schemas.designation import (
    DesignationCreate,
    DesignationResponse,
    DesignationUpdate,
)

router = APIRouter(prefix="/designations", tags=["Designations"])

Skip = Annotated[int, Query(ge=0)]
Limit = Annotated[int, Query(ge=1, le=100)]

AdminAccess = Annotated[
    User,
    Depends(require_roles(UserRole.ADMIN)),
]

DesignationReadAccess = Annotated[
    User,
    Depends(
        require_roles(
            UserRole.ADMIN,
            UserRole.HR_MANAGER,
            UserRole.EMPLOYEE,
        )
    ),
]


async def validate_department(
    db: AsyncSession,
    department_id: UUID,
) -> None:
    department = await db.get(Department, department_id)

    if department is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Department not found.",
        )


@router.post(
    "",
    response_model=DesignationResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_designation(
    designation_data: DesignationCreate,
    db: DBSession,
    _current_user: AdminAccess,
):
    await validate_department(db, designation_data.department_id)

    designation = Designation(**designation_data.model_dump())
    db.add(designation)

    try:
        await db.commit()
        await db.refresh(designation)
    except IntegrityError:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This designation already exists in the selected department.",
        )

    return designation


@router.get("", response_model=list[DesignationResponse])
async def list_designations(
    db: DBSession,
    _current_user: DesignationReadAccess,
    skip: Skip = 0,
    limit: Limit = 20,
):
    statement = select(Designation).order_by(Designation.name).offset(skip).limit(limit)

    result = await db.execute(statement)
    return result.scalars().all()


@router.get("/{designation_id}", response_model=DesignationResponse)
async def get_designation(
    designation_id: UUID,
    db: DBSession,
    _current_user: DesignationReadAccess,
):
    designation = await db.get(Designation, designation_id)

    if designation is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Designation not found.",
        )

    return designation


@router.patch("/{designation_id}", response_model=DesignationResponse)
async def update_designation(
    designation_id: UUID,
    designation_data: DesignationUpdate,
    db: DBSession,
    _current_user: AdminAccess,
):
    designation = await db.get(Designation, designation_id)

    if designation is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Designation not found.",
        )

    updates = designation_data.model_dump(exclude_unset=True)

    if not updates:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No update data provided.",
        )

    if "name" in updates and updates["name"] is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Designation name cannot be null.",
        )

    new_department_id = updates.get(
        "department_id",
        designation.department_id,
    )

    if new_department_id is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="department_id cannot be null.",
        )

    await validate_department(db, new_department_id)

    for field, value in updates.items():
        setattr(designation, field, value)

    try:
        await db.commit()
        await db.refresh(designation)
    except IntegrityError:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This designation already exists in the selected department.",
        )

    return designation
