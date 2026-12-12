import asyncio
import selectors

from sqlalchemy import text

from app.core.config import settings
from app.db.session import engine


async def main() -> None:
    print("Selected provider:", settings.db_provider)

    try:
        async with engine.connect() as connection:
            result = await connection.execute(
                text("SELECT current_database(), current_user")
            )

            database, user = result.one()

            print("Database connection successful!")
            print("Connected database:", database)
            print("Connected user:", user)

    finally:
        await engine.dispose()


if __name__ == "__main__":
    asyncio.run(
        main(),
        loop_factory=lambda: asyncio.SelectorEventLoop(selectors.SelectSelector()),
    )
