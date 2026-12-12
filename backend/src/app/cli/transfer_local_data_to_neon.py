import asyncio
import selectors

from sqlalchemy import URL, func, insert, select
from sqlalchemy.ext.asyncio import create_async_engine

import app.models  # noqa: F401
from app.core.config import settings
from app.db.base import Base

TABLE_ORDER = (
    "roles",
    "departments",
    "designations",
    "employees",
    "users",
)


async def main() -> None:
    local_url = URL.create(
        drivername="postgresql+psycopg",
        username=settings.db_user,
        password=settings.db_password.get_secret_value(),
        host=settings.db_host,
        port=settings.db_port,
        database=settings.db_name,
    )

    source_engine = create_async_engine(
        local_url,
        pool_pre_ping=True,
    )

    target_engine = create_async_engine(
        settings.migration_db_url,
        pool_pre_ping=True,
    )

    try:
        # Read existing records from local PostgreSQL.
        rows_by_table = {}

        async with source_engine.connect() as source:
            for table_name in TABLE_ORDER:
                table = Base.metadata.tables[table_name]

                result = await source.execute(select(table))

                rows = [dict(row) for row in result.mappings().all()]

                rows_by_table[table_name] = rows

                print(f"Local {table_name}: {len(rows)} records")

        # Transfer everything in one transaction.
        async with target_engine.begin() as target:
            # Refuse to overwrite existing destination data.
            for table_name in TABLE_ORDER:
                table = Base.metadata.tables[table_name]

                count = await target.scalar(select(func.count()).select_from(table))

                if count:
                    raise RuntimeError(
                        f"Neon table '{table_name}' already "
                        f"contains {count} records. "
                        "Transfer cancelled."
                    )

            for table_name in TABLE_ORDER:
                table = Base.metadata.tables[table_name]
                rows = rows_by_table[table_name]

                if rows:
                    await target.execute(insert(table), rows)

            # Verify the transferred record counts.
            print("\nNeon transfer verification:")

            for table_name in TABLE_ORDER:
                table = Base.metadata.tables[table_name]

                count = await target.scalar(select(func.count()).select_from(table))

                expected = len(rows_by_table[table_name])

                if count != expected:
                    raise RuntimeError(
                        f"Count mismatch in {table_name}: "
                        f"expected {expected}, received {count}"
                    )

                print(f"Neon {table_name}: {count} records")

        print("\nDATA TRANSFER COMPLETED SUCCESSFULLY")

    finally:
        await source_engine.dispose()
        await target_engine.dispose()


if __name__ == "__main__":
    asyncio.run(
        main(),
        loop_factory=lambda: asyncio.SelectorEventLoop(selectors.SelectSelector()),
    )
