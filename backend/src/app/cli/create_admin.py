import asyncio
import selectors
from getpass import getpass

from pydantic import EmailStr, TypeAdapter, ValidationError
from sqlalchemy import select

from app.core.security import hash_password
from app.db.session import AsyncSessionLocal, engine
from app.models.role import Role
from app.models.user import User


async def create_admin() -> None:
    print("\n=== HRMS Administrator Setup ===\n")

    email = input("Administrator email: ").strip().lower()

    try:
        email = TypeAdapter(EmailStr).validate_python(email)
    except ValidationError:
        print("Invalid email address.")
        return

    async with AsyncSessionLocal() as db:
        try:
            user_result = await db.execute(select(User).where(User.email == email))
            existing_user = user_result.scalar_one_or_none()

            if existing_user is not None:
                admin_role_result = await db.execute(
                    select(Role).where(Role.id == existing_user.role_id)
                )
                existing_role = admin_role_result.scalar_one_or_none()

                if existing_role is None or existing_role.name != "Admin":
                    print("This email belongs to a non-Admin account.")
                    return

                print("\nExisting Admin account found.")
                print("You can reset its password.")

                password = getpass("New administrator password: ")
                confirm_password = getpass("Confirm new password: ")

                if len(password) < 8:
                    print("Password must contain at least 8 characters.")
                    return

                if password != confirm_password:
                    print("Passwords do not match.")
                    return

                existing_user.hashed_password = hash_password(password)
                await db.commit()

                print("\nAdministrator password reset successfully.")
                return

            password = getpass("Administrator password: ")
            confirm_password = getpass("Confirm password: ")

            if len(password) < 8:
                print("Password must contain at least 8 characters.")
                return

            if password != confirm_password:
                print("Passwords do not match.")
                return

            role_result = await db.execute(select(Role).where(Role.name == "Admin"))
            admin_role = role_result.scalar_one_or_none()

            if admin_role is None:
                admin_role = Role(
                    name="Admin",
                    description="System administrator with full access.",
                )
                db.add(admin_role)
                await db.flush()

            admin = User(
                email=email,
                hashed_password=hash_password(password),
                role_id=admin_role.id,
                is_active=True,
            )

            db.add(admin)
            await db.commit()

            print("\nAdministrator account created successfully.")
            print(f"Email: {email}")
            print("Role: Admin")

        except Exception:
            await db.rollback()
            raise


async def main() -> None:
    try:
        await create_admin()
    finally:
        await engine.dispose()


if __name__ == "__main__":
    asyncio.run(
        main(),
        loop_factory=lambda: asyncio.SelectorEventLoop(selectors.SelectSelector()),
    )
