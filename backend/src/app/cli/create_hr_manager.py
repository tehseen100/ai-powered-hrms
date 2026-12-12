import asyncio
import selectors
from getpass import getpass

from pydantic import EmailStr, TypeAdapter, ValidationError
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from app.core.security import hash_password
from app.db.session import AsyncSessionLocal, engine
from app.models.role import Role
from app.models.user import User


async def create_hr_manager() -> None:
    print("\n=== HRMS HR Manager Account Setup ===\n")

    email = input("HR Manager email: ").strip().lower()

    try:
        email = TypeAdapter(EmailStr).validate_python(email)
    except ValidationError:
        print("Invalid email address.")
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

            if user_result.scalar_one_or_none() is not None:
                print("A user with this email already exists.")
                return

            role_result = await db.execute(
                select(Role).where(Role.name == "HR Manager")
            )

            hr_role: Role | None = role_result.scalar_one_or_none()

            if hr_role is None:
                hr_role = Role(
                    name="HR Manager",
                    description="Manages HR operations and employee records.",
                )

                db.add(hr_role)
                await db.flush()

            hr_manager = User(
                email=email,
                hashed_password=hash_password(password),
                role_id=hr_role.id,
                is_active=True,
            )

            db.add(hr_manager)
            await db.commit()

            print("\nHR Manager account created successfully.")
            print(f"Email: {email}")
            print("Role: HR Manager")

        except IntegrityError:
            await db.rollback()
            print("Account creation failed due to a database constraint.")

        except Exception:
            await db.rollback()
            raise


async def main() -> None:
    try:
        await create_hr_manager()
    finally:
        await engine.dispose()


if __name__ == "__main__":
    asyncio.run(
        main(),
        loop_factory=lambda: asyncio.SelectorEventLoop(selectors.SelectSelector()),
    )
