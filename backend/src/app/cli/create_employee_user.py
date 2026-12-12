import asyncio
import selectors
from getpass import getpass

from pydantic import EmailStr, TypeAdapter, ValidationError
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from app.core.security import hash_password
from app.db.session import AsyncSessionLocal, engine
from app.models.employee import Employee
from app.models.role import Role
from app.models.user import User


async def create_employee_user() -> None:
    print("\n=== HRMS Employee Account Setup ===\n")

    email = input("Employee email: ").strip().lower()

    try:
        email = TypeAdapter(EmailStr).validate_python(email)
    except ValidationError:
        print("Invalid email address.")
        return

    employee_number = input("Employee number (e.g. EMP-006): ").strip()

    if not employee_number:
        print("Employee number is required.")
        return

    password = getpass("Password: ")
    confirm_password = getpass("Confirm password: ")

    if len(password) < 8:
        print("Password must contain at least 8 characters.")
        return

    if password != confirm_password:
        print("Passwords do not match.")
        return

    async with AsyncSessionLocal() as db:
        try:
            user_result = await db.execute(select(User).where(User.email == email))
            existing_user: User | None = user_result.scalar_one_or_none()

            if existing_user is not None:
                print("A user with this email already exists.")
                return

            employee_result = await db.execute(
                select(Employee).where(Employee.employee_number == employee_number)
            )
            employee: Employee | None = employee_result.scalar_one_or_none()

            if employee is None:
                print("Employee record not found.")
                return

            if employee.email != email:
                print("Login email must match the employee record email.")
                return

            if employee.employment_status != "active":
                print("Only active employees can receive login accounts.")
                return

            linked_user_result = await db.execute(
                select(User).where(User.employee_id == employee.id)
            )
            linked_user: User | None = linked_user_result.scalar_one_or_none()

            if linked_user is not None:
                print("This employee already has a linked user account.")
                return

            role_result = await db.execute(select(Role).where(Role.name == "Employee"))
            employee_role: Role | None = role_result.scalar_one_or_none()

            if employee_role is None:
                employee_role = Role(
                    name="Employee",
                    description="Employee with access to their own HR records.",
                )
                db.add(employee_role)
                await db.flush()

            employee_user = User(
                email=email,
                hashed_password=hash_password(password),
                role_id=employee_role.id,
                employee_id=employee.id,
                is_active=True,
            )

            db.add(employee_user)
            await db.commit()

            print("\nEmployee account created successfully.")
            print(f"Email: {email}")
            print(f"Employee number: {employee.employee_number}")
            print("Role: Employee")
            print("Employee record linked successfully.")

        except IntegrityError:
            await db.rollback()
            print("Account creation failed due to a database constraint.")

        except Exception:
            await db.rollback()
            raise


async def main() -> None:
    try:
        await create_employee_user()
    finally:
        await engine.dispose()


if __name__ == "__main__":
    asyncio.run(
        main(),
        loop_factory=lambda: asyncio.SelectorEventLoop(selectors.SelectSelector()),
    )
