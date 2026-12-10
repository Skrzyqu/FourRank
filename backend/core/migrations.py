from sqlalchemy import Engine, inspect, text


def run_migrations(engine: Engine) -> None:
    """Add columns that create_all() does not add to existing tables. Safe to run repeatedly."""
    columns = {column["name"] for column in inspect(engine).get_columns("scores")}
    if "easter_eggs" in columns:
        return
    if_not_exists = "IF NOT EXISTS " if engine.dialect.name == "postgresql" else ""
    with engine.begin() as connection:
        connection.execute(
            text(f"ALTER TABLE scores ADD COLUMN {if_not_exists}easter_eggs INTEGER NOT NULL DEFAULT 0")
        )
