from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import CurrentUser, DBSession, require_roles
from app.core.roles import UserRole
from app.models.department import Department
from app.models.designation import Designation
from app.models.employee import Employee
from app.models.user import User
from app.schemas.employee import (
    EmployeeCreate,
    EmployeeResponse,
    EmployeeSelfUpdate,
    EmployeeUpdate,
)

router = APIRouter(prefix="/employees", tags=["Employees"])

Skip = Annotated[int, Query(ge=0)]
Limit = Annotated[int, Query(ge=1, le=100)]

HRAccess = Annotated[
    User,
    Depends(require_roles(UserRole.ADMIN, UserRole.HR_MANAGER)),
]


async def validate_department_designation(
    db: AsyncSession,
    department_id: UUID,
    designation_id: UUID,
) -> None:
    department = await db.get(Department, department_id)

    if department is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Department not found.",
        )

    designation = await db.get(Designation, designation_id)

    if designation is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Designation not found.",
        )

    if designation.department_id != department_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The selected designation does not belong to this department.",
        )


def get_linked_employee_id(current_user: User) -> UUID:
    if current_user.employee_id is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account is not linked to an employee record.",
        )

    return current_user.employee_id


@router.post(
    "",
    response_model=EmployeeResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_employee(
    employee_data: EmployeeCreate,
    db: DBSession,
    _current_user: HRAccess,
):
    await validate_department_designation(
        db,
        employee_data.department_id,
        employee_data.designation_id,
    )

    employee = Employee(**employee_data.model_dump())
    db.add(employee)

    try:
        await db.commit()
        await db.refresh(employee)

    except IntegrityError:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An employee with this email or employee number already exists.",
        )

    return employee


@router.get(
    "",
    response_model=list[EmployeeResponse],
)
async def list_employees(
    db: DBSession,
    current_user: CurrentUser,
    skip: Skip = 0,
    limit: Limit = 20,
):
    statement = select(Employee).order_by(Employee.created_at.desc())

    if current_user.role.name == UserRole.EMPLOYEE:
        employee_id = get_linked_employee_id(current_user)
        statement = statement.where(Employee.id == employee_id)

    statement = statement.offset(skip).limit(limit)

    result = await db.execute(statement)

    return result.scalars().all()


@router.patch("/me", response_model=EmployeeResponse)
async def update_own_profile(
    employee_data: EmployeeSelfUpdate,
    db: DBSession,
    current_user: CurrentUser,
):
    employee_id = get_linked_employee_id(current_user)

    employee = await db.get(Employee, employee_id)

    if employee is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Employee profile not found.",
        )

    updates = employee_data.model_dump(exclude_unset=True)

    if not updates:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No update data provided.",
        )

    for field, value in updates.items():
        setattr(employee, field, value)

    await db.commit()
    await db.refresh(employee)

    return employee


@router.get(
    "/{employee_id}",
    response_model=EmployeeResponse,
)
async def get_employee(
    employee_id: UUID,
    db: DBSession,
    current_user: CurrentUser,
):
    employee = await db.get(Employee, employee_id)

    if employee is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Employee not found.",
        )

    if current_user.role.name == UserRole.EMPLOYEE:
        linked_employee_id = get_linked_employee_id(current_user)

        if employee.id != linked_employee_id:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Employee not found.",
            )

    return employee


@router.patch(
    "/{employee_id}",
    response_model=EmployeeResponse,
)
async def update_employee(
    employee_id: UUID,
    employee_data: EmployeeUpdate,
    db: DBSession,
    _current_user: HRAccess,
):
    employee = await db.get(Employee, employee_id)

    if employee is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Employee not found.",
        )

    updates = employee_data.model_dump(exclude_unset=True)

    if not updates:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No update data provided.",
        )

    required_fields = {
        "first_name",
        "last_name",
        "email",
        "hire_date",
        "employment_status",
        "department_id",
        "designation_id",
    }

    for field in required_fields:
        if field in updates and updates[field] is None:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=f"{field} cannot be null.",
            )

    new_department_id = updates.get(
        "department_id",
        employee.department_id,
    )

    new_designation_id = updates.get(
        "designation_id",
        employee.designation_id,
    )

    await validate_department_designation(
        db,
        new_department_id,
        new_designation_id,
    )

    for field, value in updates.items():
        setattr(employee, field, value)

    try:
        await db.commit()
        await db.refresh(employee)

    except IntegrityError:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An employee with this email or employee number already exists.",
        )

    return employee
