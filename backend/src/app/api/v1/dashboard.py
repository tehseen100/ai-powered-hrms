from fastapi import APIRouter
from sqlalchemy import func, select

from app.core.dependencies import CurrentUser, DBSession
from app.models.department import Department
from app.models.employee import Employee

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/summary")
async def get_dashboard_summary(
    db: DBSession,
    _current_user: CurrentUser,
):
    employee_count_query = select(func.count(Employee.id))
    department_count_query = select(func.count(Department.id))

    total_employees = await db.scalar(employee_count_query)
    total_departments = await db.scalar(department_count_query)

    return {
        "total_employees": total_employees or 0,
        "total_departments": total_departments or 0,
    }
